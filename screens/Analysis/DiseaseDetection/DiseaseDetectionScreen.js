// screens/Analysis/DiseaseDetection/DiseaseDetectionScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import AnalysisInputTab from '../components/AnalysisInputTab';
import AnalysisHistoryTab from '../components/AnalysisHistoryTab';

const Tab = createMaterialTopTabNavigator();

const DiseaseDetectionScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const [newHistoryEntry, setNewHistoryEntry] = useState(null);
  
  // Get tool config from route params
  const toolConfig = route.params?.tool || {
    id: 'disease',
    title: 'Disease Detection',
    description: 'AI-powered plant health analysis',
    color: '#47C14B',
    gradient: ['#47C14B', '#66BB6A'],
    lightGradient: ['rgba(71, 193, 75, 0.25)', 'rgba(71, 193, 75, 0.05)'],
    icon: 'scan-helper',
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleHistoryUpdate = (entry) => {
    setNewHistoryEntry(entry);
    setTimeout(() => setNewHistoryEntry(null), 100);
  };

  // Enable swipe back gesture
  React.useEffect(() => {
    navigation.setOptions({
      gestureEnabled: true,
      gestureDirection: 'horizontal',
    });
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header with Lighter Gradient Background */}
      <LinearGradient
        colors={toolConfig.lightGradient || ['rgba(71, 193, 75, 0.25)', 'rgba(71, 193, 75, 0.05)']}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <View style={styles.backButtonInner}>
              <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
            </View>
          </TouchableOpacity>
          
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>{toolConfig.title}</Text>
            <Text style={styles.headerDescription}>{toolConfig.description}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Tab Navigator */}
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: styles.tabBar,
          tabBarIndicatorStyle: [
            styles.tabIndicator,
            { backgroundColor: toolConfig.color }
          ],
          tabBarActiveTintColor: toolConfig.color,
          tabBarInactiveTintColor: '#9B9B9B',
          tabBarLabelStyle: styles.tabLabel,
          tabBarPressColor: `${toolConfig.color}15`,
        }}
        sceneContainerStyle={styles.sceneContainer}
      >
        <Tab.Screen 
          name="AnalysisInput" 
          options={{
            tabBarLabel: 'Analysis',
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="microscope" size={20} color={color} />
            ),
          }}
        >
          {(props) => (
            <AnalysisInputTab 
              {...props} 
              toolConfig={toolConfig}
              onHistoryUpdate={handleHistoryUpdate}
            />
          )}
        </Tab.Screen>
        
        <Tab.Screen 
          name="History" 
          options={{
            tabBarLabel: 'History',
            tabBarIcon: ({ color }) => (
              <Ionicons name="time-outline" size={20} color={color} />
            ),
          }}
        >
          {(props) => (
            <AnalysisHistoryTab 
              {...props} 
              toolConfig={toolConfig}
              newEntry={newHistoryEntry}
            />
          )}
        </Tab.Screen>
      </Tab.Navigator>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  header: {
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    marginRight: 16,
  },
  backButtonInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  headerDescription: {
    fontSize: 13,
    color: 'rgba(0, 0, 0, 0.6)',
    marginTop: 4,
  },
  tabBar: {
    backgroundColor: 'white',
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  tabIndicator: {
    height: 3,
    borderRadius: 2,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'none',
    letterSpacing: 0,
  },
  sceneContainer: {
    backgroundColor: '#F8FAF8',
  },
});

export default DiseaseDetectionScreen;