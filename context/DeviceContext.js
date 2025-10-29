//context/DeviceContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DeviceContext = createContext();

export const useDevice = () => {
  const context = useContext(DeviceContext);
  if (!context) {
    throw new Error('useDevice must be used within a DeviceProvider');
  }
  return context;
};

export const DeviceProvider = ({ children }) => {
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [pairedDevices, setPairedDevices] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [realTimeData, setRealTimeData] = useState(null);
  const [connectionMode, setConnectionMode] = useState('wifi'); // 'wifi' or 'server'

  // Load saved devices on app start
  useEffect(() => {
    loadPairedDevices();
    autoReconnectLastDevice();
  }, []);

  const loadPairedDevices = async () => {
    try {
      const savedDevices = await AsyncStorage.getItem('pairedDevices');
      if (savedDevices) {
        setPairedDevices(JSON.parse(savedDevices));
      }
    } catch (error) {
      console.error('Error loading paired devices:', error);
    }
  };

  const autoReconnectLastDevice = async () => {
    try {
      const lastDevice = await AsyncStorage.getItem('lastConnectedDevice');
      if (lastDevice) {
        const device = JSON.parse(lastDevice);
        await connectToDevice(device, true); // Auto-reconnect
      }
    } catch (error) {
      console.error('Error auto-reconnecting:', error);
    }
  };

  const connectToDevice = async (device, isAutoReconnect = false) => {
    if (!isAutoReconnect) {
      setConnectionStatus('connecting');
    }

    let wifiSuccess = false;
    let retryCount = 0;
    const maxRetries = 2;

    // Try WebSocket connection first
    while (retryCount < maxRetries && !wifiSuccess) {
      try {
        wifiSuccess = await attemptWebSocketConnection(device);
        if (!wifiSuccess) {
          retryCount++;
          if (retryCount < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
          }
        }
      } catch (error) {
        console.error(`WebSocket connection attempt ${retryCount + 1} failed:`, error);
        retryCount++;
      }
    }

    if (wifiSuccess) {
      setConnectionMode('wifi');
      setConnectionStatus('connected');
      await handleSuccessfulConnection(device);
      return true;
    } else {
      // Fallback to server/ThingSpeak
      console.log('Wi-Fi failed, falling back to server...');
      const serverSuccess = await attemptServerConnection(device);
      if (serverSuccess) {
        setConnectionMode('server');
        setConnectionStatus('connected');
        await handleSuccessfulConnection(device);
        return true;
      } else {
        setConnectionStatus('disconnected');
        return false;
      }
    }
  };

  const attemptWebSocketConnection = async (device) => {
    return new Promise((resolve) => {
      const ws = new WebSocket(`ws://${device.ip}:81`);
      
      const timeout = setTimeout(() => {
        ws.close();
        resolve(false);
      }, 5000);

      ws.onopen = () => {
        clearTimeout(timeout);
        console.log('WebSocket connected successfully');
        
        // Set up message listener for real-time data
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            setRealTimeData(data);
          } catch (error) {
            console.error('Error parsing WebSocket data:', error);
          }
        };

        // Store WebSocket instance for later use
        device.ws = ws;
        resolve(true);
      };

      ws.onerror = () => {
        clearTimeout(timeout);
        resolve(false);
      };
    });
  };

  const attemptServerConnection = async (device) => {
    try {
      // Fetch latest data from the channel (gets all fields at once)
      const response = await fetch(
        `https://api.thingspeak.com/channels/3120646/feeds.json?api_key=LQ5BDDZGONQ92JTQ&results=1`
      );
      
      if (response.ok) {
        const data = await response.json();
        
        // Check if we have valid data
        if (data.feeds && data.feeds.length > 0) {
          const latestFeed = data.feeds[data.feeds.length - 1];
          
          setRealTimeData({
            device_id: device.id,
            temperature: parseFloat(latestFeed.field1) || 0,
            humidity: parseFloat(latestFeed.field2) || 0,
            soil_moisture: parseFloat(latestFeed.field3) || 0,
            timestamp: new Date(latestFeed.created_at).getTime()
          });
          
          console.log('✓ Server data fetched:', {
            temp: latestFeed.field1,
            humidity: latestFeed.field2,
            soil: latestFeed.field3,
            time: latestFeed.created_at
          });
          
          return true;
        }
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const handleSuccessfulConnection = async (device) => {
    setConnectedDevice(device);
    
    // Save as last connected device
    await AsyncStorage.setItem('lastConnectedDevice', JSON.stringify(device));
    
    // Add to paired devices if not already there
    const isAlreadyPaired = pairedDevices.some(d => d.id === device.id);
    if (!isAlreadyPaired) {
      const updatedPairedDevices = [...pairedDevices, device];
      setPairedDevices(updatedPairedDevices);
      await AsyncStorage.setItem('pairedDevices', JSON.stringify(updatedPairedDevices));
    }

    // Start periodic data updates for server mode
    if (connectionMode === 'server') {
      startServerPolling(device);
    }
  };

  const startServerPolling = (device) => {
    // Poll server every 20 seconds for updates
    const interval = setInterval(async () => {
      if (connectionMode === 'server' && connectedDevice) {
        await attemptServerConnection(device);
      }
    }, 20000);

    // Store interval ID for cleanup
    device.pollingInterval = interval;
  };

  const disconnectDevice = async () => {
    if (connectedDevice) {
      // Close WebSocket if open
      if (connectedDevice.ws) {
        connectedDevice.ws.close();
      }
      
      // Clear polling interval if exists
      if (connectedDevice.pollingInterval) {
        clearInterval(connectedDevice.pollingInterval);
      }
    }
    
    setConnectedDevice(null);
    setRealTimeData(null);
    setConnectionStatus('disconnected');
    await AsyncStorage.removeItem('lastConnectedDevice');
  };

  const removePairedDevice = async (deviceId) => {
    const updatedDevices = pairedDevices.filter(device => device.id !== deviceId);
    setPairedDevices(updatedDevices);
    await AsyncStorage.setItem('pairedDevices', JSON.stringify(updatedDevices));
    
    // If removed device is currently connected, disconnect it
    if (connectedDevice && connectedDevice.id === deviceId) {
      await disconnectDevice();
    }
  };

  return (
    <DeviceContext.Provider value={{
      connectedDevice,
      pairedDevices,
      connectionStatus,
      realTimeData,
      connectionMode,
      connectToDevice,
      disconnectDevice,
      removePairedDevice,
      setConnectionStatus
    }}>
      {children}
    </DeviceContext.Provider>
  );
};