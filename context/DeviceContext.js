// context/DeviceContext.js
import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

const DeviceContext = createContext();

// The device sends a reading every second, so a longer silence means it lost power or Wi-Fi
const READING_TIMEOUT_MS = 10000;
const FIRST_RETRY_MS = 5000;
const LONGEST_RETRY_MS = 60000;

const isSameDevice = (a, b) => a.id === b.id || a.ip === b.ip;
const toReading = (value) => (typeof value === 'number' && !Number.isNaN(value) ? value : null);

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
  const [isScanning, setIsScanning] = useState(false);

  const socketRef = useRef(null);
  const lastDeviceRef = useRef(null);
  const lastReadingRef = useRef(0);
  const attemptRef = useRef(0);
  const retryTimerRef = useRef(null);
  const retryDelayRef = useRef(FIRST_RETRY_MS);

  useEffect(() => {
    loadPairedDevices();
    autoReconnectLastDevice();

    const watchdog = setInterval(() => {
      const socket = socketRef.current;
      if (socket && Date.now() - lastReadingRef.current > READING_TIMEOUT_MS) {
        handleConnectionLost(socket);
        socket.close();
      }
    }, 2000);

    return () => {
      clearInterval(watchdog);
      clearTimeout(retryTimerRef.current);
      attemptRef.current += 1;
      const socket = socketRef.current;
      socketRef.current = null;
      if (socket) socket.close();
    };
  }, []);

  const loadPairedDevices = async () => {
    try {
      const savedDevices = await AsyncStorage.getItem('pairedDevices');
      if (savedDevices) {
        setPairedDevices(JSON.parse(savedDevices));
      }
    } catch (error) {
      Alert.alert('Storage Error', 'Failed to load paired devices');
    }
  };

  const autoReconnectLastDevice = async () => {
    try {
      const lastDevice = await AsyncStorage.getItem('lastConnectedDevice');
      if (lastDevice) {
        const device = JSON.parse(lastDevice);
        lastDeviceRef.current = device;
        await connectToDevice(device, device.password, true);
      }
    } catch (error) {
      // Silent fail for auto-reconnect
    }
  };

  const scheduleReconnect = () => {
    clearTimeout(retryTimerRef.current);
    retryTimerRef.current = setTimeout(() => {
      const device = lastDeviceRef.current;
      if (device && !socketRef.current) {
        connectToDevice(device, device.password, true);
      }
    }, retryDelayRef.current);
    retryDelayRef.current = Math.min(retryDelayRef.current * 2, LONGEST_RETRY_MS);
  };

  // Old readings must not stay on screen after the device is gone
  const handleConnectionLost = (socket) => {
    if (socketRef.current !== socket) return;
    socketRef.current = null;
    setRealTimeData(null);
    setConnectionStatus('disconnected');
    scheduleReconnect();
  };

  // Scan for devices on the local network
  const scanForDevices = async () => {
    setIsScanning(true);
    const found = [];
    
    try {
      const subnet = '192.168.137.';
      
      console.log(' Scanning for devices...');
      console.log(` Checking ${subnet}1-254`);
      
      const scanPromises = [];
      
      for (let i = 1; i <= 254; i++) {
        const ip = subnet + i;
        scanPromises.push(checkDeviceAtIP(ip));
      }
      
      const results = await Promise.allSettled(scanPromises);
      
      results.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          // Filter out already connected device
          if (!connectedDevice || result.value.ip !== connectedDevice.ip) {
            found.push(result.value);
            console.log(`✓ Found: ${result.value.name} at ${result.value.ip}`);
          }
        }
      });
      
      setDiscoveredDevices(found);
      
      if (found.length > 0) {
        console.log(` Scan complete: Found ${found.length} device(s)`);
      } else {
        console.log(' No devices found');
      }
    } catch (error) {
      Alert.alert('Scan Error', 'An error occurred during device scanning');
    } finally {
      setIsScanning(false);
    }
    
    return found;
  };

  // Quick scan - check most common IPs first
  const quickScanForDevices = async () => {
    setIsScanning(true);
    const found = [];
    
    try {
      const subnet = '192.168.137.';
      console.log(' Quick scanning common device IPs...');
      
      const quickRanges = [
        ...Array.from({length: 11}, (_, i) => 70 + i),
        ...Array.from({length: 21}, (_, i) => 100 + i),
        ...Array.from({length: 21}, (_, i) => 150 + i),
        2, 3, 4, 5,
      ];
      
      const scanPromises = quickRanges.map(i => checkDeviceAtIP(subnet + i));
      const results = await Promise.allSettled(scanPromises);
      
      results.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          // Filter out already connected device
          if (!connectedDevice || result.value.ip !== connectedDevice.ip) {
            found.push(result.value);
            console.log(`✓ Found: ${result.value.name} at ${result.value.ip}`);
          }
        }
      });
      
      setDiscoveredDevices(found);
      
      if (found.length > 0) {
        console.log(`Quick scan complete: Found ${found.length} device(s)`);
      }
    } catch (error) {
      Alert.alert('Quick Scan Error', 'An error occurred during quick scanning');
    } finally {
      setIsScanning(false);
    }
    
    return found;
  };

  // Check if a device exists at given IP
  const checkDeviceAtIP = async (ip) => {
    // The WebSocket answers faster, the info page knows the real name and type
    const wsCheck = await checkWebSocketAtIP(ip);
    const deviceInfo = await fetchDeviceInfo(ip);

    if (!deviceInfo) return wsCheck;
    return {
      id: deviceInfo.deviceId,
      name: deviceInfo.deviceName,
      ip: ip,
      type: deviceInfo.type || 'ESP32',
      wsPort: deviceInfo.wsPort || 81,
      requiresAuth: deviceInfo.requiresAuth !== false,
    };
  };

  const fetchDeviceInfo = async (ip) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 800);
    try {
      const response = await fetch(`http://${ip}/device-info`, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        },
      });
      if (!response.ok) return null;
      const deviceInfo = await response.json();
      return deviceInfo?.deviceId ? deviceInfo : null;
    } catch (error) {
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  // Check if WebSocket server exists at IP
  const checkWebSocketAtIP = (ip) => {
    return new Promise((resolve) => {
      try {
        const ws = new WebSocket(`ws://${ip}:81`);
        
        const timeout = setTimeout(() => {
          ws.close();
          resolve(null);
        }, 800);
        
        ws.onopen = () => {
          clearTimeout(timeout);
          ws.close();
          resolve({
            id: `ESP32-${ip.split('.').pop()}`,
            name: 'ESP32 Device',
            ip: ip,
            type: 'ESP32',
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

  // Connect to device with password (WiFi only)
  const connectToDevice = async (device, password, isAutoReconnect = false) => {
    const attempt = attemptRef.current + 1;
    attemptRef.current = attempt;
    clearTimeout(retryTimerRef.current);

    if (!isAutoReconnect) {
      setConnectionStatus('connecting');
    }

    let result = { socket: null, rejected: false };
    let tries = 0;
    const maxTries = 2;

    // Try WebSocket connection with authentication
    while (tries < maxTries && !result.socket && !result.rejected) {
      if (tries > 0) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      result = await attemptWebSocketConnection(device, password);
      tries++;

      // A newer connection or a disconnect replaced this attempt
      if (attempt !== attemptRef.current) {
        if (result.socket) result.socket.close();
        return false;
      }
    }

    if (result.socket) {
      const previousSocket = socketRef.current;
      socketRef.current = result.socket;
      lastReadingRef.current = Date.now();
      retryDelayRef.current = FIRST_RETRY_MS;
      if (previousSocket) previousSocket.close();

      setRealTimeData(null);
      setConnectionStatus('connected');
      await handleSuccessfulConnection({ ...device, password });
      return true;
    }

    setConnectionStatus(socketRef.current ? 'connected' : 'disconnected');
    if (isAutoReconnect && result.rejected) {
      lastDeviceRef.current = null; // The password changed, so trying again cannot work
    }
    if (lastDeviceRef.current && !socketRef.current) {
      scheduleReconnect();
    }
    return false;
  };

  const attemptWebSocketConnection = (device, password) => {
    return new Promise((resolve) => {
      let ws;
      try {
        ws = new WebSocket(`ws://${device.ip}:${device.wsPort || 81}`);
      } catch (error) {
        resolve({ socket: null, rejected: false });
        return;
      }

      const finish = (socket, rejected = false) => {
        clearTimeout(timeout);
        resolve({ socket, rejected });
      };

      const timeout = setTimeout(() => {
        ws.close();
        finish(null);
      }, 5000);

      let authSent = false;

      ws.onopen = () => {
        console.log('WebSocket opened, waiting for auth request...');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          // Handle auth request
          if (data.type === 'auth_required' && !authSent) {
            authSent = true;
            ws.send(JSON.stringify({ type: 'auth', password: password }));
          }

          // Handle auth response
          if (data.type === 'auth_success') {
            ws.onmessage = (message) => handleReading(ws, message);
            ws.onerror = () => handleConnectionLost(ws);
            ws.onclose = () => handleConnectionLost(ws);
            finish(ws);
          }

          if (data.type === 'auth_failed') {
            ws.close();
            finish(null, true);
          }
        } catch (error) {
          console.warn('Unreadable message from device');
        }
      };

      ws.onerror = () => finish(null);
      ws.onclose = () => finish(null);
    });
  };

  const handleReading = (socket, message) => {
    if (socketRef.current !== socket) return;
    try {
      const sensorData = JSON.parse(message.data);
      if (sensorData.type !== 'sensor_data') return;

      lastReadingRef.current = Date.now();
      setRealTimeData({
        deviceId: sensorData.deviceId,
        temperature: toReading(sensorData.temperature),
        humidity: toReading(sensorData.humidity),
        soil: toReading(sensorData.soil),
        timestamp: lastReadingRef.current
      });
    } catch (error) {
      console.warn('Unreadable sensor reading');
    }
  };

  const handleSuccessfulConnection = async (device) => {
    lastDeviceRef.current = device;
    setConnectedDevice(device);

    // Remove connected device from discovered devices
    setDiscoveredDevices(prev => prev.filter(d => !isSameDevice(d, device)));

    await AsyncStorage.setItem('lastConnectedDevice', JSON.stringify(device));

    // Read the saved list, because an automatic reconnect runs before the state is loaded
    const savedDevices = JSON.parse((await AsyncStorage.getItem('pairedDevices')) || '[]');
    const updatedPairedDevices = [...savedDevices.filter(d => !isSameDevice(d, device)), device];
    setPairedDevices(updatedPairedDevices);
    await AsyncStorage.setItem('pairedDevices', JSON.stringify(updatedPairedDevices));
  };

  const disconnectDevice = async () => {
    attemptRef.current += 1;
    clearTimeout(retryTimerRef.current);
    lastDeviceRef.current = null;
    const socket = socketRef.current;
    socketRef.current = null;
    if (socket) socket.close();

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