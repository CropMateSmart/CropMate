// screens/Home/alerts/AlertsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  RefreshControl,
  Animated
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useNotifications } from '../../../context/NotificationsContext';

const AlertsScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { addNotification, unreadCount } = useNotifications();
  const [refreshing, setRefreshing] = useState(false);
  const [criticalAlerts, setCriticalAlerts] = useState([]);
  const [fadeAnim] = useState(new Animated.Value(0));

  // Simulate critical farm monitoring
  const checkCriticalConditions = () => {
    const alerts = [];
    
    // Random critical events (in real app, this would come from sensors/backend)
    const randomEvents = [
      {
        type: 'device_failure',
        title: '🚨 Device Offline',
        message: 'Soil moisture sensor in Field A has been offline for 2 hours',
        severity: 'critical',
        time: '10 minutes ago',
        action: 'Check Device'
      },
      {
        type: 'extreme_weather',
        title: '🌪️ Extreme Weather Alert',
        message: 'Severe storm warning in your area. Secure equipment immediately.',
        severity: 'critical', 
        time: '25 minutes ago',
        action: 'View Details'
      },
      {
        type: 'irrigation_failure',
        title: '💧 Irrigation System Down',
        message: 'Main irrigation pump has stopped working. Crops at risk.',
        severity: 'high',
        time: '1 hour ago',
        action: 'Fix Now'
      },
      {
        type: 'pest_alert',
        title: '🐛 Pest Infestation Detected',
        message: 'Unusual insect activity detected in Field B. Immediate action required.',
        severity: 'high',
        time: '2 hours ago',
        action: 'Treat Area'
      },
      {
        type: 'water_shortage',
        title: '🚱 Water Reservoir Low',
        message: 'Main water reservoir at 15% capacity. Refill needed.',
        severity: 'medium',
        time: '3 hours ago',
        action: 'Schedule Refill'
      }
    ];

    // Show 1-3 random critical alerts
    const alertCount = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < alertCount; i++) {
      const randomAlert = randomEvents[Math.floor(Math.random() * randomEvents.length)];
      if (!alerts.find(alert => alert.type === randomAlert.type)) {
        alerts.push(randomAlert);
      }
    }

    return alerts;
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    
    // Simulate checking for critical alerts
    setTimeout(() => {
      const newAlerts = checkCriticalConditions();
      setCriticalAlerts(newAlerts);
      setRefreshing(false);

      // Create notifications for new critical alerts
      newAlerts.forEach(alert => {
        if (alert.severity === 'critical') {
          addNotification(alert.title, alert.message, 'alert', true);
        }
      });

      // Animate when new alerts come in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();

    }, 1500);
  }, [addNotification, fadeAnim]);

  const getSeverityColor = (severity) => {
    const colors = {
      'critical': '#FF5252',
      'high': '#FF9800', 
      'medium': '#FFC107',
      'low': '#4CAF50'
    };
    return colors[severity] || '#666';
  };

  const getSeverityIcon = (severity) => {
    const icons = {
      'critical': 'alert-circle',
      'high': 'alert',
      'medium': 'information-outline',
      'low': 'check-circle-outline'
    };
    return icons[severity] || 'information-outline';
  };

  const handleAlertAction = (alert) => {
    // In a real app, this would take specific actions
    addNotification('Action Taken', `You addressed: ${alert.title}`, 'info', true);
  };

  useEffect(() => {
    // Load initial alerts when screen opens
    const initialAlerts = checkCriticalConditions();
    setCriticalAlerts(initialAlerts);
    
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Emergency Red Gradient for critical alerts */}
      <LinearGradient
        colors={['rgba(255, 82, 82, 0.1)', 'transparent']}
        style={[styles.gradientHeader, { height: insets.top + 160 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#2E2E2E" />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Emergency Alerts</Text>
          <Text style={styles.headerSubtitle}>Critical farm conditions</Text>
        </View>

        <View style={styles.headerRight}>
          {criticalAlerts.length > 0 && (
            <View style={styles.alertCountBadge}>
              <Text style={styles.alertCountText}>{criticalAlerts.length}</Text>
            </View>
          )}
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
            colors={['#FF5252']}
            tintColor="#FF5252"
          />
        }
      >
        {/* Emergency Alert Summary */}
        <View style={styles.summaryCard}>
          <MaterialCommunityIcons name="shield-alert" size={32} color="#FF5252" />
          <View style={styles.summaryContent}>
            <Text style={styles.summaryTitle}>Farm Status Monitor</Text>
            <Text style={styles.summaryText}>
              {criticalAlerts.length === 0 
                ? 'All systems operational ✅' 
                : `${criticalAlerts.length} critical issue${criticalAlerts.length > 1 ? 's' : ''} require attention`
              }
            </Text>
          </View>
        </View>

        {/* Critical Alerts List */}
        {criticalAlerts.length === 0 ? (
          <View style={styles.noAlertsContainer}>
            <MaterialCommunityIcons name="check-circle-outline" size={64} color="#4CAF50" />
            <Text style={styles.noAlertsTitle}>No Critical Alerts</Text>
            <Text style={styles.noAlertsText}>
              All farm systems are running normally. Pull down to check for new alerts.
            </Text>
          </View>
        ) : (
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.alertsSectionTitle}>Active Alerts</Text>
            {criticalAlerts.map((alert, index) => (
              <View key={index} style={styles.alertCard}>
                <View style={[styles.severityIndicator, { backgroundColor: getSeverityColor(alert.severity) }]} />
                
                <View style={styles.alertContent}>
                  <View style={styles.alertHeader}>
                    <MaterialCommunityIcons 
                      name={getSeverityIcon(alert.severity)} 
                      size={20} 
                      color={getSeverityColor(alert.severity)} 
                    />
                    <Text style={[styles.alertTitle, { color: getSeverityColor(alert.severity) }]}>
                      {alert.title}
                    </Text>
                    <Text style={styles.alertTime}>{alert.time}</Text>
                  </View>
                  
                  <Text style={styles.alertMessage}>{alert.message}</Text>
                  
                  <TouchableOpacity 
                    style={[styles.actionButton, { backgroundColor: getSeverityColor(alert.severity) }]}
                    onPress={() => handleAlertAction(alert)}
                  >
                    <Text style={styles.actionButtonText}>{alert.action}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActionsCard}>
          <Text style={styles.quickActionsTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity style={styles.quickAction}>
              <MaterialCommunityIcons name="cog" size={24} color="#666" />
              <Text style={styles.quickActionText}>System Settings</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickAction}>
              <MaterialCommunityIcons name="tools" size={24} color="#666" />
              <Text style={styles.quickActionText}>Maintenance</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickAction}>
              <MaterialCommunityIcons name="phone" size={24} color="#666" />
              <Text style={styles.quickActionText}>Emergency Contact</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom spacing */}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EE',
  },
  gradientHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
    zIndex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2E2E2E',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  headerRight: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCountBadge: {
    backgroundColor: '#FF5252',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCountText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  summaryContent: {
    flex: 1,
    marginLeft: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 14,
    color: '#666',
  },
  noAlertsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  noAlertsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4CAF50',
    marginTop: 16,
    marginBottom: 8,
  },
  noAlertsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  alertsSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 12,
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  severityIndicator: {
    width: 6,
    backgroundColor: '#FF5252',
  },
  alertContent: {
    flex: 1,
    padding: 16,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginLeft: 8,
  },
  alertTime: {
    fontSize: 12,
    color: '#999',
  },
  alertMessage: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  quickActionsCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  quickActionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
    padding: 12,
  },
  quickActionText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default AlertsScreen;