import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { useDevices } from '../hooks/useDevices';
import { format } from 'date-fns';

const HomeScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { devices, loading, loadDevices } = useDevices();
  
  const [refreshing, setRefreshing] = useState(false);
  const [sosAlerts, setSosAlerts] = useState([]);
  
  useEffect(() => {
    // Load mock SOS alerts for demonstration
    const mockAlerts = [
      {
        id: 'alert1',
        deviceId: devices[0]?.id,
        deviceName: devices[0]?.name || 'Unknown Device',
        timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        location: {
          latitude: 36.8065,
          longitude: 10.1815,
        },
        resolved: false,
      },
    ];
    
    setSosAlerts(mockAlerts);
  }, [devices]);
  
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadDevices();
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };
  
  const handleViewDevice = (deviceId) => {
    navigation.navigate('Devices', {
      screen: 'DeviceDetails',
      params: { deviceId },
    });
  };
  
  const handleViewAlert = (alertId) => {
    // Navigate to alert details screen (to be implemented)
    // navigation.navigate('AlertDetails', { alertId });
  };
  
  const handleViewLocation = (deviceId) => {
    navigation.navigate('Location', { deviceId });
  };
  
  const renderDeviceStatus = () => {
    if (loading && !refreshing) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#007AFF" />
        </View>
      );
    }
    
    if (devices.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('noDevicesAdded')}</Text>
          <TouchableOpacity
            style={styles.addDeviceButton}
            onPress={() => navigation.navigate('Devices', { screen: 'AddDevice' })}
          >
            <Text style={styles.addDeviceButtonText}>{t('addDevice')}</Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    return (
      <View>
        {devices.map((device) => (
          <TouchableOpacity
            key={device.id}
            style={styles.deviceCard}
            onPress={() => handleViewDevice(device.id)}
          >
            <View style={styles.deviceHeader}>
              <View style={styles.deviceIcon}>
                <Ionicons name="hardware-chip" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.deviceInfo}>
                <Text style={styles.deviceName}>{device.name}</Text>
                <Text style={styles.deviceId}>ID: {device.deviceId}</Text>
              </View>
              <View style={styles.batteryContainer}>
                <Ionicons
                  name={
                    device.batteryLevel > 80
                      ? 'battery-full'
                      : device.batteryLevel > 30
                      ? 'battery-half'
                      : 'battery-dead'
                  }
                  size={24}
                  color={
                    device.batteryLevel > 80
                      ? '#34C759'
                      : device.batteryLevel > 30
                      ? '#FFCC00'
                      : '#FF3B30'
                  }
                />
                <Text
                  style={[
                    styles.batteryText,
                    {
                      color:
                        device.batteryLevel > 80
                          ? '#34C759'
                          : device.batteryLevel > 30
                          ? '#FFCC00'
                          : '#FF3B30',
                    },
                  ]}
                >
                  {device.batteryLevel}%
                </Text>
              </View>
            </View>
            
            {device.lastLocation && (
              <View style={styles.locationContainer}>
                <Ionicons name="location" size={16} color="#666666" />
                <Text style={styles.locationText}>
                  {t('lastLocation')}: {device.lastLocation.latitude.toFixed(6)},{' '}
                  {device.lastLocation.longitude.toFixed(6)}
                </Text>
                <TouchableOpacity
                  style={styles.viewLocationButton}
                  onPress={() => handleViewLocation(device.id)}
                >
                  <Text style={styles.viewLocationButtonText}>{t('viewOnMap')}</Text>
                </TouchableOpacity>
              </View>
            )}
            
            <View style={styles.lastSeenContainer}>
              <Ionicons name="time-outline" size={16} color="#666666" />
              <Text style={styles.lastSeenText}>
                {t('lastSeen')}: {format(new Date(device.lastSeen), 'PPpp')}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };
  
  const renderSosAlerts = () => {
    if (sosAlerts.length === 0) {
      return (
        <View style={styles.emptyAlertsContainer}>
          <Text style={styles.emptyAlertsText}>{t('noSosAlerts')}</Text>
        </View>
      );
    }
    
    return (
      <View>
        {sosAlerts.map((alert) => (
          <TouchableOpacity
            key={alert.id}
            style={styles.alertCard}
            onPress={() => handleViewAlert(alert.id)}
          >
            <View style={styles.alertHeader}>
              <View style={styles.alertIcon}>
                <Ionicons name="warning" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.alertInfo}>
                <Text style={styles.alertTitle}>{t('sosAlert')}</Text>
                <Text style={styles.alertDevice}>{alert.deviceName}</Text>
              </View>
              <View
                style={[
                  styles.alertStatus,
                  alert.resolved ? styles.alertResolved : styles.alertUnresolved,
                ]}
              >
                <Text
                  style={[
                    styles.alertStatusText,
                    alert.resolved
                      ? styles.alertResolvedText
                      : styles.alertUnresolvedText,
                  ]}
                >
                  {alert.resolved ? t('resolved') : t('unresolved')}
                </Text>
              </View>
            </View>
            
            <View style={styles.alertTimeContainer}>
              <Ionicons name="time-outline" size={16} color="#666666" />
              <Text style={styles.alertTimeText}>
                {format(new Date(alert.timestamp), 'PPpp')}
              </Text>
            </View>
            
            {alert.location && (
              <View style={styles.alertLocationContainer}>
                <Ionicons name="location" size={16} color="#666666" />
                <Text style={styles.alertLocationText}>
                  {alert.location.latitude.toFixed(6)}, {alert.location.longitude.toFixed(6)}
                </Text>
                <TouchableOpacity
                  style={styles.viewAlertLocationButton}
                  onPress={() => handleViewLocation(alert.deviceId)}
                >
                  <Text style={styles.viewAlertLocationButtonText}>
                    {t('viewOnMap')}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    );
  };
  
  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.welcomeContainer}>
        <Text style={styles.welcomeText}>
          {t('welcome')}, {user?.displayName || t('user')}!
        </Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('deviceStatus')}</Text>
        {renderDeviceStatus()}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('sosAlerts')}</Text>
        {renderSosAlerts()}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  welcomeContainer: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 16,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 16,
  },
  addDeviceButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addDeviceButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  deviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  deviceId: {
    fontSize: 14,
    color: '#666666',
  },
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batteryText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: '#666666',
    marginLeft: 8,
  },
  viewLocationButton: {
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  viewLocationButtonText: {
    fontSize: 12,
    color: '#007AFF',
  },
  lastSeenContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastSeenText: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 8,
  },
  emptyAlertsContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyAlertsText: {
    fontSize: 16,
    color: '#666666',
  },
  alertCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  alertDevice: {
    fontSize: 14,
    color: '#666666',
  },
  alertStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  alertResolved: {
    backgroundColor: '#E8F0FE',
  },
  alertUnresolved: {
    backgroundColor: '#FFEFEF',
  },
  alertStatusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  alertResolvedText: {
    color: '#34C759',
  },
  alertUnresolvedText: {
    color: '#FF3B30',
  },
  alertTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertTimeText: {
    fontSize: 14,
    color: '#666666',
    marginLeft: 8,
  },
  alertLocationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertLocationText: {
    flex: 1,
    fontSize: 14,
    color: '#666666',
    marginLeft: 8,
  },
  viewAlertLocationButton: {
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  viewAlertLocationButtonText: {
    fontSize: 12,
    color: '#007AFF',
  },
});

export default HomeScreen;
