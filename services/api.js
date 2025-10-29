// services/api.js

const API_CONFIG = {
  BASE_URL: 'http://192.168.68.115:5000', 
  TIMEOUT: 30000,
};

// API Endpoints
const ENDPOINTS = {
  // Chatbot endpoints
  CHATBOT: '/api/chatbot',
  CLEAR_SESSION: '/api/clear_session',
  HEALTH_CHECK: '/health',
  
  // Analysis endpoints
  DISEASE_DETECTION: '/api/analyze',
  SOIL_ASSESSMENT: '/api/soil-assessment',
  YIELD_PREDICTION: '/api/analyze',
  IRRIGATION_OPTIMIZATION: '/api/irrigation-optimization',
};

// Helper function to create fetch with timeout
const fetchWithTimeout = (url, options = {}, timeout = API_CONFIG.TIMEOUT) => {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timeout')), timeout)
    ),
  ]);
};

// Helper function to build full URL
const buildUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// API Service
const ApiService = {
  // Get current base URL
  getBaseUrl: () => API_CONFIG.BASE_URL,
  
  // Update base URL dynamically
  setBaseUrl: (newUrl) => {
    API_CONFIG.BASE_URL = newUrl;
  },

  // Health check
  healthCheck: async () => {
    try {
      const response = await fetchWithTimeout(
        buildUrl(ENDPOINTS.HEALTH_CHECK),
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        },
        5000
      );
      
      if (!response.ok) {
        throw new Error(`Health check failed: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  // Chatbot - Send message with optional audio/image
  sendChatMessage: async (message, conversationId, audioFile = null, imageFile = null) => {
    try {
      const formData = new FormData();
      formData.append('message', message || '');
      formData.append('conversation_id', conversationId || '');
      
      if (audioFile) {
        formData.append('audio', {
          uri: audioFile.uri,
          type: 'audio/webm',
          name: 'audio.webm',
        });
      }
      
      if (imageFile) {
        formData.append('image', {
          uri: imageFile.uri,
          type: 'image/jpeg',
          name: 'image.jpg',
        });
      }
      
      const response = await fetchWithTimeout(
        buildUrl(ENDPOINTS.CHATBOT),
        {
          method: 'POST',
          body: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.response || 'Failed to send message');
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Chatbot - Clear session
  clearChatSession: async (conversationId) => {
    try {
      const response = await fetchWithTimeout(
        buildUrl(ENDPOINTS.CLEAR_SESSION),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ conversation_id: conversationId }),
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to clear session');
      }
      
      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  // Disease Detection - Analyze plant image
  detectDisease: async (imageUri, iotData = null) => {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'plant_image.jpg',
      });
      
      if (iotData) {
        formData.append('iot_data', JSON.stringify(iotData));
      }
      
      formData.append('analysis_type', 'disease');
      
      const response = await fetchWithTimeout(
        buildUrl(ENDPOINTS.DISEASE_DETECTION),
        {
          method: 'POST',
          body: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Disease detection failed');
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Soil Health Assessment - Analyze based on IoT data and farm info
  assessSoilHealth: async (iotData, farmData) => {
    try {
      const response = await fetchWithTimeout(
        buildUrl(ENDPOINTS.SOIL_ASSESSMENT),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            iot_data: iotData,
            farm_data: farmData,
          }),
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Soil assessment failed');
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Yield Prediction - Analyze crop image for yield
  predictYield: async (imageUri, iotData = null) => {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'crop_image.jpg',
      });
      
      if (iotData) {
        formData.append('iot_data', JSON.stringify(iotData));
      }
      
      formData.append('analysis_type', 'yield');
      
      const response = await fetchWithTimeout(
        buildUrl(ENDPOINTS.YIELD_PREDICTION),
        {
          method: 'POST',
          body: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Yield prediction failed');
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Irrigation and Fertilizer
  optimizeIrrigation: async (iotData, farmData, cropData) => {
    try {
      const response = await fetchWithTimeout(
        buildUrl(ENDPOINTS.IRRIGATION_OPTIMIZATION),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            iot_data: iotData,
            farm_data: farmData,
            crop_data: cropData,
          }),
        }
      );
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Irrigation optimization failed');
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  },
};

export default ApiService;
export { API_CONFIG, ENDPOINTS };