// screens/MyCrops/components/CropSummaryModal.js
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Animated
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { HEALTH_STATUS, GROWTH_STAGES } from '../utils/constants';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const CropSummaryModal = ({ visible, crop, onClose }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      // Reset animations
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
      scaleAnim.setValue(0.8);

      // Start animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      // Animate out
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 50,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [visible]);

  if (!crop) return null;

  const healthConfig = HEALTH_STATUS[crop.health] || HEALTH_STATUS.GOOD;

  const getGrowthProgress = () => {
    const stages = Object.values(GROWTH_STAGES);
    const currentIndex = stages.indexOf(crop.growthStage);
    return ((currentIndex + 1) / stages.length) * 100;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getDaysUntilHarvest = () => {
    if (!crop.expectedHarvestDate) return null;
    const harvestDate = new Date(crop.expectedHarvestDate);
    const today = new Date();
    const diffTime = harvestDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilHarvest = getDaysUntilHarvest();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={styles.backgroundTouchable}
          activeOpacity={1}
          onPress={onClose}
        >
          <Animated.View 
            style={[
              styles.gradientBackground,
              {
                opacity: fadeAnim
              }
            ]}
          >
            <LinearGradient
              colors={['rgba(76, 175, 80, 0.4)', 'rgba(76, 175, 80, 0.2)', 'rgba(76, 175, 80, 0.1)']}
              style={styles.gradient}
              blurRadius={20}
            />
          </Animated.View>
          
          <Animated.View 
            style={[
              styles.modalContainer,
              {
                opacity: fadeAnim,
                transform: [
                  { translateY: slideAnim },
                  { scale: scaleAnim }
                ]
              }
            ]}
          >
            {/* White Content Card */}
            <View style={styles.contentCard}>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={onClose}
              >
                <Ionicons name="close" size={24} color="#2E2E2E" />
              </TouchableOpacity>

              <ScrollView 
                style={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                {/* Crop Image/Emoji Header */}
                <View style={styles.headerSection}>
                  <Text style={styles.cropEmoji}>{crop.image}</Text>
                  <View style={styles.titleContainer}>
                    <Text style={styles.cropName}>{crop.name}</Text>
                    <Text style={styles.cropVariety}>{crop.variety}</Text>
                  </View>
                  <View style={[styles.healthBadge, { backgroundColor: healthConfig.color }]}>
                    <Ionicons name={healthConfig.icon} size={16} color="#FFFFFF" />
                    <Text style={styles.healthText}>{healthConfig.label}</Text>
                  </View>
                </View>

                {/* Quick Stats */}
                <View style={styles.statsSection}>
                  <View style={styles.statItem}>
                    <MaterialCommunityIcons name="sprout" size={20} color="#4CAF50" />
                    <Text style={styles.statValue}>{crop.growthStage}</Text>
                    <Text style={styles.statLabel}>Growth Stage</Text>
                  </View>
                  <View style={styles.statItem}>
                    <MaterialCommunityIcons name="calendar" size={20} color="#4CAF50" />
                    <Text style={styles.statValue}>
                      {daysUntilHarvest ? `${daysUntilHarvest}d` : 'N/A'}
                    </Text>
                    <Text style={styles.statLabel}>To Harvest</Text>
                  </View>
                  <View style={styles.statItem}>
                    <MaterialCommunityIcons name="tape-measure" size={20} color="#4CAF50" />
                    <Text style={styles.statValue}>{crop.area}</Text>
                    <Text style={styles.statLabel}>Area</Text>
                  </View>
                </View>

                {/* Growth Progress */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Growth Progress</Text>
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill,
                          { width: `${getGrowthProgress()}%`, backgroundColor: healthConfig.color }
                        ]} 
                      />
                    </View>
                    <Text style={styles.progressText}>
                      {Math.round(getGrowthProgress())}% complete
                    </Text>
                  </View>
                </View>

                {/* Location & Details */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Location & Details</Text>
                  <View style={styles.detailGrid}>
                    <View style={styles.detailItem}>
                      <Ionicons name="business" size={18} color="#666" />
                      <Text style={styles.detailLabel}>Farm</Text>
                      <Text style={styles.detailValue}>{crop.location}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <MaterialCommunityIcons name="sprout" size={18} color="#666" />
                      <Text style={styles.detailLabel}>Type</Text>
                      <Text style={styles.detailValue}>{crop.type}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <MaterialCommunityIcons name="soil" size={18} color="#666" />
                      <Text style={styles.detailLabel}>Soil</Text>
                      <Text style={styles.detailValue}>{crop.soilType}</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Ionicons name="location" size={18} color="#666" />
                      <Text style={styles.detailLabel}>Field</Text>
                      <Text style={styles.detailValue}>{crop.area}</Text>
                    </View>
                  </View>
                </View>

                {/* Dates */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Important Dates</Text>
                  <View style={styles.dateItem}>
                    <MaterialCommunityIcons name="calendar-arrow-right" size={20} color="#4CAF50" />
                    <View style={styles.dateTextContainer}>
                      <Text style={styles.dateLabel}>Planted On</Text>
                      <Text style={styles.dateValue}>{formatDate(crop.plantedDate)}</Text>
                    </View>
                  </View>
                  <View style={styles.dateItem}>
                    <MaterialCommunityIcons name="calendar-check" size={20} color="#FF9800" />
                    <View style={styles.dateTextContainer}>
                      <Text style={styles.dateLabel}>Expected Harvest</Text>
                      <Text style={styles.dateValue}>
                        {crop.expectedHarvestDate ? formatDate(crop.expectedHarvestDate) : 'Not set'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Notes */}
                {crop.notes && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Farmer's Notes</Text>
                    <View style={styles.notesContainer}>
                      <Text style={styles.notesText}>{crop.notes}</Text>
                    </View>
                  </View>
                )}

                {/* Bottom spacing */}
                <View style={{ height: 40 }} />
              </ScrollView>
            </View>
          </Animated.View>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  backgroundTouchable: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    flex: 1,
  },
  modalContainer: {
    width: '90%',
    maxWidth: 500,
    maxHeight: '85%',
  },
  contentCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scrollContent: {
    flex: 1,
  },
  headerSection: {
    alignItems: 'center',
    padding: 24,
    paddingTop: 32,
    backgroundColor: '#F8FCF8',
    borderBottomWidth: 1,
    borderBottomColor: '#E8F5E8',
  },
  cropEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  cropName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2E2E2E',
    textAlign: 'center',
  },
  cropVariety: {
    fontSize: 18,
    color: '#7B7B7B',
    marginTop: 4,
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
    fontWeight: '600',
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
  progressContainer: {
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#7B7B7B',
    fontWeight: '500',
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  detailItem: {
    width: '50%',
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 12,
    color: '#7B7B7B',
    marginTop: 4,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2E2E2E',
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    color: '#7B7B7B',
    marginBottom: 2,
  },
  dateValue: {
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
});

export default CropSummaryModal;