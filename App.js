import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './src/screens/HomeScreen';
import ScanScreen from './src/screens/ScanScreen';
import ManualScreen from './src/screens/ManualScreen';
import EditItemScreen from './src/screens/EditItemScreen';
import { registerForPushNotificationsAsync } from './src/utils/notificationHelper';

const Stack = createNativeStackNavigator();

export default function App() {
  React.useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);
  
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'FreshTrack AI' }} 
        />
        
        <Stack.Screen 
          name="Scan" 
          component={ScanScreen} 
          options={{ title: 'Scan Item' }} 
        />

        <Stack.Screen 
          name="Manual" 
          component={ManualScreen} 
          options={{ title: 'Add Item Manually' }} 
        />

        <Stack.Screen 
          name="EditItem" 
          component={EditItemScreen} 
          options={{ title: 'Edit Details' }} 
        />

      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}