// context/NotificationsContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { Platform, Dimensions, StatusBar } from 'react-native';
import { isIOS, isAndroid, fontSizes, spacing, moderateScale, verticalScale } from '../utils/responsive';

const NotificationsContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationsProvider');
  }
  return context;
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

  // ENHANCED TOAST CONFIGURATION WITH LARGER SIZES
  const getToastConfig = () => {
    const baseConfig = {
      position: 'top',
      visibilityTime: 5000, // Increased from 4000
      autoHide: true,
      onPress: () => Toast.hide(),
    };

    if (isIOS) {
      return {
        ...baseConfig,
        topOffset: verticalScale(70), // Increased and made responsive
        text1Style: {
          fontSize: fontSizes.xlarge, // Much larger font for iPhone
          fontWeight: '700', // Bolder
          color: '#2E2E2E',
          lineHeight: moderateScale(24),
        },
        text2Style: {
          fontSize: fontSizes.large, // Larger secondary text
          fontWeight: '500',
          color: '#666',
          lineHeight: moderateScale(20),
        },
        style: {
          minHeight: verticalScale(80), // Taller toast
          paddingHorizontal: spacing.medium,
          borderLeftWidth: moderateScale(4),
          borderLeftColor: '#47C14B',
          backgroundColor: 'white',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          elevation: 8,
        },
      };
    } else {
      // Android specific styling
      return {
        ...baseConfig,
        topOffset: StatusBar.currentHeight + verticalScale(15),
        text1Style: {
          fontSize: fontSizes.xlarge,
          fontWeight: '700',
          color: '#2E2E2E',
          lineHeight: moderateScale(24),
        },
        text2Style: {
          fontSize: fontSizes.large,
          fontWeight: '500',
          color: '#666',
          lineHeight: moderateScale(20),
        },
        style: {
          minHeight: verticalScale(80),
          paddingHorizontal: spacing.medium,
          borderLeftWidth: moderateScale(4),
          borderLeftColor: '#47C14B',
          backgroundColor: 'white',
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
        },
      };
    }
  };

  const addNotification = (title, message, type = 'info', showPopup = true) => {
    const newNotification = {
      id: Date.now().toString(),
      title,
      message,
      type,
      read: false,
      timestamp: new Date(),
    };

    setNotifications(prev => [newNotification, ...prev]);

    if (showPopup) {
      const toastType = type === 'alert' ? 'error' : type === 'warning' ? 'error' : 'success';
      const toastConfig = getToastConfig();
      
      // Set border color based on type
      let borderColor = '#47C14B'; // default green
      if (type === 'alert' || type === 'warning') {
        borderColor = '#FF5252'; // red for alerts
      }
      
      Toast.show({
        type: toastType,
        text1: title,
        text2: message,
        ...toastConfig,
        style: {
          ...toastConfig.style,
          borderLeftColor: borderColor,
        },
      });
    }

    console.log('REAL-TIME NOTIFICATION:', { title, message, type });
  };

  // ... rest of your existing functions (addCropScheduleNotification, addWeatherAlert, etc.)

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
      <Toast />
    </NotificationsContext.Provider>
  );
};