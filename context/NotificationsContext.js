// context/NotificationsContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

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
      screen: 'FieldDetails',
      params: { fieldId: 'A' }
    },
    {
      id: '2',
      title: 'Weather Update',
      message: 'Rain expected in your area tomorrow. Consider adjusting irrigation schedule.',
      timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
      type: 'info',
      read: false,
      screen: 'Weather',
      params: {}
    },
    {
      id: '3',
      title: 'Crop Health Report',
      message: 'Your tomato plants are showing signs of nutrient deficiency',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      type: 'warning',
      read: true,
      screen: 'CropAnalysis',
      params: { cropId: 'tomato-001' }
    },
    {
      id: '4',
      title: 'Device Connected',
      message: 'New sensor device (ESP32-FARM-002) has been successfully paired',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
      type: 'success',
      read: true,
      screen: 'Devices',
      params: {}
    },
    {
      id: '5',
      title: 'Harvest Reminder',
      message: 'Your maize crop in Field B is ready for harvest next week',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72), // 3 days ago
      type: 'reminder',
      read: true,
      screen: 'CropSchedule',
      params: { cropId: 'maize-001' }
    }
  ]);

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Calculate unread count
    const count = notifications.filter(notification => !notification.read).length;
    setUnreadCount(count);
  }, [notifications]);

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

  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false,
      ...notification
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
};