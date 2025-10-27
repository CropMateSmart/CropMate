// screens/Analysis/components/AnalysisResultScreen.js
import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const AnalysisResultScreen = ({ 
  visible, 
  result, 
  image, 
  toolConfig, 
  iotData,
  connectedDevice,
  onClose, 
  onNewAnalysis,
  onSaveComplete 
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();

      // Animate health progress bar
      const healthPercentage = result?.health_percentage || result?.confidence || 75;
      Animated.timing(progressAnim, {
        toValue: healthPercentage,
        duration: 1500,
        useNativeDriver: false,
      }).start();
    }
  }, [visible, result]);

  const getHealthColor = (percentage) => {
    if (percentage >= 80) return '#4CAF50'; // Green - Healthy
    if (percentage >= 60) return '#8BC34A'; // Light Green
    if (percentage >= 40) return '#FF9800'; // Orange
    if (percentage >= 20) return '#FF5722'; // Deep Orange
    return '#F44336'; // Red - Critical
  };

  const getHealthStatus = (percentage) => {
    if (percentage >= 80) return 'Excellent Health';
    if (percentage >= 60) return 'Good Health';
    if (percentage >= 40) return 'Fair Health';
    if (percentage >= 20) return 'Poor Health';
    return 'Critical Condition';
  };

  const getSeverityColor = (severity) => {
    const severityLower = severity?.toLowerCase() || '';
    if (severityLower.includes('severe') || severityLower.includes('high')) return '#F44336';
    if (severityLower.includes('moderate') || severityLower.includes('medium')) return '#FF9800';
    return '#4CAF50';
  };

  const getSeverityIcon = (severity) => {
    const severityLower = severity?.toLowerCase() || '';
    if (severityLower.includes('severe') || severityLower.includes('high')) return 'alert-circle';
    if (severityLower.includes('moderate') || severityLower.includes('medium')) return 'warning';
    return 'checkmark-circle';
  };

  const saveToHistory = async () => {
    setIsSaving(true);
    try {
      const historyKey = `@analysis_history_${toolConfig.id}`;
      const existingHistory = await AsyncStorage.getItem(historyKey);
      const history = existingHistory ? JSON.parse(existingHistory) : [];

      const newEntry = {
        id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        image: image,
        result: result,
        iot_data: iotData && connectedDevice ? {
          device_id: connectedDevice.id,
          temperature: iotData.temperature,
          humidity: iotData.humidity,
          soil_moisture: iotData.soil,
        } : null,
      };

      history.unshift(newEntry);
      
      // Keep only last 50 entries
      if (history.length > 50) {
        history.splice(50);
      }

      await AsyncStorage.setItem(historyKey, JSON.stringify(history));
      setIsSaved(true);
      
      // Notify parent component
      if (onSaveComplete) {
        onSaveComplete(newEntry);
      }

      Alert.alert(
        'Success',
        'Analysis results saved successfully!',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error saving to history:', error);
      Alert.alert(
        'Error',
        'Failed to save analysis results. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    // First save, then show coming soon
    if (!isSaved) {
      await saveToHistory();
    }
    Alert.alert(
      'Coming Soon',
      'Share functionality will be available in the next update!',
      [{ text: 'OK' }]
    );
  };

  const handleSave = async () => {
    if (isSaved) {
      Alert.alert(
        'Already Saved',
        'This analysis has already been saved to your history.',
        [{ text: 'OK' }]
      );
      return;
    }
    await saveToHistory();
  };

  // Safety check - don't render if no result data
  if (!result || !visible) {
    return null;
  }

  const healthPercentage = result?.health_percentage || result?.confidence || 75;
  const healthColor = getHealthColor(healthPercentage);
  const healthStatus = getHealthStatus(healthPercentage);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const progressColor = progressAnim.interpolate({
    inputRange: [0, 20, 40, 60, 80, 100],
    outputRange: ['#F44336', '#FF5722', '#FF9800', '#8BC34A', '#4CAF50', '#4CAF50'],
  });

  return (
    <Modal
      visible={visible}
      animationType="none"
      statusBarTranslucent
    >
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        
        {/* Header with Gradient */}
        <LinearGradient
          colors={[healthColor, `${healthColor}DD`]}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <View style={styles.closeButtonInner}>
                <Ionicons name="close" size={24} color="white" />
              </View>
            </TouchableOpacity>

            <View style={styles.headerTextContainer}>
              <View style={styles.headerBadge}>
                <Ionicons name="checkmark-circle" size={20} color="white" />
                <Text style={styles.headerBadgeText}>Analysis Complete</Text>
              </View>
              <Text style={styles.headerTitle}>{toolConfig.title}</Text>
            </View>
          </View>
        </LinearGradient>

        <Animated.ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Health Score Card - PROMINENT */}
          <Animated.View style={[styles.healthScoreCard, { transform: [{ scale: scaleAnim }] }]}>
            <LinearGradient
              colors={[`${healthColor}25`, `${healthColor}10`]}
              style={styles.healthScoreGradient}
            >
              <View style={styles.healthScoreHeader}>
                <MaterialCommunityIcons name="heart-pulse" size={32} color={healthColor} />
                <Text style={styles.healthScoreTitle}>Crop Health Score</Text>
              </View>

              <View style={styles.healthScoreCircle}>
                <Text style={[styles.healthPercentage, { color: healthColor }]}>
                  {Math.round(healthPercentage)}%
                </Text>
                <Text style={styles.healthStatus}>{healthStatus}</Text>
              </View>

              {/* Animated Progress Bar */}
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBackground}>
                  <Animated.View
                    style={[
                      styles.progressBarFill,
                      {
                        width: progressWidth,
                        backgroundColor: progressColor,
                      },
                    ]}
                  />
                </View>
                <View style={styles.progressLabels}>
                  <Text style={styles.progressLabel}>Critical</Text>
                  <Text style={styles.progressLabel}>Poor</Text>
                  <Text style={styles.progressLabel}>Fair</Text>
                  <Text style={styles.progressLabel}>Good</Text>
                  <Text style={styles.progressLabel}>Excellent</Text>
                </View>
              </View>

              <Text style={styles.confidenceText}>
                AI Confidence: {Math.round(result?.confidence || healthPercentage)}%
              </Text>
            </LinearGradient>
          </Animated.View>

          {/* Image Preview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Analyzed Image</Text>
            <View style={styles.imageCard}>
              <Image 
                source={{ uri: image }} 
                style={styles.resultImage}
                resizeMode="cover"
              />
              {iotData && connectedDevice && (
                <View style={styles.iotOverlay}>
                  <LinearGradient
                    colors={['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0.5)']}
                    style={styles.iotOverlayGradient}
                  >
                    <Ionicons name="hardware-chip" size={16} color="#47C14B" />
                    <Text style={styles.iotOverlayText}>IoT Enhanced</Text>
                  </LinearGradient>
                </View>
              )}
            </View>
          </View>

          {/* Main Detection Result */}
          {result.disease_name && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Detection Result</Text>
              <View style={styles.detectionCard}>
                <LinearGradient
                  colors={['rgba(244, 67, 54, 0.08)', 'rgba(244, 67, 54, 0.02)']}
                  style={styles.detectionGradient}
                >
                  <View style={styles.detectionHeader}>
                    <View style={[styles.detectionIcon, { backgroundColor: getSeverityColor(result.severity) + '20' }]}>
                      <MaterialCommunityIcons 
                        name="virus" 
                        size={28} 
                        color={getSeverityColor(result.severity)} 
                      />
                    </View>
                    <View style={styles.detectionInfo}>
                      <Text style={styles.diseaseName}>{result.disease_name}</Text>
                      {result.severity && (
                        <View style={styles.severityBadge}>
                          <Ionicons 
                            name={getSeverityIcon(result.severity)} 
                            size={14} 
                            color={getSeverityColor(result.severity)} 
                          />
                          <Text style={[styles.severityText, { color: getSeverityColor(result.severity) }]}>
                            {result.severity}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                  
                  {result.description && (
                    <Text style={styles.diseaseDescription}>{result.description}</Text>
                  )}
                </LinearGradient>
              </View>
            </View>
          )}

          {/* Symptoms */}
          {result.symptoms && result.symptoms.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Identified Symptoms</Text>
              <View style={styles.symptomsCard}>
                {result.symptoms.map((symptom, index) => (
                  <View key={index} style={styles.symptomItem}>
                    <View style={styles.symptomBullet}>
                      <Ionicons name="alert-circle" size={16} color="#FF9800" />
                    </View>
                    <Text style={styles.symptomText}>{symptom}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Treatment Recommendations */}
          {result.treatments && result.treatments.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Treatment Recommendations</Text>
              <View style={styles.treatmentsCard}>
                {result.treatments.map((treatment, index) => (
                  <View key={index} style={styles.treatmentItem}>
                    <LinearGradient
                      colors={['rgba(76, 175, 80, 0.08)', 'rgba(76, 175, 80, 0.02)']}
                      style={styles.treatmentGradient}
                    >
                      <View style={styles.treatmentHeader}>
                        <View style={styles.treatmentNumber}>
                          <Text style={styles.treatmentNumberText}>{index + 1}</Text>
                        </View>
                        <Text style={styles.treatmentTitle}>{treatment.title || treatment}</Text>
                      </View>
                      {treatment.description && (
                        <Text style={styles.treatmentDescription}>{treatment.description}</Text>
                      )}
                      {treatment.application && (
                        <View style={styles.applicationInfo}>
                          <Ionicons name="time-outline" size={16} color="#666" />
                          <Text style={styles.applicationText}>{treatment.application}</Text>
                        </View>
                      )}
                    </LinearGradient>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Prevention Tips */}
          {result.prevention && result.prevention.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Prevention Tips</Text>
              <View style={styles.preventionCard}>
                <LinearGradient
                  colors={['rgba(91, 159, 255, 0.08)', 'rgba(91, 159, 255, 0.02)']}
                  style={styles.preventionGradient}
                >
                  <View style={styles.preventionHeader}>
                    <FontAwesome5 name="shield-alt" size={20} color="#5B9FFF" />
                    <Text style={styles.preventionHeaderText}>Future Prevention</Text>
                  </View>
                  {result.prevention.map((tip, index) => (
                    <View key={index} style={styles.preventionItem}>
                      <Ionicons name="checkmark-circle-outline" size={18} color="#5B9FFF" />
                      <Text style={styles.preventionText}>{tip}</Text>
                    </View>
                  ))}
                </LinearGradient>
              </View>
            </View>
          )}

          {/* Environmental Factors */}
          {result.environmental_factors && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Environmental Analysis</Text>
              <View style={styles.environmentCard}>
                <LinearGradient
                  colors={['rgba(255, 152, 0, 0.08)', 'rgba(255, 152, 0, 0.02)']}
                  style={styles.environmentGradient}
                >
                  <Text style={styles.environmentText}>{result.environmental_factors}</Text>
                </LinearGradient>
              </View>
            </View>
          )}

          <View style={{ height: 120 }} />
        </Animated.ScrollView>

        {/* Fixed Bottom Action Buttons */}
        <View style={styles.bottomActions}>
          <LinearGradient
            colors={['rgba(248, 250, 248, 0.98)', 'rgba(248, 250, 248, 1)']}
            style={styles.bottomGradient}
          >
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={styles.secondaryButton}
                onPress={onNewAnalysis}
                activeOpacity={0.7}
              >
                <View style={styles.secondaryButtonInner}>
                  <MaterialCommunityIcons name="camera-retake" size={20} color={toolConfig.color} />
                  <Text style={[styles.secondaryButtonText, { color: toolConfig.color }]}>
                    New Scan
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSave}
                activeOpacity={0.7}
                disabled={isSaving || isSaved}
              >
                <View style={[
                  styles.saveButtonInner,
                  isSaved && styles.saveButtonSaved
                ]}>
                  {isSaving ? (
                    <MaterialCommunityIcons name="loading" size={20} color="#666" />
                  ) : (
                    <Ionicons 
                      name={isSaved ? "checkmark-circle" : "bookmark-outline"} 
                      size={20} 
                      color={isSaved ? "#4CAF50" : "#666"} 
                    />
                  )}
                  <Text style={[
                    styles.saveButtonText,
                    isSaved && styles.saveButtonTextSaved
                  ]}>
                    {isSaving ? 'Saving...' : isSaved ? 'Saved' : 'Save'}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.primaryButton}
                onPress={handleShare}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={toolConfig.gradient}
                  style={styles.primaryButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <MaterialCommunityIcons name="share-variant" size={20} color="white" />
                  <Text style={styles.primaryButtonText}>Share</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeButton: {
    marginRight: 16,
  },
  closeButtonInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
    gap: 6,
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    letterSpacing: -0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  healthScoreCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  healthScoreGradient: {
    padding: 24,
    alignItems: 'center',
  },
  healthScoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  healthScoreTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  healthScoreCircle: {
    alignItems: 'center',
    marginBottom: 24,
  },
  healthPercentage: {
    fontSize: 56,
    fontWeight: '700',
    letterSpacing: -2,
  },
  healthStatus: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 4,
  },
  progressBarContainer: {
    width: '100%',
    marginBottom: 16,
  },
  progressBarBackground: {
    width: '100%',
    height: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9B9B9B',
  },
  confidenceText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  imageCard: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    position: 'relative',
  },
  resultImage: {
    width: '100%',
    height: 200,
  },
  iotOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  iotOverlayGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  iotOverlayText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  detectionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  detectionGradient: {
    padding: 16,
  },
  detectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detectionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  detectionInfo: {
    flex: 1,
  },
  diseaseName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'white',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  severityText: {
    fontSize: 13,
    fontWeight: '600',
  },
  diseaseDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  symptomsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  symptomItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  symptomBullet: {
    marginRight: 12,
    marginTop: 2,
  },
  symptomText: {
    flex: 1,
    fontSize: 14,
    color: '#1A1A1A',
    lineHeight: 20,
  },
  treatmentsCard: {
    gap: 12,
  },
  treatmentItem: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  treatmentGradient: {
    padding: 16,
  },
  treatmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  treatmentNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  treatmentNumberText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  treatmentTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  treatmentDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  applicationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  applicationText: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
  },
  preventionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  preventionGradient: {
    padding: 16,
  },
  preventionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  preventionHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  preventionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  preventionText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  environmentCard: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  environmentGradient: {
    padding: 16,
  },
  environmentText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  bottomGradient: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#4CAF50',
    overflow: 'hidden',
  },
  secondaryButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
    backgroundColor: 'white',
  },
  saveButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 6,
  },
  saveButtonSaved: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  saveButtonTextSaved: {
    color: '#4CAF50',
  },
  primaryButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  primaryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 6,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
});

export default AnalysisResultScreen;