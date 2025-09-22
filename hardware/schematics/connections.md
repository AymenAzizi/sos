# SOS Key-Fob Hardware Connections

## Main Components

1. **ESP32-MINI** - Main microcontroller
2. **SIM800L Mini** - GSM/GPRS module
3. **ATGM336H** - GPS module
4. **TP4056** - LiPo battery charging module
5. **500mAh LiPo Battery** - Power source
6. **Tactile Buttons (2x)** - SOS activation
7. **Vibration Motor** - Haptic feedback

## Pin Connections

### ESP32-MINI Connections

| ESP32 Pin | Connected To | Description |
|-----------|--------------|-------------|
| 3.3V      | ATGM336H VCC, Pull-up resistors | 3.3V power supply |
| GND       | Common GND   | Ground |
| GPIO12    | SOS Button 1 | SOS activation button 1 |
| GPIO14    | SOS Button 2 | SOS activation button 2 |
| GPIO16    | GPS TX       | GPS module data receive |
| GPIO17    | GPS RX       | GPS module data transmit |
| GPIO18    | SIM800L TX   | GSM module data receive |
| GPIO19    | SIM800L RX   | GSM module data transmit |
| GPIO5     | SIM800L RST  | GSM module reset |
| GPIO27    | Vibration Motor | Haptic feedback |
| GPIO34    | Battery Voltage Divider | Battery level monitoring |

### SIM800L Mini Connections

| SIM800L Pin | Connected To | Description |
|-------------|--------------|-------------|
| VCC         | 4.0V from Step-up | Power supply (3.7-4.2V) |
| GND         | Common GND   | Ground |
| RXD         | ESP32 GPIO19 | Data receive |
| TXD         | ESP32 GPIO18 | Data transmit |
| RST         | ESP32 GPIO5  | Reset |

### ATGM336H GPS Module Connections

| GPS Pin    | Connected To | Description |
|------------|--------------|-------------|
| VCC        | ESP32 3.3V   | Power supply |
| GND        | Common GND   | Ground |
| TXD        | ESP32 GPIO16 | Data transmit |
| RXD        | ESP32 GPIO17 | Data receive |

### TP4056 Charging Module Connections

| TP4056 Pin | Connected To | Description |
|------------|--------------|-------------|
| IN+        | USB-C 5V     | Input power positive |
| IN-        | USB-C GND    | Input power negative |
| OUT+       | Battery+, MT3608 IN+ | Output to battery positive |
| OUT-       | Battery-, Common GND | Output to battery negative |

### MT3608 Step-up Converter Connections

| MT3608 Pin | Connected To | Description |
|------------|--------------|-------------|
| IN+        | TP4056 OUT+  | Input from battery positive |
| IN-        | Common GND   | Input negative |
| OUT+       | SIM800L VCC  | Output to SIM800L (4.0V) |
| OUT-       | Common GND   | Output negative |

### Buttons and Other Components

| Component | Connected To | Description |
|-----------|--------------|-------------|
| SOS Button 1 | ESP32 GPIO12, 3.3V via 10k resistor | Pull-up configuration |
| SOS Button 2 | ESP32 GPIO14, 3.3V via 10k resistor | Pull-up configuration |
| Vibration Motor | ESP32 GPIO27 via transistor, GND | Haptic feedback |
| Battery Voltage Divider | Battery+, GND, ESP32 GPIO34 | For monitoring battery level |

## Power Management

The system uses a 500mAh LiPo battery (3.7V) with the following power management strategy:

1. **TP4056** charges the LiPo battery from USB-C input
2. **MT3608** boosts the battery voltage to 4.0V for the SIM800L module
3. **ESP32** and **ATGM336H** are powered directly from the 3.3V regulator on the ESP32 board

## Notes on Signal Interference

To minimize interference between the GSM and GPS modules:

1. Place ferrite beads on the power lines of both modules
2. Position the GPS and GSM antennas as far apart as possible
3. Use ground planes to isolate the RF sections
4. Add decoupling capacitors (100nF) close to the power pins of each module

## PCB Layout Recommendations

1. Keep the GPS antenna area clear of other components and ground planes
2. Ensure the GSM antenna has adequate clearance from other components
3. Route sensitive signal traces away from high-current paths
4. Use a 4-layer PCB if possible, with dedicated power and ground planes
5. Keep the vibration motor physically isolated from sensitive components

## Enclosure Considerations

1. Design a compact, key-fob sized enclosure (approximately 50mm x 30mm x 15mm)
2. Include recessed areas for the buttons to prevent accidental activation
3. Add a small opening for the USB-C charging port
4. Ensure the GPS antenna has a clear view of the sky (avoid metal shielding above it)
5. Design for water resistance with appropriate seals
