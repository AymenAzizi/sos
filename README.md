# SOS Key-Fob Project

## Overview
The SOS Key-Fob is a compact, wearable safety device designed to provide immediate assistance in emergency situations. With a simple button press, the device sends SMS alerts with GPS location to pre-configured emergency contacts and can initiate automated calls.

## Key Features
- SOS SMS alerts with GPS location link
- Automated emergency calls
- Fake-call mode for uncomfortable situations
- Low-battery alerts
- Two-button "hold 3 seconds" activation to prevent accidental triggers
- Over-the-air (OTA) firmware updates
- Companion mobile app for configuration

## Project Structure
- `/hardware` - Schematics, PCB designs, enclosure models, and BOM
- `/firmware` - ESP32-based firmware for the device
- `/app` - Mobile and web companion applications
- `/backend` - API and server-side components
- `/docs` - Detailed documentation

## Hardware Components
- ESP32-MINI - Main microcontroller
- SIM800L-Mini - GSM/GPRS module for SMS and calls
- ATGM336H - GPS module for location tracking
- LiPo Battery - 500mAh for power
- TP4056 - Battery charging module
- Buttons, vibration motor, and other peripherals

## Getting Started
See the [ROADMAP.md](ROADMAP.md) file for the detailed project plan and current status.

## License
[MIT License](LICENSE)
