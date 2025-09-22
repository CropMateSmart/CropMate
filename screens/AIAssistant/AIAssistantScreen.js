import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const AIAssistantScreen = () => {
  const insets = useSafeAreaInsets();
  
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(71, 193, 75, 0.25)', 'transparent']}
        style={[styles.gradientOverlay, { height: insets.top + 120 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>AI Assistant</Text>
      </View>
      
      <View style={styles.content}>
        <MaterialCommunityIcons name="robot-outline" size={64} color="#47C14B" />
        <Text style={styles.placeholderText}>AI Assistant Screen</Text>
        <Text style={styles.description}>Chat interface coming soon</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    paddingBottom: 16,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2E2E2E',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginTop: 16,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  placeholderText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2E2E2E',
    marginTop: 16,
  },
  description: {
    fontSize: 14,
    color: '#9B9B9B',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default AIAssistantScreen;