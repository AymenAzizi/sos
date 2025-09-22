import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

// Import translations
import en from './translations/en.json';
import fr from './translations/fr.json';
import ar from './translations/ar.json';

const LANGUAGES = {
  en,
  fr,
  ar
};

const LANG_CODES = Object.keys(LANGUAGES);

const LANGUAGE_DETECTOR = {
  type: 'languageDetector',
  async: true,
  detect: async (callback) => {
    // Get stored language from AsyncStorage
    const storedLanguage = await AsyncStorage.getItem('user-language');
    if (storedLanguage) {
      // Return stored language
      return callback(storedLanguage);
    }

    // If no stored language, detect device language
    const deviceLanguage = Localization.locale.split('-')[0];
    
    // Check if device language is supported
    const languageCode = LANG_CODES.includes(deviceLanguage)
      ? deviceLanguage
      : 'en'; // Default to English if not supported
    
    return callback(languageCode);
  },
  init: () => {},
  cacheUserLanguage: async (language) => {
    // Store selected language in AsyncStorage
    await AsyncStorage.setItem('user-language', language);
  }
};

i18n
  // Use language detector
  .use(LANGUAGE_DETECTOR)
  // Pass the i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
    resources: LANGUAGES,
    fallbackLng: 'en',
    react: {
      useSuspense: false
    },
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
