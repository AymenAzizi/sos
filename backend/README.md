# SOS Key-Fob Backend API

This is the backend API for the SOS Key-Fob system. It handles device registration, emergency contact management, SOS event processing, and communication with the mobile app.

## Features

- Device registration and management
- Emergency contact configuration
- SOS event processing and notification
- Device status tracking (location, battery)
- SMS gateway integration for two-way communication
- Push notification service for mobile app alerts

## Technology Stack

- **Node.js** with **Express** for the API server
- **MongoDB** for data storage
- **Twilio** (or local SMPP provider) for SMS gateway
- **Firebase Cloud Messaging** for push notifications
- **JWT** for authentication
- **Docker** for containerization

## Project Structure

```
/src
  /api           # API routes
  /controllers   # Request handlers
  /models        # Database models
  /services      # Business logic
  /middleware    # Express middleware
  /utils         # Utility functions
  /config        # Configuration files
  server.js      # Main entry point
```

## API Endpoints

### Device Management

- `POST /api/devices/register` - Register a new device
- `GET /api/devices/:id` - Get device information
- `PUT /api/devices/:id` - Update device information
- `DELETE /api/devices/:id` - Delete a device

### Emergency Contacts

- `GET /api/devices/:id/contacts` - Get emergency contacts for a device
- `POST /api/devices/:id/contacts` - Add an emergency contact
- `PUT /api/devices/:id/contacts/:contactId` - Update an emergency contact
- `DELETE /api/devices/:id/contacts/:contactId` - Delete an emergency contact

### SOS Events

- `POST /api/sos-events` - Record a new SOS event (from device or SMS gateway)
- `GET /api/sos-events/device/:deviceId` - Get SOS events for a device
- `GET /api/sos-events/:id` - Get details of a specific SOS event

### User Management

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login
- `GET /api/users/me` - Get current user information
- `PUT /api/users/me` - Update user information

## Database Schema

### Device

```javascript
{
  _id: ObjectId,
  deviceId: String,
  name: String,
  owner: { type: ObjectId, ref: 'User' },
  lastLocation: {
    latitude: Number,
    longitude: Number,
    timestamp: Date
  },
  batteryLevel: Number,
  lastSeen: Date,
  emergencyContacts: [
    {
      name: String,
      phoneNumber: String,
      relationship: String,
      priority: Number
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

### SOS Event

```javascript
{
  _id: ObjectId,
  device: { type: ObjectId, ref: 'Device' },
  location: {
    latitude: Number,
    longitude: Number
  },
  timestamp: Date,
  notifiedContacts: [
    {
      contact: {
        name: String,
        phoneNumber: String
      },
      notifiedVia: String, // SMS, Call
      status: String, // Sent, Failed, Received
      timestamp: Date
    }
  ],
  resolved: Boolean,
  resolvedAt: Date
}
```

### User

```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  phoneNumber: String,
  password: String, // Hashed
  devices: [{ type: ObjectId, ref: 'Device' }],
  createdAt: Date,
  updatedAt: Date
}
```

## SMS Gateway Integration

The backend integrates with an SMS gateway (Twilio or local provider) to:
- Receive SOS messages from devices
- Send configuration updates to devices
- Send notifications to emergency contacts

## Deployment

The backend can be deployed using:
- Docker containers
- AWS, GCP, or Heroku
- MongoDB Atlas for database

## Security Considerations

- HTTPS for all API endpoints
- JWT authentication for API access
- Rate limiting to prevent abuse
- Data encryption for sensitive information
- Regular security audits
