import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { useDevices } from '../hooks/useDevices';
import { updateDeviceContacts } from '../services/deviceService';

const EmergencyContactsScreen = ({ route }) => {
  const { deviceId } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { getDeviceById, updateDevice } = useDevices();
  
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phoneNumber: '',
    relationship: '',
  });
  const [isAddingContact, setIsAddingContact] = useState(false);
  
  useEffect(() => {
    const loadContacts = async () => {
      try {
        const device = await getDeviceById(deviceId);
        if (device && device.emergencyContacts) {
          setContacts(device.emergencyContacts);
        }
      } catch (error) {
        console.error('Error loading contacts:', error);
        Alert.alert(
          t('error'),
          t('errorLoadingContacts')
        );
      } finally {
        setLoading(false);
      }
    };
    
    loadContacts();
  }, [deviceId, getDeviceById, t]);
  
  const handleAddContact = () => {
    setIsAddingContact(true);
  };
  
  const handleCancelAdd = () => {
    setIsAddingContact(false);
    setNewContact({
      name: '',
      phoneNumber: '',
      relationship: '',
    });
  };
  
  const validatePhoneNumber = (number) => {
    // Basic validation for international phone number
    const phoneRegex = /^\+?[0-9]{8,15}$/;
    return phoneRegex.test(number);
  };
  
  const handleSaveContact = async () => {
    // Validate inputs
    if (!newContact.name.trim()) {
      Alert.alert(t('error'), t('nameRequired'));
      return;
    }
    
    if (!validatePhoneNumber(newContact.phoneNumber)) {
      Alert.alert(t('error'), t('invalidPhoneNumber'));
      return;
    }
    
    // Add new contact to the list
    const updatedContacts = [
      ...contacts,
      {
        ...newContact,
        id: Date.now().toString(),
        priority: contacts.length + 1,
      },
    ];
    
    try {
      setSaving(true);
      
      // Update contacts on the server
      await updateDeviceContacts(deviceId, updatedContacts);
      
      // Update local state
      setContacts(updatedContacts);
      setIsAddingContact(false);
      setNewContact({
        name: '',
        phoneNumber: '',
        relationship: '',
      });
      
      // Update device in context
      await updateDevice(deviceId, { emergencyContacts: updatedContacts });
      
      Alert.alert(t('success'), t('contactAdded'));
    } catch (error) {
      console.error('Error saving contact:', error);
      Alert.alert(t('error'), t('errorSavingContact'));
    } finally {
      setSaving(false);
    }
  };
  
  const handleDeleteContact = async (contactId) => {
    Alert.alert(
      t('confirmDelete'),
      t('confirmDeleteContactMessage'),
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
              setSaving(true);
              
              // Filter out the deleted contact
              const updatedContacts = contacts.filter(
                (contact) => contact.id !== contactId
              );
              
              // Reorder priorities
              const reorderedContacts = updatedContacts.map((contact, index) => ({
                ...contact,
                priority: index + 1,
              }));
              
              // Update contacts on the server
              await updateDeviceContacts(deviceId, reorderedContacts);
              
              // Update local state
              setContacts(reorderedContacts);
              
              // Update device in context
              await updateDevice(deviceId, { emergencyContacts: reorderedContacts });
              
              Alert.alert(t('success'), t('contactDeleted'));
            } catch (error) {
              console.error('Error deleting contact:', error);
              Alert.alert(t('error'), t('errorDeletingContact'));
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };
  
  const renderContactItem = ({ item }) => (
    <View style={styles.contactItem}>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.name}</Text>
        <Text style={styles.contactPhone}>{item.phoneNumber}</Text>
        {item.relationship && (
          <Text style={styles.contactRelationship}>{item.relationship}</Text>
        )}
        <View style={styles.priorityBadge}>
          <Text style={styles.priorityText}>
            {t('priority')}: {item.priority}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteContact(item.id)}
      >
        <Ionicons name="trash-outline" size={24} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <Text style={styles.description}>
        {t('emergencyContactsDescription')}
      </Text>
      
      {contacts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={64} color="#CCCCCC" />
          <Text style={styles.emptyText}>{t('noContactsAdded')}</Text>
        </View>
      ) : (
        <FlatList
          data={contacts}
          renderItem={renderContactItem}
          keyExtractor={(item) => item.id}
          style={styles.contactsList}
        />
      )}
      
      {isAddingContact ? (
        <View style={styles.addContactForm}>
          <Text style={styles.formTitle}>{t('addNewContact')}</Text>
          
          <TextInput
            style={styles.input}
            placeholder={t('name')}
            value={newContact.name}
            onChangeText={(text) => setNewContact({ ...newContact, name: text })}
          />
          
          <TextInput
            style={styles.input}
            placeholder={t('phoneNumber')}
            value={newContact.phoneNumber}
            onChangeText={(text) => setNewContact({ ...newContact, phoneNumber: text })}
            keyboardType="phone-pad"
          />
          
          <TextInput
            style={styles.input}
            placeholder={t('relationship')}
            value={newContact.relationship}
            onChangeText={(text) => setNewContact({ ...newContact, relationship: text })}
          />
          
          <View style={styles.formButtons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancelAdd}
              disabled={saving}
            >
              <Text style={styles.buttonText}>{t('cancel')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSaveContact}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>{t('save')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddContact}
          disabled={contacts.length >= 3}
        >
          <Ionicons name="add-circle-outline" size={24} color="#FFFFFF" />
          <Text style={styles.addButtonText}>
            {contacts.length >= 3
              ? t('maxContactsReached')
              : t('addEmergencyContact')}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F8F8F8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  description: {
    fontSize: 16,
    color: '#555555',
    marginBottom: 20,
    lineHeight: 22,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#999999',
    textAlign: 'center',
  },
  contactsList: {
    flex: 1,
  },
  contactItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  contactPhone: {
    fontSize: 16,
    color: '#666666',
    marginTop: 4,
  },
  contactRelationship: {
    fontSize: 14,
    color: '#888888',
    marginTop: 4,
  },
  priorityBadge: {
    backgroundColor: '#E8F0FE',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  priorityText: {
    fontSize: 12,
    color: '#4285F4',
  },
  deleteButton: {
    justifyContent: 'center',
    paddingLeft: 16,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  addContactForm: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333333',
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  button: {
    flex: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#F2F2F2',
    marginRight: 8,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    marginLeft: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default EmergencyContactsScreen;
