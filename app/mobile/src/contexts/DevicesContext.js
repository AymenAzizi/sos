import React, { createContext, useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { 
  getDevices, 
  addDevice as apiAddDevice,
  updateDevice as apiUpdateDevice,
  deleteDevice as apiDeleteDevice
} from '../services/deviceService';

export const DevicesContext = createContext();

export const DevicesProvider = ({ children }) => {
  const { user } = useAuth();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load devices when user is authenticated
    if (user) {
      loadDevices();
    } else {
      setDevices([]);
      setLoading(false);
    }
  }, [user]);

  const loadDevices = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      const userDevices = await getDevices(user.uid);
      setDevices(userDevices);
    } catch (err) {
      console.error('Error loading devices:', err);
      setError('Failed to load devices');
    } finally {
      setLoading(false);
    }
  };

  const addDevice = async (deviceData) => {
    if (!user) return null;
    
    try {
      setLoading(true);
      setError(null);
      
      // Add user ID to device data
      const newDeviceData = {
        ...deviceData,
        owner: user.uid,
        createdAt: new Date().toISOString()
      };
      
      // Call API to add device
      const newDevice = await apiAddDevice(newDeviceData);
      
      // Update local state
      setDevices(prevDevices => [...prevDevices, newDevice]);
      
      return newDevice;
    } catch (err) {
      console.error('Error adding device:', err);
      setError('Failed to add device');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateDevice = async (deviceId, updateData) => {
    if (!user) return null;
    
    try {
      setLoading(true);
      setError(null);
      
      // Call API to update device
      const updatedDevice = await apiUpdateDevice(deviceId, updateData);
      
      // Update local state
      setDevices(prevDevices => 
        prevDevices.map(device => 
          device.id === deviceId ? { ...device, ...updatedDevice } : device
        )
      );
      
      return updatedDevice;
    } catch (err) {
      console.error('Error updating device:', err);
      setError('Failed to update device');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteDevice = async (deviceId) => {
    if (!user) return false;
    
    try {
      setLoading(true);
      setError(null);
      
      // Call API to delete device
      await apiDeleteDevice(deviceId);
      
      // Update local state
      setDevices(prevDevices => 
        prevDevices.filter(device => device.id !== deviceId)
      );
      
      return true;
    } catch (err) {
      console.error('Error deleting device:', err);
      setError('Failed to delete device');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getDeviceById = (deviceId) => {
    return devices.find(device => device.id === deviceId);
  };

  return (
    <DevicesContext.Provider
      value={{
        devices,
        loading,
        error,
        loadDevices,
        addDevice,
        updateDevice,
        deleteDevice,
        getDeviceById
      }}
    >
      {children}
    </DevicesContext.Provider>
  );
};
