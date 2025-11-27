# SaveHer - Women Safety App

A fully functional, production-ready web application for discreet emergency alerts using gesture-based SOS triggers.

## 🚀 Features

- **Gesture-Based SOS**: Shake device or tap 3 times quickly to trigger emergency
- **Real-Time Location Tracking**: GPS tracking with periodic updates every 5-10 seconds
- **Silent Audio Recording**: Automatic 3-8 second audio evidence capture
- **Emergency Alerts**: FCM push notifications and SMS fallback via Twilio
- **Live Map Dashboard**: Real-time tracking with Mapbox integration
- **Police Integration**: Hubli-Dharwad Police Control Room (112) API integration
- **PWA Support**: Installable app with offline capabilities and wake lock
- **Network Reliability**: sendBeacon fallback for low connectivity
- **Secret Cancel**: Triple tap to cancel SOS if safe
- **Admin Dashboard**: Complete evidence management system

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Firebase (Auth, Firestore, Storage, Cloud Functions, FCM)
- **Maps**: Mapbox GL JS
- **PWA**: Vite PWA Plugin
- **Deployment**: Vercel (Frontend) + Firebase (Backend)

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm
- Firebase account and project
- Mapbox account and access token
- (Optional) Twilio account for SMS

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SaveHer
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd functions && npm install && cd ..
   ```

3. **Configure Firebase**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Enable Storage
   - Enable Cloud Functions
   - Copy your Firebase config

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your Firebase and Mapbox credentials

5. **Deploy Firestore Rules**
   ```bash
   firebase deploy --only firestore:rules,storage:rules
   ```

6. **Deploy Cloud Functions**
   ```bash
   cd functions
   firebase deploy --only functions
   cd ..
   ```

7. **Configure Cloud Functions (Optional)**
   ```bash
   firebase functions:config:set twilio.account_sid="your-sid"
   firebase functions:config:set twilio.auth_token="your-token"
   firebase functions:config:set twilio.phone_number="your-number"
   firebase functions:config:set police.api_url="https://police-hd-safe-api.mock/v1/alert"
   ```

8. **Run development server**
   ```bash
   npm run dev
   ```

9. **Build for production**
   ```bash
   npm run build
   ```

## 🚀 Deployment

### Frontend (Vercel)

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Add environment variables in Vercel dashboard

### Backend (Firebase)

1. Deploy functions: `firebase deploy --only functions`
2. Deploy hosting (optional): `firebase deploy --only hosting`

## 📱 Usage

### For Users

1. **Sign Up/Login**: Create an account or login
2. **Add Emergency Contacts**: Add trusted contacts who will receive alerts
3. **Enable Tracking**: Toggle the tracking switch to activate SOS features
4. **Trigger SOS**: 
   - Shake device vigorously, OR
   - Tap screen 3 times quickly
5. **Cancel SOS**: Triple tap (with longer interval) if safe

### For Emergency Contacts

1. Access the Contact Dashboard
2. View active emergencies on live map
3. Listen to audio evidence
4. Track real-time location updates

### For Admins

1. Access Admin Dashboard
2. View all SOS sessions
3. Export data for analysis
4. Manage evidence

## 🔐 Security

- Firebase Authentication required for all operations
- Firestore security rules enforce user-based access
- Storage rules restrict audio access to authorized users
- Cloud Functions handle sensitive operations
- No direct client-side writes to critical collections

## 🎨 Theme

Professional Blue Safety Theme:
- Primary: #1E3A8A (Deep Blue)
- Accent: #3B82F6 (Blue Glow)
- Background: #F8FAFC

## 📋 Firebase Schema

### Collections

- `users/{userId}`: User profiles with contacts
- `sos_sessions/{sessionId}`: Emergency sessions
- `sos_sessions/{sessionId}/locations`: Location history
- `sos_sessions/{sessionId}/audio`: Audio evidence
- `sos_sessions/{sessionId}/events`: Event log

## 🔧 Configuration

### Mapbox

Get your token from [Mapbox](https://account.mapbox.com/access-tokens/) and add to `.env`

### Twilio (Optional)

For SMS functionality:
1. Create Twilio account
2. Get Account SID and Auth Token
3. Configure in Firebase Functions config

### Police API

Update the police API endpoint in Cloud Functions config for real integration.

## 🐛 Troubleshooting

- **Location not working**: Ensure HTTPS (required for geolocation)
- **Audio not recording**: Check browser permissions
- **Shake not detected**: Request device motion permission
- **PWA not installing**: Check manifest.json and service worker

## 📄 License

This project is created for hackathon purposes.

## 🙏 Acknowledgments

Built with React, Firebase, and Mapbox.

