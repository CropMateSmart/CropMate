// App.js
import * as React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Login from './screens/Auth/Login';
import ForgotPasswordScreen from './screens/Auth/ForgotPasswordScreen';
import VerificationScreen from './screens/Auth/VerificationScreen';
import MainTabs from './screens/MainTabs';
import FarmDetailsScreen from './screens/Profile/FarmDetailsScreen';
import FarmSetupScreen from './screens/Onboarding/FarmSetupScreen';
import { NotificationsProvider } from './context/NotificationsContext';
import { useAuth } from './hooks/useAuth';
import MyCropsScreen from './screens/Home/MyCrops/MyCropsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const { user, loading, onboardingCompleted } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NotificationsProvider>
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                animation: 'slide_from_right',
                gestureEnabled: true,
              }}
            >
              {!user ? (
                // 🔐 User not logged in
                <>
                  <Stack.Screen
                    name="Login"
                    component={Login}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name="ForgotPassword"
                    component={ForgotPasswordScreen}
                    options={{ headerShown: false }}
                  />
                  <Stack.Screen
                    name="VerificationScreen"
                    component={VerificationScreen}
                    options={{ headerShown: false }}
                  />
                </>
              ) : !onboardingCompleted ? (
                // 🚜 User logged in but onboarding incomplete
                <>
                  <Stack.Screen
                    name="FarmSetup"
                    component={FarmSetupScreen}
                    options={{ headerShown: false }}
                  />
                  {/* Add MainTabs here so navigation works from FarmSetup */}
                  <Stack.Screen
                    name="MainTabs"
                    component={MainTabs}
                    options={{ headerShown: false }}
                  />
                </>
              ) : (
                // 🌿 User logged in + onboarding done
                <>
                  <Stack.Screen
                    name="MainTabs"
                    component={MainTabs}
                    options={{
                      headerShown: false,
                      gestureEnabled: false,
                    }}
                  />
                  <Stack.Screen
                    name="FarmDetails"
                    component={FarmDetailsScreen}
                    options={{
                      headerShown: false,
                      animation: 'slide_from_right',
                    }}
                  />
                </>
              )}
            </Stack.Navigator>
          </NavigationContainer>
        </NotificationsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}