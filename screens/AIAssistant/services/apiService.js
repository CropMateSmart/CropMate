// screens/AIAssistant/services/apiService.js
import axios from 'axios';

// Configure your Flask backend URL
const API_BASE_URL = 'http://192.168.68.112:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 90000, // 90 seconds for large files and processing
  headers: {
    'Accept': 'application/json',
  },
});

// Error types for better handling
const ErrorTypes = {
  NETWORK: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT_ERROR',
  SERVER: 'SERVER_ERROR',
  VALIDATION: 'VALIDATION_ERROR',
  UNKNOWN: 'UNKNOWN_ERROR',
};

/**
 * Parse error and return user-friendly message
 */
const parseError = (error) => {
  // Network error (no response from server)
  if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
    return {
      type: ErrorTypes.TIMEOUT,
      message: 'The request took too long. Please try again with a smaller file or shorter message.',
      technicalError: error.message,
    };
  }

  if (error.code === 'ERR_NETWORK' || !error.response) {
    return {
      type: ErrorTypes.NETWORK,
      message: 'Unable to connect to the AI service. Please check your internet connection and ensure the server is running.',
      technicalError: error.message,
    };
  }

  // Server responded with error
  if (error.response) {
    const { status, data } = error.response;

    // Use backend's error message if available
    if (data && data.response) {
      return {
        type: ErrorTypes.SERVER,
        message: data.response,
        technicalError: data.error || 'Server error',
        statusCode: status,
      };
    }

    // Handle specific status codes
    switch (status) {
      case 400:
        return {
          type: ErrorTypes.VALIDATION,
          message: data?.error || 'Invalid request. Please check your input and try again.',
          technicalError: data?.error || 'Bad Request',
          statusCode: status,
        };

      case 401:
      case 403:
        return {
          type: ErrorTypes.SERVER,
          message: 'Authentication error. Please check your API key configuration.',
          technicalError: 'Unauthorized',
          statusCode: status,
        };

      case 404:
        return {
          type: ErrorTypes.SERVER,
          message: 'Service endpoint not found. Please check your server configuration.',
          technicalError: 'Not Found',
          statusCode: status,
        };

      case 413:
        return {
          type: ErrorTypes.VALIDATION,
          message: 'Your file is too large. Please try with a smaller file.',
          technicalError: 'Payload Too Large',
          statusCode: status,
        };

      case 429:
        return {
          type: ErrorTypes.SERVER,
          message: 'Too many requests. Please wait a moment and try again.',
          technicalError: 'Rate Limit Exceeded',
          statusCode: status,
        };

      case 500:
      case 502:
      case 503:
      case 504:
        return {
          type: ErrorTypes.SERVER,
          message: data?.response || 'The AI service is temporarily unavailable. Please try again in a moment.',
          technicalError: data?.error || 'Server Error',
          statusCode: status,
        };

      default:
        return {
          type: ErrorTypes.SERVER,
          message: data?.response || 'An unexpected error occurred. Please try again.',
          technicalError: data?.error || `HTTP ${status}`,
          statusCode: status,
        };
    }
  }

  // Unknown error
  return {
    type: ErrorTypes.UNKNOWN,
    message: 'An unexpected error occurred. Please try again.',
    technicalError: error.message || 'Unknown error',
  };
};

/**
 * Validate message data before sending
 */
const validateMessageData = (messageData) => {
  if (!messageData) {
    throw new Error('Message data is required');
  }

  const { type, text, images, audioUri } = messageData;

  // Check if there's any content
  const hasText = text && text.trim().length > 0;
  const hasImages = images && images.length > 0;
  const hasAudio = audioUri && audioUri.length > 0;

  if (!hasText && !hasImages && !hasAudio) {
    throw new Error('Message must contain text, image, or audio');
  }

  // Validate image URIs
  if (hasImages) {
    for (const image of images) {
      if (!image.uri) {
        throw new Error('Invalid image: missing URI');
      }
    }
  }

  return true;
};

