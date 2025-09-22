/**
 * GSM Driver for SIM800L Mini Module
 * 
 * This file contains the implementation of the GSM driver for the SIM800L Mini module.
 * It handles initialization, SMS sending, calling, and power management.
 */

#include <Arduino.h>
#include <TinyGsmClient.h>
#include "../include/config.h"

// GSM Serial interface
HardwareSerial gsmSerial(2);  // UART2 for GSM

// TinyGSM modem instance
TinyGsm modem(gsmSerial);

// GSM state variables
bool gsmInitialized = false;
bool gsmRegistered = false;
int signalQuality = 0;
String operatorName = "";

/**
 * Initialize the GSM module
 */
bool initGSM() {
  DEBUG_PRINTLN("Initializing GSM module...");
  
  // Start GSM serial communication
  gsmSerial.begin(9600, SERIAL_8N1, GSM_RX_PIN, GSM_TX_PIN);
  
  // Reset GSM module
  pinMode(GSM_RESET_PIN, OUTPUT);
  digitalWrite(GSM_RESET_PIN, LOW);
  delay(1000);
  digitalWrite(GSM_RESET_PIN, HIGH);
  delay(3000);  // Wait for module to restart
  
  // Initialize modem
  if (!modem.init()) {
    DEBUG_PRINTLN("Failed to initialize modem!");
    return false;
  }
  
  // Get modem info
  String modemInfo = modem.getModemInfo();
  DEBUG_PRINTLN("Modem: " + modemInfo);
  
  // Wait for network registration
  DEBUG_PRINTLN("Waiting for network...");
  if (!modem.waitForNetwork(60000L)) {
    DEBUG_PRINTLN("Network registration failed!");
    return false;
  }
  
  if (modem.isNetworkConnected()) {
    DEBUG_PRINTLN("Network connected");
    gsmRegistered = true;
    
    // Get signal quality
    signalQuality = modem.getSignalQuality();
    DEBUG_PRINT("Signal quality: ");
    DEBUG_PRINTLN(signalQuality);
    
    // Get operator name
    operatorName = modem.getOperator();
    DEBUG_PRINT("Operator: ");
    DEBUG_PRINTLN(operatorName);
  }
  
  gsmInitialized = true;
  return gsmRegistered;
}

/**
 * Put GSM module in low power mode
 */
void sleepGSM() {
  if (!gsmInitialized) return;
  
  DEBUG_PRINTLN("Putting GSM to sleep...");
  
  // Enable sleep mode
  gsmSerial.println("AT+CSCLK=2");
  delay(100);
}

/**
 * Wake up GSM module from low power mode
 */
void wakeGSM() {
  if (!gsmInitialized) {
    initGSM();
    return;
  }
  
  DEBUG_PRINTLN("Waking up GSM...");
  
  // Send AT command to wake up
  gsmSerial.println("AT");
  delay(100);
  
  // Disable sleep mode
  gsmSerial.println("AT+CSCLK=0");
  delay(100);
  
  // Check if still registered
  if (!modem.isNetworkConnected()) {
    DEBUG_PRINTLN("Network disconnected, reconnecting...");
    modem.waitForNetwork(60000L);
  }
}

/**
 * Send an SMS message
 * 
 * @param phoneNumber Recipient phone number with country code
 * @param message Message content
 * @return true if message was sent successfully, false otherwise
 */
bool sendSMS(const String& phoneNumber, const String& message) {
  if (!gsmInitialized) {
    if (!initGSM()) {
      return false;
    }
  }
  
  if (!gsmRegistered) {
    if (!modem.waitForNetwork(10000L)) {
      DEBUG_PRINTLN("Network not available for SMS");
      return false;
    }
  }
  
  DEBUG_PRINT("Sending SMS to ");
  DEBUG_PRINTLN(phoneNumber);
  
  // Try to send SMS with retries
  bool success = false;
  for (int i = 0; i < SMS_RETRY_COUNT; i++) {
    if (modem.sendSMS(phoneNumber, message)) {
      DEBUG_PRINTLN("SMS sent successfully");
      success = true;
      break;
    } else {
      DEBUG_PRINT("SMS failed, retry ");
      DEBUG_PRINTLN(i + 1);
      delay(1000);
    }
  }
  
  return success;
}

/**
 * Make a phone call
 * 
 * @param phoneNumber Recipient phone number with country code
 * @param duration Call duration in milliseconds (0 for manual hangup)
 * @return true if call was initiated successfully, false otherwise
 */
bool makeCall(const String& phoneNumber, unsigned long duration) {
  if (!gsmInitialized) {
    if (!initGSM()) {
      return false;
    }
  }
  
  if (!gsmRegistered) {
    if (!modem.waitForNetwork(10000L)) {
      DEBUG_PRINTLN("Network not available for call");
      return false;
    }
  }
  
  DEBUG_PRINT("Calling ");
  DEBUG_PRINTLN(phoneNumber);
  
  if (!modem.callNumber(phoneNumber)) {
    DEBUG_PRINTLN("Call failed");
    return false;
  }
  
  DEBUG_PRINTLN("Call initiated");
  
  // If duration is specified, wait and then hang up
  if (duration > 0) {
    delay(duration);
    modem.callHangup();
    DEBUG_PRINTLN("Call ended");
  }
  
  return true;
}

/**
 * Hang up an active call
 */
void hangupCall() {
  if (!gsmInitialized) return;
  
  modem.callHangup();
  DEBUG_PRINTLN("Call hung up");
}

/**
 * Activate fake call mode
 * 
 * This simulates an incoming call by making the device vibrate
 * and can optionally play a ringtone if a buzzer is connected
 */
void activateFakeCall() {
  DEBUG_PRINTLN("Activating fake call...");
  
  // Vibrate in a pattern similar to an incoming call
  // This function should be implemented elsewhere (e.g., in main.cpp)
  // vibrate(500);
  // delay(500);
  // vibrate(500);
  // delay(500);
  // vibrate(2000);
}

/**
 * Check if GSM module is registered to the network
 * 
 * @return true if registered, false otherwise
 */
bool isGSMRegistered() {
  if (!gsmInitialized) return false;
  
  gsmRegistered = modem.isNetworkConnected();
  return gsmRegistered;
}

/**
 * Get signal quality
 * 
 * @return Signal quality (0-31, higher is better)
 */
int getSignalQuality() {
  if (!gsmInitialized) return 0;
  
  signalQuality = modem.getSignalQuality();
  return signalQuality;
}

/**
 * Get operator name
 * 
 * @return Current network operator name
 */
String getOperatorName() {
  if (!gsmInitialized) return "Unknown";
  
  operatorName = modem.getOperator();
  return operatorName;
}
