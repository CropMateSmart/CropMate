// context/DeviceContext.js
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
  const [discoveredDevices, setDiscoveredDevices] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [realTimeData, setRealTimeData] = useState(null);
  const [connectionMode, setConnectionMode] = useState('wifi');
  const [isScanning, setIsScanning] = useState(false);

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
        await connectToDevice(device, device.password, true);
      }
    } catch (error) {
      console.error('Error auto-reconnecting:', error);
    }
  };

  // Scan for devices on the local network
  const scanForDevices = async () => {
    setIsScanning(true);
    const found = [];
    
    try {
      // Your laptop hotspot uses 192.168.137.x - scan this subnet only
      const subnet = '192.168.137.';
      
      console.log('🔍 Scanning for ESP8266 devices...');
      console.log(`📡 Checking ${subnet}1-254`);
      
      const scanPromises = [];
      
      // Scan full range for your subnet (fast parallel scan)
      for (let i = 1; i <= 254; i++) {
        const ip = subnet + i;
        scanPromises.push(checkDeviceAtIP(ip));
      }
      
      // Wait for all checks to complete (with short timeout per device)
      const results = await Promise.allSettled(scanPromises);
      
      results.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          found.push(result.value);
          console.log(`✓ Found: ${result.value.name} at ${result.value.ip}`);
        }
      });
      
      setDiscoveredDevices(found);
      
      if (found.length > 0) {
        console.log(`✅ Scan complete: Found ${found.length} device(s)`);
      } else {
        console.log('❌ No devices found. Make sure:');
        console.log('   • ESP8266 is powered on');
        console.log('   • ESP8266 is connected to WiFi');
        console.log('   • Phone is connected to same WiFi');
      }
    } catch (error) {
      console.error('❌ Scan error:', error);
    } finally {
      setIsScanning(false);
    }
    
    return found;
  };

  // Quick scan - check most common IPs first (70-80 range where DHCP usually assigns)
  const quickScanForDevices = async () => {
    setIsScanning(true);
    const found = [];
    
    try {
      const subnet = '192.168.137.';
      console.log('⚡ Quick scanning common device IPs...');
      
      // Check most likely range first (DHCP usually assigns from here)
      const quickRanges = [
        ...Array.from({length: 11}, (_, i) => 70 + i), // 70-80
        ...Array.from({length: 21}, (_, i) => 100 + i), // 100-120
        ...Array.from({length: 21}, (_, i) => 150 + i), // 150-170
        2, 3, 4, 5, // Router's first assignments
      ];
      
      const scanPromises = quickRanges.map(i => checkDeviceAtIP(subnet + i));
      const results = await Promise.allSettled(scanPromises);
      
      results.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          found.push(result.value);
          console.log(`✓ Found: ${result.value.name} at ${result.value.ip}`);
        }
      });
      
      setDiscoveredDevices(found);
      
      if (found.length > 0) {
        console.log(`✅ Quick scan complete: Found ${found.length} device(s)`);
      } else {
        console.log('❌ No devices in quick range. Try full scan.');
      }
    } catch (error) {
      console.error('❌ Quick scan error:', error);
    } finally {
      setIsScanning(false);
    }
    
    return found;
  };

  // Check if a device exists at given IP
  const checkDeviceAtIP = async (ip) => {
    try {
      // Method 1: Try WebSocket connection first (faster than HTTP)
      const wsCheck = await checkWebSocketAtIP(ip);
      if (wsCheck) return wsCheck;
      
      // Method 2: Fallback to HTTP if WebSocket doesn't work
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 800); // Very short timeout
      
      const response = await fetch(`http://${ip}/device-info`, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const deviceInfo = await response.json();
        return {
          id: deviceInfo.deviceId,
          name: deviceInfo.deviceName,
          ip: ip,
          type: deviceInfo.type || 'ESP8266',
          wsPort: deviceInfo.wsPort || 81,
          requiresAuth: deviceInfo.requiresAuth !== false,
        };
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  // Check if WebSocket server exists at IP (even faster check)
  const checkWebSocketAtIP = (ip) => {
    return new Promise((resolve) => {
      try {
        const ws = new WebSocket(`ws://${ip}:81`);
        
        const timeout = setTimeout(() => {
          ws.close();
          resolve(null);
        }, 800); // 800ms timeout
        
        ws.onopen = () => {
          clearTimeout(timeout);
          ws.close();
          // Device found! Create device object
          resolve({
            id: `ESP8266-${ip.split('.').pop()}`,
            name: `ESP8266 Device`,
            ip: ip,
            type: 'ESP8266',
            wsPort: 81,
            requiresAuth: true,
          });
        };
        
        ws.onerror = () => {
          clearTimeout(timeout);
          resolve(null);
        };
      } catch (error) {
        resolve(null);
      }
    });
  };

  // Connect to device with password
  const connectToDevice = async (device, password, isAutoReconnect = false) => {
    if (!isAutoReconnect) {
      setConnectionStatus('connecting');
    }

    let wifiSuccess = false;
    let retryCount = 0;
    const maxRetries = 2;

    // Try WebSocket connection with authentication
    while (retryCount < maxRetries && !wifiSuccess) {
      try {
        wifiSuccess = await attemptWebSocketConnection(device, password);
        if (!wifiSuccess) {
          retryCount++;
          if (retryCount < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 2000));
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
      device.password = password; // Store password for reconnection
      await handleSuccessfulConnection(device);
      return true;
    } else {
      // Fallback to server/ThingSpeak
      console.log('Wi-Fi failed, falling back to server...');
      const serverSuccess = await attemptServerConnection(device);
      if (serverSuccess) {
        setConnectionMode('server');
        setConnectionStatus('connected');
        device.password = password;
        await handleSuccessfulConnection(device);
        return true;
      } else {
        setConnectionStatus('disconnected');
        return false;
      }
    }
  };

  const attemptWebSocketConnection = async (device, password) => {
    return new Promise((resolve) => {
      const ws = new WebSocket(`ws://${device.ip}:${device.wsPort || 81}`);
      
      const timeout = setTimeout(() => {
        ws.close();
        resolve(false);
      }, 5000);

      let authSent = false;

      ws.onopen = () => {
        console.log('WebSocket opened, waiting for auth request...');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Received:', data);
          
          // Handle auth request
          if (data.type === 'auth_required' && !authSent) {
            authSent = true;
            const authMessage = JSON.stringify({
              type: 'auth',
              password: password
            });
            ws.send(authMessage);
            console.log('Sent authentication');
          }
          
          // Handle auth response
          if (data.type === 'auth_success') {
            clearTimeout(timeout);
            console.log('Authentication successful');
            
            // Set up ongoing message listener
            ws.onmessage = (event) => {
              try {
                const sensorData = JSON.parse(event.data);
                if (sensorData.type === 'sensor_data') {
                  setRealTimeData({
                    deviceId: sensorData.deviceId,
                    temperature: sensorData.temperature === "null" ? null : sensorData.temperature,
                    humidity: sensorData.humidity === "null" ? null : sensorData.humidity,
                    soil: sensorData.soil,
                    timestamp: Date.now()
                  });
                }
              } catch (error) {
                console.error('Error parsing sensor data:', error);
              }
            };
            
            device.ws = ws;
            resolve(true);
          }
          
          if (data.type === 'auth_failed') {
            clearTimeout(timeout);
            console.log('Authentication failed');
            ws.close();
            resolve(false);
          }
        } catch (error) {
          console.error('Error parsing WebSocket data:', error);
        }
      };

      ws.onerror = (error) => {
        clearTimeout(timeout);
        console.error('WebSocket error:', error);
        resolve(false);
      };

      ws.onclose = () => {
        clearTimeout(timeout);
        if (!authSent) {
          resolve(false);
        }
      };
    });
  };

  const attemptServerConnection = async (device) => {
    try {
      const response = await fetch(
        `https://api.thingspeak.com/channels/3120646/feeds.json?api_key=LQ5BDDZGONQ92JTQ&results=1`
      );
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.feeds && data.feeds.length > 0) {
          const latestFeed = data.feeds[data.feeds.length - 1];
          
          setRealTimeData({
            deviceId: device.id,
            temperature: parseFloat(latestFeed.field1) || null,
            humidity: parseFloat(latestFeed.field2) || null,
            soil: parseFloat(latestFeed.field3) || null,
            timestamp: new Date(latestFeed.created_at).getTime()
          });
          
          console.log('✓ Server data fetched');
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
    
    await AsyncStorage.setItem('lastConnectedDevice', JSON.stringify(device));
    
    const isAlreadyPaired = pairedDevices.some(d => d.id === device.id);
    if (!isAlreadyPaired) {
      const updatedPairedDevices = [...pairedDevices, device];
      setPairedDevices(updatedPairedDevices);
      await AsyncStorage.setItem('pairedDevices', JSON.stringify(updatedPairedDevices));
    } else {
      // Update existing device info
      const updatedPairedDevices = pairedDevices.map(d => 
        d.id === device.id ? device : d
      );
      setPairedDevices(updatedPairedDevices);
      await AsyncStorage.setItem('pairedDevices', JSON.stringify(updatedPairedDevices));
    }

    if (connectionMode === 'server') {
      startServerPolling(device);
    }
  };

  const startServerPolling = (device) => {
    const interval = setInterval(async () => {
      if (connectionMode === 'server' && connectedDevice) {
        await attemptServerConnection(device);
      }
    }, 20000);

    device.pollingInterval = interval;
  };

  const disconnectDevice = async () => {
    if (connectedDevice) {
      if (connectedDevice.ws) {
        connectedDevice.ws.close();
      }
      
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
    
    if (connectedDevice && connectedDevice.id === deviceId) {
      await disconnectDevice();
    }
  };

  return (
    <DeviceContext.Provider value={{
      connectedDevice,
      pairedDevices,
      discoveredDevices,
      connectionStatus,
      realTimeData,
      connectionMode,
      isScanning,
      connectToDevice,
      disconnectDevice,
      removePairedDevice,
      scanForDevices,
      quickScanForDevices,
      setConnectionStatus
    }}>
      {children}
    </DeviceContext.Provider>
  );
};