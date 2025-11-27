# SaveHer - Quick Setup Guide

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Firebase account
- Mapbox account (free tier works)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
cd functions && npm install && cd ..
```

### 2. Firebase Project Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project named "SaveHer"
3. Enable the following services:
   - Authentication (Email/Password)
   - Firestore Database
   - Storage
   - Cloud Functions

### 3. Firebase CLI Setup

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (select Firestore, Functions, Storage)
firebase init
```

### 4. Get Firebase Configuration

1. In Firebase Console, go to Project Settings
2. Scroll to "Your apps" section
3. Click the Web icon (</>)
4. Register app and copy the config

### 5. Create Environment File

Create `.env` file in root directory:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
VITE_MAPBOX_TOKEN=your-mapbox-token
```

### 6. Get Mapbox Token

1. Sign up at [Mapbox](https://account.mapbox.com/)
2. Go to Account > Access tokens
3. Copy default public token
4. Add to `.env` file

### 7. Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules,storage:rules
```

### 8. Deploy Cloud Functions

```bash
firebase deploy --only functions
```

### 9. Configure Cloud Functions (Optional)

For SMS and Police API:

```bash
# Twilio (optional)
firebase functions:config:set twilio.account_sid="ACxxxxx"
firebase functions:config:set twilio.auth_token="your-token"
firebase functions:config:set twilio.phone_number="+1234567890"

# Police API
firebase functions:config:set police.api_url="https://police-hd-safe-api.mock/v1/alert"

# Redeploy after config
firebase deploy --only functions
```

### 10. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Testing

### Test Authentication
1. Open app in browser
2. Click "Sign Up"
3. Create account
4. Login

### Test SOS Trigger
1. Login to app
2. Add emergency contact
3. Enable tracking toggle
4. Shake device or tap 3 times quickly
5. Check Firestore console for new SOS session

### Test on Mobile
1. Build project: `npm run build`
2. Deploy to Vercel or Firebase Hosting
3. Open on mobile device
4. Test shake gesture and tap pattern

## Common Issues

### Location Not Working
- Requires HTTPS (use Vercel or Firebase Hosting)
- Grant location permissions in browser
- Test on real device, not localhost

### Audio Not Recording
- Grant microphone permissions
- Use HTTPS
- Test on real device

### Cloud Functions Not Deploying
- Enable billing in Firebase
- Check Node.js version (18)
- Review function logs: `firebase functions:log`

### PWA Not Installing
- Must be served over HTTPS
- Check browser console for service worker errors
- Verify manifest.json is accessible

## Next Steps

- Deploy to production (see DEPLOYMENT.md)
- Configure Twilio for SMS (optional)
- Set up real Police API endpoint
- Add FCM tokens to contacts for push notifications

