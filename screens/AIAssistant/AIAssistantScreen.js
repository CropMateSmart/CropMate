// screens/AIAssistant/AIAssistantScreen.js
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ConversationList from './components/ConversationList';
import ChatInterface from './components/ChatInterface';
import { STORAGE_KEYS } from './utils/constants';
import { generateUniqueId } from './utils/helpers';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const AIAssistantScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [currentView, setCurrentView] = useState('list'); // 'list' or 'chat'
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  const [slideAnim] = useState(new Animated.Value(0));
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const storedConversations = await AsyncStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      if (storedConversations) {
        const parsed = JSON.parse(storedConversations);
        setConversations(parsed.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified)));
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveConversations = async (updatedConversations) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.CONVERSATIONS,
        JSON.stringify(updatedConversations)
      );
    } catch (error) {
      console.error('Error saving conversations:', error);
    }
  };

  const startNewConversation = () => {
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
  };

  const openConversation = (conversation) => {
    setCurrentConversation(conversation);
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
      loadConversations(); // Refresh list when returning
    });
  };

  const updateConversation = async (updatedConversation) => {
    const existingIndex = conversations.findIndex(c => c.id === updatedConversation.id);
    let updatedConversations;
    
    if (existingIndex >= 0) {
      updatedConversations = [...conversations];
      updatedConversations[existingIndex] = updatedConversation;
    } else {
      updatedConversations = [updatedConversation, ...conversations];
    }
    
    setConversations(updatedConversations);
    await saveConversations(updatedConversations);
  };

  const deleteConversation = async (conversationId) => {
    const updatedConversations = conversations.filter(c => c.id !== conversationId);
    setConversations(updatedConversations);
    await saveConversations(updatedConversations);
  };

  const archiveConversation = async (conversationId) => {
    const updatedConversations = conversations.map(c => 
      c.id === conversationId ? { ...c, isArchived: !c.isArchived } : c
    );
    setConversations(updatedConversations);
    await saveConversations(updatedConversations);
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
          <ConversationList
            conversations={conversations}
            onStartNewChat={startNewConversation}
            onSelectConversation={openConversation}
            onDeleteConversation={deleteConversation}
            onArchiveConversation={archiveConversation}
            insets={insets}
            isLoading={isLoading}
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
});

export default AIAssistantScreen;