/**
 * SOS Key-Fob Configuration
 * 
 * This file contains configuration parameters for the SOS Key-Fob device.
 */

#ifndef CONFIG_H
#define CONFIG_H

// Device identification
#define DEVICE_ID "SOS_001"
#define FIRMWARE_VERSION "0.1.0"

// Hardware pin definitions
#define SOS_BUTTON_1_PIN 12
#define SOS_BUTTON_2_PIN 14
#define VIBRATION_MOTOR_PIN 27
#define BATTERY_MONITOR_PIN 34
#define GPS_RX_PIN 16
#define GPS_TX_PIN 17
#define GSM_RX_PIN 18
#define GSM_TX_PIN 19
#define GSM_RESET_PIN 5

// Power management
#define LOW_BATTERY_THRESHOLD 3.3   // Volts
#define DEEP_SLEEP_TIME 3600        // Seconds (1 hour)
#define BATTERY_CHECK_INTERVAL 3600000 // Check battery every hour (in milliseconds)

// SOS settings
#define SOS_BUTTON_HOLD_TIME 3000  // 3 seconds
#define GPS_TIMEOUT 30000          // 30 seconds to get GPS fix
#define SMS_RETRY_COUNT 3          // Number of retries for SMS
#define CALL_DURATION 30000        // 30 seconds call duration

// WiFi settings for OTA updates
#define WIFI_SSID "SOS_Setup"
#define WIFI_PASSWORD "sosdevice"
#define OTA_HOSTNAME "sos-keyfob"
#define OTA_PASSWORD "sosupdate"

// Debug settings
#ifdef DEBUG_MODE
  #define DEBUG_PRINT(x) Serial.print(x)
  #define DEBUG_PRINTLN(x) Serial.println(x)
#else
  #define DEBUG_PRINT(x)
  #define DEBUG_PRINTLN(x)
#endif

#endif // CONFIG_H
