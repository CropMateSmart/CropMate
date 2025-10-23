// screens/MyCrops/components/AddCropModal.js
import React, { useState, useEffect } from 'react'; // Added useEffect
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Alert,
  Platform
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { CROP_TYPES, GROWTH_STAGES, HEALTH_STATUS, SOIL_TYPES } from '../utils/constants';

// Farm location data with areas
const FARM_LOCATIONS = {
  'Sunshine Valley Farm': {
    name: 'Sunshine Valley Farm',
    areas: ['North Field (5 acres)', 'South Field (3 acres)', 'Greenhouse Complex', 'Orchard Section', 'Vegetable Beds']
  },
  'Riverbend Acres': {
    name: 'Riverbend Acres', 
    areas: ['Field A - Corn (8 acres)', 'Field B - Wheat (6 acres)', 'Experimental Plot', 'Herb Garden', 'High Tunnel']
  },
  'Greenhaven Organic': {
    name: 'Greenhaven Organic',
    areas: ['Main Field (10 acres)', 'Greenhouse 1', 'Greenhouse 2', 'Raised Beds', 'Compost Area']
  }
};

const AddCropModal = ({ visible, onClose, onSave, editCrop }) => {
  const isEditing = !!editCrop;
  
  // Date picker states
  const [showPlantedDatePicker, setShowPlantedDatePicker] = useState(false);
  const [showHarvestDatePicker, setShowHarvestDatePicker] = useState(false);
  
  // Dropdown states
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    type: CROP_TYPES.VEGETABLE,
    variety: '',
    plantedDate: new Date().toISOString().split('T')[0],
    expectedHarvestDate: '',
    growthStage: GROWTH_STAGES.SEEDLING,
    health: HEALTH_STATUS.GOOD.label,
    location: '',
    area: '',
    soilType: SOIL_TYPES.LOAMY,
    notes: '',
    image: '🌱'
  });

  const [errors, setErrors] = useState({});

  // Debug the editCrop prop
  useEffect(() => {
    console.log('🔵 AddCropModal - editCrop received:', editCrop);
    console.log('🔵 AddCropModal - isEditing:', isEditing);
    
    if (isEditing && editCrop) {
      console.log('🔵 AddCropModal - editCrop properties:', Object.keys(editCrop));
      console.log('🔵 AddCropModal - editCrop values:', {
        name: editCrop.name,
        variety: editCrop.variety,
        type: editCrop.type,
        location: editCrop.location,
        area: editCrop.area,
        soilType: editCrop.soilType,
        plantedDate: editCrop.plantedDate,
        expectedHarvestDate: editCrop.expectedHarvestDate,
        growthStage: editCrop.growthStage,
        health: editCrop.health,
        notes: editCrop.notes,
        image: editCrop.image
      });
    }
  }, [editCrop, isEditing]);

  // Initialize form data when editCrop changes
  useEffect(() => {
    if (isEditing && editCrop) {
      setFormData({
        name: editCrop.name || '',
        type: editCrop.type || CROP_TYPES.VEGETABLE,
        variety: editCrop.variety || '',
        plantedDate: editCrop.plantedDate || new Date().toISOString().split('T')[0],
        expectedHarvestDate: editCrop.expectedHarvestDate || '',
        growthStage: editCrop.growthStage || GROWTH_STAGES.SEEDLING,
        health: editCrop.health || HEALTH_STATUS.GOOD.label,
        location: editCrop.location || '',
        area: editCrop.area || '',
        soilType: editCrop.soilType || SOIL_TYPES.LOAMY,
        notes: editCrop.notes || '',
        image: editCrop.image || '🌱'
      });
    } else {
      // Reset form for new crop
      setFormData({
        name: '',
        type: CROP_TYPES.VEGETABLE,
        variety: '',
        plantedDate: new Date().toISOString().split('T')[0],
        expectedHarvestDate: '',
        growthStage: GROWTH_STAGES.SEEDLING,
        health: HEALTH_STATUS.GOOD.label,
        location: '',
        area: '',
        soilType: SOIL_TYPES.LOAMY,
        notes: '',
        image: '🌱'
      });
    }
  }, [editCrop, isEditing]);

  const validateForm = () => {
    const newErrors = {};
    
    // Only validate required fields when adding new crop
    if (!isEditing) {
      if (!formData.name.trim()) newErrors.name = 'Crop name is required';
      if (!formData.location.trim()) newErrors.location = 'Location is required';
      if (!formData.area.trim()) newErrors.area = 'Area is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    
    console.log('🟢 Saving crop data:', formData);
    onSave(formData);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      name: '',
      type: CROP_TYPES.VEGETABLE,
      variety: '',
      plantedDate: new Date().toISOString().split('T')[0],
      expectedHarvestDate: '',
      growthStage: GROWTH_STAGES.SEEDLING,
      health: HEALTH_STATUS.GOOD.label,
      location: '',
      area: '',
      soilType: SOIL_TYPES.LOAMY,
      notes: '',
      image: '🌱'
    });
    setErrors({});
    setShowPlantedDatePicker(false);
    setShowHarvestDatePicker(false);
    setShowLocationDropdown(false);
    setShowAreaDropdown(false);
    onClose();
  };

  const updateField = (field, value) => {
    console.log(`🟡 Updating field ${field}:`, value);
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Location and Area handlers
  const handleLocationSelect = (location) => {
    updateField('location', location);
    updateField('area', ''); // Reset area when location changes
    setShowLocationDropdown(false);
  };

  const handleAreaSelect = (area) => {
    updateField('area', area);
    setShowAreaDropdown(false);
  };

  // Date handling functions
  const handlePlantedDateChange = (event, selectedDate) => {
    setShowPlantedDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      updateField('plantedDate', formattedDate);
    }
  };

  const handleHarvestDateChange = (event, selectedDate) => {
    setShowHarvestDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      updateField('expectedHarvestDate', formattedDate);
    }
  };

  const formatDisplayDate = (dateString) => {
    if (!dateString) return 'Not set';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.log('Date formatting error:', error);
      return 'Invalid date';
    }
  };

  const CropEmojiPicker = () => {
    const emojis = ['🌱', '🌽', '🍅', '🥬', '🥕', '🍓', '🥦',];
    
    return (
      <View style={styles.emojiSection}>
        <Text style={styles.sectionLabel}>Select Emoji</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.emojiContainer}>
            {emojis.map(emoji => (
              <TouchableOpacity
                key={emoji}
                style={[
                  styles.emojiButton,
                  formData.image === emoji && styles.emojiButtonSelected
                ]}
                onPress={() => updateField('image', emoji)}
              >
                <Text style={styles.emojiText}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  };

  const PickerSection = ({ label, value, options, onValueChange }) => (
    <View style={styles.pickerSection}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.pickerContainer}>
          {options.map(option => (
            <TouchableOpacity
              key={option}
              style={[
                styles.pickerOption,
                value === option && styles.pickerOptionSelected
              ]}
              onPress={() => onValueChange(option)}
            >
              <Text style={[
                styles.pickerOptionText,
                value === option && styles.pickerOptionTextSelected
              ]}>
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const DropdownField = ({ 
    label, 
    value, 
    onPress, 
    placeholder = "Select option",
    showDropdown,
    onCloseDropdown
  }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity 
        style={styles.dropdownInput}
        onPress={onPress}
      >
        <Text style={[
          styles.dropdownInputText,
          !value && styles.dropdownInputPlaceholder
        ]}>
          {value || placeholder}
        </Text>
        <Ionicons 
          name={showDropdown ? "chevron-up" : "chevron-down"} 
          size={20} 
          color="#4CAF50" 
        />
      </TouchableOpacity>
    </View>
  );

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
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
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

  const DatePickerField = ({ 
    label, 
    value, 
    onPress, 
    placeholder = "Select date" 
  }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity 
        style={styles.dateInput}
        onPress={onPress}
      >
        <Text style={[
          styles.dateInputText,
          !value && styles.dateInputPlaceholder
        ]}>
          {value ? formatDisplayDate(value) : placeholder}
        </Text>
        <Ionicons name="calendar" size={20} color="#4CAF50" />
      </TouchableOpacity>
    </View>
  );

  // Custom Date Picker Modal for better styling
  const DatePickerModal = ({ visible, value, onChange, onClose, title }) => {
    if (!visible) return null;

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.datePickerOverlay}>
          <View style={styles.datePickerContainer}>
            <View style={styles.datePickerHeader}>
              <Text style={styles.datePickerTitle}>{title}</Text>
              <TouchableOpacity onPress={onClose} style={styles.datePickerClose}>
                <Ionicons name="close" size={24} color="#2E2E2E" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.datePickerContent}>
              <DateTimePicker
                value={value ? new Date(value) : new Date()}
                mode="date"
                display="spinner"
                onChange={onChange}
                style={styles.datePicker}
                textColor="#2E2E2E"
                themeVariant="light"
              />
            </View>
            
            <View style={styles.datePickerActions}>
              <TouchableOpacity 
                style={styles.datePickerButton}
                onPress={onClose}
              >
                <Text style={styles.datePickerButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.datePickerButton, styles.datePickerButtonPrimary]}
                onPress={onClose}
              >
                <Text style={[styles.datePickerButtonText, styles.datePickerButtonPrimaryText]}>
                  Select Date
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // Render crop information display for edit mode
  const CropInfoDisplay = () => {
    if (!isEditing) return null;

    console.log('🔵 CropInfoDisplay - formData:', formData);

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Crop Information</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Crop Name:</Text>
          <Text style={styles.infoValue}>{formData.name || 'Not specified'}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Variety:</Text>
          <Text style={styles.infoValue}>{formData.variety || 'Not specified'}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Type:</Text>
          <Text style={styles.infoValue}>{formData.type || 'Not specified'}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Location:</Text>
          <Text style={styles.infoValue}>{formData.location || 'Not specified'}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Area:</Text>
          <Text style={styles.infoValue}>{formData.area || 'Not specified'}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Soil Type:</Text>
          <Text style={styles.infoValue}>{formData.soilType || 'Not specified'}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Planted Date:</Text>
          <Text style={styles.infoValue}>{formatDisplayDate(formData.plantedDate)}</Text>
        </View>
        
        {formData.expectedHarvestDate && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Expected Harvest:</Text>
            <Text style={styles.infoValue}>{formatDisplayDate(formData.expectedHarvestDate)}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#2E2E2E" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {isEditing ? 'Update Crop' : 'Add New Crop'}
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>{isEditing ? 'Update' : 'Save'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {isEditing ? (
            // EDIT MODE - Only show editable fields
            <>
              {/* Display current crop information (read-only) */}
              <CropInfoDisplay />

              {/* Editable fields for edit mode */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Update Crop Status</Text>
                
                <PickerSection
                  label="Growth Stage"
                  value={formData.growthStage}
                  options={Object.values(GROWTH_STAGES)}
                  onValueChange={(value) => updateField('growthStage', value)}
                />

                <PickerSection
                  label="Health Status"
                  value={formData.health}
                  options={Object.values(HEALTH_STATUS).map(status => status.label)}
                  onValueChange={(value) => updateField('health', value)}
                />
              </View>

              {/* Notes Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Additional Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => updateField('notes', text)}
                  placeholder="Update notes about this crop..."
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </>
          ) : (
            // ADD MODE - Show all fields
            <>
              {/* Basic Information */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Basic Information</Text>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Crop Name *</Text>
                  <TextInput
                    style={[styles.input, errors.name && styles.inputError]}
                    value={formData.name}
                    onChangeText={(text) => updateField('name', text)}
                    placeholder="e.g., Tomatoes, Corn, Lettuce"
                  />
                  {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Variety</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.variety}
                    onChangeText={(text) => updateField('variety', text)}
                    placeholder="e.g., Cherry, Sweet Corn, Romaine"
                  />
                </View>
              </View>

              {/* Emoji Picker */}
              <CropEmojiPicker />

              {/* Type & Growth */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Type & Growth</Text>
                
                <PickerSection
                  label="Crop Type"
                  value={formData.type}
                  options={Object.values(CROP_TYPES)}
                  onValueChange={(value) => updateField('type', value)}
                />

                <PickerSection
                  label="Growth Stage"
                  value={formData.growthStage}
                  options={Object.values(GROWTH_STAGES)}
                  onValueChange={(value) => updateField('growthStage', value)}
                />

                <PickerSection
                  label="Health Status"
                  value={formData.health}
                  options={Object.values(HEALTH_STATUS).map(status => status.label)}
                  onValueChange={(value) => updateField('health', value)}
                />
              </View>

              {/* Location & Soil */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Location & Soil</Text>
                
                {/* Location Dropdown */}
                <DropdownField
                  label="Farm Location *"
                  value={formData.location}
                  onPress={() => setShowLocationDropdown(true)}
                  placeholder="Select farm location"
                  showDropdown={showLocationDropdown}
                  onCloseDropdown={() => setShowLocationDropdown(false)}
                />
                {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}

                {/* Area Dropdown */}
                <DropdownField
                  label="Field/Area *"
                  value={formData.area}
                  onPress={() => {
                    if (!formData.location) {
                      Alert.alert('Select Location', 'Please select a farm location first');
                      return;
                    }
                    setShowAreaDropdown(true);
                  }}
                  placeholder={formData.location ? "Select area" : "Select location first"}
                  showDropdown={showAreaDropdown}
                  onCloseDropdown={() => setShowAreaDropdown(false)}
                />
                {errors.area && <Text style={styles.errorText}>{errors.area}</Text>}

                <PickerSection
                  label="Soil Type"
                  value={formData.soilType}
                  options={Object.values(SOIL_TYPES)}
                  onValueChange={(value) => updateField('soilType', value)}
                />
              </View>

              {/* Dates */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Dates</Text>
                
                <DatePickerField
                  label="Planted Date"
                  value={formData.plantedDate}
                  onPress={() => setShowPlantedDatePicker(true)}
                  placeholder="Select planted date"
                />

                <DatePickerField
                  label="Expected Harvest Date"
                  value={formData.expectedHarvestDate}
                  onPress={() => setShowHarvestDatePicker(true)}
                  placeholder="Select expected harvest date"
                />
              </View>

              {/* Notes */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Additional Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => updateField('notes', text)}
                  placeholder="Any additional notes about this crop..."
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            </>
          )}

          {/* Bottom Spacing */}
          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Location Dropdown Modal */}
        <DropdownModal
          visible={showLocationDropdown}
          title="Select Farm Location"
          options={Object.keys(FARM_LOCATIONS)}
          selectedValue={formData.location}
          onSelect={handleLocationSelect}
          onClose={() => setShowLocationDropdown(false)}
        />

        {/* Area Dropdown Modal */}
        <DropdownModal
          visible={showAreaDropdown}
          title={`Select Area in ${formData.location}`}
          options={formData.location ? FARM_LOCATIONS[formData.location]?.areas || [] : []}
          selectedValue={formData.area}
          onSelect={handleAreaSelect}
          onClose={() => setShowAreaDropdown(false)}
        />

        {/* Custom Date Pickers */}
        <DatePickerModal
          visible={showPlantedDatePicker}
          value={formData.plantedDate}
          onChange={handlePlantedDateChange}
          onClose={() => setShowPlantedDatePicker(false)}
          title="Select Planted Date"
        />

        <DatePickerModal
          visible={showHarvestDatePicker}
          value={formData.expectedHarvestDate}
          onChange={handleHarvestDateChange}
          onClose={() => setShowHarvestDatePicker(false)}
          title="Select Harvest Date"
        />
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
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 20,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2E2E2E',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2E2E2E',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  inputError: {
    borderColor: '#F44336',
  },
  errorText: {
    color: '#F44336',
    fontSize: 12,
    marginTop: 4,
  },
  textArea: {
    minHeight: 100,
  },
  // Info display styles for edit mode
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#7B7B7B',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#2E2E2E',
    fontWeight: '400',
    flex: 1,
    textAlign: 'right',
  },
  // Dropdown Styles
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
    color: '#2E2E2E',
  },
  dropdownInputPlaceholder: {
    color: '#9B9B9B',
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
  },
  dropdownOptionTextSelected: {
    color: '#4CAF50',
    fontWeight: '500',
  },
  // Date Input Styles
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  dateInputText: {
    fontSize: 16,
    color: '#2E2E2E',
  },
  dateInputPlaceholder: {
    color: '#9B9B9B',
  },
  // Date Picker Modal Styles
  datePickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  datePickerContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  datePickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
  },
  datePickerClose: {
    padding: 4,
  },
  datePickerContent: {
    padding: 20,
  },
  datePicker: {
    backgroundColor: 'white',
  },
  datePickerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
    gap: 12,
  },
  datePickerButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F8F8F8',
  },
  datePickerButtonPrimary: {
    backgroundColor: '#4CAF50',
  },
  datePickerButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  datePickerButtonPrimaryText: {
    color: 'white',
  },
  emojiSection: {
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
    marginBottom: 12,
  },
  emojiContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  emojiButton: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#F8F8F8',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  emojiButtonSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  emojiText: {
    fontSize: 24,
  },
  pickerSection: {
    marginBottom: 16,
  },
  pickerContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  pickerOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  pickerOptionSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  pickerOptionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  pickerOptionTextSelected: {
    color: 'white',
  },
});

export default AddCropModal;