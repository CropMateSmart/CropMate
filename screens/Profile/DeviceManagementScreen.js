import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useDevice } from '../../context/DeviceContext';

const DeviceManagementScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    connectedDevice,
    pairedDevices,
    connectionStatus,
    connectToDevice,
    disconnectDevice,
    removePairedDevice,
  } = useDevice();

  const [newDeviceIp, setNewDeviceIp] = useState('');
  const [newDeviceName, setNewDeviceName] = useState('ESP32 Device');
  const [isConnecting, setIsConnecting] = useState(false);

  const validateIpAddress = (ip) => {
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(ip)) return false;
    
    const parts = ip.split('.');
    return parts.every(part => {
      const num = parseInt(part, 10);
      return num >= 0 && num <= 255;
    });
  };

  const handleConnectDevice = () => {
    if (!validateIpAddress(newDeviceIp)) {
      Alert.alert('Invalid IP', 'Please enter a valid IP address (e.g., 192.168.1.100)');
      return;
    }

    if (!newDeviceName.trim()) {
      Alert.alert('Invalid Name', 'Please enter a device name');
      return;
    }

    const newDevice = {
      id: `esp32-${Date.now()}`,
      name: newDeviceName.trim(),
      ip: newDeviceIp.trim(),
      type: 'ESP32',
    };

    connectWithAlert(newDevice);
  };

  const connectWithAlert = async (device) => {
    Alert.alert(
      'Connect Device',
      `Connect to ${device.name} at ${device.ip}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Connect',
          onPress: async () => {
            setIsConnecting(true);
            const success = await connectToDevice(device);
            setIsConnecting(false);
            
            if (success) {
              Alert.alert('Success', `Connected to ${device.name}`);
              setNewDeviceIp('');
              setNewDeviceName('ESP32 Device');
            } else {
              Alert.alert(
                'Connection Failed', 
                'Could not connect to the device. Please check:\n• IP address\n• Device power\n• Network connection'
              );
            }
          },
        },
      ]
    );
  };

  const handleDisconnect = (device) => {
    Alert.alert(
      'Disconnect Device',
      `Disconnect from ${device.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Disconnect', 
          style: 'destructive',
          onPress: () => disconnectDevice()
        },
      ]
    );
  };

  const handleRemoveDevice = (device) => {
    Alert.alert(
      'Remove Device',
      `Remove ${device.name} from your paired devices?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => removePairedDevice(device.id)
        },
      ]
    );
  };

  const handleQuickConnect = (device) => {
    connectWithAlert(device);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Devices</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Add New Device Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add New Device</Text>
          <View style={styles.addDeviceCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Device Name</Text>
              <TextInput
                style={styles.textInput}
                value={newDeviceName}
                onChangeText={setNewDeviceName}
                placeholder="Enter device name"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>IP Address</Text>
              <TextInput
                style={styles.textInput}
                value={newDeviceIp}
                onChangeText={setNewDeviceIp}
                placeholder="192.168.1.100"
                placeholderTextColor="#9B9B9B"
                keyboardType="numbers-and-punctuation"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <TouchableOpacity 
              style={[
                styles.connectButton,
                (!newDeviceIp || !newDeviceName.trim()) && styles.connectButtonDisabled
              ]}
              onPress={handleConnectDevice}
              disabled={!newDeviceIp || !newDeviceName.trim() || isConnecting}
            >
              {isConnecting ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <>
                  <Ionicons name="add" size={20} color="white" />
                  <Text style={styles.connectButtonText}>Connect Device</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.helpText}>
              <Ionicons name="information-circle-outline" size={16} color="#47C14B" />
              <Text style={styles.helpTextContent}>
                Make sure your ESP32 device is connected to the same Wi-Fi network and enter its local IP address.
              </Text>
            </View>
          </View>
        </View>

        {/* Currently Connected Device */}
        {connectedDevice && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Currently Connected</Text>
            <View style={styles.connectedDeviceCard}>
              <View style={styles.deviceHeader}>
                <View style={styles.deviceInfo}>
                  <Ionicons name="hardware-chip" size={24} color="#47C14B" />
                  <View style={styles.deviceText}>
                    <Text style={styles.deviceName}>{connectedDevice.name}</Text>
                    <Text style={styles.deviceStatus}>
                      {connectionStatus === 'connected' ? 'Connected' : 'Connecting...'}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.disconnectButton}
                  onPress={() => handleDisconnect(connectedDevice)}
                >
                  <Ionicons name="power" size={18} color="#FF6B6B" />
                </TouchableOpacity>
              </View>
              <View style={styles.deviceDetails}>
                <Text style={styles.deviceDetail}>IP: {connectedDevice.ip}</Text>
                <Text style={styles.deviceDetail}>Type: {connectedDevice.type}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Paired Devices */}
        {pairedDevices.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Paired Devices</Text>
            {pairedDevices.map((device) => (
              <View 
                key={device.id} 
                style={[
                  styles.pairedDeviceCard,
                  connectedDevice?.id === device.id && styles.currentDeviceCard
                ]}
              >
                <View style={styles.deviceInfo}>
                  <Ionicons 
                    name="hardware-chip-outline" 
                    size={20} 
                    color={connectedDevice?.id === device.id ? '#47C14B' : '#9B9B9B'} 
                  />
                  <View style={styles.deviceText}>
                    <Text style={styles.pairedDeviceName}>{device.name}</Text>
                    <Text style={styles.pairedDeviceIp}>{device.ip}</Text>
                  </View>
                </View>
                
                <View style={styles.deviceActions}>
                  {connectedDevice?.id !== device.id && (
                    <TouchableOpacity 
                      style={styles.connectButtonSmall}
                      onPress={() => handleQuickConnect(device)}
                    >
                      <Ionicons name="flash" size={16} color="#47C14B" />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity 
                    style={styles.removeButton}
                    onPress={() => handleRemoveDevice(device)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Empty State for No Paired Devices */}
        {pairedDevices.length === 0 && !connectedDevice && (
          <View style={styles.emptyState}>
            <Ionicons name="hardware-chip-outline" size={64} color="#E0E0E0" />
            <Text style={styles.emptyStateTitle}>No Devices Paired</Text>
            <Text style={styles.emptyStateDescription}>
              Connect your first IoT device to start monitoring your farm in real-time
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  headerPlaceholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  addDeviceCard: {
    backgroundColor: '#F8FAF8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#47C14B',
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 12,
  },
  connectButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  connectButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  helpText: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
    padding: 12,
    borderRadius: 8,
  },
  helpTextContent: {
    fontSize: 12,
    color: '#47C14B',
    marginLeft: 8,
    flex: 1,
    lineHeight: 16,
  },
  connectedDeviceCard: {
    backgroundColor: '#F8FAF8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#47C14B',
  },
  deviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceText: {
    marginLeft: 12,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  deviceStatus: {
    fontSize: 14,
    color: '#47C14B',
    marginTop: 2,
  },
  disconnectButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  deviceDetail: {
    fontSize: 12,
    color: '#9B9B9B',
  },
  pairedDeviceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  currentDeviceCard: {
    borderColor: '#47C14B',
  },
  pairedDeviceName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  pairedDeviceIp: {
    fontSize: 12,
    color: '#9B9B9B',
    marginTop: 2,
  },
  deviceActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  connectButtonSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#9B9B9B',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#9B9B9B',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default DeviceManagementScreen;