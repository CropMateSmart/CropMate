// hooks/useAdminAnalytics.js - Update the agronomists count
import { useState, useEffect } from 'react';

export const useAdminAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    totalFarmers: 0,
    totalAgronomists: 0,
    totalFarms: 0,
    activeUsers: 0,
    pendingVerifications: 0,
    hardcodedAgronomists: 0,
    customAgronomists: 0,
    loading: true,
    error: null
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setAnalytics(prev => ({ ...prev, loading: true, error: null }));

        // ... existing farmer, farm, user counts ...

        // Fetch custom agronomists from Firebase
        const agronomistsQuery = query(collection(firestore, 'agronomists'));
        const agronomistsSnapshot = await getCountFromServer(agronomistsQuery);
        const customAgronomists = agronomistsSnapshot.data().count;

        // Hardcoded agronomists count (from your data file)
        const hardcodedAgronomists = agronomistsData.length;

        // Total agronomists
        const totalAgronomists = customAgronomists + hardcodedAgronomists;

        setAnalytics({
          totalFarmers,
          totalAgronomists,
          totalFarms,
          activeUsers,
          pendingVerifications,
          hardcodedAgronomists,
          customAgronomists,
          loading: false,
          error: null
        });

      } catch (error) {
        console.error('Error fetching analytics:', error);
        setAnalytics(prev => ({
          ...prev,
          loading: false,
          error: error.message
        }));
      }
    };

    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 30000);
    return () => clearInterval(interval);
  }, []);

  return analytics;
};