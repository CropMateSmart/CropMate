// screens/AIAssistant/components/ConversationList.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Animated,
  Modal,
  FlatList,
  RefreshControl,
  Switch,
  Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import ConversationCard from './ConversationCard';
import FilterModal from './FilterModal';

const ConversationList = ({
  conversations,
  onStartNewChat,
  onSelectConversation,
  onDeleteConversation,
  onArchiveConversation,
  insets,
  isLoading
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortBy, setSortBy] = useState('recent'); // recent, alphabetical, oldest
  const [filterArchived, setFilterArchived] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filteredConversations, setFilteredConversations] = useState([]);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    filterAndSortConversations();
  }, [conversations, searchQuery, sortBy, filterArchived]);

  const filterAndSortConversations = () => {
    let filtered = [...conversations];

    // Filter by archive status
    if (!filterArchived) {
      filtered = filtered.filter(c => !c.isArchived);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.messages?.some(m => 
          m.text?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Sort conversations
    switch (sortBy) {
      case 'alphabetical':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.lastModified) - new Date(b.lastModified));
        break;
      case 'recent':
      default:
        filtered.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified));
        break;
    }

    setFilteredConversations(filtered);
  };

  const handleStartNewChat = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onStartNewChat();
    });
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      filterAndSortConversations();
      setRefreshing(false);
    }, 1000);
  }, []);

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialCommunityIcons name="chat-outline" size={80} color="#D0D0D0" />
      <Text style={styles.emptyTitle}>No Conversations Yet</Text>
      <Text style={styles.emptyDescription}>
        Start a new chat to begin your AI-powered agricultural journey
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Header with gradient */}
      <LinearGradient
        colors={['rgba(71, 193, 75, 0.25)', 'transparent']}
        style={[styles.gradientOverlay, { height: insets.top + 120 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.headerTitle}>Smart Chat</Text>
        <Text style={styles.headerSubtitle}>AI-Powered Agricultural Assistant</Text>
      </View>

      {/* Start New Chat Button */}
      <View style={styles.newChatContainer}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={styles.newChatButton}
            onPress={handleStartNewChat}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={['#47C14B', '#3BA33F']}
              style={styles.newChatGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="add-circle-outline" size={28} color="#FFFFFF" />
              <Text style={styles.newChatText}>Start New Conversation</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Filter Section */}
      <View style={styles.filterSection}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#9B9B9B" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search conversations..."
            placeholderTextColor="#9B9B9B"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            onSubmitEditing={() => {
              // Keyboard will dismiss naturally on submit
              filterAndSortConversations();
            }}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#9B9B9B" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filterControls}>
          <View style={styles.leftFilters}>
            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setFilterModalVisible(true)}
            >
              <Feather name="filter" size={18} color="#47C14B" />
              <Text style={styles.filterButtonText}>Filter</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sortButton}
              onPress={() => {
                const sortOptions = ['recent', 'alphabetical', 'oldest'];
                const currentIndex = sortOptions.indexOf(sortBy);
                const nextIndex = (currentIndex + 1) % sortOptions.length;
                setSortBy(sortOptions[nextIndex]);
              }}
            >
              <MaterialCommunityIcons name="sort" size={18} color="#47C14B" />
              <Text style={styles.sortButtonText}>
                {sortBy === 'recent' ? 'Recent' : 
                 sortBy === 'alphabetical' ? 'A-Z' : 'Oldest'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.archiveSwitchContainer}>
            <Text style={styles.archiveSwitchText}>Archived</Text>
            <Switch
              value={filterArchived}
              onValueChange={setFilterArchived}
              trackColor={{ false: '#E0E0E0', true: '#47C14B' }}
              thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
            />
          </View>
        </View>
      </View>

      {filteredConversations.length > 0 && (
        <Text style={styles.conversationCount}>
          {filteredConversations.length} Conversation{filteredConversations.length !== 1 ? 's' : ''}
        </Text>
      )}
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <MaterialCommunityIcons name="robot-happy-outline" size={48} color="#47C14B" />
      <Text style={styles.loadingText}>Loading conversations...</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ConversationCard
            conversation={item}
            onPress={() => onSelectConversation(item)}
            onDelete={() => onDeleteConversation(item.id)}
            onArchive={() => onArchiveConversation(item.id)}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={isLoading ? renderLoadingState : renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 100 }
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#47C14B"
            colors={['#47C14B']}
          />
        }
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
      />

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        filterArchived={filterArchived}
        setFilterArchived={setFilterArchived}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EE',
  },
  headerContainer: {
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
    paddingBottom: 16,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2E2E2E',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B6B6B',
    fontWeight: '500',
  },
  newChatContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
  },
  newChatButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  newChatGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  newChatText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 10,
  },
  filterSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#2E2E2E',
  },
  filterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftFilters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#47C14B',
    fontWeight: '500',
    marginLeft: 6,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  sortButtonText: {
    fontSize: 14,
    color: '#47C14B',
    fontWeight: '500',
    marginLeft: 6,
  },
  archiveSwitchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  archiveSwitchText: {
    fontSize: 14,
    color: '#47C14B',
    fontWeight: '500',
  },
  conversationCount: {
    fontSize: 13,
    color: '#9B9B9B',
    fontWeight: '500',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  listContent: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2E2E2E',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#9B9B9B',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#47C14B',
    fontWeight: '500',
    marginTop: 12,
  },
});

export default ConversationList;