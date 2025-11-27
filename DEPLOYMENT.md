# SaveHer - Deployment Guide

## Quick Start Deployment

### 1. Firebase Setup

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create new project: "SaveHer"
   - Enable billing (required for Cloud Functions)

2. **Enable Services**
   ```bash
   # Authentication
   - Go to Authentication > Sign-in method
   - Enable Email/Password

   # Firestore Database
   - Go to Firestore Database
   - Create database in production mode
   - Start in test mode (we'll deploy rules)

   # Storage
   - Go to Storage
   - Get started
   - Start in test mode

   # Cloud Functions
   - Go to Functions
   - Enable Cloud Functions API
   ```

3. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init
   ```

4. **Initialize Firebase**
   ```bash
   # Select:
   - Firestore
   - Functions
   - Storage
   - Hosting (optional)
   ```

### 2. Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules,storage:rules
```

### 3. Deploy Cloud Functions

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

### 4. Configure Cloud Functions

```bash
# Set Twilio config (optional)
firebase functions:config:set twilio.account_sid="ACxxxxx"
firebase functions:config:set twilio.auth_token="your-token"
firebase functions:config:set twilio.phone_number="+1234567890"

# Set Police API URL
firebase functions:config:set police.api_url="https://police-hd-safe-api.mock/v1/alert"

# Redeploy functions after config changes
firebase deploy --only functions
```

### 5. Get Firebase Config

1. Go to Project Settings > General
2. Scroll to "Your apps"
3. Click Web icon (</>)
4. Copy config values

### 6. Frontend Deployment (Vercel)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Build Project**
   ```bash
   npm run build
   ```

3. **Deploy to Vercel**
   ```bash
   vercel
   ```

4. **Set Environment Variables in Vercel Dashboard**
   - Go to Project Settings > Environment Variables
   - Add all variables from `.env.example`

### 7. Mapbox Setup

1. Create account at [Mapbox](https://account.mapbox.com/)
2. Get access token
3. Add to Vercel environment variables: `VITE_MAPBOX_TOKEN`

### 8. Test Deployment

1. **Test Authentication**
   - Sign up new user
   - Login

2. **Test SOS Trigger**
   - Enable tracking
   - Shake device or tap 3 times
   - Check Firestore for new session

3. **Test Cloud Functions**
   - Check Functions logs in Firebase Console
   - Verify FCM notifications sent
   - Check police API call (if configured)

### 9. PWA Installation

1. Open app on mobile device
2. Browser should show "Add to Home Screen" prompt
3. Or manually: Menu > Add to Home Screen

## Environment Variables

### Frontend (.env)
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_MAPBOX_TOKEN=
```

### Firebase Functions Config
```bash
firebase functions:config:get
```

## Troubleshooting

### Cloud Functions Not Working
- Check Firebase billing is enabled
- Verify Node.js version (18)
- Check function logs: `firebase functions:log`

### Location Not Working
- Requires HTTPS (Vercel provides this)
- Check browser permissions
- Test on real device (not localhost)

### PWA Not Installing
- Must be served over HTTPS
- Check manifest.json
- Verify service worker registration

### FCM Not Sending
- Check Firebase Cloud Messaging API is enabled
- Verify FCM tokens are stored in user contacts
- Check browser notification permissions

## Production Checklist

- [ ] Firebase project created and configured
- [ ] Firestore rules deployed
- [ ] Storage rules deployed
- [ ] Cloud Functions deployed
- [ ] Environment variables set in Vercel
- [ ] Mapbox token configured
- [ ] Twilio configured (optional)
- [ ] Police API endpoint configured
- [ ] PWA tested on mobile
- [ ] Location tracking tested
- [ ] SOS trigger tested
- [ ] Emergency contacts tested
- [ ] Admin dashboard tested

