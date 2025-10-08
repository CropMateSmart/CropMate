// screens/Profile/ProfileScreen.js
import { useNavigation } from '@react-navigation/native';
import FarmDetailsButton from './components/FarmDetailsButton';
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Animated,
  Switch,
  Image,
  Alert, // Import Alert for the prompt
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  Ionicons, 
  MaterialIcons,
  FontAwesome5,
  Feather,
  MaterialCommunityIcons 
} from '@expo/vector-icons';
import ProfileHeader from './components/ProfileHeader';
import ProfileSection from './components/ProfileSection';
import ProfileMenuItem from './components/ProfileMenuItem';

const ProfileScreen = () => {
   const navigation = useNavigation(); // ADD THIS LINE
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [activeSection, setActiveSection] = useState('Profile');
   const [farmCount, setFarmCount] = useState(1); // You can update this dynamically
    const handleFarmDetailsPress = () => {
    navigation.navigate('FarmDetails', {
      farmCount: farmCount,
      farmerName: farmerName,
    });
  };

  // State for profile picture and farmer details
  const [profileImage, setProfileImage] = useState(null); // Stores URI of selected image
  const [farmerName, setFarmerName] = useState("Divin Mathem's");
  const [farmerTitle, setFarmerTitle] = useState("Professional Farmer");
  const [farmerLocation, setFarmerLocation] = useState("Benoni, Gauteng");
  
  // Section positions (will be updated after layout)
  const sectionPositions = useRef({
    profile: 0,
    account: 0,
    preferences: 0,
    support: 0,
    actions: 0
  }).current;

  // Header animation
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.98],
    extrapolate: 'clamp',
  });

  const headerScale = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.95],
    extrapolate: 'clamp',
  });

  // Update active section based on scroll position
  useEffect(() => {
    const listener = scrollY.addListener(({ value }) => {
      // Determine which section is currently in view
      if (value >= sectionPositions.actions - 100) {
        setActiveSection('Actions');
      } else if (value >= sectionPositions.support - 100) {
        setActiveSection('Support');
      } else if (value >= sectionPositions.preferences - 100) {
        setActiveSection('Preferences');
      } else if (value >= sectionPositions.account - 100) {
        setActiveSection('Account');
      } else {
        setActiveSection('Profile');
      }
    });

    return () => {
      scrollY.removeListener(listener);
    };
  }, [scrollY, sectionPositions]);

  // Function to update section positions
  const updateSectionPosition = (sectionName, yPosition) => {
    sectionPositions[sectionName.toLowerCase()] = yPosition;
  };

  // Function to handle editing farmer details
  const handleEditFarmerDetails = () => {
    Alert.prompt(
      "Edit Farmer Details",
      "Enter new details for your profile:",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Save",
          onPress: (newName, newTitle, newLocation) => {
            // For simplicity, we'll just update name for now.
            // A more robust solution would involve a custom modal or multiple prompts.
            Alert.prompt(
              "Edit Farmer Name",
              "Enter new farmer name:",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Save",
                  onPress: (name) => {
                    if (name) setFarmerName(name);
                    Alert.prompt(
                      "Edit Farmer Title",
                      "Enter new farmer title:",
                      [
                        { text: "Cancel", style: "cancel" },
                        {
                          text: "Save",
                          onPress: (title) => {
                            if (title) setFarmerTitle(title);
                            Alert.prompt(
                              "Edit Farmer Location",
                              "Enter new farmer location:",
                              [
                                { text: "Cancel", style: "cancel" },
                                {
                                  text: "Save",
                                  onPress: (location) => {
                                    if (location) setFarmerLocation(location);
                                  }
                                }
                              ],
                              "plain-text",
                              farmerLocation
                            );
                          }
                        }
                      ],
                      "plain-text",
                      farmerTitle
                    );
                  }
                }
              ],
              "plain-text",
              farmerName
            );
          }
        }
      ],
      "plain-text",
      farmerName // Initial value for the prompt
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Animated Header Background */}
      <Animated.View
        style={[
          styles.headerBackground,
          {
            opacity: headerOpacity,
            transform: [{ scale: headerScale }],
          },
        ]}
      >
        <LinearGradient
          colors={['rgba(71, 193, 75, 0.12)', 'transparent']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
      </Animated.View>

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{activeSection}</Text>
          <TouchableOpacity style={styles.editButton} onPress={handleEditFarmerDetails}>
            <Ionicons name="pencil" size={20} color="#47C14B" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <Animated.ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Profile Header Section */}
        <View 
          onLayout={(event) => {
            const layout = event.nativeEvent.layout;
            updateSectionPosition('profile', layout.y);
          }}
        >
          <ProfileHeader 
            profileImage={profileImage}
            onImageChange={setProfileImage}
            farmerName={farmerName}
            farmerTitle={farmerTitle}
            farmerLocation={farmerLocation}
          />
        </View>

        {/* Account Section */}
        <View 
          onLayout={(event) => {
            const layout = event.nativeEvent.layout;
            updateSectionPosition('account', layout.y);
          }}
        >
          <ProfileSection title="Account">
            <ProfileMenuItem
              icon="person-outline"
              title="Personal Information"
              description="Update your personal details"
              onPress={() => console.log('Personal Information')}
            />
            <View style={styles.farmDetailsContainer}>
      <FarmDetailsButton 
        onPress={handleFarmDetailsPress}
        farmCount={farmCount}
      />
    </View>
    
    <ProfileMenuItem
      icon="shield-checkmark"
      title="Security"
      description="Change password & security settings"
      onPress={() => console.log('Security')}
    />
    <ProfileMenuItem
      icon="card"
      title="Subscription"
      description="Manage your premium plan"
      badge="Premium"
      onPress={() => console.log('Subscription')}
    />
  </ProfileSection>
        </View>

        {/* Preferences Section */}
        <View 
          onLayout={(event) => {
            const layout = event.nativeEvent.layout;
            updateSectionPosition('preferences', layout.y);
          }}
        >
          <ProfileSection title="Preferences">
            <ProfileMenuItem
              icon="notifications"
              title="Push Notifications"
              description="Receive important updates"
              customRight={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: '#E0E0E0', true: 'rgba(71, 193, 75, 0.3)' }}
                  thumbColor={notificationsEnabled ? '#47C14B' : '#F5F5F5'}
                />
              }
            />
            
            <ProfileMenuItem
              icon="moon"
              title="Dark Mode"
              description="Switch to dark theme"
              customRight={
                <Switch
                  value={darkModeEnabled}
                  onValueChange={setDarkModeEnabled}
                  trackColor={{ false: '#E0E0E0', true: 'rgba(71, 193, 75, 0.3)' }}
                  thumbColor={darkModeEnabled ? '#47C14B' : '#F5F5F5'}
                />
              }
            />
            
            <ProfileMenuItem
              icon="language"
              title="Language"
              description="English (US)"
              onPress={() => console.log('Language')}
            />
            
            <ProfileMenuItem
              icon="water"
              title="Units"
              description="Metric (hectares, °C)"
              onPress={() => console.log('Units')}
            />
          </ProfileSection>
        </View>

        {/* Support Section */}
        <View 
          onLayout={(event) => {
            const layout = event.nativeEvent.layout;
            updateSectionPosition('support', layout.y);
          }}
        >
          <ProfileSection title="Support">
            <ProfileMenuItem
              icon="help-circle"
              title="Help Center"
              description="Find answers to common questions"
              onPress={() => console.log('Help Center')}
            />
            <ProfileMenuItem
              icon="chatbubbles"
              title="Contact Support"
              description="Get help from our team"
              onPress={() => console.log('Contact Support')}
            />
            <ProfileMenuItem
              icon="document-text"
              title="Terms & Privacy"
              description="View our policies"
              onPress={() => console.log('Terms & Privacy')}
            />
          </ProfileSection>
        </View>

        {/* Actions Section */}
        <View 
          onLayout={(event) => {
            const layout = event.nativeEvent.layout;
            updateSectionPosition('actions', layout.y);
          }}
        >
          <ProfileSection title="Actions">
            <ProfileMenuItem
              icon="log-out"
              title="Sign Out"
              color="#FF6B6B"
              onPress={() => console.log('Sign Out')}
            />
          </ProfileSection>
        </View>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>CropMate v1.0.0</Text>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    zIndex: 0,
  },
  headerGradient: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    zIndex: 1,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
  },
  versionContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 108,
  },
  versionText: {
    fontSize: 13,
    color: 'grey',
  },
  farmDetailsContainer: {
    marginBottom: 8,
  },
});

export default ProfileScreen;
