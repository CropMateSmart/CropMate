// screens/Analysis/components/AnalysisInputTab.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useDevice } from '../../../context/DeviceContext';
import ScannerAnimation from './ScannerAnimation';
import ImagePreviewScreen from './ImagePreviewScreen';
import AnalysisResultScreen from './AnalysisResultScreen';
import AnalysisLoadingScreen from './AnalysisLoadingScreen';

const AnalysisInputTab = ({ toolConfig, onHistoryUpdate }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const { realTimeData, connectedDevice } = useDevice();

  const handleTakePhoto = () => {
    setShowScanner(true);
  };

  const handleCapture = async (photo) => {
    setShowScanner(false);
    setSelectedImage({ uri: photo.uri });
    setShowPreview(true);
  };

  const handleUploadPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Gallery permission is needed to upload photos.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage({ uri: result.assets[0].uri });
      setShowPreview(true);
    }
  };

  const simulateProgress = () => {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 95) {
          clearInterval(interval);
          setAnalysisProgress(95);
          resolve();
        } else {
          setAnalysisProgress(Math.floor(progress));
        }
      }, 200);
    });
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      Alert.alert('No Image', 'Please capture or upload an image first.');
      return;
    }

    setShowPreview(false);
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisResult(null);

    try {
      await simulateProgress();

      const formData = new FormData();
      formData.append('image', {
        uri: selectedImage.uri,
        type: 'image/jpeg',
        name: 'plant_image.jpg',
      });

      if (realTimeData && connectedDevice) {
        formData.append('iot_data', JSON.stringify({
          device_id: connectedDevice.id,
          temperature: realTimeData.temperature,
          humidity: realTimeData.humidity,
          soil_moisture: realTimeData.soil,
          timestamp: realTimeData.timestamp || Date.now(),
        }));
      }

      formData.append('analysis_type', toolConfig.id);

      const response = await fetch('http://192.168.68.108:5000/api/analyze', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result = await response.json();
      console.log('API Response:', result); // Debug log

      if (result.status === 'success' && result.data) {
        console.log('Analysis Result Data:', result.data); // Debug log
        setAnalysisProgress(100);
        setAnalysisResult(result.data);
        
        // Small delay to show 100% completion
        setTimeout(() => {
          setIsAnalyzing(false);
          setShowResult(true);
        }, 500);
      } else {
        throw new Error(result.error || 'Analysis failed');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      setIsAnalyzing(false);
      Alert.alert(
        'Analysis Failed',
        error.message || 'Unable to complete analysis. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleCancelAnalysis = () => {
    Alert.alert(
      'Cancel Analysis',
      'Are you sure you want to cancel the analysis?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: () => {
            setIsAnalyzing(false);
            setAnalysisProgress(0);
          },
        },
      ]
    );
  };

  const handleReset = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
    setAnalysisProgress(0);
    setShowResult(false);
  };

  const handleRetakePhoto = () => {
    setShowPreview(false);
    setSelectedImage(null);
    setShowScanner(true);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setSelectedImage(null);
  };

  const handleCloseResult = () => {
    setShowResult(false);
    handleReset();
  };

  const handleSaveComplete = (newEntry) => {
    // Notify parent component (History tab) about new entry
    if (onHistoryUpdate) {
      onHistoryUpdate(newEntry);
    }
  };

  return (
    <>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* IoT Device Status Card */}
        {connectedDevice && realTimeData && (
          <View style={styles.iotCard}>
            <LinearGradient
              colors={['rgba(71, 193, 75, 0.08)', 'rgba(71, 193, 75, 0.02)']}
              style={styles.iotGradient}
            >
              <View style={styles.iotHeader}>
                <Ionicons name="hardware-chip" size={20} color="#47C14B" />
                <Text style={styles.iotTitle}>IoT Data Active</Text>
                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              </View>
              <View style={styles.iotDataRow}>
                <View style={styles.iotDataItem}>
                  <Text style={styles.iotValue}>{realTimeData.temperature?.toFixed(1) || '--'}°C</Text>
                  <Text style={styles.iotLabel}>Temp</Text>
                </View>
                <View style={styles.iotDataItem}>
                  <Text style={styles.iotValue}>{realTimeData.humidity?.toFixed(0) || '--'}%</Text>
                  <Text style={styles.iotLabel}>Humidity</Text>
                </View>
                <View style={styles.iotDataItem}>
                  <Text style={styles.iotValue}>{realTimeData.soil || '--'}%</Text>
                  <Text style={styles.iotLabel}>Soil</Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Image Selection Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Image Source</Text>
          

          {/* Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
                <Ionicons name="information-circle" size={20} color="#FFA500" />
            </View>
            <View style={styles.infoTextContainer}>
                <Text style={styles.infoTitle}>Analysis Tips</Text>
                <Text style={styles.infoText}>
                • Ensure good lighting on the plant{'\n'}
                • Capture clear images of affected areas{'\n'}
                • Include IoT data for better accuracy
                </Text>
            </View>
          </View>
        
          <View style={styles.optionsContainer}>
            <TouchableOpacity 
              style={styles.optionCard}
              onPress={handleTakePhoto}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={[`${toolConfig.color}15`, `${toolConfig.color}05`]}
                style={styles.optionGradient}
              >
                <View style={[styles.optionIcon, { backgroundColor: `${toolConfig.color}20` }]}>
                  <MaterialCommunityIcons 
                    name="camera" 
                    size={32} 
                    color={toolConfig.color} 
                  />
                </View>
                <Text style={styles.optionTitle}>Scan with Camera</Text>
                <Text style={styles.optionDescription}>
                  AI-powered real-time scanning
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.optionCard}
              onPress={handleUploadPhoto}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={['rgba(91, 159, 255, 0.15)', 'rgba(91, 159, 255, 0.05)']}
                style={styles.optionGradient}
              >
                <View style={[styles.optionIcon, { backgroundColor: 'rgba(91, 159, 255, 0.2)' }]}>
                  <MaterialCommunityIcons 
                    name="image-plus" 
                    size={32} 
                    color="#5B9FFF" 
                  />
                </View>
                <Text style={styles.optionTitle}>Upload Photo</Text>
                <Text style={styles.optionDescription}>
                  Select from gallery
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Analyses Quick View */}
        <View style={styles.recentCard}>
          <LinearGradient
            colors={['rgba(91, 159, 255, 0.08)', 'rgba(91, 159, 255, 0.02)']}
            style={styles.recentGradient}
          >
            <View style={styles.recentHeader}>
              <MaterialCommunityIcons name="history" size={20} color="#5B9FFF" />
              <Text style={styles.recentTitle}>Quick Tip</Text>
            </View>
            <Text style={styles.recentText}>
              Your analysis history is saved automatically and can be accessed from the History tab. 
              Each analysis includes AI confidence scores and treatment recommendations.
            </Text>
          </LinearGradient>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Full Screen Scanner Modal */}
      <ScannerAnimation
        visible={showScanner}
        onCapture={handleCapture}
        onClose={() => setShowScanner(false)}
        toolColor={toolConfig.color}
      />

      {/* Full Screen Image Preview Modal */}
      <ImagePreviewScreen
        visible={showPreview}
        image={selectedImage?.uri}
        toolConfig={toolConfig}
        onConfirm={handleAnalyze}
        onRetake={handleRetakePhoto}
        onClose={handleClosePreview}
      />

      {/* Loading Modal */}
      <AnalysisLoadingScreen
        visible={isAnalyzing}
        progress={analysisProgress}
        toolConfig={toolConfig}
        onCancel={handleCancelAnalysis}
      />

      {/* Full Screen Result Modal */}
      <AnalysisResultScreen
        visible={showResult && analysisResult !== null}
        result={analysisResult}
        image={selectedImage?.uri}
        toolConfig={toolConfig}
        iotData={realTimeData}
        connectedDevice={connectedDevice}
        onClose={handleCloseResult}
        onNewAnalysis={handleReset}
        onSaveComplete={handleSaveComplete}
      />
    </>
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
  iotCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    elevation: 2,
    backgroundColor: 'aliceblue',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  iotGradient: {
    padding: 16,
  },
  iotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iotTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginLeft: 8,
    flex: 1,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#47C14B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'white',
    marginRight: 4,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'white',
    letterSpacing: 0.5,
  },
  iotDataRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  iotDataItem: {
    alignItems: 'center',
  },
  iotValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  iotLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  optionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  optionCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  optionGradient: {
    padding: 20,
    alignItems: 'center',
  },
  optionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 140, 0, 0.08)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoIcon: {
    marginRight: 12,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  recentCard: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  recentGradient: {
    padding: 16,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  recentText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
});

export default AnalysisInputTab;