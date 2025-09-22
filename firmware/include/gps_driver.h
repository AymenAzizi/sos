/**
 * GPS Driver Header for ATGM336H Module
 */

#ifndef GPS_DRIVER_H
#define GPS_DRIVER_H

#include <Arduino.h>

// Function declarations
bool initGPS();
void sleepGPS();
void wakeGPS();
void processGPS();
bool getGPSLocation(unsigned long timeout);
String createGoogleMapsLink();
float getLatitude();
float getLongitude();
bool hasValidGPSLocation();
unsigned long getTimeSinceLastFix();

#endif // GPS_DRIVER_H
