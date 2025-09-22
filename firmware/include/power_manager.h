/**
 * Power Management Header
 */

#ifndef POWER_MANAGER_H
#define POWER_MANAGER_H

#include <Arduino.h>

// Function declarations
void initPowerManagement();
int checkBattery();
float getBatteryVoltage();
int getBatteryPercentage();
bool isBatteryLow();
void enterDeepSleep(uint64_t sleepTime = 0);
String getWakeReason();

#endif // POWER_MANAGER_H
