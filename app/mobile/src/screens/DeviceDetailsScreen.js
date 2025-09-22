import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useDevices } from '../hooks/useDevices';
import { format } from 'date-fns';
import MapView, { Marker } from 'react-native-maps';

const DeviceDetailsScreen = ({ route, navigation }) => {
  const { deviceId } = route.params;
  const { t } = useTranslation();
  const { getDeviceById, updateDevice, deleteDevice, loadDevices } = useDevices();
  
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  useEffect(() => {
    loadDeviceDetails();
  }, [deviceId]);
  
  const loadDeviceDetails = () => {
    try {
      const deviceData = getDeviceById(deviceId);
      if (deviceData) {
        setDevice(deviceData);
      } else {
        Alert.alert(t('error'), t('deviceNotFound'));
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error loading device details:', error);
      Alert.alert(t('error'), t('errorLoadingDeviceDetails'));
    } finally {
      setLoading(false);
    }
  };
  
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadDevices();
      loadDeviceDetails();
    } catch (error) {
      console.error('Error refreshing device details:', error);
    } finally {
      setRefreshing(false);
    }
  };
  
  const handleEditDevice = () => {
    // Navigate to edit device screen
    // navigation.navigate('EditDevice', { deviceId });
    Alert.alert(t('info'), t('editDeviceFeatureComingSoon'));
  };
  
  const handleDeleteDevice = () => {
    Alert.alert(
      t('confirmDelete'),
      t('confirmDeleteDevice'),
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await deleteDevice(deviceId);
              navigation.goBack();
            } catch (error) {
              console.error('Error deleting device:', error);
              Alert.alert(t('error'), t('errorDeletingDevice'));
              setLoading(false);
            }
          },
        },
      ]
    );
  };
  
  const handleManageContacts = () => {
    navigation.navigate('EmergencyContacts', { deviceId });
  };
  
  const handleViewLocation = () => {
    navigation.navigate('Location', { deviceId });
  };
  
  const renderBatteryLevel = () => {
    const batteryLevel = device.batteryLevel;
    let color = '#34C759'; // Green
    
    if (batteryLevel < 20) {
      color = '#FF3B30'; // Red
    } else if (batteryLevel < 50) {
      color = '#FF9500'; // Orange
    }
    
    return (
      <View style={styles.batteryContainer}>
        <View style={styles.batteryOuter}>
          <View
            style={[
              styles.batteryInner,
              { width: `${batteryLevel}%`, backgroundColor: color },
            ]}
          />
        </View>
        <Text style={[styles.batteryText, { color }]}>{batteryLevel}%</Text>
      </View>
    );
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }
  
  if (!device) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color="#FF3B30" />
        <Text style={styles.errorText}>{t('deviceNotFound')}</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>{t('back')}</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  const lastSeenDate = new Date(device.lastSeen);
  const formattedLastSeen = format(lastSeenDate, 'PPpp');
  
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.deviceHeader}>
        <View style={styles.deviceIconContainer}>
          <Ionicons name="hardware-chip" size={48} color="#FFFFFF" />
        </View>
        <Text style={styles.deviceName}>{device.name}</Text>
        <Text style={styles.deviceId}>ID: {device.deviceId}</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('batteryLevel')}</Text>
        {renderBatteryLevel()}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('lastSeen')}</Text>
        <View style={styles.lastSeenContainer}>
          <Ionicons name="time-outline" size={20} color="#666666" />
          <Text style={styles.lastSeenText}>{formattedLastSeen}</Text>
        </View>
      </View>
      
      {device.lastLocation && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('lastLocation')}</Text>
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: device.lastLocation.latitude,
                longitude: device.lastLocation.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              scrollEnabled={false}
              zoomEnabled={false}
            >
              <Marker
                coordinate={{
                  latitude: device.lastLocation.latitude,
                  longitude: device.lastLocation.longitude,
                }}
              />
            </MapView>
            <TouchableOpacity
              style={styles.viewLocationButton}
              onPress={handleViewLocation}
            >
              <Text style={styles.viewLocationButtonText}>
                {t('viewOnMap')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('emergencyContacts')}</Text>
        <View style={styles.contactsContainer}>
          {device.emergencyContacts && device.emergencyContacts.length > 0 ? (
            device.emergencyContacts.map((contact, index) => (
              <View key={contact.id} style={styles.contactItem}>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName}>{contact.name}</Text>
                  <Text style={styles.contactPhone}>{contact.phoneNumber}</Text>
                </View>
                <View style={styles.priorityBadge}>
                  <Text style={styles.priorityText}>
                    {t('priority')}: {contact.priority}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noContactsText}>{t('noContactsAdded')}</Text>
          )}
          <TouchableOpacity
            style={styles.manageContactsButton}
            onPress={handleManageContacts}
          >
            <Text style={styles.manageContactsButtonText}>
              {t('manageContacts')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={handleEditDevice}
        >
          <Ionicons name="create-outline" size={20} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>{t('editDevice')}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={handleDeleteDevice}
        >
          <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
          <Text style={styles.actionButtonText}>{t('deleteDevice')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  contentContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deviceHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  deviceIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  deviceName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  deviceId: {
    fontSize: 14,
    color: '#666666',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
  },
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batteryOuter: {
    flex: 1,
    height: 20,
    backgroundColor: '#E5E5EA',
    borderRadius: 10,
    overflow: 'hidden',
  },
  batteryInner: {
    height: '100%',
  },
  batteryText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 12,
    width: 50,
    textAlign: 'right',
  },
  lastSeenContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastSeenText: {
    fontSize: 16,
    color: '#333333',
    marginLeft: 8,
  },
  mapContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
  },
  map: {
    height: 200,
    width: '100%',
  },
  viewLocationButton: {
    backgroundColor: 'rgba(0, 122, 255, 0.8)',
    padding: 8,
    position: 'absolute',
    bottom: 8,
    right: 8,
    borderRadius: 8,
  },
  viewLocationButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  contactsContainer: {
    marginBottom: 8,
  },
  contactItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  contactPhone: {
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },
  priorityBadge: {
    backgroundColor: '#E8F0FE',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  priorityText: {
    fontSize: 12,
    color: '#4285F4',
  },
  noContactsText: {
    fontSize: 14,
    color: '#999999',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 16,
  },
  manageContactsButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  manageContactsButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    padding: 12,
    flex: 1,
  },
  editButton: {
    backgroundColor: '#007AFF',
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    marginLeft: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default DeviceDetailsScreen;
