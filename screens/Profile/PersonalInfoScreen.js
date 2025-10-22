// screens/Profile/PersonalInfoScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  TextInput,
  ActivityIndicator,
  Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';

const PersonalInfoScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  // Mock user data - in real app, this would come from your context/state management
  const [userData, setUserData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+27 12 345 6789',
    farmName: 'Sunrise Farms',
    location: 'Pretoria, South Africa',
    farmSize: '50',
    farmType: 'Mixed Farming',
    profileImage: null
  });

  const [formData, setFormData] = useState({ ...userData });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [imageLoading, setImageLoading] = useState(false);

  // Farm type options
  const farmTypes = [
    'Mixed Farming',
    'Crop Farming',
    'Livestock Farming',
    'Dairy Farming',
    'Poultry Farming',
    'Viticulture',
    'Horticulture'
  ];

  // Request permissions when component mounts
  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Sorry, we need camera roll permissions to change your profile picture.');
      }
    })();
  }, []);

  // Handle profile picture change
  const handleChangeProfilePicture = async () => {
    try {
      setImageLoading(true);
      
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        const selectedImage = result.assets[0];
        
        // Simulate image upload
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Update both form data and user data with the new image
        setFormData(prev => ({
          ...prev,
          profileImage: selectedImage.uri
        }));
        
        setUserData(prev => ({
          ...prev,
          profileImage: selectedImage.uri
        }));

        Alert.alert('Success', 'Profile picture updated successfully!');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to update profile picture. Please try again.');
    } finally {
      setImageLoading(false);
    }
  };

  // Take photo with camera
  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Sorry, we need camera permissions to take a photo.');
        return;
      }

      setImageLoading(true);
      
      let result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        const takenPhoto = result.assets[0];
        
        // Simulate image processing
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setFormData(prev => ({
          ...prev,
          profileImage: takenPhoto.uri
        }));
        
        setUserData(prev => ({
          ...prev,
          profileImage: takenPhoto.uri
        }));

        Alert.alert('Success', 'Profile picture updated successfully!');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    } finally {
      setImageLoading(false);
    }
  };

  // Show options for profile picture update
  const showProfilePictureOptions = () => {
    Alert.alert(
      'Update Profile Picture',
      'Choose an option',
      [
        {
          text: 'Take Photo',
          onPress: handleTakePhoto,
        },
        {
          text: 'Choose from Gallery',
          onPress: handleChangeProfilePicture,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  // Remove profile picture
  const handleRemoveProfilePicture = () => {
    Alert.alert(
      'Remove Profile Picture',
      'Are you sure you want to remove your profile picture?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setFormData(prev => ({
              ...prev,
              profileImage: null
            }));
            setUserData(prev => ({
              ...prev,
              profileImage: null
            }));
          },
        },
      ]
    );
  };

  // Validate form fields
  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.farmName.trim()) {
      newErrors.farmName = 'Farm name is required';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.farmSize.trim()) {
      newErrors.farmSize = 'Farm size is required';
    } else if (isNaN(formData.farmSize) || parseFloat(formData.farmSize) <= 0) {
      newErrors.farmSize = 'Farm size must be a valid number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Enable editing mode
  const handleEdit = () => {
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({ ...userData });
    setIsEditing(false);
    setErrors({});
  };

  // Save changes
  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors before saving.');
      return;
    }

    setIsLoading(true);

    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Update user data
      setUserData({ ...formData });
      setIsEditing(false);
      
      Alert.alert(
        'Success',
        'Your personal information has been updated successfully!',
        [{ text: 'OK', style: 'default' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update information. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Profile Picture Component
  const ProfilePicture = () => (
    <View style={styles.profilePictureContainer}>
      <View style={styles.avatarWrapper}>
        {formData.profileImage ? (
          <Image 
            source={{ uri: formData.profileImage }} 
            style={styles.profileImage}
          />
        ) : (
          <LinearGradient
            colors={['#47C14B', '#3AA83E']}
            style={styles.avatar}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.avatarText}>
              {formData.firstName[0]}{formData.lastName[0]}
            </Text>
          </LinearGradient>
        )}
        
        {/* Change Photo Button */}
        <TouchableOpacity 
          style={styles.changePhotoButton}
          onPress={showProfilePictureOptions}
          disabled={imageLoading}
        >
          {imageLoading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Ionicons name="camera" size={16} color="white" />
          )}
        </TouchableOpacity>
      </View>

      {/* Profile Picture Actions */}
      <View style={styles.profilePictureActions}>
        <TouchableOpacity 
          style={styles.pictureActionButton}
          onPress={showProfilePictureOptions}
          disabled={imageLoading}
        >
          <Ionicons name="camera-outline" size={18} color="#47C14B" />
          <Text style={styles.pictureActionText}>Change Photo</Text>
        </TouchableOpacity>
        
        {formData.profileImage && (
          <TouchableOpacity 
            style={[styles.pictureActionButton, styles.removeButton]}
            onPress={handleRemoveProfilePicture}
            disabled={imageLoading}
          >
            <Ionicons name="trash-outline" size={18} color="#FF3B30" />
            <Text style={[styles.pictureActionText, styles.removeButtonText]}>Remove</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  // Input field component
  const InputField = ({ label, value, onChange, placeholder, error, editable = true, keyboardType = 'default' }) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[
          styles.textInput,
          error && styles.inputError,
          !editable && styles.inputDisabled
        ]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        editable={editable && isEditing}
        keyboardType={keyboardType}
        placeholderTextColor="#999"
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );

  // Farm type selector
  const FarmTypeSelector = () => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>Farm Type</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.farmTypeScroll}
      >
        {farmTypes.map((type, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.farmTypeChip,
              formData.farmType === type && styles.farmTypeChipSelected
            ]}
            onPress={() => isEditing && handleInputChange('farmType', type)}
            disabled={!isEditing}
          >
            <Text style={[
              styles.farmTypeText,
              formData.farmType === type && styles.farmTypeTextSelected
            ]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header Gradient */}
      <LinearGradient
        colors={['rgba(71, 193, 75, 0.08)', 'transparent']}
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
          <Text style={styles.headerTitle}>Personal Information</Text>
          <Text style={styles.headerSubtitle}>Manage your profile details</Text>
        </View>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Picture Section */}
        <View style={styles.profileCard}>
          <ProfilePicture />
          <Text style={styles.profileName}>
            {formData.firstName} {formData.lastName}
          </Text>
          <Text style={styles.profileEmail}>{formData.email}</Text>
          <Text style={styles.profileFarm}>{formData.farmName}</Text>
        </View>

        {/* Personal Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Details</Text>
          <View style={styles.formCard}>
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <InputField
                  label="First Name"
                  value={formData.firstName}
                  onChange={(value) => handleInputChange('firstName', value)}
                  placeholder="Enter first name"
                  error={errors.firstName}
                />
              </View>
              <View style={styles.halfInput}>
                <InputField
                  label="Last Name"
                  value={formData.lastName}
                  onChange={(value) => handleInputChange('lastName', value)}
                  placeholder="Enter last name"
                  error={errors.lastName}
                />
              </View>
            </View>

            <InputField
              label="Email Address"
              value={formData.email}
              onChange={(value) => handleInputChange('email', value)}
              placeholder="Enter email address"
              error={errors.email}
              keyboardType="email-address"
            />

            <InputField
              label="Phone Number"
              value={formData.phone}
              onChange={(value) => handleInputChange('phone', value)}
              placeholder="Enter phone number"
              error={errors.phone}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Farm Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Farm Details</Text>
          <View style={styles.formCard}>
            <InputField
              label="Farm Name"
              value={formData.farmName}
              onChange={(value) => handleInputChange('farmName', value)}
              placeholder="Enter farm name"
              error={errors.farmName}
            />

            <InputField
              label="Location"
              value={formData.location}
              onChange={(value) => handleInputChange('location', value)}
              placeholder="Enter farm location"
              error={errors.location}
            />

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <InputField
                  label="Farm Size (hectares)"
                  value={formData.farmSize}
                  onChange={(value) => handleInputChange('farmSize', value)}
                  placeholder="0"
                  error={errors.farmSize}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <FarmTypeSelector />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          {!isEditing ? (
            <TouchableOpacity 
              style={styles.editButton}
              onPress={handleEdit}
            >
              <Ionicons name="create-outline" size={20} color="white" />
              <Text style={styles.editButtonText}>Edit Information</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.editActions}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.cancelButton]}
                onPress={handleCancel}
                disabled={isLoading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, styles.saveButton]}
                onPress={handleSave}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={20} color="white" />
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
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
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 10,
  },
  profileCard: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 24,
  },
  profilePictureContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
  },
  changePhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#47C14B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  profilePictureActions: {
    flexDirection: 'row',
    gap: 16,
  },
  pictureActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
    gap: 6,
  },
  removeButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
  pictureActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#47C14B',
  },
  removeButtonText: {
    color: '#FF3B30',
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  profileFarm: {
    fontSize: 14,
    color: '#47C14B',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 16,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2E2E2E',
    backgroundColor: 'white',
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  inputDisabled: {
    backgroundColor: '#F8F8F8',
    color: '#999',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 4,
  },
  farmTypeScroll: {
    marginHorizontal: -4,
  },
  farmTypeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  farmTypeChipSelected: {
    backgroundColor: '#47C14B',
    borderColor: '#47C14B',
  },
  farmTypeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  farmTypeTextSelected: {
    color: 'white',
  },
  actionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  editButton: {
    backgroundColor: '#47C14B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#47C14B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#47C14B',
    shadowColor: '#47C14B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PersonalInfoScreen;