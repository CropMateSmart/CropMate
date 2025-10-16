// screens/MyCrops/hooks/useStorage.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';

export const useStorage = () => {
  const saveCrops = async (crops) => {
    try {
      const jsonValue = JSON.stringify(crops);
      await AsyncStorage.setItem(STORAGE_KEYS.CROPS_DATA, jsonValue);
      return true;
    } catch (error) {
      console.error('Error saving crops:', error);
      return false;
    }
  };

  const getCrops = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.CROPS_DATA);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error getting crops:', error);
      return [];
    }
  };

  const addToSyncQueue = async (operation, data) => {
    try {
      const queueJson = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      const queue = queueJson ? JSON.parse(queueJson) : [];
      
      queue.push({
        operation,
        data,
        timestamp: new Date().toISOString(),
        id: Math.random().toString(36).substr(2, 9)
      });
      
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
      return true;
    } catch (error) {
      console.error('Error adding to sync queue:', error);
      return false;
    }
  };

  const getSyncQueue = async () => {
    try {
      const queueJson = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      return queueJson ? JSON.parse(queueJson) : [];
    } catch (error) {
      console.error('Error getting sync queue:', error);
      return [];
    }
  };

  const clearSyncQueue = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.SYNC_QUEUE);
      return true;
    } catch (error) {
      console.error('Error clearing sync queue:', error);
      return false;
    }
  };

  return {
    saveCrops,
    getCrops,
    addToSyncQueue,
    getSyncQueue,
    clearSyncQueue
  };
};