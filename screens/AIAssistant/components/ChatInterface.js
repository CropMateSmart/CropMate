// screens/AIAssistant/components/ChatInterface.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Animated,
  StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import { generateUniqueId } from '../utils/helpers';
import { GestureHandlerRootView, PanGestureHandler } from 'react-native-gesture-handler';

const ChatInterface = ({
  conversation,
  onBack,
  onUpdateConversation,
  insets,
  navigation
}) => {
  const [messages, setMessages] = useState(conversation?.messages || []);
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Handle swipe-to-go-back
  const handleSwipe = (event) => {
    try {
      const translationX = event?.nativeEvent?.translationX ?? 0;
      if (translationX > 50) {
        handleBack();
      }
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    // Hide bottom tabs
    navigation?.getParent()?.setOptions({
      tabBarStyle: { display: 'none' }
    });

    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    return () => {
      // Show bottom tabs when leaving
      navigation?.getParent()?.setOptions({
        tabBarStyle: undefined
      });
    };
  }, []);

  const sendMessage = async (content) => {
    const newMessage = {
      id: generateUniqueId(),
      ...content,
      timestamp: new Date().toISOString(),
      sender: 'user'
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    
    // Update conversation title if it's the first message
    let updatedTitle = conversation.title;
    if (messages.length === 0 && content.type === 'text') {
      updatedTitle = content.text.slice(0, 50) + (content.text.length > 50 ? '...' : '');
    }

    // Save conversation
    const updatedConversation = {
      ...conversation,
      title: updatedTitle,
      messages: updatedMessages,
      lastModified: new Date().toISOString()
    };
    
    await onUpdateConversation(updatedConversation);

    // Simulate AI response
    simulateAIResponse(updatedMessages);
    
    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const simulateAIResponse = (currentMessages) => {
    setIsTyping(true);
    
    setTimeout(async () => {
      const aiResponse = {
        id: generateUniqueId(),
        type: 'text',
        text: "I'm analyzing your request. This is a simulated response that would come from your AI backend. I can help you with agricultural insights, crop management, pest control, and more!",
        timestamp: new Date().toISOString(),
        sender: 'ai'
      };

      const updatedMessages = [...currentMessages, aiResponse];
      setMessages(updatedMessages);
      setIsTyping(false);

      // Save with AI response
      const updatedConversation = {
        ...conversation,
        messages: updatedMessages,
        lastModified: new Date().toISOString()
      };
      
      await onUpdateConversation(updatedConversation);

      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }, 1500);
  };

  const handleBack = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onBack();
    });
  };
  
  const renderMessage = ({ item, index }) => (
    <MessageBubble
      message={item}
      isFirstInGroup={index === 0 || messages[index - 1]?.sender !== item.sender}
      isLastInGroup={index === messages.length - 1 || messages[index + 1]?.sender !== item.sender}
    />
  );

  const renderTypingIndicator = () => {
    if (!isTyping) return null;

    return (
      <View style={styles.typingContainer}>
        <View style={styles.typingBubble}>
          <View style={styles.typingDots}>
            <Animated.View style={[styles.dot, { opacity: fadeAnim }]} />
            <Animated.View style={[styles.dot, { opacity: fadeAnim }]} />
            <Animated.View style={[styles.dot, { opacity: fadeAnim }]} />
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <LinearGradient
        colors={['rgba(71, 193, 75, 0.1)', 'rgba(71, 193, 75, 0.05)']}
        style={styles.emptyGradient}
      >
        <MaterialCommunityIcons name="robot-happy-outline" size={64} color="#47C14B" />
      </LinearGradient>
      <Text style={styles.emptyTitle}>Start Your Conversation</Text>
      <Text style={styles.emptyDescription}>
        Ask me anything about agriculture, crops, soil management, or farming techniques!
      </Text>
      
      <View style={styles.suggestionContainer}>
        <Text style={styles.suggestionTitle}>Try asking:</Text>
        {[
          "How can I improve my tomato yield?",
          "What's the best fertilizer for corn?",
          "How to identify pest damage on leaves?"
        ].map((suggestion, index) => (
          <TouchableOpacity
            key={index}
            style={styles.suggestionChip}
            onPress={() => sendMessage({ type: 'text', text: suggestion })}
          >
            <Text style={styles.suggestionText}>{suggestion}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <PanGestureHandler
        onGestureEvent={handleSwipe}
        activeOffsetX={[-10, 10]}
      >
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
         <StatusBar barStyle="dark-content" backgroundColor="#F7F4EE" />
         
         {/* Header */}
         <View style={[styles.header, { paddingTop: insets.top }]}>
           <TouchableOpacity
             style={styles.backButton}
             onPress={handleBack}
             activeOpacity={0.7}
           >
             <Ionicons name="arrow-back" size={24} color="#2E2E2E" />
           </TouchableOpacity>
           
           <View style={styles.headerCenter}>
             <Text style={styles.headerTitle} numberOfLines={1}>
               {conversation?.title || 'New Conversation'}
             </Text>
             <View style={styles.statusContainer}>
               <View style={styles.statusDot} />
               <Text style={styles.statusText}>AI Assistant Online</Text>
             </View>
           </View>

           <TouchableOpacity style={styles.menuButton}>
             <Ionicons name="ellipsis-vertical" size={20} color="#2E2E2E" />
           </TouchableOpacity>
         </View>

         {/* Chat Messages */}
         <KeyboardAvoidingView
           style={styles.chatContainer}
           behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
           keyboardVerticalOffset={0}
         >
           <FlatList
             ref={flatListRef}
             data={messages}
             keyExtractor={(item) => item.id}
             renderItem={renderMessage}
             ListEmptyComponent={renderEmptyState}
             ListFooterComponent={renderTypingIndicator}
             contentContainerStyle={[
               styles.messagesList,
               messages.length === 0 && styles.emptyMessagesList
             ]}
             showsVerticalScrollIndicator={false}
             onContentSizeChange={() => {
               if (messages.length > 0) {
                 flatListRef.current?.scrollToEnd({ animated: false });
               }
             }}
           />

           {/* Input Area */}
           <ChatInput
             onSendMessage={sendMessage}
             disabled={isTyping}
           />
         </KeyboardAvoidingView>
        </Animated.View>
      </PanGestureHandler>
    </GestureHandlerRootView>
   );
 };

 const styles = StyleSheet.create({
   container: {
     flex: 1,
     backgroundColor: '#F7F4EE',
   },
   header: {
     flexDirection: 'row',
     alignItems: 'center',
     paddingHorizontal: 16,
     paddingBottom: 12,
     backgroundColor: '#FFFFFF',
     borderBottomWidth: 1,
     borderBottomColor: '#E8E8E8',
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 2 },
     shadowOpacity: 0.05,
     shadowRadius: 3,
     elevation: 3,
   },
   backButton: {
     padding: 8,
     marginRight: 12,
   },
   headerCenter: {
     flex: 1,
   },
   headerTitle: {
     fontSize: 17,
     fontWeight: '600',
     color: '#2E2E2E',
     marginBottom: 2,
   },
   statusContainer: {
     flexDirection: 'row',
     alignItems: 'center',
   },
   statusDot: {
     width: 6,
     height: 6,
     borderRadius: 3,
     backgroundColor: '#47C14B',
     marginRight: 6,
   },
   statusText: {
     fontSize: 12,
     color: '#47C14B',
     fontWeight: '500',
   },
   menuButton: {
     padding: 8,
   },
   chatContainer: {
     flex: 1,
   },
   messagesList: {
     paddingHorizontal: 16,
     paddingVertical: 16,
   },
   emptyMessagesList: {
     flex: 1,
   },
   emptyState: {
     flex: 1,
     alignItems: 'center',
     justifyContent: 'center',
     paddingHorizontal: 24,
   },
   emptyGradient: {
     width: 120,
     height: 120,
     borderRadius: 60,
     alignItems: 'center',
     justifyContent: 'center',
     marginBottom: 24,
   },
   emptyTitle: {
     fontSize: 22,
     fontWeight: '600',
     color: '#2E2E2E',
     marginBottom: 8,
   },
   emptyDescription: {
     fontSize: 14,
     color: '#6B6B6B',
     textAlign: 'center',
     lineHeight: 20,
     marginBottom: 32,
   },
   suggestionContainer: {
     width: '100%',
     alignItems: 'center',
   },
   suggestionTitle: {
     fontSize: 13,
     color: '#9B9B9B',
     fontWeight: '500',
     marginBottom: 12,
   },
   suggestionChip: {
     backgroundColor: '#FFFFFF',
     paddingHorizontal: 16,
     paddingVertical: 10,
     borderRadius: 20,
     marginBottom: 10,
     borderWidth: 1,
     borderColor: '#E8E8E8',
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 1 },
     shadowOpacity: 0.05,
     shadowRadius: 2,
     elevation: 1,
   },
   suggestionText: {
     fontSize: 14,
     color: '#47C14B',
     fontWeight: '500',
   },
   typingContainer: {
     paddingHorizontal: 16,
     paddingVertical: 8,
   },
   typingBubble: {
     backgroundColor: '#E8E8E8',
     paddingHorizontal: 16,
     paddingVertical: 12,
     borderRadius: 18,
     alignSelf: 'flex-start',
     maxWidth: '70%',
   },
   typingDots: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 4,
   },
   dot: {
     width: 8,
     height: 8,
     borderRadius: 4,
     backgroundColor: '#6B6B6B',
   },
 });

 export default ChatInterface;