// screens/MyCrops/components/CropSummaryModal.js
import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const HEALTH_STATUS = {
  EXCELLENT: { label: 'Excellent', color: '#4CAF50', icon: 'checkmark-circle' },
  GOOD: { label: 'Good', color: '#8BC34A', icon: 'leaf' },
  FAIR: { label: 'Fair', color: '#FF9800', icon: 'alert-circle' },
  POOR: { label: 'Poor', color: '#F44336', icon: 'warning' }
};

const CropSummaryModal = ({ visible, crop, onClose }) => {
  console.log('🔵 Modal visible:', visible);
  console.log('🔵 Modal crop data:', crop);
  console.log('🔵 Crop properties:', crop ? Object.keys(crop) : 'No crop data');

  if (!visible) {
    return null;
  }

  // Safe crop data access with fallbacks
  const safeCrop = crop || {};
  const healthConfig = Object.values(HEALTH_STATUS).find(status => status.label === safeCrop.health) || HEALTH_STATUS.GOOD;

  const formatDate = (dateString) => {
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

  const getDaysUntilHarvest = () => {
    if (!safeCrop.expectedHarvestDate) return null;
    try {
      const harvestDate = new Date(safeCrop.expectedHarvestDate);
      const today = new Date();
      const diffTime = harvestDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 0;
    } catch (error) {
      console.log('Harvest date calculation error:', error);
      return null;
    }
  };

  const daysUntilHarvest = getDaysUntilHarvest();

  // If no crop data is provided, show a message
  if (!crop) {
    return (
      <Modal
        visible={visible}
        transparent={true}
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <View style={styles.contentCard}>
              <View style={styles.header}>
                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                  <Ionicons name="close" size={24} color="#2E2E2E" />
                </TouchableOpacity>
                <Text style={styles.title}>Crop Details</Text>
                <View style={styles.placeholder} />
              </View>
              <View style={styles.errorContainer}>
                <Ionicons name="warning" size={48} color="#FF9800" />
                <Text style={styles.errorText}>No crop data available</Text>
                <Text style={styles.errorSubtext}>Please select a crop to view details</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.contentCard}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Ionicons name="close" size={24} color="#2E2E2E" />
              </TouchableOpacity>
              <Text style={styles.title}>Crop Details</Text>
              <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
              {/* Crop Header Section */}
              <View style={styles.cropHeader}>
                <Text style={styles.cropEmoji}>{safeCrop.image || safeCrop.emoji || '🌱'}</Text>
                <View style={styles.cropTitle}>
                  <Text style={styles.cropName}>{safeCrop.name || 'Unnamed Crop'}</Text>
                  <Text style={styles.cropVariety}>{safeCrop.variety || safeCrop.type || 'No variety specified'}</Text>
                </View>
                <View style={[styles.healthBadge, { backgroundColor: healthConfig.color }]}>
                  <Ionicons name={healthConfig.icon} size={16} color="#FFFFFF" />
                  <Text style={styles.healthText}>{safeCrop.health || 'Unknown'}</Text>
                </View>
              </View>

              {/* Quick Stats */}
              <View style={styles.statsSection}>
                <View style={styles.statItem}>
                  <MaterialCommunityIcons name="sprout" size={24} color="#4CAF50" />
                  <Text style={styles.statValue}>{safeCrop.growthStage || safeCrop.stage || 'Unknown'}</Text>
                  <Text style={styles.statLabel}>Growth Stage</Text>
                </View>
                <View style={styles.statItem}>
                  <MaterialCommunityIcons name="calendar" size={24} color="#4CAF50" />
                  <Text style={styles.statValue}>
                    {daysUntilHarvest !== null ? `${daysUntilHarvest}d` : 'N/A'}
                  </Text>
                  <Text style={styles.statLabel}>To Harvest</Text>
                </View>
                <View style={styles.statItem}>
                  <MaterialCommunityIcons name="tape-measure" size={24} color="#4CAF50" />
                  <Text style={styles.statValue}>{safeCrop.area || safeCrop.size || 'N/A'}</Text>
                  <Text style={styles.statLabel}>Area</Text>
                </View>
              </View>

              {/* Crop Details */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Crop Information</Text>
                
                <View style={styles.detailItem}>
                  <MaterialCommunityIcons name="sprout" size={20} color="#666" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Crop Type</Text>
                    <Text style={styles.detailValue}>{safeCrop.type || safeCrop.cropType || 'Not specified'}</Text>
                  </View>
                </View>

                <View style={styles.detailItem}>
                  <Ionicons name="business" size={20} color="#666" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Farm Location</Text>
                    <Text style={styles.detailValue}>{safeCrop.location || safeCrop.farmLocation || 'Not specified'}</Text>
                  </View>
                </View>

                <View style={styles.detailItem}>
                  <MaterialCommunityIcons name="leaf" size={20} color="#666" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Soil Type</Text>
                    <Text style={styles.detailValue}>{safeCrop.soilType || safeCrop.soil || 'Not specified'}</Text>
                  </View>
                </View>
              </View>

              {/* Dates Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Important Dates</Text>
                
                <View style={styles.detailItem}>
                  <MaterialCommunityIcons name="calendar-arrow-right" size={20} color="#4CAF50" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Planted Date</Text>
                    <Text style={styles.detailValue}>{formatDate(safeCrop.plantedDate)}</Text>
                  </View>
                </View>

                <View style={styles.detailItem}>
                  <MaterialCommunityIcons name="calendar-check" size={20} color="#FF9800" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Expected Harvest</Text>
                    <Text style={styles.detailValue}>{formatDate(safeCrop.expectedHarvestDate)}</Text>
                  </View>
                </View>
              </View>

              {/* Notes Section */}
              {safeCrop.notes ? (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Farmer's Notes</Text>
                  <View style={styles.notesContainer}>
                    <Text style={styles.notesText}>{safeCrop.notes}</Text>
                  </View>
                </View>
              ) : null}

              {/* Bottom Spacing */}
              <View style={styles.bottomSpacing} />
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  contentCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    overflow: 'hidden',
    maxHeight: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    backgroundColor: '#F8FCF8',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E2E2E',
  },
  placeholder: {
    width: 24,
  },
  scrollContent: {
    flex: 1,
  },
  cropHeader: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F8FCF8',
    borderBottomWidth: 1,
    borderBottomColor: '#E8F5E8',
  },
  cropEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  cropTitle: {
    alignItems: 'center',
    marginBottom: 16,
  },
  cropName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E2E2E',
    textAlign: 'center',
    marginBottom: 4,
  },
  cropVariety: {
    fontSize: 18,
    color: '#7B7B7B',
    textAlign: 'center',
  },
  healthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  healthText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#F0F7F0',
    borderBottomWidth: 1,
    borderBottomColor: '#E8F5E8',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E2E2E',
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#7B7B7B',
    textAlign: 'center',
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailText: {
    marginLeft: 12,
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#7B7B7B',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2E2E2E',
  },
  notesContainer: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 16,
  },
  notesText: {
    fontSize: 14,
    color: '#2E2E2E',
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 20,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E2E2E',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtext: {
    fontSize: 14,
    color: '#7B7B7B',
    textAlign: 'center',
  },
});

export default CropSummaryModal;