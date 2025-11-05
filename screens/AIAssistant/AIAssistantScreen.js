// screens/AIAssistant/AIAssistantScreen.js - FIXED VERSION
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, TextInput, Switch, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import ConversationList from './components/ConversationList';
import ChatInterface from './components/ChatInterface';
import { generateUniqueId } from './utils/helpers';
import FirebaseService from '../../services/firebaseService';

const AIAssistantScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [currentView, setCurrentView] = useState('list');
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [slideAnim] = useState(new Animated.Value(0));
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortBy, setSortBy] = useState('recent');
  const [filterArchived, setFilterArchived] = useState(false);
  const [filteredConversations, setFilteredConversations] = useState([]);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    filterAndSortConversations();
  }, [conversations, searchQuery, sortBy, filterArchived]);

  // Load from Firebase + Local Storage
  const loadConversations = async () => {
    try {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Load from Firebase (which also syncs to local storage)
      const loaded = await FirebaseService.getConversations();
      console.log(`📚 Loaded ${loaded.length} conversations`);
      setConversations(loaded.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified)));
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortConversations = () => {
    let filtered = [...conversations];

    if (!filterArchived) {
      filtered = filtered.filter(c => !c.isArchived);
    }

    if (searchQuery.trim()) {
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.messages?.some(m => 
          m.text?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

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

  const startNewConversation = () => {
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
      const newConversation = {
        id: generateUniqueId(),
        title: 'New Conversation',
        messages: [],
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        isArchived: false
      };
      
      setCurrentConversation(newConversation);
      animateToChat();
    });
  };

  const openConversation = async (conversation) => {
    // Reload from Firebase to get latest data
    const latestConversation = await FirebaseService.getConversation(conversation.id);
    setCurrentConversation(latestConversation || conversation);
    animateToChat();
  };

  const animateToChat = () => {
    setCurrentView('chat');
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 50,
      friction: 8
    }).start();
  };

  const animateToList = () => {
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 50,
      friction: 8
    }).start(() => {
      setCurrentView('list');
      loadConversations(); // Refresh list
    });
  };

  // CRITICAL FIX: Update conversation and save to Firebase
  const updateConversation = async (updatedConversation) => {
    console.log('🔄 Updating conversation in list:', updatedConversation.id);
    
    const existingIndex = conversations.findIndex(c => c.id === updatedConversation.id);
    let updatedConversations;
    
    if (existingIndex >= 0) {
      updatedConversations = [...conversations];
      updatedConversations[existingIndex] = updatedConversation;
    } else {
      updatedConversations = [updatedConversation, ...conversations];
    }
    
    setConversations(updatedConversations);
    
    // Save to Firebase + Local Storage
    await FirebaseService.saveConversation(updatedConversation);
  };

  const deleteConversation = async (conversationId) => {
    await FirebaseService.deleteConversation(conversationId);
    const updatedConversations = conversations.filter(c => c.id !== conversationId);
    setConversations(updatedConversations);
  };

  const archiveConversation = async (conversationId) => {
    const conversation = conversations.find(c => c.id === conversationId);
    if (conversation) {
      await FirebaseService.updateConversation(conversationId, {
        isArchived: !conversation.isArchived
      });
      
      const updatedConversations = conversations.map(c => 
        c.id === conversationId ? { ...c, isArchived: !c.isArchived } : c
      );
      setConversations(updatedConversations);
    }
  };

  const listTranslateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -400]
  });

  const chatTranslateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [400, 0]
  });

  return (
    <View style={styles.container}>
      {currentView === 'list' && (
        <Animated.View 
          style={[
            styles.fullScreen,
            { transform: [{ translateX: listTranslateX }] }
          ]}
        >
          {/* Fixed Header */}
          <View style={styles.fixedHeader}>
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
                  onPress={startNewConversation}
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

          {/* Scrollable Conversation List */}
          <ConversationList
            conversations={filteredConversations}
            onSelectConversation={openConversation}
            onDeleteConversation={deleteConversation}
            onArchiveConversation={archiveConversation}
            insets={insets}
            isLoading={isLoading}
            onRefresh={loadConversations}
          />
        </Animated.View>
      )}
      
      {currentView === 'chat' && (
        <Animated.View 
          style={[
            styles.fullScreen,
            { transform: [{ translateX: chatTranslateX }] }
          ]}
        >
          <ChatInterface
            conversation={currentConversation}
            onBack={animateToList}
            onUpdateConversation={updateConversation}
            insets={insets}
            navigation={navigation}
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4EE',
  },
  fullScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  fixedHeader: {
    backgroundColor: '#F7F4EE',
    zIndex: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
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
});

export default AIAssistantScreen;