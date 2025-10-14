// hooks/useAuth.js
import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, firestore } from '../firebase';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      
      if (user) {
        setUser(user);
        
        // Check if user has completed onboarding
        try {
          const userDoc = await getDoc(doc(firestore, 'users', user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            // If onboardingCompleted field exists and is true, set it to true
            // Otherwise, it's false (user needs to complete onboarding)
            setOnboardingCompleted(userData.onboardingCompleted === true);
          } else {
            // User document doesn't exist yet, so onboarding is not completed
            setOnboardingCompleted(false);
          }
        } catch (error) {
          console.error('Error checking onboarding status:', error);
          setOnboardingCompleted(false);
        }
      } else {
        setUser(null);
        setOnboardingCompleted(false);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { user, loading, onboardingCompleted };
};