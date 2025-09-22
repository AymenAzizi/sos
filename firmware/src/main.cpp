/**
 * SOS Key-Fob Firmware
 * 
 * Main features:
 * - SOS SMS + automated call with GPS link
 * - Fake-call mode
 * - Low-battery alerts
 * - Two-button "hold 3 s" activation
 * - Over-the-air (OTA) firmware updates
 * 
 * Hardware:
 * - ESP32-MINI
 * - SIM800L Mini GSM Module
 * - ATGM336H GPS Module
 * - 500mAh LiPo Battery
 * - TP4056 USB-C Charger
 * - 2x Tactile Emergency Buttons
 */

#include <Arduino.h>
#include <TinyGPS++.h>
#include <TinyGsmClient.h>
#include <AsyncElegantOTA.h>
#include <WiFi.h>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>

// Pin definitions
#define SOS_BUTTON_1_PIN 12
#define SOS_BUTTON_2_PIN 14
#define VIBRATION_MOTOR_PIN 27
#define BATTERY_MONITOR_PIN 34
#define GPS_RX_PIN 16
#define GPS_TX_PIN 17
#define GSM_RX_PIN 18
#define GSM_TX_PIN 19
#define GSM_RESET_PIN 5

// Constants
#define SOS_BUTTON_HOLD_TIME 3000  // 3 seconds
#define LOW_BATTERY_THRESHOLD 3.3   // Volts
#define DEEP_SLEEP_TIME 3600        // Seconds (1 hour)

// Global variables
TinyGPSPlus gps;
HardwareSerial gpsSerial(1);  // UART1 for GPS
HardwareSerial gsmSerial(2);  // UART2 for GSM

// GSM modem instance
TinyGsm modem(gsmSerial);

// Web server for OTA updates (only active in setup mode)
AsyncWebServer server(80);

// Emergency contact numbers (to be configured via app/SMS)
String emergencyContacts[3] = {"+21612345678", "+21612345679", "+21612345680"};

// GPS location data
float latitude = 0.0;
float longitude = 0.0;
bool hasValidLocation = false;

// Button state variables
bool sosButton1Pressed = false;
bool sosButton2Pressed = false;
unsigned long sosButtonPressTime = 0;

// Function prototypes
void setupGPS();
void setupGSM();
void setupOTA();
void checkBatteryLevel();
void enterDeepSleep();
void handleSOS();
void sendSOSMessage();
void makeEmergencyCall();
void activateFakeCall();
void vibrate(int duration);
bool getGPSLocation(int timeout);
String createGoogleMapsLink();
void setupButtons();
void checkButtons();

void setup() {
  // Initialize serial communication for debugging
  Serial.begin(115200);
  Serial.println("SOS Key-Fob starting...");
  
  // Initialize pins
  pinMode(SOS_BUTTON_1_PIN, INPUT_PULLUP);
  pinMode(SOS_BUTTON_2_PIN, INPUT_PULLUP);
  pinMode(VIBRATION_MOTOR_PIN, OUTPUT);
  pinMode(BATTERY_MONITOR_PIN, INPUT);
  
  // Setup hardware components
  setupButtons();
  setupGPS();
  setupGSM();
  
  // Check battery level
  checkBatteryLevel();
  
  // Vibrate to indicate successful startup
  vibrate(500);
  
  Serial.println("SOS Key-Fob ready!");
}

void loop() {
  // Check if buttons are pressed
  checkButtons();
  
  // Process GPS data
  while (gpsSerial.available() > 0) {
    if (gps.encode(gpsSerial.read())) {
      if (gps.location.isValid()) {
        latitude = gps.location.lat();
        longitude = gps.location.lng();
        hasValidLocation = true;
      }
    }
  }
  
  // Enter deep sleep after inactivity
  if (millis() > 300000) { // 5 minutes
    enterDeepSleep();
  }
}

void setupGPS() {
  Serial.println("Initializing GPS...");
  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
}

void setupGSM() {
  Serial.println("Initializing GSM module...");
  gsmSerial.begin(9600, SERIAL_8N1, GSM_RX_PIN, GSM_TX_PIN);
  
  // Reset GSM module
  pinMode(GSM_RESET_PIN, OUTPUT);
  digitalWrite(GSM_RESET_PIN, LOW);
  delay(1000);
  digitalWrite(GSM_RESET_PIN, HIGH);
  delay(3000);
  
  // Initialize modem
  Serial.println("Initializing modem...");
  if (!modem.init()) {
    Serial.println("Failed to initialize modem!");
    return;
  }
  
  Serial.println("Modem info: " + modem.getModemInfo());
  
  // Wait for network
  Serial.println("Waiting for network...");
  if (!modem.waitForNetwork()) {
    Serial.println("Network registration failed!");
    return;
  }
  
  if (modem.isNetworkConnected()) {
    Serial.println("Network connected");
  }
}

void setupOTA() {
  // This function will be implemented to enable OTA updates
  // when the device is in setup mode (e.g., after a specific button sequence)
}

