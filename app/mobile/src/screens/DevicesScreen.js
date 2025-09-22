import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useDevices } from '../hooks/useDevices';
import { formatDistanceToNow } from 'date-fns';

const DevicesScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { devices, loading, error, loadDevices } = useDevices();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Set up navigation options
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddDevice')}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadDevices();
    } catch (error) {
      console.error('Error refreshing devices:', error);
      Alert.alert(t('error'), t('errorLoadingDevices'));
    } finally {
      setRefreshing(false);
    }
  };

  const handleDevicePress = (device) => {
    navigation.navigate('DeviceDetails', {
      deviceId: device.id,
      deviceName: device.name,
    });
  };

  const renderBatteryIcon = (batteryLevel) => {
    let iconName = 'battery-dead';
    let iconColor = '#FF3B30';

    if (batteryLevel >= 90) {
      iconName = 'battery-full';
      iconColor = '#34C759';
    } else if (batteryLevel >= 70) {
      iconName = 'battery-three-quarters';
      iconColor = '#34C759';
    } else if (batteryLevel >= 50) {
      iconName = 'battery-half';
      iconColor = '#FFCC00';
    } else if (batteryLevel >= 20) {
      iconName = 'battery-quarter';
      iconColor = '#FF9500';
    }

    return (
      <View style={styles.batteryContainer}>
        <Ionicons name={iconName} size={18} color={iconColor} />
        <Text style={[styles.batteryText, { color: iconColor }]}>
          {batteryLevel}%
        </Text>
      </View>
    );
  };

  const renderDeviceItem = ({ item }) => {
    const lastSeenDate = new Date(item.lastSeen);
    const timeAgo = formatDistanceToNow(lastSeenDate, { addSuffix: true });

    return (
      <TouchableOpacity
        style={styles.deviceItem}
        onPress={() => handleDevicePress(item)}
      >
        <View style={styles.deviceIcon}>
          <Ionicons name="hardware-chip" size={32} color="#007AFF" />
        </View>
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceName}>{item.name}</Text>
          <Text style={styles.deviceId}>ID: {item.deviceId}</Text>
          <View style={styles.deviceStatus}>
            <Ionicons name="time-outline" size={14} color="#999999" />
            <Text style={styles.lastSeen}>{timeAgo}</Text>
          </View>
        </View>
        <View style={styles.deviceActions}>
          {renderBatteryIcon(item.batteryLevel)}
          <Ionicons name="chevron-forward" size={24} color="#CCCCCC" />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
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
        <Text style={styles.errorText}>{t('errorLoadingDevices')}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadDevices}>
          <Text style={styles.retryButtonText}>{t('retry')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {devices.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="hardware-chip-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyText}>{t('noDevicesAdded')}</Text>
          <TouchableOpacity
            style={styles.addDeviceButton}
            onPress={() => navigation.navigate('AddDevice')}
          >
            <Text style={styles.addDeviceButtonText}>{t('addDevice')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={devices}
          renderItem={renderDeviceItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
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
  listContainer: {
    padding: 16,
  },
  deviceItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  deviceIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E8F0FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  deviceId: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  deviceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastSeen: {
    fontSize: 12,
    color: '#999999',
    marginLeft: 4,
  },
  deviceActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  batteryText: {
    fontSize: 12,
    marginLeft: 4,
  },
  addButton: {
    marginRight: 16,
  },
});

export default DevicesScreen;
