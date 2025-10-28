import React, { createContext, useState, useContext, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { Platform, Dimensions, StatusBar, View, Text, Image } from 'react-native';
import { isIOS, isAndroid, fontSizes, spacing, moderateScale, verticalScale } from '../utils/responsive';
import CropMateLogo from '../assets/Images/Logo_c.png';

const NotificationsContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
};

// Custom Toast Config - Define this outside the component
const toastConfig = {
  success: ({ text1, text2 }) => (
    <View style={[
      styles.toastContainer,
      styles.successToast
    ]}>
      <View style={styles.toastHeader}>
        <Image 
          source={CropMateLogo} 
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.toastTitle}>{text1}</Text>
      </View>
      <Text style={styles.toastMessage}>{text2}</Text>
    </View>
  ),
  
  error: ({ text1, text2 }) => (
    <View style={[
      styles.toastContainer,
      styles.errorToast
    ]}>
      <View style={styles.toastHeader}>
        <Image 
          source={CropMateLogo} 
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.toastTitle}>{text1}</Text>
      </View>
      <Text style={styles.toastMessage}>{text2}</Text>
    </View>
  ),
  
  info: ({ text1, text2 }) => (
    <View style={[
      styles.toastContainer,
      styles.infoToast
    ]}>
      <View style={styles.toastHeader}>
        <Image 
          source={CropMateLogo} 
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.toastTitle}>{text1}</Text>
      </View>
      <Text style={styles.toastMessage}>{text2}</Text>
    </View>
  ),
};

const styles = {
  toastContainer: {
    minHeight: verticalScale(100),
    width: '95%',
    backgroundColor: 'white',
    borderRadius: moderateScale(16),
    padding: spacing.medium,
    marginHorizontal: spacing.small,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
    borderLeftWidth: moderateScale(6),
  },
  successToast: {
    borderLeftColor: '#47C14B',
  },
  errorToast: {
    borderLeftColor: '#FF5252',
  },
  infoToast: {
    borderLeftColor: '#47c14b',
  },
  toastHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.small,
  },
  logo: {
    width: moderateScale(32),
    height: moderateScale(32),
    marginRight: spacing.small,
    borderRadius: moderateScale(6),
  },
  toastTitle: {
    fontSize: fontSizes.xlarge,
    fontWeight: '700',
    color: '#2E2E2E',
    flex: 1,
  },
  toastMessage: {
    fontSize: fontSizes.large,
    color: '#666',
    lineHeight: moderateScale(22),
  },
};

export const NotificationsProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([
    {
      id: '1',
      title: 'Irrigation Alert',
      message: 'Field A soil moisture is below optimal level (15%)',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      type: 'alert',
      read: false,
    },
    {
      id: '2',
      title: 'Weather Update',
      message: 'Rain expected in your area tomorrow. Consider adjusting irrigation schedule.',
      timestamp: new Date(Date.now() - 1000 * 60 * 120),
      type: 'info',
      read: false,
    }
  ]);

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const count = notifications.filter(notification => !notification.read).length;
    setUnreadCount(count);
  }, [notifications]);

  // Clean up toast on unmount
  useEffect(() => {
    return () => {
      Toast.hide();
    };
  }, []);

  const getToastPosition = () => {
    const baseConfig = {
      position: 'top',
      visibilityTime: 6000,
      autoHide: true,
    };

    if (isIOS) {
      return {
        ...baseConfig,
        topOffset: verticalScale(80),
      };
    } else {
      return {
        ...baseConfig,
        topOffset: StatusBar.currentHeight + verticalScale(20),
      };
    }
  };

  const addNotification = (title, message, type = 'info', showPopup = true) => {
    console.log('DEBUG: addNotification called with:', { title, message, type, showPopup });
    
    // Create a more unique ID to prevent duplicates
    const uniqueId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const newNotification = {
      id: uniqueId,
      title,
      message,
      type,
      read: false,
      timestamp: new Date(),
    };

    // Prevent duplicates by checking existing notifications FIRST
    setNotifications(prev => {
      // Check if identical notification already exists in the last 5 seconds
      const isDuplicate = prev.some(notif => 
        notif.title === title && 
        notif.message === message && 
        (Date.now() - notif.timestamp.getTime()) < 5000 // 5 second window
      );
      
      if (isDuplicate) {
        console.log('DEBUG: Duplicate notification prevented');
        return prev;
      }
      
      // Only show toast if not a duplicate
      if (showPopup) {
        console.log('DEBUG: Showing toast notification');
        
        let toastType = 'info';
        if (type === 'alert' || type === 'warning') {
          toastType = 'error';
        } else if (type === 'success') {
          toastType = 'success';
        }

        const toastPosition = getToastPosition();
        
        // Use setTimeout to ensure this runs after state update
        setTimeout(() => {
          Toast.show({
            type: toastType,
            text1: title,
            text2: message,
            ...toastPosition,
          });
        }, 100);
      }

      return [newNotification, ...prev];
    });

    console.log('REAL-TIME NOTIFICATION:', { title, message, type, id: uniqueId });
  };

  const markAsRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const deleteNotification = (notificationId) => {
    setNotifications(prev =>
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  // SPECIAL FUNCTION FOR CROP SCHEDULING
  const addCropScheduleNotification = (cropName, date, action = 'scheduled', activityType = 'planting') => {
    const actions = {
      'scheduled': 'scheduled for',
      'updated': 'updated for', 
      'deleted': 'deleted for'
    };
    
    const activityNames = {
      'planting': 'planting',
      'irrigation': 'irrigation',
      'fertilizing': 'fertilizing',
      'harvesting': 'harvesting',
      'pruning': 'pruning',
      'spraying': 'spraying'
    };

    const displayActivity = activityNames[activityType] || activityType;

    addNotification(
      '🌱 Farm Activity Scheduled',
      `${cropName} ${displayActivity} ${actions[action]} ${new Date(date).toLocaleDateString()}`,
      'info',
      true
    );
  };

  // SPECIAL FUNCTION FOR WEATHER ALERTS
  const addWeatherAlert = (message, severity = 'warning') => {
    addNotification(
      '🌧️ Weather Alert',
      message,
      severity,
      true
    );
  };

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification,
    addCropScheduleNotification,
    addWeatherAlert
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
      {/* Single Toast component with custom config */}
      <Toast config={toastConfig} />
    </NotificationsContext.Provider>
  );
};