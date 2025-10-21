// context/NotificationsContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import { Alert } from 'react-native';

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
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      type: 'alert',
      read: false,
    },
    {
      id: '2',
      title: 'Weather Update',
      message: 'Rain expected in your area tomorrow. Consider adjusting irrigation schedule.',
      timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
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

  // SIMPLE NOTIFICATION WITH POP-UP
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

    // SHOW POP-UP ALERT
    if (showPopup) {
      Alert.alert(
        `🔔 ${title}`,
        message,
        [{ text: 'OK' }]
      );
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
   // Map activity types to display names
  const activityNames = {
    'planting': 'planting',
    'irrigation': 'irrigation',
    'fertilizing': 'fertilizing',
    'harvesting': 'harvesting',
    'pruning': 'pruning',
    'spraying': 'spraying'
    // Add more as needed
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
      true // Show pop-up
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
    addCropScheduleNotification, // ADD THIS
    addWeatherAlert // ADD THIS
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
};