/**
 * Power Management Module
 * 
 * This file contains the implementation of the power management module.
 * It handles battery monitoring, deep sleep, and power-saving strategies.
 */

#include <Arduino.h>
#include <esp_sleep.h>
#include <esp_adc_cal.h>
#include "../include/config.h"

// External function declarations
extern void sleepGPS();
extern void sleepGSM();

// Battery state variables
float batteryVoltage = 0.0;
int batteryPercentage = 0;
bool lowBatteryAlerted = false;
unsigned long lastBatteryCheck = 0;

// ADC calibration
esp_adc_cal_characteristics_t adc_chars;

/**
 * Initialize the power management module
 */
void initPowerManagement() {
  DEBUG_PRINTLN("Initializing power management...");
  
  // Configure ADC for battery monitoring
  analogReadResolution(12);  // 12-bit resolution (0-4095)
  analogSetAttenuation(ADC_11db);  // Set attenuation for 3.3V full-scale
  
  // Calibrate ADC
  esp_adc_cal_characterize(ADC_UNIT_1, ADC_ATTEN_DB_11, ADC_WIDTH_BIT_12, 1100, &adc_chars);
  
  // Initial battery check
  checkBattery();
}

/**
 * Check battery voltage and percentage
 * 
 * @return Current battery percentage (0-100)
 */
int checkBattery() {
  // Read raw ADC value
  uint32_t adc_reading = 0;
  for (int i = 0; i < 10; i++) {
    adc_reading += analogRead(BATTERY_MONITOR_PIN);
    delay(5);
  }
  adc_reading /= 10;  // Average of 10 readings
  
  // Convert to voltage (considering voltage divider)
  uint32_t voltage_mv = esp_adc_cal_raw_to_voltage(adc_reading, &adc_chars);
  batteryVoltage = voltage_mv * 2.0 / 1000.0;  // Convert to volts and account for voltage divider
  
  DEBUG_PRINT("Battery ADC: ");
  DEBUG_PRINT(adc_reading);
  DEBUG_PRINT(", Voltage: ");
  DEBUG_PRINT(batteryVoltage);
  DEBUG_PRINTLN("V");
  
  // Calculate battery percentage
  // LiPo battery is typically 3.0V (empty) to 4.2V (full)
  if (batteryVoltage >= 4.2) {
    batteryPercentage = 100;
  } else if (batteryVoltage <= 3.0) {
    batteryPercentage = 0;
  } else {
    // Linear approximation between 3.0V (0%) and 4.2V (100%)
    batteryPercentage = (batteryVoltage - 3.0) * 100.0 / 1.2;
  }
  
  DEBUG_PRINT("Battery percentage: ");
  DEBUG_PRINTLN(batteryPercentage);
  
  // Check for low battery
  if (batteryVoltage < LOW_BATTERY_THRESHOLD && !lowBatteryAlerted) {
    DEBUG_PRINTLN("Low battery detected!");
    lowBatteryAlerted = true;
    // Send low battery alert (implemented elsewhere)
    // sendLowBatteryAlert();
  }
  
  // Reset low battery alert flag if battery is charged
  if (batteryVoltage > (LOW_BATTERY_THRESHOLD + 0.2) && lowBatteryAlerted) {
    lowBatteryAlerted = false;
  }
  
  lastBatteryCheck = millis();
  
  return batteryPercentage;
}

/**
 * Get the current battery voltage
 * 
 * @return Battery voltage in volts
 */
float getBatteryVoltage() {
  // Refresh if it's been a while
  if (millis() - lastBatteryCheck > BATTERY_CHECK_INTERVAL) {
    checkBattery();
  }
  return batteryVoltage;
}

/**
 * Get the current battery percentage
 * 
 * @return Battery percentage (0-100)
 */
int getBatteryPercentage() {
  // Refresh if it's been a while
  if (millis() - lastBatteryCheck > BATTERY_CHECK_INTERVAL) {
    checkBattery();
  }
  return batteryPercentage;
}

/**
 * Check if battery is low
 * 
 * @return true if battery is below threshold, false otherwise
 */
bool isBatteryLow() {
  // Refresh if it's been a while
  if (millis() - lastBatteryCheck > BATTERY_CHECK_INTERVAL) {
    checkBattery();
  }
  return batteryVoltage < LOW_BATTERY_THRESHOLD;
}

/**
 * Enter deep sleep mode
 * 
 * @param sleepTime Time to sleep in seconds (0 for indefinite sleep until button press)
 */
void enterDeepSleep(uint64_t sleepTime) {
  DEBUG_PRINTLN("Preparing for deep sleep...");
  
  // Put peripherals to sleep
  sleepGPS();
  sleepGSM();
  
  // Configure wake sources
  
  // Wake on button press (external wake source)
  esp_sleep_enable_ext0_wakeup((gpio_num_t)SOS_BUTTON_1_PIN, LOW);
  
  // Wake on timer if sleepTime > 0
  if (sleepTime > 0) {
    DEBUG_PRINT("Sleep time: ");
    DEBUG_PRINT(sleepTime);
    DEBUG_PRINTLN(" seconds");
    esp_sleep_enable_timer_wakeup(sleepTime * 1000000ULL);
  }
  
  // Store important data in RTC memory if needed
  // (RTC memory persists during deep sleep)
  
  // Flush serial output
  Serial.flush();
  
  // Enter deep sleep
  DEBUG_PRINTLN("Entering deep sleep now");
  delay(100);  // Short delay to ensure serial output is complete
  esp_deep_sleep_start();
}

/**
 * Get the reason for the last wake from sleep
 * 
 * @return String describing the wake reason
 */
String getWakeReason() {
  esp_sleep_wakeup_cause_t wakeup_reason = esp_sleep_get_wakeup_cause();
  
  switch (wakeup_reason) {
    case ESP_SLEEP_WAKEUP_EXT0:
      return "Button press (EXT0)";
    case ESP_SLEEP_WAKEUP_EXT1:
      return "Button press (EXT1)";
    case ESP_SLEEP_WAKEUP_TIMER:
      return "Timer";
    case ESP_SLEEP_WAKEUP_TOUCHPAD:
      return "Touchpad";
    case ESP_SLEEP_WAKEUP_ULP:
      return "ULP program";
    default:
      return "Reset or power-on";
  }
}
