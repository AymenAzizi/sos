# SOS Key-Fob Project Documentation

## Project Overview

The SOS Key-Fob is a compact, wearable safety device designed for emergency situations in Tunisia. With a simple button press, the device sends SMS alerts with GPS location to pre-configured emergency contacts and initiates automated calls.

### Target Users

- Women in vulnerable situations
- Elderly individuals
- People traveling in remote areas
- Anyone concerned about personal safety

### Key Features

- **SOS Alerts**: Send SMS with GPS location link to emergency contacts
- **Emergency Calls**: Automatically call emergency contacts
- **Fake-Call Mode**: Simulate an incoming call to deter potential threats
- **Battery Monitoring**: Low-battery alerts to ensure device readiness
- **Two-Button Activation**: Prevent accidental triggers with 3-second hold requirement
- **OTA Updates**: Remote firmware updates via WiFi
- **Companion App**: Configure contacts and monitor device status

## Technical Architecture

The SOS Key-Fob system consists of three main components:

1. **Hardware Device**: The physical key-fob with ESP32, GSM, and GPS modules
2. **Mobile App**: Companion application for configuration and monitoring
3. **Backend API**: Server-side component for device management and notifications

### Hardware Architecture

![Hardware Architecture](../hardware/schematics/hardware_architecture.png)

The hardware device uses:
- **ESP32-MINI** as the main microcontroller
- **SIM800L Mini** for GSM/GPRS communication
- **ATGM336H** for GPS location tracking
- **500mAh LiPo Battery** for power
- **TP4056** for battery charging
- **Two tactile buttons** for SOS activation
- **Vibration motor** for haptic feedback

### Software Architecture

The software system follows a client-server architecture:

- **Device Firmware**: ESP32 Arduino-based firmware for the key-fob
- **Mobile App**: React Native application for iOS/Android
- **Backend API**: Node.js/Express server with MongoDB database

### Data Flow

1. **SOS Activation**:
   - User presses both buttons for 3 seconds
   - Device gets GPS location
   - Device sends SMS to emergency contacts with location link
   - Device initiates call to primary emergency contact

2. **Device Configuration**:
   - User configures emergency contacts in mobile app
   - App sends configuration to backend API
   - Backend sends configuration to device via SMS or OTA update

3. **Status Monitoring**:
   - Device periodically sends status updates (battery, location)
   - Backend stores status information
   - Mobile app displays status to user

## Implementation Details

### Hardware Implementation

The hardware implementation focuses on:
- **Miniaturization**: Compact design for portability
- **Power Efficiency**: Deep sleep modes for extended battery life
- **Signal Reliability**: Proper antenna placement and interference reduction
- **Durability**: Waterproof enclosure and robust button design

See [hardware/schematics/connections.md](../hardware/schematics/connections.md) for detailed connection information.

### Firmware Implementation

The firmware is built using the Arduino framework for ESP32 and includes:
- **Power Management**: Deep sleep and wake on button press
- **GPS Driver**: Fast location acquisition
- **GSM Driver**: SMS and call functionality
- **State Machine**: Robust error handling and recovery
- **OTA Updates**: Remote firmware updates

See [firmware/src/main.cpp](../firmware/src/main.cpp) for the main firmware code.

### Mobile App Implementation

The React Native mobile app provides:
- **User Authentication**: Secure login with phone number verification
- **Device Management**: Add and configure SOS devices
- **Contact Management**: Add and prioritize emergency contacts
- **Location Tracking**: View device's last known location
- **Notifications**: Receive alerts for SOS activations

### Backend API Implementation

The Node.js backend handles:
- **Device Registration**: Associate devices with users
- **Contact Management**: Store and update emergency contacts
- **SOS Event Processing**: Record and notify for SOS events
- **SMS Gateway Integration**: Two-way communication with devices
- **Push Notifications**: Alert users via mobile app

## Testing Strategy

### Hardware Testing

- **Component Testing**: Verify each module (GPS, GSM, power) individually
- **Integration Testing**: Test all components working together
- **Power Testing**: Verify battery life under various conditions
- **Environmental Testing**: Test in different locations and weather conditions

### Software Testing

- **Unit Testing**: Test individual functions and modules
- **Integration Testing**: Test API endpoints and data flow
- **End-to-End Testing**: Test complete user journeys
- **Performance Testing**: Verify system under load

### Field Testing

- **Urban Testing**: Test in Tunis city center
- **Rural Testing**: Test in remote areas with limited coverage
- **User Testing**: Gather feedback from target user groups

## Deployment Plan

### Manufacturing

1. **Prototype**: Build and test initial prototypes
2. **Design for Manufacturing**: Optimize design for production
3. **Small Batch Production**: Produce 50-100 units for pilot
4. **Mass Production**: Scale up based on pilot results

### Distribution

1. **Direct Sales**: Online and through partner stores
2. **NGO Partnerships**: Subsidized distribution through women's organizations
3. **Telecom Partnerships**: Bundle with SIM cards and data plans

### Support

1. **User Documentation**: Quick-start guides in Arabic and French
2. **Support Channels**: WhatsApp support line and in-app help
3. **Warranty Service**: Repair and replacement program

## Regulatory Compliance

The SOS Key-Fob must comply with:
- **Tunisian Telecom Regulations**: ATTI certification for GSM devices
- **Radio Equipment Directive**: For RF emissions
- **Battery Safety Standards**: For LiPo battery usage
- **Data Protection**: For handling personal information

## Future Enhancements

Potential future features include:
- **Audio Recording**: Capture audio during SOS events
- **Bluetooth Connectivity**: Direct connection to smartphone
- **Solar Charging**: Small solar panel for extended use in remote areas
- **Multi-Language Support**: Additional languages beyond Arabic and French
- **Advanced Location Sharing**: Real-time location tracking during emergencies

## Project Status

Current status: Phase 1 - Define & Plan (completed)
Next steps: Phase 2 - Hardware Prototype
