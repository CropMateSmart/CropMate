// screens/MyCrops/components/AddCropModal.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CROP_TYPES, GROWTH_STAGES, HEALTH_STATUS, SOIL_TYPES } from '../utils/constants';

const AddCropModal = ({ visible, onClose, onSave, editCrop }) => {
  const isEditing = !!editCrop;
  
  const [formData, setFormData] = useState({
    name: editCrop?.name || '',
    type: editCrop?.type || CROP_TYPES.VEGETABLE,
    variety: editCrop?.variety || '',
    plantedDate: editCrop?.plantedDate || new Date().toISOString().split('T')[0],
    expectedHarvestDate: editCrop?.expectedHarvestDate || '',
    growthStage: editCrop?.growthStage || GROWTH_STAGES.SEEDLING,
    health: editCrop?.health || HEALTH_STATUS.GOOD.label,
    location: editCrop?.location || '',
    area: editCrop?.area || '',
    soilType: editCrop?.soilType || SOIL_TYPES.LOAMY,
    notes: editCrop?.notes || '',
    image: editCrop?.image || '🌱'
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Crop name is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.area.trim()) newErrors.area = 'Area is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    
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
    onClose();
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const CropEmojiPicker = () => {
    const emojis = ['🌱', '🌽', '🍅', '🥬', '🥕', '🍓', '🫑', '🥦', '🍆', '🌶️'];
    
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
            {isEditing ? 'Edit Crop' : 'Add New Crop'}
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location *</Text>
              <TextInput
                style={[styles.input, errors.location && styles.inputError]}
                value={formData.location}
                onChangeText={(text) => updateField('location', text)}
                placeholder="e.g., Field A, Greenhouse, Backyard"
              />
              {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Area *</Text>
              <TextInput
                style={[styles.input, errors.area && styles.inputError]}
                value={formData.area}
                onChangeText={(text) => updateField('area', text)}
                placeholder="e.g., 0.5 acres, 100 sq ft"
              />
              {errors.area && <Text style={styles.errorText}>{errors.area}</Text>}
            </View>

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
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Planted Date</Text>
              <TextInput
                style={styles.input}
                value={formData.plantedDate}
                onChangeText={(text) => updateField('plantedDate', text)}
                placeholder="YYYY-MM-DD"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Expected Harvest Date</Text>
              <TextInput
                style={styles.input}
                value={formData.expectedHarvestDate}
                onChangeText={(text) => updateField('expectedHarvestDate', text)}
                placeholder="YYYY-MM-DD"
              />
            </View>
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

          {/* Bottom Spacing */}
          <View style={{ height: 100 }} />
        </ScrollView>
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