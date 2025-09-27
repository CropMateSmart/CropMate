// screens/AIAssistant/components/MessageBubble.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MessageBubble = ({ message, isFirst, isLast }) => {
  const isUser = message.sender === 'user';
  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={[
      styles.container,
      isUser ? styles.userContainer : styles.aiContainer,
      isFirst && (isUser ? styles.userFirst : styles.aiFirst),
      isLast && (isUser ? styles.userLast : styles.aiLast)
    ]}>
      {!isUser && (
        <View style={styles.aiAvatar}>
          <Ionicons name="leaf" size={16} color="white" />
        </View>
      )}
      
      <View style={[
        styles.bubble,
        isUser ? styles.userBubble : styles.aiBubble
      ]}>
        <Text style={[
          styles.messageText,
          isUser ? styles.userText : styles.aiText
        ]}>
          {message.text}
        </Text>
        <Text style={[
          styles.time,
          isUser ? styles.userTime : styles.aiTime
        ]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>

      {isUser && (
        <View style={styles.userAvatar}>
          <Ionicons name="person" size={16} color="white" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 2,
    maxWidth: '80%',
  },
  userContainer: {
    alignSelf: 'flex-end',
  },
  aiContainer: {
    alignSelf: 'flex-start',
  },
  userFirst: {
    marginTop: 8,
  },
  aiFirst: {
    marginTop: 8,
  },
  userLast: {
    marginBottom: 8,
  },
  aiLast: {
    marginBottom: 8,
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    marginHorizontal: 8,
  },
  userBubble: {
    backgroundColor: '#47C14B',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: 'white',
  },
  aiText: {
    color: '#1A1A1A',
  },
  time: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.7,
  },
  userTime: {
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'right',
  },
  aiTime: {
    color: '#9B9B9B',
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#47C14B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  userAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#5B9FFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
});

export default MessageBubble;