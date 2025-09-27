// screens/AIAssistant/AIAssistantScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Animated,
  TextInput,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  Ionicons, 
  MaterialIcons,
  Feather 
} from '@expo/vector-icons';
import ConversationCard from './components/ConversationCard';
import FilterBar from './components/FilterBar';

const AIAssistantScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [conversations, setConversations] = useState([]);

  // Sample conversations data
  useEffect(() => {
    const sampleConversations = [
      {
        id: '1',
        title: 'Tomato Disease Analysis',
        lastMessage: 'The spots appear to be early blight. Recommend copper-based fungicide.',
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        unread: true,
        type: 'disease'
      },
      {
        id: '2',
        title: 'Soil Health Discussion',
        lastMessage: 'Your soil pH is optimal for corn cultivation.',
        timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
        unread: false,
        type: 'soil'
      },
      {
        id: '3',
        title: 'Irrigation Schedule',
        lastMessage: 'Based on weather data, reduce watering frequency by 20%.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        unread: false,
        type: 'irrigation'
      }
    ];
    setConversations(sampleConversations);
  }, []);

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.98],
    extrapolate: 'clamp',
  });

  const headerScale = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.95],
    extrapolate: 'clamp',
  });

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  }, []);

  const handleStartNewChat = () => {
    navigation.navigate('ChatInterface', { 
      conversationId: null,
      isNew: true 
    });
  };

  const handleOpenChat = (conversation) => {
    navigation.navigate('ChatInterface', { 
      conversationId: conversation.id,
      isNew: false 
    });
  };

  const filteredConversations = conversations.filter(conv =>
    conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedConversations = [...filteredConversations].sort((a, b) => {
    if (sortBy === 'recent') {
      return b.timestamp - a.timestamp;
    } else if (sortBy === 'unread') {
      return (b.unread ? 1 : 0) - (a.unread ? 1 : 0);
    }
    return 0;
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      <Animated.View
        style={[
          styles.headerBackground,
          {
            opacity: headerOpacity,
            transform: [{ scale: headerScale }],
          },
        ]}
      >
        <LinearGradient
          colors={['rgba(71, 193, 75, 0.12)', 'transparent']}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
      </Animated.View>

      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Smart Chat</Text>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="ellipsis-vertical" size={20} color="#47C14B" />
          </TouchableOpacity>
        </View>
      </View>

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#47C14B']}
            tintColor="#47C14B"
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Start New Conversation Button */}
        <TouchableOpacity 
          style={styles.newChatButton}
          onPress={handleStartNewChat}
        >
          <LinearGradient
            colors={['#47C14B', '#3BA33F']}
            style={styles.newChatGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="add" size={24} color="white" />
            <Text style={styles.newChatText}>Start New Conversation</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Filter and Search Bar */}
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {/* Conversations List */}
        <View style={styles.conversationsSection}>
          <Text style={styles.sectionTitle}>Recent Conversations</Text>
          {sortedConversations.length > 0 ? (
            sortedConversations.map((conversation, index) => (
              <ConversationCard
                key={conversation.id}
                conversation={conversation}
                onPress={() => handleOpenChat(conversation)}
                index={index}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Feather name="message-square" size={48} color="#E0E0E0" />
              <Text style={styles.emptyStateText}>No conversations found</Text>
              <Text style={styles.emptyStateSubtext}>
                Start a new conversation to get AI assistance
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    zIndex: 0,
  },
  headerGradient: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    zIndex: 1,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(71, 193, 75, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 8,
  },
  newChatButton: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#47C14B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  newChatGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  newChatText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  conversationsSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9B9B9B',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#C4C4C4',
    textAlign: 'center',
  },
});

export default AIAssistantScreen;