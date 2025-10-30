// screens/MyCrops/hooks/useStorage.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';
import { auth, firestore } from '../../../../firebase';
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  getDocs,
  onSnapshot 
} from 'firebase/firestore';
import NetInfo from '@react-native-community/netinfo';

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

  // NEW: Firebase sync functions
  const syncCropToFirebase = async (operation, cropData) => {
    try {
      const user = auth.currentUser;
      if (!user) {
        console.log('User not authenticated, adding to sync queue');
        await addToSyncQueue(operation, cropData);
        return false;
      }

      const farmId = cropData.farmId;
      if (!farmId) {
        console.error('No farmId provided for crop');
        return false;
      }

      switch (operation) {
        case 'CREATE':
          // Remove local ID before saving to Firebase
          const { id: localId, ...firebaseData } = cropData;
          const docRef = await addDoc(
            collection(firestore, 'users', user.uid, 'farms', farmId, 'crops'),
            {
              ...firebaseData,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          );
          
          // Update local storage with Firebase ID
          const currentCrops = await getCrops();
          const updatedCrops = currentCrops.map(crop => 
            crop.id === localId ? { ...crop, id: docRef.id, firebaseId: docRef.id } : crop
          );
          await saveCrops(updatedCrops);
          break;

        case 'UPDATE':
          const firebaseId = cropData.firebaseId || cropData.id;
          await updateDoc(
            doc(firestore, 'users', user.uid, 'farms', farmId, 'crops', firebaseId),
            {
              ...cropData,
              updatedAt: new Date()
            }
          );
          break;

        case 'DELETE':
          const deleteFirebaseId = cropData.firebaseId || cropData.id;
          await deleteDoc(
            doc(firestore, 'users', user.uid, 'farms', farmId, 'crops', deleteFirebaseId)
          );
          break;
      }

      return true;
    } catch (error) {
      console.error('Error syncing crop to Firebase:', error);
      // Add to sync queue for retry
      await addToSyncQueue(operation, cropData);
      return false;
    }
  };

  // NEW: Process sync queue when online
  const processSyncQueue = async () => {
    try {
      const queue = await getSyncQueue();
      if (queue.length === 0) return;

      const user = auth.currentUser;
      if (!user) return;

      const successfulOperations = [];

      for (const operation of queue) {
        try {
          const success = await syncCropToFirebase(operation.operation, operation.data);
          if (success) {
            successfulOperations.push(operation.id);
          }
        } catch (error) {
          console.error('Error processing sync operation:', error);
        }
      }

      // Remove successful operations from queue
      if (successfulOperations.length > 0) {
        const updatedQueue = queue.filter(op => !successfulOperations.includes(op.id));
        await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(updatedQueue));
      }

      return successfulOperations.length;
    } catch (error) {
      console.error('Error processing sync queue:', error);
      return 0;
    }
  };

  // NEW: Load crops from Firebase
  const loadCropsFromFirebase = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return [];

      // Get all farms first
      const farmsQuery = query(collection(firestore, 'users', user.uid, 'farms'));
      const farmsSnapshot = await getDocs(farmsQuery);
      
      let allCrops = [];

      // Get crops from each farm
      for (const farmDoc of farmsSnapshot.docs) {
        const farmId = farmDoc.id;
        const cropsQuery = query(
          collection(firestore, 'users', user.uid, 'farms', farmId, 'crops')
        );
        const cropsSnapshot = await getDocs(cropsQuery);
        
        const farmCrops = cropsSnapshot.docs.map(doc => ({
          id: doc.id,
          firebaseId: doc.id,
          farmId: farmId,
          farmName: farmDoc.data().name,
          ...doc.data()
        }));

        allCrops = [...allCrops, ...farmCrops];
      }

      // Save to local storage
      await saveCrops(allCrops);
      return allCrops;
    } catch (error) {
      console.error('Error loading crops from Firebase:', error);
      return await getCrops(); // Fallback to local storage
    }
  };

  // NEW: Setup real-time listener for crops
  const setupCropsListener = (callback) => {
    try {
      const user = auth.currentUser;
      if (!user) return null;

      let unsubscribeFunctions = [];

      // Listen to all farms
      const farmsQuery = query(collection(firestore, 'users', user.uid, 'farms'));
      const farmsUnsubscribe = onSnapshot(farmsQuery, async (farmsSnapshot) => {
        // For each farm, listen to its crops
        farmsSnapshot.docs.forEach((farmDoc) => {
          const farmId = farmDoc.id;
          const cropsQuery = query(
            collection(firestore, 'users', user.uid, 'farms', farmId, 'crops')
          );
          
          const cropsUnsubscribe = onSnapshot(cropsQuery, (cropsSnapshot) => {
            const crops = cropsSnapshot.docs.map(doc => ({
              id: doc.id,
              firebaseId: doc.id,
              farmId: farmId,
              farmName: farmDoc.data().name,
              ...doc.data()
            }));
            
            callback(crops);
          });

          unsubscribeFunctions.push(cropsUnsubscribe);
        });
      });

      unsubscribeFunctions.push(farmsUnsubscribe);

      return () => {
        unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
      };
    } catch (error) {
      console.error('Error setting up crops listener:', error);
      return null;
    }
  };

  return {
    saveCrops,
    getCrops,
    addToSyncQueue,
    getSyncQueue,
    clearSyncQueue,
    syncCropToFirebase,
    processSyncQueue,
    loadCropsFromFirebase,
    setupCropsListener
  };
};