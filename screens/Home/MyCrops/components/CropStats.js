// screens/MyCrops/components/CropStats.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const CropStats = ({ stats }) => {
  const statItems = [
    {
      label: 'Total Crops',
      value: stats?.total || 0,
      icon: 'sprout',
      color: '#4CAF50'
    },
    {
      label: 'Healthy',
      value: stats?.healthy || 0,
      icon: 'check-circle',
      color: '#8BC34A'
    },
    {
      label: 'Needs Care',
      value: stats?.needsCare || 0,
      icon: 'alert-circle',
      color: '#FF9800'
    },
    {
      label: 'Ready to Harvest',
      value: stats?.readyToHarvest || 0,
      icon: 'calendar-check',
      color: '#2196F3'
    }
  ];

  return (
    <View style={styles.container}>
      {statItems.map((item) => (
        <View key={item.label} style={styles.statCard}>
          <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
            <MaterialCommunityIcons name={item.icon} size={20} color={item.color} />
          </View>
          <Text style={styles.statValue}>{item.value}</Text>
          <Text style={styles.statLabel}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2E2E2E',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#7B7B7B',
    textAlign: 'center',
  },
});

export default CropStats; // Make sure this is default export