void checkBatteryLevel() {
  // Read battery voltage
  int adcValue = analogRead(BATTERY_MONITOR_PIN);
  float voltage = adcValue * (3.3 / 4095.0) * 2; // Voltage divider
  
  Serial.print("Battery voltage: ");
  Serial.println(voltage);
  
  if (voltage < LOW_BATTERY_THRESHOLD) {
    Serial.println("Low battery! Sending alert...");
    // Send low battery SMS to the first emergency contact
    if (modem.isNetworkConnected()) {
      modem.sendSMS(emergencyContacts[0], "SOS Key-Fob: Low battery alert! Please charge the device.");
    }
  }
}

void enterDeepSleep() {
  Serial.println("Entering deep sleep...");
  esp_sleep_enable_timer_wakeup(DEEP_SLEEP_TIME * 1000000ULL);
  esp_sleep_enable_ext0_wakeup((gpio_num_t)SOS_BUTTON_1_PIN, LOW);
  esp_deep_sleep_start();
}

void setupButtons() {
  // Configure button interrupts
  attachInterrupt(digitalPinToInterrupt(SOS_BUTTON_1_PIN), []() {
    sosButton1Pressed = true;
  }, FALLING);
  
  attachInterrupt(digitalPinToInterrupt(SOS_BUTTON_2_PIN), []() {
    sosButton2Pressed = true;
  }, FALLING);
}

void checkButtons() {
  // Check if both SOS buttons are pressed
  if (sosButton1Pressed && sosButton2Pressed) {
    if (sosButtonPressTime == 0) {
      sosButtonPressTime = millis();
    } else if (millis() - sosButtonPressTime > SOS_BUTTON_HOLD_TIME) {
      // Both buttons held for required time
      handleSOS();
      sosButtonPressTime = 0;
      sosButton1Pressed = false;
      sosButton2Pressed = false;
    }
  } else {
    sosButtonPressTime = 0;
  }
  
  // Reset button states if released
  if (digitalRead(SOS_BUTTON_1_PIN) == HIGH) {
    sosButton1Pressed = false;
  }
  if (digitalRead(SOS_BUTTON_2_PIN) == HIGH) {
    sosButton2Pressed = false;
  }
}

void handleSOS() {
  Serial.println("SOS activated!");
  
  // Vibrate to confirm SOS activation
  vibrate(1000);
  
  // Get GPS location
  if (!hasValidLocation) {
    if (!getGPSLocation(30000)) { // 30 seconds timeout
      Serial.println("Failed to get GPS location, using last known location");
    }
  }
  
  // Send SOS message
  sendSOSMessage();
  
  // Make emergency call
  makeEmergencyCall();
}

bool getGPSLocation(int timeout) {
  Serial.println("Getting GPS location...");
  unsigned long startTime = millis();
  
  while (millis() - startTime < timeout) {
    while (gpsSerial.available() > 0) {
      if (gps.encode(gpsSerial.read())) {
        if (gps.location.isValid()) {
          latitude = gps.location.lat();
          longitude = gps.location.lng();
          hasValidLocation = true;
          Serial.print("Location: ");
          Serial.print(latitude, 6);
          Serial.print(", ");
          Serial.println(longitude, 6);
          return true;
        }
      }
    }
    delay(10);
  }
  
  return false;
}

String createGoogleMapsLink() {
  return "https://maps.google.com/?q=" + String(latitude, 6) + "," + String(longitude, 6);
}

void sendSOSMessage() {
  Serial.println("Sending SOS messages...");
  
  String message = "SOS ALERT! I need help! ";
  if (hasValidLocation) {
    message += "My location: " + createGoogleMapsLink();
  } else {
    message += "Unable to get location.";
  }
  
  // Send SMS to all emergency contacts
  for (int i = 0; i < 3; i++) {
    if (emergencyContacts[i].length() > 0) {
      if (modem.sendSMS(emergencyContacts[i], message)) {
        Serial.println("SMS sent to " + emergencyContacts[i]);
      } else {
        Serial.println("Failed to send SMS to " + emergencyContacts[i]);
      }
      delay(1000);
    }
  }
}

void makeEmergencyCall() {
  Serial.println("Making emergency call...");
  
  // Call the first emergency contact
  if (emergencyContacts[0].length() > 0) {
    if (modem.callNumber(emergencyContacts[0])) {
      Serial.println("Calling " + emergencyContacts[0]);
      delay(30000); // Wait 30 seconds for the call
      modem.callHangup();
    } else {
      Serial.println("Failed to make call to " + emergencyContacts[0]);
    }
  }
}

void activateFakeCall() {
  Serial.println("Activating fake call...");
  
  // This function will simulate an incoming call
  // by making the device vibrate as if receiving a call
  vibrate(500);
  delay(500);
  vibrate(500);
  delay(500);
  vibrate(2000);
}

void vibrate(int duration) {
  digitalWrite(VIBRATION_MOTOR_PIN, HIGH);
  delay(duration);
  digitalWrite(VIBRATION_MOTOR_PIN, LOW);
}
