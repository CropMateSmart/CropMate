import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Login from './screens/Auth/Login';
import ForgotPasswordScreen from './screens/Auth/ForgotPasswordScreen';
import VerificationScreen from './screens/Auth/VerificationScreen';
import MainTabs from './screens/MainTabs';
import MyCropsScreen from './screens/Home/MyCrops/MyCropsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen 
            name="Login" 
            component={Login} 
            options={{headerShown: false}}
          />
          <Stack.Screen 
            name="ForgotPassword" 
            component={ForgotPasswordScreen} 
            options={{headerShown: false}}
          />
          <Stack.Screen 
            name="VerificationScreen" 
            component={VerificationScreen} 
            options={{headerShown: false}}
          />
          <Stack.Screen 
            name="MainTabs" 
            component={MainTabs} 
            options={{headerShown: false}}
          />
          {/* ADD MY CROPS SCREEN */}
          <Stack.Screen 
            name="MyCrops" 
            component={MyCropsScreen} 
            options={{headerShown: false}}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}