// screens/AIAssistant/components/ConversationCard.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ConversationCard = ({ conversation, onPress, index }) => {
  const getIconByType = (type) => {
    switch (type) {
      case 'disease':
        return { name: 'leaf', color: '#FF6B6B' };
      case 'soil':
        return { name: 'layers', color: '#95A99C' };
      case 'irrigation':
        return { name: 'water', color: '#5B9FFF' };
      default:
        return { name: 'chatbubble', color: '#47C14B' };
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const icon = getIconByType(conversation.type);

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.card}>
        {/* Icon */}
        <View style={[styles.iconContainer, { backgroundColor: `${icon.color}15` }]}>
          <Ionicons name={icon.name} size={20} color={icon.color} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>{conversation.title}</Text>
            <Text style={styles.time}>{formatTime(conversation.timestamp)}</Text>
          </View>
          <Text style={styles.message} numberOfLines={2}>{conversation.lastMessage}</Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {conversation.unread && <View style={styles.unreadDot} />}
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="ellipsis-vertical" size={16} color="#9B9B9B" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    color: '#9B9B9B',
  },
  message: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#47C14B',
    marginRight: 8,
  },
  actionButton: {
    padding: 4,
  },
});

export default ConversationCard;