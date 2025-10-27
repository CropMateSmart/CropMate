// screens/Analysis/components/ScannerAnimation.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const ScannerAnimation = ({ onCapture, onClose, toolColor = '#4CAF50' }) => {
  const [camera, setCamera] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const scanLinePosition = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animated scanning line
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLinePosition, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanLinePosition, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleCapture = async () => {
    if (camera && !isCapturing) {
      setIsCapturing(true);
      try {
        const photo = await camera.takePictureAsync({
          quality: 0.8,
          base64: false,
        });
        onCapture(photo);
      } catch (error) {
        console.error('Capture error:', error);
      } finally {
        setIsCapturing(false);
      }
    }
  };

  const translateY = scanLinePosition.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 300],
  });

  // Check permissions
  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <MaterialCommunityIcons name="camera-off" size={64} color="#9B9B9B" />
          <Text style={styles.permissionText}>Camera permission required</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeButtonAlt} onPress={onClose}>
            <Text style={styles.closeButtonAltText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView 
        style={styles.camera} 
        ref={(ref) => setCamera(ref)}
        facing="back"
      >
        {/* Close Button */}
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={onClose}
          activeOpacity={0.8}
        >
          <View style={styles.closeButtonInner}>
            <Ionicons name="close" size={28} color="white" />
          </View>
        </TouchableOpacity>

        {/* Scanning Frame */}
        <View style={styles.scanningFrame}>
          {/* Corner decorations */}
          <View style={[styles.corner, styles.topLeft, { borderTopColor: toolColor, borderLeftColor: toolColor }]} />
          <View style={[styles.corner, styles.topRight, { borderTopColor: toolColor, borderRightColor: toolColor }]} />
          <View style={[styles.corner, styles.bottomLeft, { borderBottomColor: toolColor, borderLeftColor: toolColor }]} />
          <View style={[styles.corner, styles.bottomRight, { borderBottomColor: toolColor, borderRightColor: toolColor }]} />
          
          {/* Animated Scan Line */}
          <Animated.View
            style={[
              styles.scanLine,
              {
                transform: [{ translateY }],
                backgroundColor: toolColor,
                shadowColor: toolColor,
              },
            ]}
          />
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <LinearGradient
            colors={['rgba(0, 0, 0, 0.7)', 'rgba(0, 0, 0, 0.5)']}
            style={styles.instructionsGradient}
          >
            <MaterialCommunityIcons name="scan-helper" size={32} color={toolColor} />
            <Text style={styles.instructionsTitle}>AI Scanning Active</Text>
            <Text style={styles.instructionsText}>
              Position the plant within the frame
            </Text>
          </LinearGradient>
        </View>

        {/* Capture Button */}
        <View style={styles.captureContainer}>
          <TouchableOpacity 
            style={styles.captureButton}
            onPress={handleCapture}
            disabled={isCapturing}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[toolColor, `${toolColor}CC`]}
              style={styles.captureButtonGradient}
            >
              <View style={styles.captureButtonInner}>
                <MaterialCommunityIcons 
                  name="camera" 
                  size={32} 
                  color="white" 
                />
              </View>
            </LinearGradient>
          </TouchableOpacity>
          <Text style={styles.captureText}>Tap to Capture</Text>
        </View>
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAF8',
    padding: 20,
  },
  permissionText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: '#47C14B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  closeButtonAlt: {
    paddingVertical: 12,
  },
  closeButtonAltText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
  },
  closeButtonInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanningFrame: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 300,
    height: 300,
    marginLeft: -150,
    marginTop: -150,
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 8,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  instructionsContainer: {
    position: 'absolute',
    top: 120,
    left: 20,
    right: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  instructionsGradient: {
    padding: 16,
    alignItems: 'center',
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginTop: 8,
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  captureContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  captureButtonGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginTop: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

export default ScannerAnimation;