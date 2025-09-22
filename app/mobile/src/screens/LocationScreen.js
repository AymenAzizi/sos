import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useDevices } from '../hooks/useDevices';
import { getDeviceLocationHistory } from '../services/deviceService';
import { format } from 'date-fns';

const { width, height } = Dimensions.get('window');

const LocationScreen = ({ route, navigation }) => {
  const { deviceId } = route.params || {};
  const { t } = useTranslation();
  const { devices, getDeviceById } = useDevices();
  const mapRef = useRef(null);
  
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [locationHistory, setLocationHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('current'); // 'current' or 'history'
  
  useEffect(() => {
    if (deviceId) {
      const device = getDeviceById(deviceId);
      if (device) {
        setSelectedDevice(device);
      }
    } else if (devices.length > 0) {
      setSelectedDevice(devices[0]);
    }
  }, [deviceId, devices]);
  
  useEffect(() => {
    if (selectedDevice) {
      loadLocationData();
    } else {
      setLoading(false);
    }
  }, [selectedDevice, viewMode]);
  
  const loadLocationData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (viewMode === 'history') {
        // Get location history for the past 24 hours
        const endDate = new Date();
        const startDate = new Date(endDate);
        startDate.setDate(startDate.getDate() - 1);
        
        const history = await getDeviceLocationHistory(
          selectedDevice.id,
          startDate.toISOString(),
          endDate.toISOString()
        );
        
        setLocationHistory(history);
        
        // Fit map to show all points
        if (history.length > 0 && mapRef.current) {
          setTimeout(() => {
            mapRef.current.fitToCoordinates(history, {
              edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
              animated: true,
            });
          }, 500);
        }
      }
    } catch (err) {
      console.error('Error loading location data:', err);
      setError(t('errorLoadingLocationData'));
    } finally {
      setLoading(false);
    }
  };
  
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };
  
  const renderDeviceSelector = () => {
    if (devices.length <= 1) return null;
    
    return (
      <View style={styles.deviceSelector}>
        <Text style={styles.deviceSelectorLabel}>{t('selectDevice')}:</Text>
        {devices.map((device) => (
          <TouchableOpacity
            key={device.id}
            style={[
              styles.deviceOption,
              selectedDevice?.id === device.id && styles.deviceOptionSelected,
            ]}
            onPress={() => setSelectedDevice(device)}
          >
            <Text
              style={[
                styles.deviceOptionText,
                selectedDevice?.id === device.id && styles.deviceOptionTextSelected,
              ]}
            >
              {device.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };
  
  const renderMap = () => {
    if (!selectedDevice || !selectedDevice.lastLocation) {
      return (
        <View style={styles.noLocationContainer}>
          <Ionicons name="location-outline" size={64} color="#CCCCCC" />
          <Text style={styles.noLocationText}>{t('noLocationData')}</Text>
        </View>
      );
    }
    
    const initialRegion = {
      latitude: selectedDevice.lastLocation.latitude,
      longitude: selectedDevice.lastLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
    
    return (
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={initialRegion}
        >
          {viewMode === 'current' && (
            <Marker
              coordinate={{
                latitude: selectedDevice.lastLocation.latitude,
                longitude: selectedDevice.lastLocation.longitude,
              }}
              title={selectedDevice.name}
              description={format(new Date(selectedDevice.lastSeen), 'PPpp')}
            >
              <View style={styles.customMarker}>
                <Ionicons name="location" size={30} color="#007AFF" />
              </View>
            </Marker>
          )}
          
          {viewMode === 'history' && locationHistory.length > 0 && (
            <>
              {/* Path line */}
              <Polyline
                coordinates={locationHistory}
                strokeColor="#007AFF"
                strokeWidth={3}
              />
              
              {/* Start marker */}
              <Marker
                coordinate={locationHistory[locationHistory.length - 1]}
                title={t('startPoint')}
                description={format(
                  new Date(locationHistory[locationHistory.length - 1].timestamp),
                  'PPpp'
                )}
              >
                <View style={styles.customMarkerStart}>
                  <Ionicons name="flag" size={24} color="#34C759" />
                </View>
              </Marker>
              
              {/* End marker (current location) */}
              <Marker
                coordinate={locationHistory[0]}
                title={t('currentLocation')}
                description={format(new Date(locationHistory[0].timestamp), 'PPpp')}
              >
                <View style={styles.customMarker}>
                  <Ionicons name="location" size={30} color="#007AFF" />
                </View>
              </Marker>
            </>
          )}
        </MapView>
        
        <View style={styles.mapOverlay}>
          <Text style={styles.deviceNameOverlay}>{selectedDevice.name}</Text>
          <Text style={styles.lastSeenOverlay}>
            {t('lastSeen')}: {format(new Date(selectedDevice.lastSeen), 'PPpp')}
          </Text>
        </View>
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
  
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color="#FF3B30" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadLocationData}>
          <Text style={styles.retryButtonText}>{t('retry')}</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      {renderDeviceSelector()}
      
      <View style={styles.viewModeSelector}>
        <TouchableOpacity
          style={[
            styles.viewModeOption,
            viewMode === 'current' && styles.viewModeOptionSelected,
          ]}
          onPress={() => handleViewModeChange('current')}
        >
          <Text
            style={[
              styles.viewModeText,
              viewMode === 'current' && styles.viewModeTextSelected,
            ]}
          >
            {t('currentLocation')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.viewModeOption,
            viewMode === 'history' && styles.viewModeOptionSelected,
          ]}
          onPress={() => handleViewModeChange('history')}
        >
          <Text
            style={[
              styles.viewModeText,
              viewMode === 'history' && styles.viewModeTextSelected,
            ]}
          >
            {t('locationHistory')}
          </Text>
        </TouchableOpacity>
      </View>
      
      {renderMap()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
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
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deviceSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  deviceSelectorLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginRight: 8,
  },
  deviceOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F2F2F7',
    marginRight: 8,
  },
  deviceOptionSelected: {
    backgroundColor: '#007AFF',
  },
  deviceOptionText: {
    fontSize: 14,
    color: '#333333',
  },
  deviceOptionTextSelected: {
    color: '#FFFFFF',
  },
  viewModeSelector: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  viewModeOption: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  viewModeOptionSelected: {
    borderBottomColor: '#007AFF',
  },
  viewModeText: {
    fontSize: 16,
    color: '#666666',
  },
  viewModeTextSelected: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  noLocationContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noLocationText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginTop: 16,
  },
  customMarker: {
    alignItems: 'center',
  },
  customMarkerStart: {
    alignItems: 'center',
  },
  mapOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  deviceNameOverlay: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  lastSeenOverlay: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
});

export default LocationScreen;
