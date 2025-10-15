// screens/Onboarding/FarmSetupScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, setDoc, getDoc, collection, addDoc } from 'firebase/firestore';
import { firestore, auth } from '../../firebase';

const FarmSetupScreen = ({ navigation }) => {
  const [farmData, setFarmData] = useState({
    name: '',
    size: '',
    location: '',
    cropType: '',
    soilType: '',
    irrigation: '',
  });
  
  const [loading, setLoading] = useState(false);

  const handleSaveFarm = async () => {
    if (!farmData.name.trim()) {
      Alert.alert('Error', 'Please enter a farm name');
      return;
    }

    if (!farmData.size.trim()) {
      Alert.alert('Error', 'Please enter farm size');
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      // Create farm document in user's farms collection
      const farmRef = await addDoc(collection(firestore, 'users', user.uid, 'farms'), {
        ...farmData,
        createdAt: new Date(),
        isPrimary: true, // Mark as primary farm
      });

      // Update user document to mark onboarding as complete
      await setDoc(doc(firestore, 'users', user.uid), {
        onboardingCompleted: true,
        hasFarms: true,
        primaryFarmId: farmRef.id,
      }, { merge: true });

      Alert.alert('Success', 'Farm details saved successfully!');
      
      // Use replace to prevent going back to onboarding
      navigation.replace('MainTabs');
      
    } catch (error) {
      console.error('Error saving farm:', error);
      Alert.alert('Error', 'Failed to save farm details. Please try again.');
    }
    setLoading(false);
  };

  const handleSkip = () => {
    const user = auth.currentUser;
    if (user) {
      // Mark onboarding as completed even if skipping
      setDoc(doc(firestore, 'users', user.uid), {
        onboardingCompleted: true,
        hasFarms: false,
      }, { merge: true }).then(() => {
        navigation.replace('MainTabs');
      }).catch(error => {
        console.error('Error updating user:', error);
        navigation.replace('MainTabs');
      });
    } else {
      navigation.replace('MainTabs');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Setup Your Farm</Text>
        <Text style={styles.headerSubtitle}>Tell us about your farm to get personalized recommendations</Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Farm Name *</Text>
            <TextInput
              style={styles.input}
              value={farmData.name}
              onChangeText={(text) => setFarmData(prev => ({ ...prev, name: text }))}
              placeholder="Enter your farm name"
              placeholderTextColor="#9B9B9B"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Farm Size *</Text>
            <TextInput
              style={styles.input}
              value={farmData.size}
              onChangeText={(text) => setFarmData(prev => ({ ...prev, size: text }))}
              placeholder="e.g., 50 hectares"
              placeholderTextColor="#9B9B9B"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              value={farmData.location}
              onChangeText={(text) => setFarmData(prev => ({ ...prev, location: text }))}
              placeholder="e.g., Benoni, Gauteng"
              placeholderTextColor="#9B9B9B"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Crop Type</Text>
            <TextInput
              style={styles.input}
              value={farmData.cropType}
              onChangeText={(text) => setFarmData(prev => ({ ...prev, cropType: text }))}
              placeholder="e.g., Maize, Wheat, Vegetables"
              placeholderTextColor="#9B9B9B"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Soil Type</Text>
            <TextInput
              style={styles.input}
              value={farmData.soilType}
              onChangeText={(text) => setFarmData(prev => ({ ...prev, soilType: text }))}
              placeholder="e.g., Loamy, Sandy, Clay"
              placeholderTextColor="#9B9B9B"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Irrigation System</Text>
            <TextInput
              style={styles.input}
              value={farmData.irrigation}
              onChangeText={(text) => setFarmData(prev => ({ ...prev, irrigation: text }))}
              placeholder="e.g., Drip, Sprinkler, Flood"
              placeholderTextColor="#9B9B9B"
            />
          </View>

          <TouchableOpacity 
            style={[styles.saveButton, loading && styles.buttonDisabled]} 
            onPress={handleSaveFarm}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'Saving...' : 'Save & Continue'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.skipButton}
            onPress={handleSkip}
          >
            <Text style={styles.skipButtonText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 40,
  },
  formContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    color: '#1A1A1A',
  },
  saveButton: {
    backgroundColor: '#1e6107ff',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 12,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  skipButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#666',
    fontSize: 14,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default FarmSetupScreen;