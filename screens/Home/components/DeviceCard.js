// screens/Home/components/DeviceCard.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const DeviceCard = ({ data, connectedDevices }) => {
  const getMoistureStatus = (value) => {
    if (value < 20) return { status: 'Low', color: '#F44336', icon: 'water-off' };
    if (value < 40) return { status: 'Moderate', color: '#FF9800', icon: 'water' };
    return { status: 'Good', color: '#4CAF50', icon: 'water' };
  };

  const moistureStatus = getMoistureStatus(data.soil_moisture_pct);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Connected Device</Text>
        <View style={styles.connectionStatus}>
          <Ionicons name="wifi" size={16} color="#4CAF50" />
          <Text style={styles.connectedText}>
            {connectedDevices} device{connectedDevices !== 1 ? 's' : ''} connected
          </Text>
        </View>
      </View>

      <View style={styles.deviceInfo}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Ionicons name="thermometer" size={20} color="#FF5722" />
            <Text style={styles.infoValue}>{data.air_temp_c}°C</Text>
            <Text style={styles.infoLabel}>Temperature</Text>
          </View>
          
          <View style={styles.infoItem}>
            <Ionicons name={moistureStatus.icon} size={20} color={moistureStatus.color} />
            <Text style={[styles.infoValue, { color: moistureStatus.color }]}>
              {data.soil_moisture_pct}%
            </Text>
            <Text style={styles.infoLabel}>Soil Moisture</Text>
          </View>
          
          <View style={styles.infoItem}>
            <Ionicons name="cloud" size={20} color="#03A9F4" />
            <Text style={styles.infoValue}>{data.air_humidity_pct}%</Text>
            <Text style={styles.infoLabel}>Humidity</Text>
          </View>
        </View>
        
        <View style={styles.additionalInfo}>
          <Text style={styles.deviceId}>Device: {data.device_id}</Text>
          <Text style={styles.batteryInfo}>
            <Ionicons name="battery-half" size={14} color="#4CAF50" />
            {data.battery_v}V
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 0,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E7D32',
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectedText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#4CAF50',
  },
  deviceInfo: {
    // Content styles
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoItem: {
    alignItems: 'center',
    flex: 1,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
    color: '#37474F',
  },
  infoLabel: {
    fontSize: 12,
    color: '#78909C',
    marginTop: 2,
  },
  additionalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  deviceId: {
    fontSize: 12,
    color: '#78909C',
  },
  batteryInfo: {
    fontSize: 12,
    color: '#78909C',
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default DeviceCard;