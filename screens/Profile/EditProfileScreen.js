// screens/Profile/EditProfileScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StatusBar,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth, firestore, storage } from '../../firebase'; // Import storage
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; // Storage functions
import * as ImagePicker from 'expo-image-picker'; // Image picker

const EditProfileScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { userData } = route.params || {};

  // Form state
  const [formData, setFormData] = useState({
    displayName: '',
    title: '',
    location: '',
    bio: '',
    experience: '',
    specialization: '',
  });
  
  const [profileImage, setProfileImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Initialize form with user data
  useEffect(() => {
    if (userData) {
      setFormData({
        displayName: userData.displayName || '',
        title: userData.title || '',
        location: userData.location || '',
        bio: userData.bio || '',
        experience: userData.experience || '',
        specialization: userData.specialization || '',
      });
      setProfileImage(userData.photoURL || null);
    }
  }, [userData]);

  // Request permissions when component mounts
  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Sorry, we need camera roll permissions to change your profile picture.');
      }
    })();
  }, []);

  // Handle profile image change - UPDATED FUNCTION
  const handleImageChange = async () => {
    try {
      // Open image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setUploading(true);
        
        const imageUri = result.assets[0].uri;
        
        // Upload image to Firebase Storage
        const downloadURL = await uploadImageToStorage(imageUri);
        
        if (downloadURL) {
          setProfileImage(downloadURL);
          Alert.alert('Success', 'Profile picture updated! Remember to save your changes.');
        }
        
        setUploading(false);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      setUploading(false);
    }
  };

  // Upload image to Firebase Storage
  const uploadImageToStorage = async (uri) => {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('User not authenticated');

      // Convert URI to blob
      const response = await fetch(uri);
      const blob = await response.blob();

      // Create storage reference
      const storageRef = ref(storage, `profile-pictures/${user.uid}/${Date.now()}.jpg`);

      // Upload file
      const snapshot = await uploadBytes(storageRef, blob);
      
      // Get download URL
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
      return null;
    }
  };

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Save profile changes - UPDATED TO INCLUDE PROFILE PICTURE
  const handleSaveProfile = async () => {
    if (!formData.displayName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    setSaving(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      // Prepare update data
      const updateData = {
        displayName: formData.displayName.trim(),
        title: formData.title.trim(),
        location: formData.location.trim(),
        bio: formData.bio.trim(),
        experience: formData.experience.trim(),
        specialization: formData.specialization.trim(),
        updatedAt: new Date(),
      };

      // Update profile picture if changed
      if (profileImage && profileImage !== userData?.photoURL) {
        // Update Firebase Auth profile with new image
        await updateProfile(user, {
          displayName: formData.displayName.trim(),
          photoURL: profileImage
        });
        
        // Add photoURL to Firestore update
        updateData.photoURL = profileImage;
      } else {
        // Only update display name in Auth
        await updateProfile(user, {
          displayName: formData.displayName.trim(),
        });
      }

      // Update Firestore user document
      const userRef = doc(firestore, 'users', user.uid);
      await updateDoc(userRef, updateData);

      Alert.alert('Success', 'Profile updated successfully!');
      navigation.goBack();
      
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
    setSaving(false);
  };

  // Experience options
  const experienceOptions = [
    { label: 'Beginner (0-2 years)', value: 'Beginner' },
    { label: 'Intermediate (3-5 years)', value: 'Intermediate' },
    { label: 'Experienced (6-10 years)', value: 'Experienced' },
    { label: 'Expert (10+ years)', value: 'Expert' },
  ];

  // Specialization options
  const specializationOptions = [
    { label: 'Crop Farming', value: 'Crop Farming' },
    { label: 'Livestock Farming', value: 'Livestock Farming' },
    { label: 'Mixed Farming', value: 'Mixed Farming' },
    { label: 'Organic Farming', value: 'Organic Farming' },
    { label: 'Hydroponics', value: 'Hydroponics' },
    { label: 'Greenhouse Farming', value: 'Greenhouse Farming' },
  ];

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#47C14B" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleSaveProfile}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#47C14B" />
          ) : (
            <Text style={styles.saveButtonText}>Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Picture Section - UPDATED */}
        <View style={styles.profileImageSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={profileImage ? { uri: profileImage } : null}
              style={styles.avatar}
            />
            <TouchableOpacity 
              style={[styles.editImageButton, uploading && styles.buttonDisabled]}
              onPress={handleImageChange}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="camera" size={20} color="white" />
              )}
            </TouchableOpacity>
          </View>
          <Text style={styles.imageHint}>
            {uploading ? 'Uploading...' : 'Tap to change profile picture'}
          </Text>
        </View>

        {/* Form Section */}
        <View style={styles.formContainer}>
          {/* Personal Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.displayName}
                onChangeText={(text) => handleInputChange('displayName', text)}
                placeholder="Enter your full name"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Professional Title</Text>
              <TextInput
                style={styles.input}
                value={formData.title}
                onChangeText={(text) => handleInputChange('title', text)}
                placeholder="e.g., Professional Farmer, Agripreneur"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                value={formData.location}
                onChangeText={(text) => handleInputChange('location', text)}
                placeholder="e.g., Benoni, Gauteng"
                placeholderTextColor="#9B9B9B"
              />
            </View>
          </View>

          {/* Professional Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Details</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Farming Experience</Text>
              <View style={styles.optionsContainer}>
                {experienceOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.optionButton,
                      formData.experience === option.value && styles.optionButtonSelected
                    ]}
                    onPress={() => handleInputChange('experience', option.value)}
                  >
                    <Text style={[
                      styles.optionText,
                      formData.experience === option.value && styles.optionTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Specialization</Text>
              <View style={styles.optionsContainer}>
                {specializationOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.optionButton,
                      formData.specialization === option.value && styles.optionButtonSelected
                    ]}
                    onPress={() => handleInputChange('specialization', option.value)}
                  >
                    <Text style={[
                      styles.optionText,
                      formData.specialization === option.value && styles.optionTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Bio Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Me</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bio</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.bio}
                onChangeText={(text) => handleInputChange('bio', text)}
                placeholder="Tell us about your farming journey, interests, and expertise..."
                placeholderTextColor="#9B9B9B"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <Text style={styles.charCount}>
                {formData.bio.length}/200 characters
              </Text>
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity 
            style={[styles.saveLargeButton, (saving || uploading) && styles.buttonDisabled]} 
            onPress={handleSaveProfile}
            disabled={saving || uploading}
          >
            {saving ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="white" />
                <Text style={styles.saveLargeButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity 
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={saving || uploading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveButtonText: {
    color: '#47C14B',
    fontWeight: '600',
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },
  profileImageSection: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#F0F0F0',
  },
  editImageButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: '#47C14B',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  imageHint: {
    fontSize: 14,
    color: '#9B9B9B',
  },
  formContainer: {
    paddingHorizontal: 20,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    color: '#1A1A1A',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#9B9B9B',
    textAlign: 'right',
    marginTop: 4,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
  },
  optionButtonSelected: {
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
    borderColor: '#47C14B',
  },
  optionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#47C14B',
    fontWeight: '600',
  },
  saveLargeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#47C14B',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  saveLargeButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default EditProfileScreen;