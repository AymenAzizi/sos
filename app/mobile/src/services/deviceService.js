import api from './api';

// For development/demo purposes, we'll use a mock implementation
// that stores data in memory until the backend is ready
let mockDevices = [
  {
    id: '1',
    deviceId: 'SOS_001',
    name: 'My SOS Key-Fob',
    owner: 'user123',
    lastLocation: {
      latitude: 36.8065,
      longitude: 10.1815,
      timestamp: '2023-04-10T14:30:00Z'
    },
    batteryLevel: 85,
    lastSeen: '2023-04-10T14:30:00Z',
    emergencyContacts: [
      {
        id: 'contact1',
        name: 'Emergency Contact 1',
        phoneNumber: '+21612345678',
        relationship: 'Family',
        priority: 1
      },
      {
        id: 'contact2',
        name: 'Emergency Contact 2',
        phoneNumber: '+21612345679',
        relationship: 'Friend',
        priority: 2
      }
    ],
    createdAt: '2023-03-15T10:00:00Z',
    updatedAt: '2023-04-10T14:30:00Z'
  }
];

// Get all devices for a user
export const getDevices = async (userId) => {
  try {
    // When backend is ready:
    // const response = await api.get(`/devices?owner=${userId}`);
    // return response.data;
    
    // Mock implementation:
    return mockDevices.filter(device => device.owner === userId);
  } catch (error) {
    console.error('Error fetching devices:', error);
    throw error;
  }
};

// Get a single device by ID
export const getDeviceById = async (deviceId) => {
  try {
    // When backend is ready:
    // const response = await api.get(`/devices/${deviceId}`);
    // return response.data;
    
    // Mock implementation:
    const device = mockDevices.find(d => d.id === deviceId);
    if (!device) {
      throw new Error('Device not found');
    }
    return device;
  } catch (error) {
    console.error('Error fetching device:', error);
    throw error;
  }
};

// Add a new device
export const addDevice = async (deviceData) => {
  try {
    // When backend is ready:
    // const response = await api.post('/devices', deviceData);
    // return response.data;
    
    // Mock implementation:
    const newDevice = {
      ...deviceData,
      id: `device_${Date.now()}`,
      lastLocation: null,
      batteryLevel: 100,
      lastSeen: new Date().toISOString(),
      emergencyContacts: [],
      updatedAt: new Date().toISOString()
    };
    
    mockDevices.push(newDevice);
    return newDevice;
  } catch (error) {
    console.error('Error adding device:', error);
    throw error;
  }
};

// Update a device
export const updateDevice = async (deviceId, updateData) => {
  try {
    // When backend is ready:
    // const response = await api.put(`/devices/${deviceId}`, updateData);
    // return response.data;
    
    // Mock implementation:
    const deviceIndex = mockDevices.findIndex(d => d.id === deviceId);
    if (deviceIndex === -1) {
      throw new Error('Device not found');
    }
    
    const updatedDevice = {
      ...mockDevices[deviceIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    mockDevices[deviceIndex] = updatedDevice;
    return updatedDevice;
  } catch (error) {
    console.error('Error updating device:', error);
    throw error;
  }
};

// Delete a device
export const deleteDevice = async (deviceId) => {
  try {
    // When backend is ready:
    // await api.delete(`/devices/${deviceId}`);
    
    // Mock implementation:
    const deviceIndex = mockDevices.findIndex(d => d.id === deviceId);
    if (deviceIndex === -1) {
      throw new Error('Device not found');
    }
    
    mockDevices.splice(deviceIndex, 1);
    return true;
  } catch (error) {
    console.error('Error deleting device:', error);
    throw error;
  }
};

// Update emergency contacts for a device
export const updateDeviceContacts = async (deviceId, contacts) => {
  try {
    // When backend is ready:
    // const response = await api.put(`/devices/${deviceId}/contacts`, { contacts });
    // return response.data;
    
    // Mock implementation:
    const deviceIndex = mockDevices.findIndex(d => d.id === deviceId);
    if (deviceIndex === -1) {
      throw new Error('Device not found');
    }
    
    mockDevices[deviceIndex].emergencyContacts = contacts;
    mockDevices[deviceIndex].updatedAt = new Date().toISOString();
    
    return mockDevices[deviceIndex];
  } catch (error) {
    console.error('Error updating device contacts:', error);
    throw error;
  }
};

// Get device location history
export const getDeviceLocationHistory = async (deviceId, startDate, endDate) => {
  try {
    // When backend is ready:
    // const response = await api.get(`/devices/${deviceId}/locations`, {
    //   params: { startDate, endDate }
    // });
    // return response.data;
    
    // Mock implementation:
    // Return some mock location history data
    return [
      {
        latitude: 36.8065,
        longitude: 10.1815,
        timestamp: '2023-04-10T14:30:00Z'
      },
      {
        latitude: 36.8068,
        longitude: 10.1820,
        timestamp: '2023-04-10T14:00:00Z'
      },
      {
        latitude: 36.8070,
        longitude: 10.1825,
        timestamp: '2023-04-10T13:30:00Z'
      }
    ];
  } catch (error) {
    console.error('Error fetching device location history:', error);
    throw error;
  }
};
