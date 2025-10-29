// screens/MyCrops/hooks/useCrops.js
import { useState, useEffect } from 'react';
import { useStorage } from './useStorage';

export const useCrops = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const { saveCrops, getCrops, addToSyncQueue } = useStorage();

  // Load crops on mount
  useEffect(() => {
    loadCrops();
  }, []);

  const loadCrops = async () => {
    setLoading(true);
    const savedCrops = await getCrops();
    setCrops(savedCrops);
    setLoading(false);
  };

  const addCrop = async (cropData) => {
    const newCrop = {
      id: Math.random().toString(36).substr(2, 9),
      ...cropData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedCrops = [...crops, newCrop];
    setCrops(updatedCrops);
    
    // Save locally
    await saveCrops(updatedCrops);
    // Add to sync queue
    await addToSyncQueue('CREATE', newCrop);
    
    return newCrop;
  };

  const updateCrop = async (cropId, updates) => {
    const updatedCrops = crops.map(crop =>
      crop.id === cropId 
        ? { ...crop, ...updates, updatedAt: new Date().toISOString() }
        : crop
    );
    
    setCrops(updatedCrops);
    await saveCrops(updatedCrops);
    
    const updatedCrop = updatedCrops.find(crop => crop.id === cropId);
    await addToSyncQueue('UPDATE', updatedCrop);
    
    return updatedCrop;
  };

  const deleteCrop = async (cropId) => {
    const cropToDelete = crops.find(crop => crop.id === cropId);
    const updatedCrops = crops.filter(crop => crop.id !== cropId);
    
    setCrops(updatedCrops);
    await saveCrops(updatedCrops);
    await addToSyncQueue('DELETE', cropToDelete);
  };

  const getCropStats = () => {
    const total = crops.length;
    
    // Calculate total area
    const totalArea = crops.reduce((sum, crop) => {
      return sum + (parseFloat(crop.area) || 0);
    }, 0);
    
    // Count crops by growth stage
    const earlyStage = crops.filter(crop => crop.growthStage < 50).length;
    const lateStage = crops.filter(crop => crop.growthStage >= 50 && crop.growthStage < 90).length;

    // Count crops ready to harvest (growth stage >= 90%)
    const readyToHarvest = crops.filter(crop => 
      crop.growthStage >= 90
    ).length;

    return { 
      total, 
      earlyStage,
      lateStage,
      totalArea: totalArea.toFixed(2),
      readyToHarvest 
    };
  };

  return {
    crops,
    loading,
    addCrop,
    updateCrop,
    deleteCrop,
    getCropStats,
    refreshCrops: loadCrops
  };
};