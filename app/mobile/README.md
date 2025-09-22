# SOS Key-Fob Mobile App

This is the companion mobile application for the SOS Key-Fob device. It allows users to configure their emergency contacts, view device status, and manage their SOS Key-Fob.

## Features

- Register and manage SOS Key-Fob devices
- Configure emergency contacts (up to 3 contacts)
- View device location and battery status
- Trigger remote fake-call
- Receive notifications for SOS events
- View history of SOS activations

## Technology Stack

- **React Native** with **Expo** for cross-platform mobile development
- **Firebase** for authentication, database, and push notifications
- **React Navigation** for navigation
- **i18next** for internationalization (Arabic, French, English)
- **React Native Maps** for location visualization
- **Axios** for API communication

## Project Structure

```
/src
  /assets        # Images, fonts, etc.
  /components    # Reusable UI components
  /contexts      # React contexts for state management
  /hooks         # Custom React hooks
  /localization  # Translations (Arabic/French/English)
  /navigation    # Navigation configuration
  /screens       # App screens
  /services      # API services, Firebase integration
  App.js         # Main app component
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/sos-keyfob.git
   cd sos-keyfob/app/mobile
   ```

2. Install dependencies:
   ```
   npm install
   # or
   yarn install
   ```

3. Create a Firebase project and configure it:
   - Go to the [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Add Android and iOS apps to your project
   - Download the configuration files and place them in the appropriate locations
   - Enable Authentication, Firestore, and Cloud Messaging

4. Update the Firebase configuration in `src/services/firebase.js`

5. Start the development server:
   ```
   npm start
   # or
   yarn start
   ```

6. Run on a device or emulator:
   ```
   npm run android
   # or
   npm run ios
   ```

## Screens

1. **Authentication**
   - Login
   - Registration
   - OTP Verification

2. **Home**
   - Device status overview
   - Recent SOS alerts

3. **Devices**
   - Device list
   - Device details
   - Add/edit device
   - Emergency contacts management

4. **Location**
   - Current device location
   - Location history

5. **Settings**
   - Language selection
   - Notification preferences
   - Account management

## API Integration

The app communicates with the backend API to:
- Register devices
- Update emergency contacts
- Receive SOS notifications
- Track device status

## Localization

The app supports multiple languages:
- Arabic (primary for Tunisia)
- French
- English

## Security Considerations

- End-to-end encryption for sensitive data
- Secure storage of emergency contact information
- Authentication for all API requests
- Privacy controls for location data

## Building for Production

### Android

1. Configure app.json for Android:
   ```json
   {
     "expo": {
       "android": {
         "package": "com.yourcompany.soskeyfob",
         "versionCode": 1
       }
     }
   }
   ```

2. Build the Android APK:
   ```
   expo build:android -t apk
   ```

3. Or build Android App Bundle:
   ```
   expo build:android -t app-bundle
   ```

### iOS (requires macOS)

1. Configure app.json for iOS:
   ```json
   {
     "expo": {
       "ios": {
         "bundleIdentifier": "com.yourcompany.soskeyfob",
         "buildNumber": "1.0.0"
       }
     }
   }
   ```

2. Build for iOS:
   ```
   expo build:ios
   ```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
