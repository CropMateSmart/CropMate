// screens/AIAssistant/services/apiService.js
import axios from 'axios';

// Configure your Flask backend URL
const API_BASE_URL = 'http://192.168.137.1:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds timeout for large files
  headers: {
    // 'Content-Type': 'multipart/form-data',
  },
});

/**
 * Send message to Gemini AI through Flask backend
 * @param {Object} messageData - Message data including text, images, audio
 * @param {string} conversationId - Unique conversation ID
 * @returns {Promise} - Response from backend
 */
export const sendMessageToAI = async (messageData, conversationId) => {
  try {
    const formData = new FormData();

    // Add conversation ID
    if (conversationId) {
      formData.append('conversation_id', conversationId);
    }

    // Add text message if exists
    if (messageData.text && messageData.text.trim()) {
      formData.append('message', messageData.text.trim());
    }

    // Handle different message types
    switch (messageData.type) {
      case 'image':
        // Add all images
        if (messageData.images && messageData.images.length > 0) {
          // For now, send only the first image (backend handles one image)
          const image = messageData.images[0];
          const imageFile = {
            uri: image.uri,
            type: 'image/jpeg',
            name: image.fileName || `image_${Date.now()}.jpg`,
          };
          formData.append('image', imageFile);
        }
        break;

      case 'audio':
        // Add audio file
        if (messageData.audioUri) {
          const audioFile = {
            uri: messageData.audioUri,
            type: 'audio/webm',
            name: `audio_${Date.now()}.webm`,
          };
          formData.append('audio', audioFile);
        }
        break;

      case 'multimodal':
        // Add both image and audio
        if (messageData.images && messageData.images.length > 0) {
          const image = messageData.images[0];
          const imageFile = {
            uri: image.uri,
            type: 'image/jpeg',
            name: image.fileName || `image_${Date.now()}.jpg`,
          };
          formData.append('image', imageFile);
        }

        if (messageData.audioUri) {
          const audioFile = {
            uri: messageData.audioUri,
            type: 'audio/webm',
            name: `audio_${Date.now()}.webm`,
          };
          formData.append('audio', audioFile);
        }
        break;

      case 'text':
      default:
        // Text is already added above
        break;
    }

    console.log('Sending request to Flask backend...');
    console.log('Message type:', messageData.type);
    console.log('Has text:', !!messageData.text);
    console.log('Has images:', messageData.images?.length || 0);
    console.log('Has audio:', !!messageData.audioUri);

    // Send request to Flask backend
    const response = await apiClient.post('/api/chatbot', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('Response received:', response.data);

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('API Error:', error);
    
    // Handle different error types
    if (error.response) {
      // Server responded with error
      return {
        success: false,
        error: error.response.data.error || 'Server error occurred',
        message: error.response.data.response || 'Failed to get response from AI',
      };
    } else if (error.request) {
      // No response received
      return {
        success: false,
        error: 'Network error',
        message: 'Unable to reach the server. Please check your connection.',
      };
    } else {
      // Other errors
      return {
        success: false,
        error: error.message,
        message: 'An unexpected error occurred. Please try again.',
      };
    }
  }
};

/**
 * Test backend connection
 */
export const testConnection = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.status === 200;
  } catch (error) {
    console.error('Connection test failed:', error);
    return false;
  }
};

export default {
  sendMessageToAI,
  testConnection,
};