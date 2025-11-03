// screens/MyCrops/hooks/useCrops.js
import { useState, useEffect } from 'react';
import { useStorage } from './useStorage';
import NetInfo from '@react-native-community/netinfo';

export const useCrops = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const { 
    saveCrops, 
    getCrops, 
    addToSyncQueue,
    syncCropToFirebase,
    processSyncQueue,
    loadCropsFromFirebase,
    setupCropsListener
  } = useStorage();

  // Monitor network status
  useEffect(() => {
    const unsubscribeNetInfo = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected);
      
      // If we just came online, try to sync pending operations
      if (state.isConnected) {
        processSyncQueue();
      }
    });

    return () => unsubscribeNetInfo();
  }, []);

  // Load crops and setup listener
  useEffect(() => {
    initializeCropsData();

    // Setup real-time listener for online users
    if (isOnline) {
      const unsubscribe = setupCropsListener((firebaseCrops) => {
        setCrops(firebaseCrops);
        saveCrops(firebaseCrops);
      });

      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [isOnline]);

  const initializeCropsData = async () => {
    setLoading(true);
    try {
      if (isOnline) {
        // Try to load from Firebase first
        const firebaseCrops = await loadCropsFromFirebase();
        setCrops(firebaseCrops);
      } else {
        // Fallback to local storage
        const localCrops = await getCrops();
        setCrops(localCrops);
      }
    } catch (error) {
      console.error('Error initializing crops data:', error);
      const localCrops = await getCrops();
      setCrops(localCrops);
    }
    setLoading(false);
  };

  const addCrop = async (cropData) => {
    const newCrop = {
      id: Math.random().toString(36).substr(2, 9), // Local ID
      ...cropData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedCrops = [...crops, newCrop];
    setCrops(updatedCrops);
    
    // Save locally
    await saveCrops(updatedCrops);
    
    // Sync to Firebase if online
    if (isOnline) {
      await syncCropToFirebase('CREATE', newCrop);
    } else {
      // Add to sync queue for later
      await addToSyncQueue('CREATE', newCrop);
    }
    
    return newCrop;
  };

  const updateCrop = async (cropId, updates) => {
    // Check if growth stage is being updated to 100%
    const existingCrop = crops.find(crop => crop.id === cropId);
    const isCompleting = updates.growthStage === 100 && existingCrop?.growthStage !== 100;
    
    const updatedCrops = crops.map(crop =>
      crop.id === cropId 
        ? { 
            ...crop, 
            ...updates, 
            updatedAt: new Date().toISOString(),
            // Mark as completed if growth stage is 100%
            ...(updates.growthStage === 100 && { completed: true })
          }
        : crop
    );
    
    setCrops(updatedCrops);
    await saveCrops(updatedCrops);
    
    const updatedCrop = updatedCrops.find(crop => crop.id === cropId);
    
    // Sync to Firebase if online
    if (isOnline) {
      await syncCropToFirebase('UPDATE', updatedCrop);
    } else {
      await addToSyncQueue('UPDATE', updatedCrop);
    }
    
    // Return whether the crop was just completed
    return { 
      success: true, 
      justCompleted: isCompleting,
      updatedCrop 
    };
  };

  const deleteCrop = async (cropId) => {
    const cropToDelete = crops.find(crop => crop.id === cropId);
    const updatedCrops = crops.filter(crop => crop.id !== cropId);
    
    setCrops(updatedCrops);
    await saveCrops(updatedCrops);
    
    // Sync to Firebase if online
    if (isOnline) {
      await syncCropToFirebase('DELETE', cropToDelete);
    } else {
      await addToSyncQueue('DELETE', cropToDelete);
    }
  };

  const syncAllCrops = async () => {
    if (!isOnline) return false;
    
    try {
      const syncedCount = await processSyncQueue();
      await initializeCropsData(); // Reload data after sync
      return syncedCount;
    } catch (error) {
      console.error('Error syncing all crops:', error);
      return false;
    }
  };

  const getCropStats = () => {
    const total = crops.length;
    
    const totalArea = crops.reduce((sum, crop) => {
      return sum + (parseFloat(crop.area) || 0);
    }, 0);
    
    const earlyStage = crops.filter(crop => (crop?.growthStage || 0) < 50).length;
    const lateStage = crops.filter(crop => (crop?.growthStage || 0) >= 50 && (crop?.growthStage || 0) < 100).length;
    const readyToHarvest = crops.filter(crop => (crop?.growthStage || 0) >= 90 && (crop?.growthStage || 0) < 100).length;
    const completedCrops = crops.filter(crop => (crop?.growthStage || 0) === 100).length;

    return { 
      total, 
      earlyStage,
      lateStage,
      totalArea: totalArea.toFixed(2),
      readyToHarvest,
      completed: completedCrops
    };
  };

  return {
    crops,
    loading,
    isOnline,
    addCrop,
    updateCrop,
    deleteCrop,
    getCropStats,
    refreshCrops: initializeCropsData,
    syncAllCrops
  };
};