/**
 * Create FormData from message data
 */
const createFormData = (messageData, conversationId) => {
  const formData = new FormData();

  // Add conversation ID
  if (conversationId) {
    formData.append('conversation_id', conversationId);
  }

  // Add text message if exists
  if (messageData.text && messageData.text.trim()) {
    formData.append('message', messageData.text.trim());
  }

  // Add Google Search flag if needed (for future enhancement)
  // formData.append('use_search', 'false');

  // Handle different message types
  switch (messageData.type) {
    case 'image':
      if (messageData.images && messageData.images.length > 0) {
        const image = messageData.images[0]; // Backend handles one image
        const imageFile = {
          uri: image.uri,
          type: image.type || 'image/jpeg',
          name: image.fileName || `image_${Date.now()}.jpg`,
        };
        formData.append('image', imageFile);
      }
      break;

    case 'audio':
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
      // Add image
      if (messageData.images && messageData.images.length > 0) {
        const image = messageData.images[0];
        const imageFile = {
          uri: image.uri,
          type: image.type || 'image/jpeg',
          name: image.fileName || `image_${Date.now()}.jpg`,
        };
        formData.append('image', imageFile);
      }

      // Add audio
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

  return formData;
};

/**
 * Send message to Gemini AI through Flask backend
 * @param {Object} messageData - Message data including text, images, audio
 * @param {string} conversationId - Unique conversation ID
 * @returns {Promise<Object>} - Response object with success status and data/error
 */
export const sendMessageToAI = async (messageData, conversationId) => {
  try {
    // Validate input
    validateMessageData(messageData);

    // Create form data
    const formData = createFormData(messageData, conversationId);

    // Log request info (for debugging)
    const logInfo = {
      type: messageData.type,
      hasText: !!(messageData.text && messageData.text.trim()),
      hasImages: messageData.images?.length || 0,
      hasAudio: !!messageData.audioUri,
      conversationId: conversationId || 'new',
    };

    // Send request
    const response = await apiClient.post('/api/chatbot', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // Validate response
    if (!response.data) {
      throw new Error('Empty response from server');
    }

    // Check response status
    if (response.data.status === 'error') {
      return {
        success: false,
        error: response.data.error || 'unknown_error',
        message: response.data.response || 'An error occurred while processing your request.',
        data: response.data,
      };
    }

    // Success response
    return {
      success: true,
      data: {
        response: response.data.response,
        conversation_id: response.data.conversation_id,
        processing_time: response.data.processing_time,
        grounding_metadata: response.data.grounding_metadata,
      },
      message: null,
      error: null,
    };

  } catch (error) {
    // Parse error and return structured response
    const parsedError = parseError(error);

    return {
      success: false,
      error: parsedError.type,
      message: parsedError.message,
      technicalError: parsedError.technicalError,
      statusCode: parsedError.statusCode,
      data: null,
    };
  }
};

/**
 * Test backend connection
 * @returns {Promise<boolean>} - True if connected, false otherwise
 */
export const testConnection = async () => {
  try {
    const response = await apiClient.get('/health', {
      timeout: 5000, // Short timeout for health check
    });
    return response.status === 200;
  } catch (error) {
    return false;
  }
};

/**
 * Clear a specific chat session on the backend
 * @param {string} conversationId - Conversation ID to clear
 * @returns {Promise<Object>} - Response object
 */
export const clearChatSession = async (conversationId) => {
  try {
    if (!conversationId) {
      throw new Error('Conversation ID is required');
    }

    const response = await apiClient.post('/api/clear_session', {
      conversation_id: conversationId,
    }, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return {
      success: response.data.status === 'success',
      message: response.data.message,
    };

  } catch (error) {
    const parsedError = parseError(error);
    return {
      success: false,
      error: parsedError.type,
      message: parsedError.message,
    };
  }
};

// Export error types for use in components
export { ErrorTypes };

export default {
  sendMessageToAI,
  testConnection,
  clearChatSession,
  ErrorTypes,
};