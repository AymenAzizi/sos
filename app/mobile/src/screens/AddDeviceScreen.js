import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useDevices } from '../hooks/useDevices';

const AddDeviceScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { addDevice } = useDevices();
  
  const [deviceName, setDeviceName] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleAddDevice = async () => {
    // Validate inputs
    if (!deviceName.trim()) {
      Alert.alert(t('error'), t('deviceNameRequired'));
      return;
    }
    
    if (!deviceId.trim()) {
      Alert.alert(t('error'), t('deviceIdRequired'));
      return;
    }
    
    try {
      setLoading(true);
      
      // Create device object
      const newDevice = {
        deviceId: deviceId.trim(),
        name: deviceName.trim(),
      };
      
      // Add device
      await addDevice(newDevice);
      
      // Show success message
      Alert.alert(t('success'), t('deviceAdded'), [
        {
          text: t('ok'),
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error('Error adding device:', error);
      Alert.alert(t('error'), t('errorAddingDevice'));
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="hardware-chip" size={64} color="#007AFF" />
          <Text style={styles.headerTitle}>{t('addDevice')}</Text>
          <Text style={styles.headerSubtitle}>
            {t('addDeviceDescription')}
          </Text>
        </View>
        
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('deviceName')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterDeviceName')}
              value={deviceName}
              onChangeText={setDeviceName}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('deviceId')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('enterDeviceId')}
              value={deviceId}
              onChangeText={setDeviceId}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={styles.inputHelp}>
              {t('deviceIdHelp')}
            </Text>
          </View>
          
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => Alert.alert(t('info'), t('scanQrFeatureComingSoon'))}
          >
            <Ionicons name="qr-code" size={24} color="#FFFFFF" />
            <Text style={styles.scanButtonText}>{t('scanQrCode')}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddDevice}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="add-circle" size={24} color="#FFFFFF" />
                <Text style={styles.addButtonText}>{t('addDevice')}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        
        <View style={styles.helpContainer}>
          <Text style={styles.helpTitle}>{t('needHelp')}</Text>
          <Text style={styles.helpText}>
            {t('addDeviceHelpText')}
          </Text>
          <TouchableOpacity
            style={styles.helpButton}
            onPress={() => Alert.alert(t('info'), t('helpFeatureComingSoon'))}
          >
            <Text style={styles.helpButtonText}>{t('getHelp')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 16,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  formContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E5EA',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputHelp: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 12,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  helpContainer: {
    padding: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 16,
    lineHeight: 20,
  },
  helpButton: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  helpButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddDeviceScreen;
