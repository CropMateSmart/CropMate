// screens/Home/HomeScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
  Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useNotifications } from '../../context/NotificationsContext';
import DeviceCard from './components/DeviceCard';
import QuickInsightCard from './components/QuickInsightCard';
import WeatherWidget from './components/WeatherWidget';
import CropMateLogo from '../../assets/Images/Logo_c.png';


const { width: screenWidth } = Dimensions.get('window');

const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { unreadCount } = useNotifications();
  const [refreshing, setRefreshing] = useState(false);
  const [deviceData, setDeviceData] = useState({
    device_id: "esp32-farm-001",
    ts: Date.now() / 1000,
    soil_moisture_pct: 28.5,
    air_temp_c: 24.4,
    air_humidity_pct: 62.1,
    battery_v: 3.86,
    firmware_version: "v0.1.2"
  });
  const [connectedDevices, setConnectedDevices] = useState(1);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    // Simulate data refresh
    setTimeout(() => {
      setDeviceData({
        ...deviceData,
        soil_moisture_pct: 25 + Math.random() * 10,
        air_temp_c: 22 + Math.random() * 5,
        air_humidity_pct: 55 + Math.random() * 15,
      });
      setRefreshing(false);
    }, 2000);
  }, [deviceData]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Top Gradient Overlay */}
      <LinearGradient
        colors={['rgba(36, 240, 43, 0.29)', 'transparent']}
        style={[styles.gradientOverlay, { height: insets.top + 120 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            {/* CropMate Logo Icon */}
            <View style={styles.logoIcon}>
              <MaterialCommunityIcons name="leaf" size={20} color="#2E7D32" />
              <MaterialCommunityIcons 
                name="sprout-outline" 
                size={12} 
                color="#4CAF50" 
                style={styles.sproutIcon}
              />
            </View>
            
            {/* App Name with Gradient Effect */}
            <View style={styles.appNameContainer}>
              <Text style={styles.appName}>
                <Text style={styles.cropText}>Crop</Text>
                <Text style={styles.mateText}>Mate</Text>
              </Text>
              <View style={styles.tagline}>
                <Text style={styles.taglineText}>Smart Farming</Text>
              </View>
            </View>
          </View>
          {/* <Text style={styles.welcomeText}>Divin Mathem's, Farmer</Text> */}
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="calendar-outline" size={24} color="#2E2E2E" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerIcon}
            onPress={() => navigation.navigate('Notifications')}
          >
            <View>
              <Ionicons name="notifications-outline" size={24} color="#2E2E2E" />
              {unreadCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.badgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#47C14B']}
            tintColor="#47C14B"
          />
        }
      >
        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('Weather')}
          >
            <View style={styles.actionIconContainer}>
              <MaterialCommunityIcons name="weather-partly-cloudy" size={28} color="#47C14B" />
            </View>
            <Text style={styles.actionText}>Weather</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Schedule')}>
            <View style={styles.actionIconContainer}>
              <MaterialCommunityIcons name="calendar-check" size={28} color="#47C14B" />
            </View>
            <Text style={styles.actionText}>Schedule</Text>
          </TouchableOpacity>
          
        <TouchableOpacity 
         style={styles.actionCard}
         onPress={() => navigation.navigate('MyCrops')}
        >
        <View style={styles.actionIconContainer}>
        <MaterialCommunityIcons name="sprout" size={28} color="#47C14B" />
        </View>
        <Text style={styles.actionText}>My Crops</Text>
        </TouchableOpacity>
          
         {/* UPDATED ALERT BUTTON */}
  <TouchableOpacity 
    style={styles.actionCard}
    onPress={() => navigation.navigate('Alerts')} // ← ADDED NAVIGATION
  >
    <View style={styles.actionIconContainer}>
      <MaterialCommunityIcons name="alert-circle-outline" size={28} color="#47C14B" />
      {/* ADDED BADGE */}
      {unreadCount > 0 && (
        <View style={styles.alertBadge}>
          <Text style={styles.alertBadgeText}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </Text>
        </View>
      )}
    </View>
    <Text style={styles.actionText}>Alerts</Text>
  </TouchableOpacity>
</View>
        {/* Weather Widget */}
        <WeatherWidget />

        {/* Connected Device Card */}
        {deviceData && (
          <DeviceCard data={deviceData} connectedDevices={connectedDevices} />
        )}

        {/* Quick Insights */}
        <Text style={styles.sectionTitle}>Today's Insights</Text>
        <QuickInsightCard
          title="Optimal Planting Window"
          description="Next 3 days are ideal for planting tomatoes based on weather forecast"
          icon="leaf"
          color="#4CAF50"
        />
        
        <QuickInsightCard
          title="Irrigation Needed"
          description="Field A requires watering - soil moisture below 20%"
          icon="water"
          color="#FF9800"
          actionText="View Details"
        />

        {/* Bottom spacing for tab bar */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EE',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingBottom: 12,
    zIndex: 1,
  },
  headerLeft: {
    flex: 1,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: -6,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
    marginBottom: 20,
  },
  logo:{
    width: '100%',
    height: '100%'
  },
  appNameContainer: {
    flexDirection: 'column',
  },
  appName: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  cropText: {
    color: 'black',
    fontWeight: '800',
  },
  mateText: {
    color: '#4CAF50',
    fontWeight: '700',
  },
  tagline: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  taglineText: {
    fontSize: 9,
    color: '#2E7D32',
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FF5252',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    marginTop: -5,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#c1e6d03a',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  actionText: {
    fontSize: 12,
    color: '#9B9B9B',
    textAlign: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2E2E2E',
    marginTop: 20,
    marginBottom: 12,
  },
  alertBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF5252',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F7F4EE',
  },
  alertBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default HomeScreen;