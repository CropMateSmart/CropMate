// screens/Analysis/components/AnalysisResult.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

const AnalysisResult = ({ result, image, toolConfig, onReset }) => {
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

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Success Header */}
      <View style={styles.successCard}>
        <LinearGradient
          colors={[`${toolConfig.color}15`, `${toolConfig.color}05`]}
          style={styles.successGradient}
        >
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={48} color={toolConfig.color} />
          </View>
          <Text style={styles.successTitle}>Analysis Complete</Text>
          <Text style={styles.successDescription}>
            AI has processed your plant image with {result.confidence ? `${Math.round(result.confidence)}%` : 'high'} confidence
          </Text>
        </LinearGradient>
      </View>

      {/* Image Preview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Analyzed Image</Text>
        <View style={styles.imageCard}>
          <Image 
            source={{ uri: image }} 
            style={styles.resultImage}
            resizeMode="cover"
          />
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

      {/* Environmental Factors (IoT Data) */}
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

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={onReset}
          activeOpacity={0.7}
        >
          <View style={styles.secondaryButtonInner}>
            <MaterialCommunityIcons name="camera-retake" size={20} color={toolConfig.color} />
            <Text style={[styles.secondaryButtonText, { color: toolConfig.color }]}>
              New Analysis
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.primaryButton}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={toolConfig.gradient}
            style={styles.primaryButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <MaterialCommunityIcons name="share-variant" size={20} color="white" />
            <Text style={styles.primaryButtonText}>Share Results</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  contentContainer: {
    padding: 20,
  },
  successCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  successGradient: {
    padding: 24,
    alignItems: 'center',
  },
  successIcon: {
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  successDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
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
  },
  resultImage: {
    width: '100%',
    height: 200,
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
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#4CAF50',
    overflow: 'hidden',
  },
  secondaryButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  primaryButton: {
    flex: 1,
    borderRadius: 16,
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
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'white',
  },
});

export default AnalysisResult;