// screens/Home/components/WeatherWidget.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const WeatherWidget = () => {
  return (
    <LinearGradient
      colors={['rgba(142, 224, 126, 0.08)', 'rgba(71, 193, 75, 0.04)']}
      style={styles.weatherCard}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.weatherHeader}>
        <View style={styles.weatherLeft}>
          <Text style={styles.temperature}>26°C</Text>
          <Text style={styles.weatherCondition}>Partly Cloudy</Text>
          <Text style={styles.location}>Benoni, Gauteng</Text>
        </View>
        <View style={styles.weatherIcon}>
          <MaterialCommunityIcons name="weather-partly-cloudy" size={64} color="#47C14B" />
        </View>
      </View>
      
      <View style={styles.weatherDetails}>
        <View style={styles.weatherDetail}>
          <MaterialCommunityIcons name="water-percent" size={20} color="#9B9B9B" />
          <Text style={styles.detailValue}>65%</Text>
          <Text style={styles.detailLabel}>Humidity</Text>
        </View>
        
        <View style={styles.weatherDetail}>
          <MaterialCommunityIcons name="weather-windy" size={20} color="#9B9B9B" />
          <Text style={styles.detailValue}>12 km/h</Text>
          <Text style={styles.detailLabel}>Wind</Text>
        </View>
        
        <View style={styles.weatherDetail}>
          <MaterialCommunityIcons name="weather-rainy" size={20} color="#9B9B9B" />
          <Text style={styles.detailValue}>30%</Text>
          <Text style={styles.detailLabel}>Rain</Text>
        </View>
        
        <View style={styles.weatherDetail}>
          <MaterialCommunityIcons name="white-balance-sunny" size={20} color="#9B9B9B" />
          <Text style={styles.detailValue}>High</Text>
          <Text style={styles.detailLabel}>UV Index</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  weatherCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 26,
    backgroundColor: 'aliceblue',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  weatherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  weatherLeft: {
    flex: 1,
  },
  temperature: {
    fontSize: 36,
    fontWeight: '700',
    color: '#2E2E2E',
  },
  weatherCondition: {
    fontSize: 16,
    color: '#47C14B',
    fontWeight: '500',
    marginTop: 2,
  },
  location: {
    fontSize: 12,
    color: '#9B9B9B',
    marginTop: 4,
  },
  weatherIcon: {
    opacity: 0.8,
  },
  weatherDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(155, 155, 155, 0.15)',
  },
  weatherDetail: {
    alignItems: 'center',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E2E2E',
    marginTop: 4,
  },
  detailLabel: {
    fontSize: 10,
    color: '#9B9B9B',
    marginTop: 2,
  },
});

export default WeatherWidget;