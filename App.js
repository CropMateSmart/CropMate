// App.js
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Login from './screens/Auth/Login';
import ForgotPasswordScreen from './screens/Auth/ForgotPasswordScreen';
import VerificationScreen from './screens/Auth/VerificationScreen';
import MainTabs from './screens/MainTabs';
import FarmDetailsScreen from './screens/Profile/FarmDetailsScreen';
import { NotificationsProvider } from './context/NotificationsContext';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NotificationsProvider>
          <NavigationContainer>
            <Stack.Navigator 
              initialRouteName="Login"
              screenOptions={{
                animation: 'slide_from_right',
                gestureEnabled: true,
              }}
            >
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
              <Stack.Screen 
                name="MainTabs" 
                component={MainTabs} 
                options={{ 
                  headerShown: false,
                  gestureEnabled: false // ✅ Preserved from old branch
                }}
              />
              <Stack.Screen 
                name="FarmDetails" 
                component={FarmDetailsScreen} 
                options={{ 
                  headerShown: false,
                  animation: 'slide_from_right'
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </NotificationsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
