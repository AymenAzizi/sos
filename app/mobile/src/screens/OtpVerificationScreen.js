import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

const OtpVerificationScreen = ({ route, navigation }) => {
  const { phoneNumber } = route.params;
  const { t } = useTranslation();
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(true);
  const [countdown, setCountdown] = useState(60);
  
  const inputRefs = useRef([]);
  
  useEffect(() => {
    // Focus the first input when the screen loads
    setTimeout(() => {
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }
    }, 100);
    
    // Start countdown for resend button
    const timer = setInterval(() => {
      setCountdown((prevCountdown) => {
        if (prevCountdown <= 1) {
          clearInterval(timer);
          setResendDisabled(false);
          return 0;
        }
        return prevCountdown - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);
  
  const handleOtpChange = (text, index) => {
    // Allow only digits
    if (!/^\d*$/.test(text)) return;
    
    // Update OTP array
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    
    // Auto-focus next input
    if (text && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };
  
  const handleKeyPress = (e, index) => {
    // Handle backspace
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };
  
  const handleVerify = async () => {
    const otpValue = otp.join('');
    
    if (otpValue.length !== 6) {
      Alert.alert(t('error'), t('invalidOtp'));
      return;
    }
    
    try {
      setLoading(true);
      
      // For demo purposes, we'll just simulate verification
      // In a real app, you would call your auth service to verify the OTP
      setTimeout(() => {
        // Navigate to the main app
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      }, 2000);
    } catch (error) {
      console.error('OTP verification error:', error);
      Alert.alert(t('error'), t('otpVerificationFailed'));
      setLoading(false);
    }
  };
  
  const handleResendOtp = async () => {
    try {
      setLoading(true);
      
      // For demo purposes, we'll just simulate resending OTP
      // In a real app, you would call your auth service to resend the OTP
      setTimeout(() => {
        setLoading(false);
        setResendDisabled(true);
        setCountdown(60);
        
        // Start countdown again
        const timer = setInterval(() => {
          setCountdown((prevCountdown) => {
            if (prevCountdown <= 1) {
              clearInterval(timer);
              setResendDisabled(false);
              return 0;
            }
            return prevCountdown - 1;
          });
        }, 1000);
        
        Alert.alert(t('success'), t('otpResent'));
      }, 1500);
    } catch (error) {
      console.error('Resend OTP error:', error);
      Alert.alert(t('error'), t('resendOtpFailed'));
      setLoading(false);
    }
  };
  
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="shield-checkmark" size={64} color="#007AFF" />
          <Text style={styles.title}>{t('verifyPhone')}</Text>
          <Text style={styles.subtitle}>
            {t('otpSentTo')} {phoneNumber}
          </Text>
        </View>
        
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputRefs.current[index] = ref)}
              style={styles.otpInput}
              value={digit}
              onChangeText={(text) => handleOtpChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>
        
        <TouchableOpacity
          style={styles.verifyButton}
          onPress={handleVerify}
          disabled={loading || otp.join('').length !== 6}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.verifyButtonText}>{t('verify')}</Text>
          )}
        </TouchableOpacity>
        
        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>{t('didntReceiveCode')}</Text>
          {resendDisabled ? (
            <Text style={styles.countdownText}>
              {t('resendIn')} {countdown}s
            </Text>
          ) : (
            <TouchableOpacity
              onPress={handleResendOtp}
              disabled={loading || resendDisabled}
            >
              <Text style={styles.resendLink}>{t('resendCode')}</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity
          style={styles.changeNumberButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.changeNumberText}>{t('changePhoneNumber')}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 30,
  },
  otpInput: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  verifyButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    height: 50,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  resendText: {
    color: '#666666',
    fontSize: 14,
  },
  countdownText: {
    color: '#999999',
    fontSize: 14,
    marginLeft: 5,
  },
  resendLink: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  changeNumberButton: {
    marginTop: 20,
  },
  changeNumberText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default OtpVerificationScreen;
