import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';

// Auth Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import OtpVerificationScreen from '../screens/OtpVerificationScreen';

// Main Screens
import HomeScreen from '../screens/HomeScreen';
import DevicesScreen from '../screens/DevicesScreen';
import DeviceDetailsScreen from '../screens/DeviceDetailsScreen';
import EmergencyContactsScreen from '../screens/EmergencyContactsScreen';
import LocationScreen from '../screens/LocationScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AddDeviceScreen from '../screens/AddDeviceScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AuthStack() {
  const { t } = useTranslation();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="Login" 
        component={LoginScreen} 
        options={{ title: t('login') }} 
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen} 
        options={{ title: t('register') }} 
      />
      <Stack.Screen 
        name="OtpVerification" 
        component={OtpVerificationScreen} 
        options={{ title: t('verifyPhone') }} 
      />
    </Stack.Navigator>
  );
}

function DevicesStack() {
  const { t } = useTranslation();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="DevicesList" 
        component={DevicesScreen} 
        options={{ title: t('myDevices') }} 
      />
      <Stack.Screen 
        name="DeviceDetails" 
        component={DeviceDetailsScreen} 
        options={({ route }) => ({ title: route.params?.deviceName || t('deviceDetails') })} 
      />
      <Stack.Screen 
        name="EmergencyContacts" 
        component={EmergencyContactsScreen} 
        options={{ title: t('emergencyContacts') }} 
      />
      <Stack.Screen 
        name="AddDevice" 
        component={AddDeviceScreen} 
        options={{ title: t('addDevice') }} 
      />
    </Stack.Navigator>
  );
}

function LocationStack() {
  const { t } = useTranslation();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="LocationTracking" 
        component={LocationScreen} 
        options={{ title: t('location') }} 
      />
    </Stack.Navigator>
  );
}

function SettingsStack() {
  const { t } = useTranslation();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="SettingsScreen" 
        component={SettingsScreen} 
        options={{ title: t('settings') }} 
      />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const { t } = useTranslation();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Devices') {
            iconName = focused ? 'hardware-chip' : 'hardware-chip-outline';
          } else if (route.name === 'Location') {
            iconName = focused ? 'location' : 'location-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: t('home') }} 
      />
      <Tab.Screen 
        name="Devices" 
        component={DevicesStack} 
        options={{ title: t('devices') }} 
      />
      <Tab.Screen 
        name="Location" 
        component={LocationStack} 
        options={{ title: t('location') }} 
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsStack} 
        options={{ title: t('settings') }} 
      />
    </Tab.Navigator>
  );
}

export default function Navigation() {
  const { user, loading } = useAuth();
  
  // Show loading screen while checking authentication
  if (loading) {
    return null;
  }
  
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="Main" component={MainTabs} />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
}
