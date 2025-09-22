# SOS Key-Fob Project Roadmap

## Phase 1: Define & Plan

1. **Finalize Feature Set**
   * SOS SMS + automated call with GPS link
   * Fake-call mode
   * Low-battery alerts
   * Two-button "hold 3 s" activation
   * Over-the-air (OTA) firmware updates

2. **Identify User Stories**
   * "As a user, I want to register my trusted contacts…"
   * "As an admin, I want to see device battery status…"

3. **Technical Feasibility Review**
   * Confirm ATGM336H indoor performance
   * Check pre-certified SIM800L mini variants
   * Evaluate electricity budget (500 mAh + sleep modes)

4. **Project Plan & Timeline**
   * 0–2 weeks: hardware sourcing + enclosure mockups
   * 2–6 weeks: PCB design + firmware v1.0
   * 6–10 weeks: backend/API + mobile/web app MVP
   * 10–14 weeks: field tests + certification prep

## Phase 2: Hardware Prototype

| Step | Task                                                                                                                                                  | Deliverable         |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| 2.1  | **Component Procurement**<br>Order ESP32-MINI, SIM800L-Mini, ATGM336H, LiPo, TP4056, buttons, vibration motor, ferrite beads, 3D-printed case.        | BOM + parts in hand |
| 2.2  | **Breadboard Proof-of-Concept**<br>Wire up modules on breadboard. Test: GPS fix, SMS sending, call dialing, button press detection.                   | Working test rig    |
| 2.3  | **Custom PCB Design**<br>– Capture schematic in KiCad<br>– Layout: antenna clearance, battery connector, test pads, ferrite shielding zones.          | PCB Gerbers         |
| 2.4  | **Enclosure CAD**<br>– 3D model (Fusion 360)<br>– Snap-fit case, waterproof seals, recessed button window.                                            | STL files           |
| 2.5  | **Assembly & Smoke Test**<br>– Order PCB + case<br>– Solder parts, assemble<br>– Verify power rails, deep-sleep, button debounce, vibration feedback. | Assembled proto #1  |

## Phase 3: Firmware Development

1. **Base Platform**
   * ESP32 Arduino or ESP-IDF
   * SIM800L AT-command library

2. **Core Modules**
   * **Power Management**: configure deep-sleep; wake on button interrupt
   * **GPS Driver**: cold and warm start; acquire fix < 30 s
   * **GSM Driver**: SMS + call routines; retry logic on failure
   * **Fake-Call**: use SIM800L to auto-dial own number with silent ring
   * **Battery Monitor**: read LiPo voltage via ADC; threshold alerts
   * **OTA Updates**: WiFi bootloader (e.g. Arduino ESP32 OTA)

3. **State Machine & Error Handling**
   * Graceful fallback to last-known location
   * Persistent retry counters in RTC memory

4. **Localization**
   * SMS templates in Arabic/French via UTF-8 AT commands

5. **Debug & Logging**
   * Serial log modes; LED blink codes for field diagnostics

## Phase 4: Backend & Companion App

### A. Backend/API

* **Tech Stack**: Node.js + Express, MongoDB (or Firebase), hosted on Heroku/AWS/GCP
* **Endpoints**:
  * `POST /register-device` → store device ID + owner info
  * `POST /sos-event` → accept incoming webhooks (if using an SMS gateway like Twilio)
  * `GET /device/:id/status` → returns last-known GPS + battery
* **SMS Gateway**: integrate Twilio (or local SMPP provider) for two-way SMS and webhooks

### B. Mobile/Web App

* **Purpose**:
  * Configure emergency contacts (2–3 numbers)
  * View device's last-known location & battery
  * Trigger remote fake-call (via API/SMS)
* **Choices**:
  * **React Native** for cross-platform iOS/Android
  * **Flutter** if you prefer Dart
  * **Web dashboard** (React) for desktop
* **Features**:
  * Simple login (email + OTP via SMS)
  * Map view (Google Maps or Leaflet)
  * Push notifications for SOS events
* **Data Flow**:
  1. Device → SMS → SMS gateway → backend → push to mobile
  2. User changes contacts → app → backend → device via OTA or SMS config

## Phase 5: Testing & Certification

1. **Functional Tests**
   * Urban/rural GPS reliability
   * GSM coverage zones (multiple carriers)
   * Battery endurance cycles (30 SOS activations + 1 week standby)

2. **User Trials**
   * 10–20 volunteers in Tunis, Sfax, Kébili
   * Collect feedback on ergonomics, false triggers, UI clarity

3. **Regulatory Compliance**
   * Prepare technical dossier: schematics, RF measurements
   * Submit to ATTI for GSM module certification (use pre-certified SIM800L to speed process)

4. **Safety & EMI/EMC**
   * Ensure enclosure grounding, ferrite beads installed
   * Basic CE-like tests (radiated emissions, immunity to electrostatic discharge)

## Phase 6: Pilot Deployment

1. **Small-Scale Rollout**
   * Produce 50–100 units
   * Partner with an NGO (e.g. UN Women Tunisia) for subsidized distribution

2. **Training & Documentation**
   * Quick-start guide (Arabic/French)
   * Video demo: how to charge, configure contacts, test fake-call

3. **Support Channels**
   * WhatsApp hotline or simple call center
   * Feedback form embedded in the app

## Phase 7: Mass Production & Go-to-Market

1. **DFM Optimization**
   * Review PCB for panelization
   * Switch to SMT assembly house in Tunisia or abroad

2. **Cost Reduction**
   * Negotiate bulk pricing for LiPo, TP4056, buttons
   * Consider contract manufacturing in Shenzhen / local EMS

3. **GO-TO-MARKET**
   * Partner with telecoms for subsidized SIM plans + volume SMS rates
   * Launch awareness campaign: radio spots, social media, community centers

4. **Post-Launch Support**
   * Warranty repair program
   * Firmware updates via WiFi OTA

## Current Status
- [x] Phase 1: Define & Plan
- [ ] Phase 2: Hardware Prototype
- [ ] Phase 3: Firmware Development
- [ ] Phase 4: Backend & Companion App
- [ ] Phase 5: Testing & Certification
- [ ] Phase 6: Pilot Deployment
- [ ] Phase 7: Mass Production & Go-to-Market
