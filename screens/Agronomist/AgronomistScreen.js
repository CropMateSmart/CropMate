import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AgronomistCard from './components/AgronomistCard';
import FilterBar from './components/FilterBar';
import AgronomistMap from './components/AgronomistMap';
import { agronomistsData, filterOptions, sortOptions } from './data';

const AgronomistScreen = () => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('list');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedSort, setSelectedSort] = useState('distance');
  const [selectedAgronomist, setSelectedAgronomist] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAndSortedAgronomists = useMemo(() => {
    let filtered = [...agronomistsData];

    // Apply filter
    if (selectedFilter === 'available') {
      filtered = filtered.filter(ag => ag.available);
    } else if (selectedFilter === 'rating') {
      filtered = filtered.filter(ag => ag.rating >= 4.5);
    } else if (selectedFilter === 'distance') {
      filtered = filtered.filter(ag => parseFloat(ag.distance.split(' ')[0]) <= 5);
    } else if (selectedFilter === 'experience') {
      filtered = filtered.filter(ag => parseInt(ag.experience) >= 10);
    }

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(ag =>
        ag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ag.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ag.farmSpecialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply sort
    filtered.sort((a, b) => {
      switch (selectedSort) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'distance':
          return parseFloat(a.distance.split(' ')[0]) - parseFloat(b.distance.split(' ')[0]);
        case 'rating':
          return b.rating - a.rating;
        case 'experience':
          return parseInt(b.experience) - parseInt(a.experience);
        default:
          return 0;
      }
    });

    return filtered;
  }, [selectedFilter, selectedSort, searchQuery]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={['rgba(36, 240, 43, 0.29)', 'transparent']}
        style={[styles.gradientOverlay, { height: insets.top + 60 }]} // Reduced height
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: 16 }]}>
        <View style={styles.headerRow}>
            <View style={styles.headerTextBlock}>
            <Text style={styles.headerTitle}>Find Agronomists</Text>
            <Text style={styles.headerSubtitle}>
                Connect with agricultural experts near you
            </Text>
            </View>

            <TouchableOpacity style={styles.headerIcon} onPress={() => console.log('Settings pressed')}>
            <Ionicons name="settings-outline" size={24} color="#2E2E2E" />
            </TouchableOpacity>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'list' && styles.activeTab]}
          onPress={() => setActiveTab('list')}
        >
          <Ionicons 
            name="list" 
            size={20} 
            color={activeTab === 'list' ? '#47C14B' : '#9B9B9B'} 
          />
          <Text style={[styles.tabText, activeTab === 'list' && styles.activeTabText]}>
            List View
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'map' && styles.activeTab]}
          onPress={() => setActiveTab('map')}
        >
          <Ionicons 
            name="map" 
            size={20} 
            color={activeTab === 'map' ? '#47C14B' : '#9B9B9B'} 
          />
          <Text style={[styles.tabText, activeTab === 'map' && styles.activeTabText]}>
            Map View
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filter Bar */}
      <FilterBar
        filters={filterOptions}
        selectedFilter={selectedFilter}
        onFilterChange={setSelectedFilter}
        sortOptions={sortOptions}
        selectedSort={selectedSort}
        onSortChange={setSelectedSort}
      />

      {/* Content Area */}
      {activeTab === 'list' ? (
        <ScrollView 
          style={styles.listContainer}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.resultsInfo}>
            <Text style={styles.resultsText}>
              {filteredAndSortedAgronomists.length} agronomists found
            </Text>
          </View>

          {filteredAndSortedAgronomists.map((agronomist) => (
            <AgronomistCard
              key={agronomist.id}
              agronomist={agronomist}
              onPress={() => setSelectedAgronomist(agronomist)}
            />
          ))}

          {/* Bottom spacing for tab bar */}
          <View style={{ height: 100 }} />
        </ScrollView>
      ) : (
        <View style={styles.mapContainer}>
          <AgronomistMap
            agronomists={filteredAndSortedAgronomists}
            selectedAgronomist={selectedAgronomist}
            onMarkerPress={setSelectedAgronomist}
          />
          
          {selectedAgronomist && (
            <View style={styles.mapCard}>
              <AgronomistCard
                agronomist={selectedAgronomist}
                onPress={() => {}}
              />
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EE',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 0,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2E2E2E',
    letterSpacing: -0.5,
    marginBottom: 7,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#9B9B9B',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTextBlock: {
    flex: 1,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 20,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9B9B9B',
    marginLeft: 6,
  },
  activeTabText: {
    color: '#47C14B',
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  resultsInfo: {
    paddingVertical: 12,
    marginBottom: 8,
  },
  resultsText: {
    fontSize: 14,
    color: '#9B9B9B',
    fontWeight: '500',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mapCard: {
    position: 'absolute',
    bottom: 55,
    left: 16,
    right: 16,
  },
});

export default AgronomistScreen;