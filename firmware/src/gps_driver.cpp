/**
 * GPS Driver for ATGM336H Module
 * 
 * This file contains the implementation of the GPS driver for the ATGM336H module.
 * It handles initialization, data parsing, and power management.
 */

#include <Arduino.h>
#include <TinyGPS++.h>
#include "../include/config.h"

// GPS Serial interface
HardwareSerial gpsSerial(1);  // UART1 for GPS

// TinyGPS++ object
TinyGPSPlus gps;

// GPS state variables
bool gpsInitialized = false;
bool gpsActive = false;
unsigned long lastGpsFixTime = 0;
float lastLatitude = 0.0;
float lastLongitude = 0.0;
bool hasValidLocation = false;

/**
 * Initialize the GPS module
 */
bool initGPS() {
  DEBUG_PRINTLN("Initializing GPS module...");
  
  // Start GPS serial communication
  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
  
  // Wait for GPS to initialize
  delay(1000);
  
  // Send configuration commands to GPS module
  // Set update rate to 1Hz
  gpsSerial.println("$PMTK220,1000*1F");
  
  // Enable only GGA and RMC sentences
  gpsSerial.println("$PMTK314,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0*28");
  
  // Set power mode to normal
  gpsSerial.println("$PMTK225,0*2B");
  
  gpsInitialized = true;
  gpsActive = true;
  
  DEBUG_PRINTLN("GPS module initialized");
  return true;
}

/**
 * Put GPS module in low power mode
 */
void sleepGPS() {
  if (!gpsInitialized) return;
  
  DEBUG_PRINTLN("Putting GPS to sleep...");
  
  // Set power mode to standby
  gpsSerial.println("$PMTK161,0*28");
  
  gpsActive = false;
}

/**
 * Wake up GPS module from low power mode
 */
void wakeGPS() {
  if (!gpsInitialized) {
    initGPS();
    return;
  }
  
  if (gpsActive) return;
  
  DEBUG_PRINTLN("Waking up GPS...");
  
  // Send any character to wake up
  gpsSerial.println("");
  
  // Set power mode to normal
  gpsSerial.println("$PMTK225,0*2B");
  
  gpsActive = true;
}

/**
 * Process GPS data
 * Call this function regularly to process incoming GPS data
 */
void processGPS() {
  if (!gpsInitialized || !gpsActive) return;
  
  // Process available GPS data
  while (gpsSerial.available() > 0) {
    char c = gpsSerial.read();
    if (gps.encode(c)) {
      // New data is available
      if (gps.location.isValid()) {
        lastLatitude = gps.location.lat();
        lastLongitude = gps.location.lng();
        lastGpsFixTime = millis();
        hasValidLocation = true;
        
        DEBUG_PRINT("GPS Fix: ");
        DEBUG_PRINT(lastLatitude, 6);
        DEBUG_PRINT(", ");
        DEBUG_PRINTLN(lastLongitude, 6);
      }
    }
  }
}

/**
 * Get GPS location with timeout
 * 
 * @param timeout Maximum time to wait for a GPS fix in milliseconds
 * @return true if a valid location was obtained, false otherwise
 */
bool getGPSLocation(unsigned long timeout) {
  if (!gpsInitialized) {
    initGPS();
  }
  
  if (!gpsActive) {
    wakeGPS();
    // Give GPS time to wake up
    delay(1000);
  }
  
  DEBUG_PRINTLN("Getting GPS location...");
  
  // If we already have a recent valid location, return it
  if (hasValidLocation && (millis() - lastGpsFixTime < 60000)) {
    DEBUG_PRINTLN("Using recent GPS fix");
    return true;
  }
  
  // Try to get a new GPS fix
  unsigned long startTime = millis();
  hasValidLocation = false;
  
  while (millis() - startTime < timeout) {
    processGPS();
    
    if (hasValidLocation) {
      DEBUG_PRINTLN("New GPS fix obtained");
      return true;
    }
    
    // Small delay to prevent CPU hogging
    delay(10);
  }
  
  DEBUG_PRINTLN("GPS timeout - no fix obtained");
  return false;
}

/**
 * Create a Google Maps link from the current GPS coordinates
 * 
 * @return String containing a Google Maps URL with the current location
 */
String createGoogleMapsLink() {
  if (!hasValidLocation) {
    return "Location not available";
  }
  
  return "https://maps.google.com/?q=" + String(lastLatitude, 6) + "," + String(lastLongitude, 6);
}

/**
 * Get the last known latitude
 * 
 * @return Last known latitude or 0.0 if no valid location
 */
float getLatitude() {
  return lastLatitude;
}

/**
 * Get the last known longitude
 * 
 * @return Last known longitude or 0.0 if no valid location
 */
float getLongitude() {
  return lastLongitude;
}

/**
 * Check if we have a valid location
 * 
 * @return true if we have a valid location, false otherwise
 */
bool hasValidGPSLocation() {
  return hasValidLocation;
}

/**
 * Get time since last GPS fix in milliseconds
 * 
 * @return Time since last GPS fix in milliseconds
 */
unsigned long getTimeSinceLastFix() {
  if (!hasValidLocation) {
    return 0xFFFFFFFF; // Max value to indicate no fix
  }
  
  return millis() - lastGpsFixTime;
}
