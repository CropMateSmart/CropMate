// screens/Analysis/components/AnalysisHistoryTab.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatDate } from '../../AIAssistant/utils/helpers';

const AnalysisHistoryTab = ({ toolConfig }) => {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('recent'); // recent, oldest, alphabetical
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    filterAndSortHistory();
  }, [history, searchQuery, sortOption]);

  const loadHistory = async () => {
    try {
      const historyKey = `@analysis_history_${toolConfig.id}`;
      const savedHistory = await AsyncStorage.getItem(historyKey);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortHistory = () => {
    let filtered = [...history];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.result?.disease_name?.toLowerCase().includes(query) ||
        item.result?.description?.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    switch (sortOption) {
      case 'recent':
        filtered.sort((a, b) => b.timestamp - a.timestamp);
        break;
      case 'oldest':
        filtered.sort((a, b) => a.timestamp - b.timestamp);
        break;
      case 'alphabetical':
        filtered.sort((a, b) => {
          const nameA = a.result?.disease_name || '';
          const nameB = b.result?.disease_name || '';
          return nameA.localeCompare(nameB);
        });
        break;
    }

    setFilteredHistory(filtered);
  };

  const handleDeleteItem = async (itemId) => {
    Alert.alert(
      'Delete Analysis',
      'Are you sure you want to delete this analysis result?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedHistory = history.filter(item => item.id !== itemId);
              setHistory(updatedHistory);
              
              const historyKey = `@analysis_history_${toolConfig.id}`;
              await AsyncStorage.setItem(historyKey, JSON.stringify(updatedHistory));
            } catch (error) {
              console.error('Error deleting item:', error);
            }
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all analysis history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              setHistory([]);
              const historyKey = `@analysis_history_${toolConfig.id}`;
              await AsyncStorage.removeItem(historyKey);
            } catch (error) {
              console.error('Error clearing history:', error);
            }
          },
        },
      ]
    );
  };

  const renderHistoryItem = ({ item }) => {
    const getSeverityColor = (severity) => {
      const severityLower = severity?.toLowerCase() || '';
      if (severityLower.includes('severe') || severityLower.includes('high')) return '#F44336';
      if (severityLower.includes('moderate') || severityLower.includes('medium')) return '#FF9800';
      return '#4CAF50';
    };

    return (
      <TouchableOpacity 
        style={styles.historyItem}
        activeOpacity={0.7}
      >
        <View style={styles.historyCard}>
          <Image 
            source={{ uri: item.image }} 
            style={styles.historyImage}
            resizeMode="cover"
          />
          
          <View style={styles.historyContent}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle} numberOfLines={1}>
                {item.result?.disease_name || 'Analysis Result'}
              </Text>
              {item.result?.severity && (
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(item.result.severity) + '20' }]}>
                  <Text style={[styles.severityText, { color: getSeverityColor(item.result.severity) }]}>
                    {item.result.severity}
                  </Text>
                </View>
              )}
            </View>

            {item.result?.description && (
              <Text style={styles.historyDescription} numberOfLines={2}>
                {item.result.description}
              </Text>
            )}

            <View style={styles.historyFooter}>
              <View style={styles.historyMeta}>
                <Ionicons name="time-outline" size={14} color="#9B9B9B" />
                <Text style={styles.historyDate}>{formatDate(item.timestamp)}</Text>
              </View>

              {item.iot_data && (
                <View style={styles.iotBadge}>
                  <Ionicons name="hardware-chip" size={14} color="#47C14B" />
                  <Text style={styles.iotBadgeText}>IoT Data</Text>
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => handleDeleteItem(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <MaterialCommunityIcons name="history" size={64} color="#E0E0E0" />
      </View>
      <Text style={styles.emptyTitle}>No Analysis History</Text>
      <Text style={styles.emptyDescription}>
        {searchQuery 
          ? 'No results found for your search'
          : 'Your analysis history will appear here'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search and Filter Bar */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#9B9B9B" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search analysis results..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9B9B9B"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#9B9B9B" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          <View style={styles.sortButtons}>
            <TouchableOpacity
              style={[styles.sortButton, sortOption === 'recent' && styles.sortButtonActive]}
              onPress={() => setSortOption('recent')}
            >
              <Text style={[styles.sortButtonText, sortOption === 'recent' && styles.sortButtonTextActive]}>
                Recent
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortButton, sortOption === 'oldest' && styles.sortButtonActive]}
              onPress={() => setSortOption('oldest')}
            >
              <Text style={[styles.sortButtonText, sortOption === 'oldest' && styles.sortButtonTextActive]}>
                Oldest
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortButton, sortOption === 'alphabetical' && styles.sortButtonActive]}
              onPress={() => setSortOption('alphabetical')}
            >
              <Text style={[styles.sortButtonText, sortOption === 'alphabetical' && styles.sortButtonTextActive]}>
                A-Z
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Results Count and Clear Button */}
      {filteredHistory.length > 0 && (
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsCount}>
            {filteredHistory.length} {filteredHistory.length === 1 ? 'result' : 'results'}
          </Text>
          <TouchableOpacity 
            style={styles.clearAllButton}
            onPress={handleClearAll}
          >
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* History List */}
      <FlatList
        data={filteredHistory}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  controlsContainer: {
    padding: 20,
    paddingBottom: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1A1A1A',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginRight: 12,
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
  },
  sortButtonActive: {
    backgroundColor: '#47C14B',
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  sortButtonTextActive: {
    color: 'white',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  clearAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F44336',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  historyItem: {
    marginBottom: 16,
  },
  historyCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  historyImage: {
    width: 100,
    height: 120,
  },
  historyContent: {
    flex: 1,
    padding: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  historyTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginRight: 8,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  severityText: {
    fontSize: 11,
    fontWeight: '600',
  },
  historyDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
  },
  historyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  historyDate: {
    fontSize: 12,
    color: '#9B9B9B',
  },
  iotBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  iotBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#47C14B',
  },
  deleteButton: {
    padding: 12,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#9B9B9B',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default AnalysisHistoryTab;