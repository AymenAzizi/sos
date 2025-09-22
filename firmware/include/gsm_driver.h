/**
 * GSM Driver Header for SIM800L Mini Module
 */

#ifndef GSM_DRIVER_H
#define GSM_DRIVER_H

#include <Arduino.h>

// Function declarations
bool initGSM();
void sleepGSM();
void wakeGSM();
bool sendSMS(const String& phoneNumber, const String& message);
bool makeCall(const String& phoneNumber, unsigned long duration = 0);
void hangupCall();
void activateFakeCall();
bool isGSMRegistered();
int getSignalQuality();
String getOperatorName();

#endif // GSM_DRIVER_H
