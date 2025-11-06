// screens/AIAssistant/components/MessageBubble.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
  Modal,
  Dimensions,
  Platform
} from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AudioPlayer from './AudioPlayer';
import MarkdownText from './MarkdownText.js';
import { formatMessageTime } from '../utils/helpers';

const { width: screenWidth } = Dimensions.get('window');

const MessageBubble = ({ message, isFirstInGroup, isLastInGroup, bounceAnim }) => {
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const isUser = message.sender === 'user';

  useEffect(() => {
    if (bounceAnim) {
      return;
    } else {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }).start();
    }
  }, []);

  const openImageModal = (image) => {
    setSelectedImage(image);
    setImageModalVisible(true);
  };

  const renderTextMessage = () => (
    <View style={[
      styles.bubble,
      isUser ? styles.userBubble : styles.aiBubble,
      message.isError && styles.errorBubble,
      isFirstInGroup && (isUser ? styles.userFirstBubble : styles.aiFirstBubble),
      isLastInGroup && (isUser ? styles.userLastBubble : styles.aiLastBubble),
    ]}>
      {message.isError && (
        <View style={styles.errorIcon}>
          <Ionicons name="alert-circle" size={16} color="#FF6B6B" />
        </View>
      )}
      
      {/* Use MarkdownText component instead of plain Text */}
      <MarkdownText
        text={message.text}
        style={[
          styles.messageText, 
          isUser ? styles.userText : styles.aiText,
          message.isError && styles.errorText
        ]}
        isUser={isUser}
      />
      
      <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.aiTimestamp]}>
        {formatMessageTime(message.timestamp)}
      </Text>
    </View>
  );

  const renderImageMessage = () => (
    <View style={[
      styles.imageBubble,
      isUser ? styles.userImageBubble : styles.aiImageBubble,
    ]}>
      {message.text && (
        <MarkdownText
          text={message.text}
          style={[styles.imageCaption, isUser ? styles.userText : styles.aiText]}
          isUser={isUser}
        />
      )}
      <View style={styles.imageGrid}>
        {message.images?.map((image, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => openImageModal(image)}
            activeOpacity={0.9}
          >
            <Image
              source={{ uri: image.uri }}
              style={[
                styles.messageImage,
                message.images.length === 1 && styles.singleImage,
                message.images.length === 2 && styles.doubleImage,
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.aiTimestamp]}>
        {formatMessageTime(message.timestamp)}
      </Text>
    </View>
  );

  const renderAudioMessage = () => (
    <View style={[
      styles.audioBubble,
      isUser ? styles.userAudioBubble : styles.aiAudioBubble,
    ]}>
      <AudioPlayer
        uri={message.audioUri}
        duration={message.duration || '0:00'}
        isUser={isUser}
      />
      <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.aiTimestamp]}>
        {formatMessageTime(message.timestamp)}
      </Text>
    </View>
  );

  const renderMultimodalMessage = () => (
    <View style={[
      styles.multimodalBubble,
      isUser ? styles.userMultimodalBubble : styles.aiMultimodalBubble,
    ]}>
      {message.images && message.images.length > 0 && (
        <View style={styles.imageGrid}>
          {message.images.map((image, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => openImageModal(image)}
              activeOpacity={0.9}
            >
              <Image
                source={{ uri: image.uri }}
                style={[
                  styles.messageImage,
                  message.images.length === 1 && styles.singleImage,
                  message.images.length === 2 && styles.doubleImage,
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}
      
      {message.audioUri && (
        <View style={styles.audioSection}>
          <AudioPlayer
            uri={message.audioUri}
            duration={message.duration || '0:00'}
            isUser={isUser}
          />
        </View>
      )}
      
      {message.text && message.text.trim() && (
        <MarkdownText
          text={message.text}
          style={[styles.multimodalText, isUser ? styles.userText : styles.aiText]}
          isUser={isUser}
        />
      )}
      
      <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.aiTimestamp]}>
        {formatMessageTime(message.timestamp)}
      </Text>
    </View>
  );

  const renderMessage = () => {
    switch (message.type) {
      case 'image':
        return renderImageMessage();
      case 'audio':
        return renderAudioMessage();
      case 'multimodal':
        return renderMultimodalMessage();
      default:
        return renderTextMessage();
    }
  };

  const animationStyle = bounceAnim 
    ? { transform: [{ scale: bounceAnim }] }
    : { transform: [{ scale: scaleAnim }] };

  return (
    <>
      <Animated.View
        style={[
          styles.container,
          isUser ? styles.userContainer : styles.aiContainer,
          animationStyle
        ]}
      >
        {!isUser && isFirstInGroup && (
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={['#47C14B', '#3BA33F']}
              style={styles.aiAvatar}
            >
              <MaterialIcons name="eco" size={18} color="#FFFFFF" />
            </LinearGradient>
          </View>
        )}
        
        {renderMessage()}
      </Animated.View>

      <Modal
        visible={imageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.imageModal}
          activeOpacity={1}
          onPress={() => setImageModalVisible(false)}
        >
          <Image
            source={{ uri: selectedImage?.uri }}
            style={styles.modalImage}
            resizeMode="contain"
          />
          <TouchableOpacity
            style={styles.closeModalButton}
            onPress={() => setImageModalVisible(false)}
          >
            <Ionicons name="close-circle" size={32} color="#FFFFFF" />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 2,
    paddingHorizontal: 8,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  aiContainer: {
    alignItems: 'flex-start',
    flexDirection: 'row',
  },
  avatarContainer: {
    marginRight: 6,
    marginTop: 4,
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    maxWidth: screenWidth * 0.75,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  userBubble: {
    backgroundColor: '#47C14B',
    borderRadius: 18,
  },
  aiBubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  errorBubble: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FFE0E0',
  },
  errorIcon: {
    marginBottom: 4,
  },
  userFirstBubble: {
    borderTopRightRadius: 18,
    borderTopLeftRadius: 18,
    borderBottomRightRadius: 4,
    borderBottomLeftRadius: 18,
  },
  userLastBubble: {
    borderTopRightRadius: 4,
    borderTopLeftRadius: 18,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 18,
  },
  aiFirstBubble: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 18,
  },
  aiLastBubble: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
    textAlign: 'left',
  },
  aiText: {
    color: '#2E2E2E',
    textAlign: 'left-center',
  },
  errorText: {
    color: '#D32F2F',
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  aiTimestamp: {
    color: '#9B9B9B',
  },
  imageBubble: {
    maxWidth: screenWidth * 0.75,
    borderRadius: 12,
    overflow: 'hidden',
  },
  userImageBubble: {
    backgroundColor: '#47C14B',
  },
  aiImageBubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  imageCaption: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    fontSize: 15,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 4,
  },
  messageImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    margin: 4,
  },
  singleImage: {
    width: 200,
    height: 200,
  },
  doubleImage: {
    width: 140,
    height: 140,
  },
  audioBubble: {
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  userAudioBubble: {
    backgroundColor: '#47C14B',
  },
  aiAudioBubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  multimodalBubble: {
    maxWidth: screenWidth * 0.75,
    borderRadius: 12,
    overflow: 'hidden',
    paddingBottom: 8,
  },
  userMultimodalBubble: {
    backgroundColor: '#47C14B',
  },
  aiMultimodalBubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  audioSection: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  multimodalText: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
    fontSize: 15,
  },
  imageModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImage: {
    width: screenWidth,
    height: screenWidth,
  },
  closeModalButton: {
    position: 'absolute',
    top: 50,
    right: 20,
  },
});

export default MessageBubble;