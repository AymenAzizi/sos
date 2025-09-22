import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import i18n from '../localization/i18n';

const SettingsScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  
  const [language, setLanguage] = useState(i18n.language);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const handleLanguageChange = async (lang) => {
    try {
      await i18n.changeLanguage(lang);
      setLanguage(lang);
    } catch (error) {
      console.error('Error changing language:', error);
      Alert.alert(t('error'), t('errorChangingLanguage'));
    }
  };
  
  const handleSignOut = async () => {
    Alert.alert(
      t('signOut'),
      t('confirmSignOut'),
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('signOut'),
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await signOut();
              // Navigation will be handled by the auth context
            } catch (error) {
              console.error('Error signing out:', error);
              Alert.alert(t('error'), t('errorSigningOut'));
              setLoading(false);
            }
          },
        },
      ]
    );
  };
  
  const renderSettingItem = (icon, title, value, onPress, rightElement) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingIconContainer}>
        <Ionicons name={icon} size={24} color="#007AFF" />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {value && <Text style={styles.settingValue}>{value}</Text>}
      </View>
      {rightElement || (
        <Ionicons name="chevron-forward" size={24} color="#CCCCCC" />
      )}
    </TouchableOpacity>
  );
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.userSection}>
        <View style={styles.userIconContainer}>
          <Ionicons name="person" size={40} color="#FFFFFF" />
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user?.displayName || t('user')}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>
        <TouchableOpacity
          style={styles.editProfileButton}
          onPress={() => Alert.alert(t('info'), t('editProfileFeatureComingSoon'))}
        >
          <Ionicons name="create-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('preferences')}</Text>
        
        {renderSettingItem(
          'language',
          t('language'),
          language === 'en'
            ? t('english')
            : language === 'fr'
            ? t('french')
            : t('arabic'),
          () => {
            Alert.alert(
              t('selectLanguage'),
              '',
              [
                {
                  text: t('english'),
                  onPress: () => handleLanguageChange('en'),
                },
                {
                  text: t('french'),
                  onPress: () => handleLanguageChange('fr'),
                },
                {
                  text: t('arabic'),
                  onPress: () => handleLanguageChange('ar'),
                },
                {
                  text: t('cancel'),
                  style: 'cancel',
                },
              ]
            );
          }
        )}
        
        {renderSettingItem(
          'notifications',
          t('notifications'),
          null,
          () => setNotificationsEnabled(!notificationsEnabled),
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
            thumbColor="#FFFFFF"
          />
        )}
        
        {renderSettingItem(
          'moon',
          t('darkMode'),
          null,
          () => setDarkModeEnabled(!darkModeEnabled),
          <Switch
            value={darkModeEnabled}
            onValueChange={setDarkModeEnabled}
            trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
            thumbColor="#FFFFFF"
          />
        )}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('support')}</Text>
        
        {renderSettingItem('help-circle', t('help'), null, () =>
          Alert.alert(t('info'), t('helpFeatureComingSoon'))
        )}
        
        {renderSettingItem('document-text', t('privacyPolicy'), null, () =>
          Alert.alert(t('info'), t('privacyPolicyFeatureComingSoon'))
        )}
        
        {renderSettingItem('document-text', t('termsOfService'), null, () =>
          Alert.alert(t('info'), t('termsOfServiceFeatureComingSoon'))
        )}
        
        {renderSettingItem('information-circle', t('about'), null, () =>
          Alert.alert(t('info'), t('aboutFeatureComingSoon'))
        )}
      </View>
      
      <View style={styles.section}>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out" size={24} color="#FF3B30" />
          <Text style={styles.signOutButtonText}>{t('signOut')}</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>
          {t('version')} 1.0.0
        </Text>
      </View>
    </ScrollView>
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
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  userIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666666',
  },
  editProfileButton: {
    padding: 8,
  },
  section: {
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E5EA',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666666',
    marginHorizontal: 16,
    marginVertical: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  settingIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F0FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: '#333333',
  },
  settingValue: {
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF3B30',
    marginLeft: 8,
  },
  versionContainer: {
    padding: 20,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 14,
    color: '#999999',
  },
});

export default SettingsScreen;
