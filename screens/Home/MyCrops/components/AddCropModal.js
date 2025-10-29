// //This file is still not the final and also someone is still working on it which means and here is what the person is doing exactly and didn't push yet "What you need to do:
// - Before adding a crop you must display the registered saved farm based on the current user has so far from the list of farms in the settings 
// - ⁠after selecting the farm now the user is going to select the crop type for the crop he needs to add(for the crop type look for the actual type of the crop exist in agriculture since there is a difference between crop name and crop type 
// - ⁠the user can give the name of that crop 
// - ⁠then the user must specify the size(area) of how maximum the crop has been planted, ensure it must not exceed the size of the current farm and ensure once a crop has been added it must deduct from the general size of the farm

// That’s all and once confirmed it must save them locally on the device" so just on your side ensure to take the list of all the crops the user has registered so far and display based on the selected farm and display the crop of that specific farm

// screens/MyCrops/components/AddCropModal.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Image,
  Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
//import { auth, firestore } from '../../../firebase';
//import { collection, doc, getDocs, updateDoc, query } from 'firebase/firestore';

// Updated constants with reliable image URLs and specific crop images
const CROP_TYPES = [
  { 
    name: 'Cereal', 
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=300&h=300&fit=crop', 
    color: '#F59E0B',
    suggestions: [
      { name: 'Durum Wheat', image: 'https://images.unsplash.com/photo-1591779051696-1c3fa1469a79?w=300&h=300&fit=crop' },
      { name: 'Maize Corn', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&h=300&fit=crop' },
      { name: 'Barley', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&h=300&fit=crop' }
    ]
  },
  { 
    name: 'Fruit', 
    image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=300&h=300&fit=crop', 
    color: '#84CC16',
    suggestions: [
      { name: 'Honeycrisp Apple', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=300&h=300&fit=crop' },
      { name: 'Valencia Orange', image: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=300&h=300&fit=crop' },
      { name: 'Chandler Strawberry', image: 'https://images.unsplash.com/photo-1464454709131-ffd692591ee5?w=300&h=300&fit=crop' }
    ]
  },
  { 
    name: 'Vegetable', 
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300&h=300&fit=crop', 
    color: '#EF4444',
    suggestions: [
      { name: 'Roma Tomato', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=300&h=300&fit=crop' },
      { name: 'Yellow Onion', image: 'https://images.unsplash.com/photo-1580201092675-a0a6a6cafbb1?w=300&h=300&fit=crop' },
      { name: 'Carrot', image: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=300&h=300&fit=crop' }
    ]
  },
  { 
    name: 'Pulse', 
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300&h=300&fit=crop', 
    color: '#8B5CF6',
    suggestions: [
      { name: 'Green Lentil', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&h=300&fit=crop' },
      { name: 'Chickpea', image: 'https://images.unsplash.com/photo-1595459814515-30f1b05c5a25?w=300&h=300&fit=crop' },
      { name: 'Black Turtle Bean', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&h=300&fit=crop' }
    ]
  },
  { 
    name: 'Oilseed', 
    image: 'https://images.unsplash.com/photo-1597848212624-e6d4bd66d381?w=300&h=300&fit=crop', 
    color: '#F97316',
    suggestions: [
      { name: 'Sunflower', image: 'https://images.unsplash.com/photo-1597848212624-e6d4bd66d381?w=300&h=300&fit=crop' },
      { name: 'Canola', image: 'https://images.unsplash.com/photo-1595459814823-95fdd0b2218e?w=300&h=300&fit=crop' },
      { name: 'Soybean', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&h=300&fit=crop' }
    ]
  }
];

const HEALTH_STATUS_OPTIONS = [
  {
    value: 'excellent',
    label: 'Excellent',
    color: '#10B981',
    icon: 'heart'
  },
  {
    value: 'good',
    label: 'Good', 
    color: '#3B82F6',
    icon: 'heart'
  },
  {
    value: 'needs-attention',
    label: 'Needs Attention',
    color: '#f50b0bff',
    icon: 'heart-broken'
  }
];

const AddCropModal = ({ visible, onClose, onSave, editCrop }) => {
  const isEditing = !!editCrop;
  
  const [formData, setFormData] = useState({
    name: editCrop?.name || '',
    type: editCrop?.type || '',
    growthStage: editCrop?.growthStage || 50,
    healthStatus: editCrop?.healthStatus || 'good',
    farmLocation: editCrop?.farmLocation || '',
    hectares: editCrop?.hectares || 0,
    image: editCrop?.image || CROP_TYPES[0]?.image
  });

  const [errors, setErrors] = useState({});
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showCropNameSuggestions, setShowCropNameSuggestions] = useState(false);
  const [selectedCropType, setSelectedCropType] = useState(null);
  const [farmLocations, setFarmLocations] = useState([]);
  const [availableHectares, setAvailableHectares] = useState({});
  const [loadingFarms, setLoadingFarms] = useState(true);

  // Fetch user's farm data from FarmDetailsScreen collection
  useEffect(() => {
    if (visible && !isEditing) {
      fetchUserFarms();
    }
  }, [visible, isEditing]);

  const fetchUserFarms = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        console.log('No user authenticated');
        return;
      }

      // Fetch farms from the same collection used by FarmDetailsScreen
      const farmsQuery = query(
        collection(firestore, 'users', user.uid, 'farms')
      );
      
      const querySnapshot = await getDocs(farmsQuery);
      const farmsData = [];
      const hectaresData = {};

      querySnapshot.forEach((doc) => {
        const farm = {
          id: doc.id,
          ...doc.data()
        };
        farmsData.push(farm);

        // Parse hectares from the size field (e.g., "50 hectares" -> 50)
        const sizeText = farm.size || '';
        const sizeMatch = sizeText.match(/(\d+)/);
        const totalHectares = sizeMatch ? parseInt(sizeMatch[1]) : 0;
        
        // Use existing usedHectares or initialize to 0
        const usedHectares = farm.usedHectares || 0;
        const availableHectares = totalHectares - usedHectares;

        hectaresData[farm.name] = {
          totalHectares,
          usedHectares,
          availableHectares,
          farmId: doc.id, // Store farm ID for updates
          farmData: farm // Store entire farm object
        };
      });

      // Extract farm locations for dropdown
      const locations = farmsData.map(farm => farm.name);
      
      setFarmLocations(locations);
      setAvailableHectares(hectaresData);
      
    } catch (error) {
      console.error('Error fetching user farms:', error);
      // Fallback to empty arrays if fetch fails
      setFarmLocations([]);
      setAvailableHectares({});
    } finally {
      setLoadingFarms(false);
    }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const getProgressBarColor = (percentage) => {
    if (percentage < 20) return '#EF4444'; // Red
    if (percentage < 50) return '#F59E0B'; // Orange
    return '#10B981'; // Green
  };

  const handlePercentageSelect = (percentage) => {
    updateField('growthStage', percentage);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!isEditing) {
      // Only validate required fields when adding new crop
      if (!formData.name.trim()) newErrors.name = 'Crop name is required';
      if (!formData.type.trim()) newErrors.type = 'Crop type is required';
      if (!formData.farmLocation.trim()) newErrors.farmLocation = 'Farm location is required';
      if (!formData.hectares || formData.hectares <= 0) newErrors.hectares = 'Please enter a valid hectare amount';
      
      // Check if hectares exceed available space
      if (formData.farmLocation && formData.hectares > 0) {
        const available = availableHectares[formData.farmLocation]?.availableHectares || 0;
        if (formData.hectares > available) {
          newErrors.hectares = `Only ${available} hectares available at ${formData.farmLocation}. Please reduce the amount.`;
        }
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    
    try {
      // Update farm hectares in Firestore
      if (!isEditing && formData.farmLocation && formData.hectares > 0) {
        await updateFarmHectares(formData.farmLocation, formData.hectares);
      }
      
      const cropData = {
        ...formData,
        image: formData.image || CROP_TYPES.find(crop => crop.name === formData.type)?.image,
        createdAt: editCrop?.createdAt || new Date(),
        updatedAt: new Date()
      };
      
      onSave(cropData);
      handleClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to save crop. Please try again.');
      console.error('Error saving crop:', error);
    }
  };

  const updateFarmHectares = async (farmName, hectaresToUse) => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const farmData = availableHectares[farmName];
      if (!farmData) {
        console.error('Farm data not found for:', farmName);
        return;
      }

      const farmRef = doc(firestore, 'users', user.uid, 'farms', farmData.farmId);
      
      const updatedUsedHectares = (farmData.usedHectares || 0) + hectaresToUse;
      const updatedAvailableHectares = farmData.totalHectares - updatedUsedHectares;

      await updateDoc(farmRef, {
        usedHectares: updatedUsedHectares,
        availableHectares: updatedAvailableHectares,
        updatedAt: new Date()
      });

      // Update local state
      setAvailableHectares(prev => ({
        ...prev,
        [farmName]: {
          ...prev[farmName],
          usedHectares: updatedUsedHectares,
          availableHectares: updatedAvailableHectares
        }
      }));

    } catch (error) {
      console.error('Error updating farm hectares:', error);
      throw error;
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      type: '',
      growthStage: 50,
      healthStatus: 'good',
      farmLocation: '',
      hectares: 0,
      image: CROP_TYPES[0]?.image
    });
    setErrors({});
    setShowLocationDropdown(false);
    setShowCropNameSuggestions(false);
    setSelectedCropType(null);
    onClose();
  };

  const handleCropTypeSelect = (cropType) => {
    if (!isEditing) {
      updateField('type', cropType.name);
      updateField('image', cropType.image);
      setSelectedCropType(cropType);
      setShowCropNameSuggestions(true);
    }
  };

  const handleCropNameSelect = (cropSuggestion) => {
    if (!isEditing) {
      updateField('name', cropSuggestion.name);
      updateField('image', cropSuggestion.image); // Set the specific crop image
      setShowCropNameSuggestions(false);
    }
  };

  const handleLocationSelect = (location) => {
    if (!isEditing) {
      updateField('farmLocation', location);
      setShowLocationDropdown(false);
    }
  };

  const FarmLocationField = () => {
    if (isEditing) return null; // Hide in edit mode
    
    return (
      <View style={styles.section}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Farm Location *</Text>
          <TouchableOpacity 
            style={[styles.dropdownInput, errors.farmLocation && styles.inputError]}
            onPress={() => setShowLocationDropdown(true)}
          >
            <Text style={[
              styles.dropdownInputText,
              !formData.farmLocation && styles.dropdownInputPlaceholder
            ]}>
              {formData.farmLocation || "Select farm location"}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#4CAF50" />
          </TouchableOpacity>
          
          {formData.farmLocation && availableHectares[formData.farmLocation] && (
            <View style={styles.hectareDetails}>
              <Text style={styles.hectareInfo}>
                Available: {availableHectares[formData.farmLocation].availableHectares} hectares
              </Text>
              <Text style={styles.hectareSubInfo}>
                Total: {availableHectares[formData.farmLocation].totalHectares} hectares • 
                Used: {availableHectares[formData.farmLocation].usedHectares} hectares
              </Text>
            </View>
          )}
          
          {farmLocations.length === 0 && !loadingFarms && (
            <Text style={styles.noFarmsText}>
              No farms found. Please add farms in Farm Details first.
            </Text>
          )}
          
          {errors.farmLocation && <Text style={styles.errorText}>{errors.farmLocation}</Text>}
        </View>
      </View>
    );
  };

  const HectareInputField = () => {
    if (isEditing) return null; // Hide in edit mode
    
    return (
      <View style={styles.section}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Hectares to Use *</Text>
          <TextInput
            style={[styles.input, errors.hectares && styles.inputError]}
            value={formData.hectares.toString()}
            onChangeText={(text) => {
              const hectares = parseFloat(text) || 0;
              updateField('hectares', hectares);
            }}
            placeholder="Enter hectares"
            keyboardType="numeric"
            returnKeyType="done"
          />
          {formData.farmLocation && availableHectares[formData.farmLocation] && (
            <Text style={[
              styles.hectareWarning,
              formData.hectares > availableHectares[formData.farmLocation].availableHectares && styles.hectareWarningError
            ]}>
              {formData.hectares > availableHectares[formData.farmLocation].availableHectares 
                ? `Exceeds available hectares by ${formData.hectares - availableHectares[formData.farmLocation].availableHectares}`
                : `${availableHectares[formData.farmLocation].availableHectares - formData.hectares} hectares remaining`
              }
            </Text>
          )}
          {errors.hectares && <Text style={styles.errorText}>{errors.hectares}</Text>}
        </View>
      </View>
    );
  };

  const CropTypeGrid = () => {
    if (isEditing) return null; // Hide in edit mode
    
    return (
      <View style={styles.cropTypeSection}>
        <Text style={styles.sectionLabel}>Select Crop Type *</Text>
        <View style={styles.cropTypeGrid}>
          {CROP_TYPES.map((cropType) => (
            <TouchableOpacity
              key={cropType.name}
              style={[
                styles.cropTypeButton,
                formData.type === cropType.name && styles.cropTypeButtonSelected
              ]}
              onPress={() => handleCropTypeSelect(cropType)}
            >
              <View style={styles.cropImageContainer}>
                <Image 
                  source={{ uri: cropType.image }} 
                  style={styles.cropImage}
                  resizeMode="cover"
                  onError={(e) => console.log('Image load error:', cropType.name, e.nativeEvent.error)}
                />
                <View style={styles.cropImageOverlay} />
                <Text style={styles.cropTypeName}>{cropType.name}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        {errors.type && <Text style={styles.errorText}>{errors.type}</Text>}
      </View>
    );
  };

  const CropNameField = () => {
    if (isEditing) return null; // Hide in edit mode
    
    return (
      <View style={styles.section}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Crop Name *</Text>
          <TouchableOpacity 
            style={[styles.input, errors.name && styles.inputError]}
            onPress={() => {
              if (formData.type) {
                setShowCropNameSuggestions(true);
              }
            }}
          >
            <Text style={[
              styles.cropNameInputText,
              !formData.name && styles.cropNameInputPlaceholder
            ]}>
              {formData.name || "Select crop name"}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#4CAF50" />
          </TouchableOpacity>
          {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
        </View>
      </View>
    );
  };

  const HealthStatusGrid = () => (
    <View style={styles.healthStatusSection}>
      <Text style={styles.sectionLabel}>Health Status</Text>
      <View style={styles.healthStatusGrid}>
        {HEALTH_STATUS_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.healthStatusButton,
              formData.healthStatus === option.value && styles.healthStatusButtonSelected
            ]}
            onPress={() => updateField('healthStatus', option.value)}
          >
            <MaterialCommunityIcons 
              name={option.icon} 
              size={20} 
              color={option.color} 
              style={styles.healthIcon}
            />
            <Text style={styles.healthStatusText}>{option.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const GrowthStageSelector = () => {
    const progressColor = getProgressBarColor(formData.growthStage);

    return (
      <View style={styles.growthStageSection}>
        <View style={styles.growthStageHeader}>
          <Text style={styles.sectionLabel}>Growth Stage</Text>
          <Text style={[styles.growthStageValue, { color: progressColor }]}>
            {formData.growthStage}%
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarBackground}>
            <View 
              style={[
                styles.progressBarFill,
                { 
                  width: `${formData.growthStage}%`,
                  backgroundColor: progressColor
                }
              ]} 
            />
          </View>
        </View>

        {/* Percentage Buttons */}
        <View style={styles.percentageButtonsContainer}>
          <Text style={styles.percentageLabel}>Quick Select:</Text>
          <View style={styles.percentageButtons}>
            {[0, 25, 50, 75, 100].map((percentage) => (
              <TouchableOpacity
                key={percentage}
                style={[
                  styles.percentageButton,
                  formData.growthStage === percentage && styles.percentageButtonSelected
                ]}
                onPress={() => handlePercentageSelect(percentage)}
              >
                <Text style={[
                  styles.percentageButtonText,
                  formData.growthStage === percentage && styles.percentageButtonTextSelected
                ]}>
                  {percentage}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={styles.sliderHint}>
          Tap percentage buttons to set growth stage
        </Text>
      </View>
    );
  };

  const DropdownModal = ({ 
    visible, 
    title, 
    options, 
    selectedValue, 
    onSelect, 
    onClose 
  }) => {
    if (!visible) return null;

    return (
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
        <View style={styles.dropdownOverlay}>
          <View style={styles.dropdownContainer}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownTitle}>{title}</Text>
              <TouchableOpacity onPress={onClose} style={styles.dropdownClose}>
                <Ionicons name="close" size={24} color="#2E2E2E" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.dropdownContent}>
              {options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dropdownOption,
                    selectedValue === option && styles.dropdownOptionSelected
                  ]}
                  onPress={() => onSelect(option)}
                >
                  <Text style={[
                    styles.dropdownOptionText,
                    selectedValue === option && styles.dropdownOptionTextSelected
                  ]}>
                    {option}
                  </Text>
                  {selectedValue === option && (
                    <Ionicons name="checkmark" size={20} color="#4CAF50" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  const CropNameSuggestionsModal = () => {
    if (!showCropNameSuggestions || !selectedCropType) return null;

    return (
      <Modal visible={showCropNameSuggestions} transparent animationType="slide" onRequestClose={() => setShowCropNameSuggestions(false)}>
        <View style={styles.dropdownOverlay}>
          <View style={styles.dropdownContainer}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownTitle}>Select {selectedCropType.name} Variety</Text>
              <TouchableOpacity onPress={() => setShowCropNameSuggestions(false)} style={styles.dropdownClose}>
                <Ionicons name="close" size={24} color="#2E2E2E" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.dropdownContent}>
              {selectedCropType.suggestions.map((cropSuggestion, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dropdownOption,
                    formData.name === cropSuggestion.name && styles.dropdownOptionSelected
                  ]}
                  onPress={() => handleCropNameSelect(cropSuggestion)}
                >
                  <View style={styles.cropSuggestionContent}>
                    <Image 
                      source={{ uri: cropSuggestion.image }} 
                      style={styles.cropSuggestionImage}
                      resizeMode="cover"
                    />
                    <Text style={[
                      styles.dropdownOptionText,
                      formData.name === cropSuggestion.name && styles.dropdownOptionTextSelected
                    ]}>
                      {cropSuggestion.name}
                    </Text>
                  </View>
                  {formData.name === cropSuggestion.name && (
                    <Ionicons name="checkmark" size={20} color="#4CAF50" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#2E2E2E" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {isEditing ? 'Update Crop Status' : 'Add New Crop to Farm'}
          </Text>
          <TouchableOpacity
            onPress={handleSave}
            style={[
              styles.saveButton,
              (!isEditing && (!formData.name || !formData.type || !formData.farmLocation || !formData.hectares)) && styles.saveButtonDisabled
            ]}
            disabled={!isEditing && (!formData.name || !formData.type || !formData.farmLocation || !formData.hectares)}
          >
            <Text style={styles.saveButtonText}>
              {isEditing ? 'Update' : 'Add Crop'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Only show these fields when adding new crop */}
          {!isEditing && (
            <>
              {/* Farm Location First */}
              <FarmLocationField />
              
              {/* Hectare Input */}
              <HectareInputField />
              
              {/* Crop Type Selection */}
              <CropTypeGrid />
              
              {/* Crop Name Selection */}
              <CropNameField />
            </>
          )}

          {/* Always show these fields (for both add and edit) */}
          <GrowthStageSelector />
          <HealthStatusGrid />

          {/* Bottom Spacing */}
          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Location Dropdown Modal - Only show when not editing */}
        {!isEditing && (
          <>
            <DropdownModal
              visible={showLocationDropdown}
              title="Select Farm Location"
              options={farmLocations}
              selectedValue={formData.farmLocation}
              onSelect={handleLocationSelect}
              onClose={() => setShowLocationDropdown(false)}
            />
            <CropNameSuggestionsModal />
          </>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#F7F4EE',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    backgroundColor: 'white',
  },
  closeButton: { 
    padding: 4 
  },
  modalTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#2E2E2E' 
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
  },
  saveButtonDisabled: { 
    backgroundColor: '#C8E6C9' 
  },
  saveButtonText: { 
    color: 'white', 
    fontWeight: '600', 
    fontSize: 16 
  },
  scrollContent: { 
    flex: 1, 
    paddingHorizontal: 20 
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  inputGroup: {
    marginBottom: 0,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2E2E2E',
    marginBottom: 8,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2E2E2E',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  inputError: { 
    borderColor: '#F44336' 
  },
  errorText: { 
    color: '#F44336', 
    fontSize: 12, 
    marginTop: 4 
  },
  cropNameInputText: { 
    fontSize: 16, 
    color: '#2E2E2E' 
  },
  cropNameInputPlaceholder: { 
    color: '#9B9B9B' 
  },
  cropTypeSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionLabel: { 
    fontSize: 14, 
    fontWeight: '500', 
    color: '#2E2E2E', 
    marginBottom: 12 
  },
  cropTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  cropTypeButton: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E8E8E8',
  },
  cropTypeButtonSelected: {
    borderColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  cropImageContainer: { 
    width: '100%', 
    height: '100%',
    position: 'relative',
  },
  cropImage: { 
    width: '100%', 
    height: '100%',
    backgroundColor: '#F8F8F8'
  },
  cropImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  cropTypeName: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  dropdownInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  dropdownInputText: { 
    fontSize: 16, 
    color: '#2E2E2E' 
  },
  dropdownInputPlaceholder: { 
    color: '#9B9B9B' 
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dropdownContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  dropdownTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
  },
  dropdownClose: {
    padding: 4,
  },
  dropdownContent: {
    maxHeight: 300,
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dropdownOptionSelected: {
    backgroundColor: '#E8F5E8',
  },
  dropdownOptionText: {
    fontSize: 16,
    color: '#2E2E2E',
    flex: 1,
    marginLeft: 12,
  },
  dropdownOptionTextSelected: {
    color: '#4CAF50',
    fontWeight: '500',
  },
  cropSuggestionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cropSuggestionImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  growthStageSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  growthStageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  growthStageValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
    transition: 'width 0.3s ease',
  },
  sliderHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
  },
  percentageButtonsContainer: {
    marginTop: 8,
  },
  percentageLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2E2E2E',
    marginBottom: 8,
  },
  percentageButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  percentageButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  percentageButtonSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  percentageButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  percentageButtonTextSelected: {
    color: 'white',
  },
  healthStatusSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  healthStatusGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  healthStatusButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E8E8E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  healthStatusButtonSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  healthIcon: {
    marginBottom: 8,
  },
  healthStatusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#2E2E2E',
    textAlign: 'center',
  },
  hectareDetails: {
    marginTop: 4,
  },
  hectareInfo: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
  },
  hectareSubInfo: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  hectareWarning: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  hectareWarningError: {
    color: '#F44336',
    fontWeight: '500',
  },
  noFarmsText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 4,
    fontStyle: 'italic',
  },
});

export default AddCropModal;