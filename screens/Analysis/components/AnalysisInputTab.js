// screens/Analysis/components/AnalysisInputTab.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDevice } from '../../../context/DeviceContext';
import ScannerAnimation from './ScannerAnimation';
import AnalysisResult from './AnalysisResult';

const AnalysisInputTab = ({ toolConfig }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const { realTimeData, connectedDevice } = useDevice();

  const progressAnim = useRef(new Animated.Value(0)).current;

    const requestCameraPermission = async () => {
    try {
        const { status } = await Camera.requestCameraPermissionsAsync();
        if (status !== 'granted') {
        Alert.alert(
            'Permission Required',
            'Camera permission is needed to scan plants.',
            [{ text: 'OK' }]
        );
        return false;
        }
        return true;
    } catch (error) {
        console.error('Camera permission error:', error);
        Alert.alert(
        'Camera Error',
        'Unable to access camera. Please check permissions.',
        [{ text: 'OK' }]
        );
        return false;
    }
    };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    setShowScanner(true);
  };

  const handleCapture = async (photo) => {
    setShowScanner(false);
    setSelectedImage({ uri: photo.uri });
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
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage({ uri: result.assets[0].uri });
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

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisResult(null);

    try {
      // Start progress animation
      await simulateProgress();

      // Prepare form data
      const formData = new FormData();
      formData.append('image', {
        uri: selectedImage.uri,
        type: 'image/jpeg',
        name: 'plant_image.jpg',
      });

      // Add IoT data if available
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

      // Make API call
      const response = await fetch('http://192.168.68.102:5000/api/analyze', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result = await response.json();

      if (result.status === 'success') {
        setAnalysisProgress(100);
        setAnalysisResult(result.data);
        
        // Save to history
        await saveToHistory(result.data);
      } else {
        throw new Error(result.error || 'Analysis failed');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      Alert.alert(
        'Analysis Failed',
        error.message || 'Unable to complete analysis. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveToHistory = async (result) => {
    try {
      const historyKey = `@analysis_history_${toolConfig.id}`;
      const existingHistory = await AsyncStorage.getItem(historyKey);
      const history = existingHistory ? JSON.parse(existingHistory) : [];

      const newEntry = {
        id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        image: selectedImage.uri,
        result: result,
        iot_data: realTimeData && connectedDevice ? {
          device_id: connectedDevice.id,
          temperature: realTimeData.temperature,
          humidity: realTimeData.humidity,
          soil_moisture: realTimeData.soil,
        } : null,
      };

      history.unshift(newEntry);
      
      // Keep only last 50 entries
      if (history.length > 50) {
        history.splice(50);
      }

      await AsyncStorage.setItem(historyKey, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving to history:', error);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
    setAnalysisProgress(0);
  };

  if (showScanner) {
    return (
      <ScannerAnimation 
        onCapture={handleCapture}
        onClose={() => setShowScanner(false)}
        toolColor={toolConfig.color}
      />
    );
  }

  if (analysisResult) {
    return (
      <AnalysisResult
        result={analysisResult}
        image={selectedImage.uri}
        toolConfig={toolConfig}
        onReset={handleReset}
      />
    );
  }

  return (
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

      {/* Image Preview Section */}
      {selectedImage && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Image Preview</Text>
          <View style={styles.previewCard}>
            <Image 
              source={{ uri: selectedImage.uri }} 
              style={styles.previewImage}
              resizeMode="cover"
            />
            <TouchableOpacity 
              style={styles.removeButton}
              onPress={() => setSelectedImage(null)}
            >
              <Ionicons name="close-circle" size={32} color="#F44336" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Analysis Progress */}
      {isAnalyzing && (
        <View style={styles.progressCard}>
          <LinearGradient
            colors={[`${toolConfig.color}10`, `${toolConfig.color}05`]}
            style={styles.progressGradient}
          >
            <View style={styles.progressHeader}>
              <MaterialCommunityIcons 
                name="brain" 
                size={24} 
                color={toolConfig.color} 
              />
              <Text style={styles.progressTitle}>Analyzing...</Text>
            </View>
            
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBackground}>
                <Animated.View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${analysisProgress}%`,
                      backgroundColor: toolConfig.color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{analysisProgress}%</Text>
            </View>

            <Text style={styles.progressDescription}>
              Analyzing image with AI and IoT data...
            </Text>
          </LinearGradient>
        </View>
      )}

      {/* Analyze Button */}
      {selectedImage && !isAnalyzing && !analysisResult && (
        <TouchableOpacity 
          style={styles.analyzeButton}
          onPress={handleAnalyze}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={toolConfig.gradient}
            style={styles.analyzeGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <MaterialCommunityIcons name="microscope" size={24} color="white" />
            <Text style={styles.analyzeButtonText}>Start Analysis</Text>
            <Ionicons name="arrow-forward" size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Ionicons name="information-circle" size={20} color="#47C14B" />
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
  iotCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    elevation: 2,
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
  previewCard: {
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
  previewImage: {
    width: '100%',
    height: 300,
  },
  removeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'white',
    borderRadius: 16,
    elevation: 4,
  },
  progressCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  progressGradient: {
    padding: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginLeft: 12,
  },
  progressBarContainer: {
    marginBottom: 12,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  progressDescription: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
  analyzeButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  analyzeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  analyzeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(71, 193, 75, 0.08)',
    borderRadius: 12,
    padding: 16,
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
});

export default AnalysisInputTab;