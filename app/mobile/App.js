import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/contexts/AuthContext';
import { DevicesProvider } from './src/contexts/DevicesContext';
import Navigation from './src/navigation';
import './src/localization/i18n';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <DevicesProvider>
          <NavigationContainer>
            <Navigation />
            <StatusBar style="auto" />
          </NavigationContainer>
        </DevicesProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
