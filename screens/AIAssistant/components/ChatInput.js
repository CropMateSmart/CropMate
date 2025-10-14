// screens/AIAssistant/components/ChatInput.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Text,
  Modal,
  Image,
  ScrollView,
  Platform,
  Alert,
  KeyboardAvoidingView
} from 'react-native';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import AudioRecorder from './AudioRecorder';
import ImagePreview from './ImagePreview';

const ChatInput = ({ onSendMessage, disabled }) => {
  const [inputText, setInputText] = useState('');
  const [inputHeight, setInputHeight] = useState(40);
  const [selectedImages, setSelectedImages] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingUri, setRecordingUri] = useState(null);
  const [showMediaOptions, setShowMediaOptions] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const sendButtonScale = useRef(new Animated.Value(1)).current;
  const mediaButtonRotate = useRef(new Animated.Value(0)).current;

  const maxInputHeight = 120;
  const minInputHeight = 40;

  const handleSend = () => {
    if (inputText.trim() || selectedImages.length > 0 || recordingUri) {
      // Animate send button
      Animated.sequence([
        Animated.timing(sendButtonScale, {
          toValue: 0.8,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(sendButtonScale, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();

      // Prepare message content
      const messageContent = {
        type: 'text',
        text: inputText.trim(),
      };

      if (selectedImages.length > 0) {
        messageContent.type = 'image';
        messageContent.images = selectedImages;
        messageContent.text = inputText.trim(); // Caption
      }

      if (recordingUri) {
        messageContent.type = 'audio';
        messageContent.audioUri = recordingUri;
      }

      onSendMessage(messageContent);

      // Reset input
      setInputText('');
      setSelectedImages([]);
      setRecordingUri(null);
      setInputHeight(minInputHeight);
    }
  };

  const toggleMediaOptions = () => {
    const toValue = showMediaOptions ? 0 : 1;
    
    Animated.spring(mediaButtonRotate, {
      toValue,
      useNativeDriver: true,
      tension: 50,
      friction: 5,
    }).start();

    setShowMediaOptions(!showMediaOptions);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera roll permissions to upload images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
      maxSelected: 4,
    });

    if (!result.canceled) {
      setSelectedImages([...selectedImages, ...result.assets]);
      setShowMediaOptions(false);
      setShowImagePreview(true);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera permissions to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImages([...selectedImages, ...result.assets]);
      setShowMediaOptions(false);
      setShowImagePreview(true);
    }
  };

  const removeImage = (index) => {
    const updated = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(updated);
    if (updated.length === 0) {
      setShowImagePreview(false);
    }
  };

  const handleContentSizeChange = (event) => {
    const height = Math.min(
      Math.max(event.nativeEvent.contentSize.height, minInputHeight),
      maxInputHeight
    );
    setInputHeight(height);
  };

  const rotateStyle = {
    transform: [
      {
        rotate: mediaButtonRotate.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '45deg'],
        }),
      },
    ],
  };

  return (
    <>
      {/* Image Preview Strip */}
      {selectedImages.length > 0 && (
        <ScrollView
          horizontal
          style={styles.imagePreviewStrip}
          showsHorizontalScrollIndicator={false}
        >
          {selectedImages.map((image, index) => (
            <View key={index} style={styles.previewImageContainer}>
              <Image source={{ uri: image.uri }} style={styles.previewImage} />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() => removeImage(index)}
              >
                <Ionicons name="close-circle" size={20} color="#FF4444" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Audio Recording UI */}
      {isRecording && (
        <AudioRecorder
          onStopRecording={(uri) => {
            setRecordingUri(uri);
            setIsRecording(false);
          }}
          onCancel={() => setIsRecording(false)}
        />
      )}

      {/* Main Input Container */}
      <View style={styles.container}>
        <View style={styles.inputWrapper}>
          {/* Media Button */}
          <Animated.View style={rotateStyle}>
            <TouchableOpacity
              style={styles.mediaButton}
              onPress={toggleMediaOptions}
              disabled={disabled}
            >
              <Ionicons name="add" size={24} color="#47C14B" />
            </TouchableOpacity>
          </Animated.View>

          {/* Text Input */}
          <TextInput
            style={[styles.textInput, { height: Math.max(40, inputHeight) }]}
            placeholder="Type your message..."
            placeholderTextColor="#9B9B9B"
            value={inputText}
            onChangeText={setInputText}
            multiline
            onContentSizeChange={handleContentSizeChange}
            editable={!disabled && !isRecording}
            maxLength={1000}
          />

          {/* Audio/Send Button */}
          {inputText.trim() || selectedImages.length > 0 ? (
            <Animated.View style={{ transform: [{ scale: sendButtonScale }] }}>
              <TouchableOpacity
                style={styles.sendButton}
                onPress={handleSend}
                disabled={disabled}
              >
                <Ionicons name="send" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </Animated.View>
          ) : (
            <TouchableOpacity
              style={styles.audioButton}
              onPress={() => setIsRecording(true)}
              disabled={disabled}
            >
              <MaterialIcons name="mic" size={24} color="#47C14B" />
            </TouchableOpacity>
          )}
        </View>

        {/* Media Options */}
        {showMediaOptions && (
          <Animated.View style={styles.mediaOptions}>
            <TouchableOpacity
              style={styles.mediaOption}
              onPress={pickImage}
            >
              <View style={styles.mediaIconContainer}>
                <Ionicons name="image" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.mediaOptionText}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.mediaOption}
              onPress={takePhoto}
            >
              <View style={[styles.mediaIconContainer, { backgroundColor: '#FF6B6B' }]}>
                <Ionicons name="camera" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.mediaOptionText}>Camera</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    marginBottom:150,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#F5F5F5',
    borderRadius: 24,
    paddingHorizontal: 4,
    paddingVertical: 4,
    minHeight: 48,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: '#2E2E2E',
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxHeight: 120,
    lineHeight: 20,
  },
  mediaButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#47C14B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
    shadowColor: '#47C14B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  audioButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  mediaOptions: {
    flexDirection: 'row',
    paddingTop: 12,
    gap: 16,
  },
  mediaOption: {
    alignItems: 'center',
  },
  mediaIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#47C14B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  mediaOptionText: {
    fontSize: 12,
    color: '#6B6B6B',
    fontWeight: '500',
  },
  imagePreviewStrip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxHeight: 100,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  previewImageContainer: {
    marginRight: 8,
    position: 'relative',
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
});

export default ChatInput;