import AsyncStorage from '@react-native-async-storage/async-storage';

const SCHEDULES_STORAGE_KEY = '@cropmate_schedules';

export const saveSchedule = async (schedules) => {
  try {
    const jsonSchedules = JSON.stringify(schedules);
    await AsyncStorage.setItem(SCHEDULES_STORAGE_KEY, jsonSchedules);
    return true;
  } catch (error) {
    console.error('Error saving schedules:', error);
    return false;
  }
};

export const getSchedules = async () => {
  try {
    const jsonSchedules = await AsyncStorage.getItem(SCHEDULES_STORAGE_KEY);
    return jsonSchedules ? JSON.parse(jsonSchedules) : [];
  } catch (error) {
    console.error('Error loading schedules:', error);
    return [];
  }
};

export const clearSchedules = async () => {
  try {
    await AsyncStorage.removeItem(SCHEDULES_STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing schedules:', error);
    return false;
  }
};