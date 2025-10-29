// utils/agronomistService.js
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs,
  query,
  orderBy 
} from 'firebase/firestore';
import { firestore } from '../firebase';

const AGRONOMISTS_COLLECTION = 'agronomists';

// Add new agronomist
export const addAgronomist = async (agronomistData) => {
  try {
    const docRef = await addDoc(collection(firestore, AGRONOMISTS_COLLECTION), {
      ...agronomistData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    return { id: docRef.id, ...agronomistData };
  } catch (error) {
    console.error('Error adding agronomist:', error);
    throw error;
  }
};

// Update agronomist
export const updateAgronomist = async (id, agronomistData) => {
  try {
    const agronomistRef = doc(firestore, AGRONOMISTS_COLLECTION, id);
    await updateDoc(agronomistRef, {
      ...agronomistData,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('Error updating agronomist:', error);
    throw error;
  }
};

// Delete agronomist
export const deleteAgronomist = async (id) => {
  try {
    const agronomistRef = doc(firestore, AGRONOMISTS_COLLECTION, id);
    await deleteDoc(agronomistRef);
  } catch (error) {
    console.error('Error deleting agronomist:', error);
    throw error;
  }
};

// Get all agronomists
export const getAgronomists = async () => {
  try {
    const q = query(
      collection(firestore, AGRONOMISTS_COLLECTION), 
      orderBy('name')
    );
    const querySnapshot = await getDocs(q);
    const agronomists = [];
    querySnapshot.forEach((doc) => {
      agronomists.push({ id: doc.id, ...doc.data() });
    });
    return agronomists;
  } catch (error) {
    console.error('Error getting agronomists:', error);
    throw error;
  }
};