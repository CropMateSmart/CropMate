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
      label: 'Early Stage',
      value: stats?.earlyStage || 0,
      icon: 'seed',
      color: '#F59E0B'
    },
    {
      label: 'Late Stage',
      value: stats?.lateStage || 0,
      icon: 'flower',
      color: '#3B82F6'
    },
    {
      label: 'Total Area',
      value: `${stats?.totalArea || 0} ha`,
      icon: 'texture-box',
      color: '#8B5CF6'
    },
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
    fontSize: 16,
    fontWeight: '700',
    color: '#2E2E2E',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#7B7B7B',
    textAlign: 'center',
  },
});

export default CropStats;