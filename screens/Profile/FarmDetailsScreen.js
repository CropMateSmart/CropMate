// screens/Profile/FarmDetailsScreen.js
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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FarmDetailsScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  
  // Sample initial farm data - you can start with empty array
  const [farms, setFarms] = useState([
    {
      id: '1',
      name: 'Green Valley Farm',
      size: '50 hectares',
      location: 'Benoni, Gauteng',
      cropType: 'Maize',
      soilType: 'Loamy Soil',
      irrigation: 'Drip System',
    },
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);

  const handleAddFarm = () => {
    setIsEditing(true);
    setEditingFarm({
      id: Date.now().toString(),
      name: '',
      size: '',
      location: '',
      cropType: '',
      soilType: '',
      irrigation: '',
    });
  };

  const handleSaveFarm = () => {
    if (!editingFarm.name.trim()) {
      Alert.alert('Error', 'Please enter a farm name');
      return;
    }

    setFarms(prev => {
      const existingIndex = prev.findIndex(farm => farm.id === editingFarm.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = editingFarm;
        return updated;
      } else {
        return [...prev, editingFarm];
      }
    });

    setIsEditing(false);
    setEditingFarm(null);
    Alert.alert('Success', 'Farm details saved successfully!');
  };

  const handleEditFarm = (farm) => {
    setIsEditing(true);
    setEditingFarm({ ...farm });
  };

  const handleDeleteFarm = (farmId) => {
    Alert.alert(
      'Delete Farm',
      'Are you sure you want to delete this farm?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setFarms(prev => prev.filter(farm => farm.id !== farmId));
            Alert.alert('Success', 'Farm deleted successfully');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Farm Details</Text>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={handleAddFarm}
          disabled={isEditing}
        >
          <Ionicons name="add" size={24} color="#47C14B" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {isEditing ? (
          // Edit/Add Farm Form
          <View style={styles.editContainer}>
            <Text style={styles.editTitle}>
              {editingFarm.name ? 'Edit Farm' : 'Add New Farm'}
            </Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Farm Name *</Text>
              <TextInput
                style={styles.input}
                value={editingFarm.name}
                onChangeText={(text) => setEditingFarm(prev => ({ ...prev, name: text }))}
                placeholder="Enter farm name"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Farm Size</Text>
              <TextInput
                style={styles.input}
                value={editingFarm.size}
                onChangeText={(text) => setEditingFarm(prev => ({ ...prev, size: text }))}
                placeholder="e.g., 50 hectares"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                value={editingFarm.location}
                onChangeText={(text) => setEditingFarm(prev => ({ ...prev, location: text }))}
                placeholder="e.g., Benoni, Gauteng"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Crop Type</Text>
              <TextInput
                style={styles.input}
                value={editingFarm.cropType}
                onChangeText={(text) => setEditingFarm(prev => ({ ...prev, cropType: text }))}
                placeholder="e.g., Maize, Wheat"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Soil Type</Text>
              <TextInput
                style={styles.input}
                value={editingFarm.soilType}
                onChangeText={(text) => setEditingFarm(prev => ({ ...prev, soilType: text }))}
                placeholder="e.g., Loamy, Sandy"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Irrigation System</Text>
              <TextInput
                style={styles.input}
                value={editingFarm.irrigation}
                onChangeText={(text) => setEditingFarm(prev => ({ ...prev, irrigation: text }))}
                placeholder="e.g., Drip, Sprinkler"
                placeholderTextColor="#9B9B9B"
              />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={[styles.button, styles.cancelButton]} 
                onPress={() => {
                  setIsEditing(false);
                  setEditingFarm(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.button, styles.saveButton]} 
                onPress={handleSaveFarm}
              >
                <Text style={styles.saveButtonText}>Save Farm</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          // Farms List View
          <>
            {/* Quick Stats Card */}
            <View style={styles.statsCard}>
              <LinearGradient
                colors={['rgba(71, 193, 75, 0.1)', 'rgba(71, 193, 75, 0.05)']}
                style={styles.statsGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{farms.length}</Text>
                    <Text style={styles.statLabel}>Total Farms</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>
                      {farms.reduce((total, farm) => {
                        const size = parseInt(farm.size) || 0;
                        return total + size;
                      }, 0)}
                    </Text>
                    <Text style={styles.statLabel}>Hectares</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>
                      {new Set(farms.map(farm => farm.cropType)).size}
                    </Text>
                    <Text style={styles.statLabel}>Crop Types</Text>
                  </View>
                </View>
              </LinearGradient>
            </View>

            {/* Farms List */}
            <View style={styles.farmsSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Your Farms</Text>
                <TouchableOpacity 
                  style={styles.addSmallButton}
                  onPress={handleAddFarm}
                >
                  <Ionicons name="add" size={20} color="#47C14B" />
                  <Text style={styles.addButtonText}>Add Farm</Text>
                </TouchableOpacity>
              </View>
              
              {farms.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="business-outline" size={64} color="#E0E0E0" />
                  <Text style={styles.emptyTitle}>No Farms Added</Text>
                  <Text style={styles.emptyText}>
                    Add your first farm to get started with farm management
                  </Text>
                  <TouchableOpacity 
                    style={styles.emptyButton}
                    onPress={handleAddFarm}
                  >
                    <Text style={styles.emptyButtonText}>Add First Farm</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                farms.map((farm) => (
                  <View key={farm.id} style={styles.farmCard}>
                    <View style={styles.farmHeader}>
                      <View style={styles.farmNameContainer}>
                        <Ionicons name="business" size={20} color="#47C14B" />
                        <Text style={styles.farmName}>{farm.name}</Text>
                      </View>
                      <View style={styles.farmActions}>
                        <TouchableOpacity 
                          style={styles.actionButton}
                          onPress={() => handleEditFarm(farm)}
                        >
                          <Ionicons name="pencil" size={18} color="#47C14B" />
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.actionButton}
                          onPress={() => handleDeleteFarm(farm.id)}
                        >
                          <Ionicons name="trash" size={18} color="#FF6B6B" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    <View style={styles.farmDetails}>
                      <View style={styles.detailRow}>
                        <View style={styles.detailItem}>
                          <Ionicons name="location" size={14} color="#9B9B9B" />
                          <Text style={styles.detailText}>{farm.location}</Text>
                        </View>
                        <View style={styles.detailItem}>
                          <Ionicons name="resize" size={14} color="#9B9B9B" />
                          <Text style={styles.detailText}>{farm.size}</Text>
                        </View>
                      </View>
                      <View style={styles.detailRow}>
                        <View style={styles.detailItem}>
                          <Ionicons name="leaf" size={14} color="#9B9B9B" />
                          <Text style={styles.detailText}>{farm.cropType}</Text>
                        </View>
                        <View style={styles.detailItem}>
                          <Ionicons name="water" size={14} color="#9B9B9B" />
                          <Text style={styles.detailText}>{farm.irrigation}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          </>
        )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  addButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },
  statsCard: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  statsGradient: {
    padding: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#47C14B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E0E0E0',
  },
  farmsSection: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  addSmallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#47C14B',
    fontWeight: '600',
    marginLeft: 4,
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#9B9B9B',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    backgroundColor: '#47C14B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  farmCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  farmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  farmNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  farmName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginLeft: 8,
    flex: 1,
  },
  farmActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 6,
    marginLeft: 8,
  },
  farmDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailText: {
    fontSize: 12,
    color: '#9B9B9B',
    marginLeft: 6,
  },
  editContainer: {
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
  editTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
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
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F0F0F0',
  },
  saveButton: {
    backgroundColor: '#47C14B',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default FarmDetailsScreen;