// screens/Home/notifications/NotificationsScreen.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Image,
  RefreshControl
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNotifications } from '../../../context/NotificationsContext';
import NotificationItem from './components/NotificationItem';
import CropMateLogo from '../../../assets/Images/Logo_c.png';
import { 
  isIOS, 
  isAndroid, 
  fontSizes, 
  spacing, 
  width, 
  height,
  moderateScale 
} from '../../../utils/responsive';

const NotificationsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { notifications, unreadCount, markAllAsRead } = useNotifications();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header Gradient */}
      <LinearGradient
        colors={['rgba(71, 193, 75, 0.15)', 'transparent']}
        style={[styles.gradientHeader, { height: insets.top + 160 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Header with Logo */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.medium }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={moderateScale(24)} color="#2E2E2E" />
          </TouchableOpacity>
          
          {/* Logo and App Name */}
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Image source={CropMateLogo} style={styles.logo} />
            </View>
            <View style={styles.appNameContainer}>
              <Text style={styles.appName}>
                <Text style={styles.cropText}>Crop</Text>
                <Text style={styles.mateText}>Mate</Text>
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadPill}>
              <Text style={styles.unreadPillText}>{unreadCount} unread</Text>
            </View>
          )}
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity 
            style={styles.markAllButton}
            onPress={handleMarkAllAsRead}
          >
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Notifications List */}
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
        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={moderateScale(64)} color="#CCCCCC" />
            <Text style={styles.emptyStateTitle}>No notifications</Text>
            <Text style={styles.emptyStateText}>
              You're all caught up! New alerts will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.notificationsList}>
            {notifications.map((notification, index) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                isLast={index === notifications.length - 1}
              />
            ))}
          </View>
        )}
        
        {/* Bottom spacing */}
        <View style={{ height: spacing.xlarge }} />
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
    paddingHorizontal: spacing.medium,
    paddingBottom: spacing.large,
    zIndex: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    marginRight: spacing.small,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.small,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: moderateScale(10),
  },
  appNameContainer: {
    flexDirection: 'column',
  },
  appName: {
    fontSize: fontSizes.xxlarge,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  cropText: {
    color: 'black',
    fontWeight: '800',
  },
  mateText: {
    color: '#4CAF50',
    fontWeight: '700',
  },
  headerCenter: {
    alignItems: 'center',
    flex: 2,
  },
  headerTitle: {
    fontSize: fontSizes.xxxlarge,
    fontWeight: '700',
    color: '#2E2E2E',
    marginBottom: spacing.small,
  },
  unreadPill: {
    backgroundColor: '#47C14B',
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.tiny,
    borderRadius: moderateScale(12),
  },
  unreadPillText: {
    color: 'white',
    fontSize: fontSizes.small,
    fontWeight: '600',
  },
  markAllButton: {
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.small,
    flex: 1,
    alignItems: 'flex-end',
  },
  markAllText: {
    color: '#47C14B',
    fontSize: fontSizes.medium,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.medium,
    paddingTop: spacing.small,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxlarge,
  },
  emptyStateTitle: {
    fontSize: fontSizes.xxlarge,
    fontWeight: '600',
    color: '#666',
    marginTop: spacing.large,
    marginBottom: spacing.small,
  },
  emptyStateText: {
    fontSize: fontSizes.medium,
    color: '#999',
    textAlign: 'center',
    lineHeight: moderateScale(22),
  },
  notificationsList: {
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
});

export default NotificationsScreen;