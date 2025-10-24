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
  Alert,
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

// Firebase imports
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';
import { doc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { firestore } from '../../firebase';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [activeSection, setActiveSection] = useState('Profile');
  const [farmCount, setFarmCount] = useState(0);
  
  // State for profile picture and farmer details - ALL from database
  const [profileImage, setProfileImage] = useState(null);
  const [farmerName, setFarmerName] = useState("");
  const [farmerTitle, setFarmerTitle] = useState("");
  const [farmerLocation, setFarmerLocation] = useState("");
  const [farmerBio, setFarmerBio] = useState("");
  const [farmerExperience, setFarmerExperience] = useState("");
  const [farmerSpecialization, setFarmerSpecialization] = useState("");
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Section positions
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

  // Fetch user data from Firebase
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      navigation.navigate('Login');
      return;
    }

    // Fetch user data from Firestore
    const userRef = doc(firestore, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        
        // Update ALL profile information from database
        setFarmerName(data.displayName || user.displayName || "Farmer");
        setFarmerTitle(data.title || data.farmerTitle || "Professional Farmer");
        setFarmerLocation(data.location || data.farmerLocation || "Set your location");
        setFarmerBio(data.bio || data.farmerBio || "Tell us about your farming experience");
        setFarmerExperience(data.experience || data.farmerExperience || "");
        setFarmerSpecialization(data.specialization || data.farmerSpecialization || "");
        
        // Set profile image if available
        if (data.photoURL) {
          setProfileImage(data.photoURL);
        } else if (user.photoURL) {
          setProfileImage(user.photoURL);
        }
        
        setLoading(false);
      } else {
        // User document doesn't exist, set defaults
        console.log("No user document found");
        setFarmerName(user.displayName || "Farmer");
        setFarmerTitle("Professional Farmer");
        setFarmerLocation("Set your location");
        setFarmerBio("Tell us about your farming experience");
        setLoading(false);
      }
    }, (error) => {
      console.error("Error fetching user data:", error);
      setLoading(false);
    });

    // Fetch farm count
    fetchFarmCount(user.uid);

    return () => unsubscribe();
  }, []);

  // Fetch farm count from user's farms collection
  const fetchFarmCount = async (userId) => {
    try {
      // This would need to be implemented based on your Firestore structure
      // For now, I'll set a placeholder - you'll need to adjust this
      setFarmCount(1); // Default to 1, update based on actual data
    } catch (error) {
      console.error("Error fetching farm count:", error);
      setFarmCount(0);
    }
  };

  // Update active section based on scroll position
  useEffect(() => {
    const listener = scrollY.addListener(({ value }) => {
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

  // Handle farm details press
  const handleFarmDetailsPress = () => {
    navigation.navigate('FarmDetails', {
      farmCount: farmCount,
      farmerName: farmerName,
    });
  };

  // Handle sign out
  const handleSignOut = async () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (error) {
              //console.error("Error signing out:", error);
              Alert.alert("Error", "Failed to sign out. Please try again.");
            }
          }
        }
      ]
    );
  };

  // Function to handle editing farmer details - Now navigates to edit screen
  const handleEditFarmerDetails = () => {
    navigation.navigate('EditProfile', {
      userData: {
        displayName: farmerName,
        title: farmerTitle,
        location: farmerLocation,
        bio: farmerBio,
        experience: farmerExperience,
        specialization: farmerSpecialization,
        photoURL: profileImage,
      }
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text>Loading profile...</Text>
      </View>
    );
  }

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
            farmerBio={farmerBio}
            farmerExperience={farmerExperience}
            farmerSpecialization={farmerSpecialization}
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
              onPress={handleEditFarmerDetails} // Now goes to edit screen
            />
            
            {/* Convert Farm Details to a regular ProfileMenuItem for consistency */}
            <ProfileMenuItem
              icon="business"
              title="Farm Details"
              description={farmCount > 0 
                ? `${farmCount} farm${farmCount > 1 ? 's' : ''} registered`
                : 'Add your farm information'
              }
              onPress={handleFarmDetailsPress}
            />
            
            <ProfileMenuItem
              icon="shield-checkmark"
              title="Security"
              description="Change password & security settings"
              onPress={() => navigation.navigate('Security')}
            />
            
            <ProfileMenuItem
              icon="card"
              title="Subscription"
              description="Manage your premium plan"
              badge="Premium"
              onPress={() => navigation.navigate('Subscription')}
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
              onPress={() => navigation.navigate('HelpCenter')}
            />
            <ProfileMenuItem
              icon="chatbubbles"
              title="Contact Support"
              description="Get help from our team"
              onPress={() => navigation.navigate('ContactSupport')}
            />
            <ProfileMenuItem
              icon="document-text"
              title="Terms & Privacy"
              description="View our policies"
              onPress={() => navigation.navigate('TermsPrivacy')}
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
              onPress={handleSignOut}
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
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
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
  separator: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 16,
    marginVertical: 8,
  },
});

export default ProfileScreen;