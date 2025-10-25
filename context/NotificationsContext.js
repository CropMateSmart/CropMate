// context/NotificationsContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import Toast from 'react-native-toast-message';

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
    // Calculate unread count
    const count = notifications.filter(notification => !notification.read).length;
    setUnreadCount(count);
  }, [notifications]);

  // ENHANCED NOTIFICATION WITH TOAST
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

    // SHOW TOAST NOTIFICATION (top of screen)
    if (showPopup) {
      const toastType = type === 'alert' ? 'error' : 'success';
      
      Toast.show({
        type: toastType,
        position: 'top',
        text1: title,
        text2: message,
        visibilityTime: 4000,
        autoHide: true,
        topOffset: 60, // Below status bar
        onPress: () => Toast.hide(),
      });
    }

    console.log('REAL-TIME NOTIFICATION:', { title, message, type });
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
      {/* Toast Component - Renders at the root level */}
      <Toast />
    </NotificationsContext.Provider>
  );
};