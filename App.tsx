import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { HomeScreen } from './src/screens/HomeScreen';
import { ScanningScreen } from './src/screens/ScanningScreen';
import { PastSessionsScreen } from './src/screens/PastSessionsScreen';
import itemService from './src/services/item.service';
import sessionService from './src/services/session.service';

const Stack = createStackNavigator();

export default function App() {
  useEffect(() => {
    initializeServices();
  }, []);

  const initializeServices = async () => {
    try {
      await itemService.initialize();
      await sessionService.initialize();
    } catch (error) {
      console.error('Failed to initialize services:', error);
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'Inventory Scanner' }}
          />
          <Stack.Screen
            name="Scanning"
            component={ScanningScreen}
            options={{ title: 'Scanning' }}
          />
          <Stack.Screen
            name="PastSessions"
            component={PastSessionsScreen}
            options={{ title: 'Past Sessions' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
