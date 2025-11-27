## SaveHer v2 – Architectural Plan

This document captures the upgraded system design that satisfies the full PRD.

### 1. Application Layers

1. **Presentation** (`src/pages`, `src/layouts`, `src/components`)
   - `LandingPage` – marketing + onboarding + install CTA.
   - `UserDashboard` – combined safety controls, SOS state, contact mgmt.
   - `DetectionHub` (hidden route) – keeps gesture listeners isolated.
   - `ContactDashboard` – live map, feed, audio viewer.
   - `AdminConsole` – evidence table, exports, police hand-off logs.
   - `Header`, `Footer`, `MobileNav`, `StatusPill`, `TimelineList`, `AudioCard`.

2. **Feature Modules** (`src/features/*`)
   - `auth` – context + hooks.
   - `sos` – trigger service, cancellation, session aggregation.
   - `location` – GPS streams, Firestore writes, beacon fallback.
   - `audio` – recorder worker, silence detection, upload queue.
   - `notifications` – FCM token capture, background sync, contact opt-in.
   - `police` – direct 112 integration options.
   - `pwa` – manifest hooks, install prompt, wake lock, offline banners.

3. **Data Layer**
   - Firebase client SDK for reads (strictly via service helpers).
   - Firestore collections mirrored from PRD.
   - Indexed access patterns for dashboards.

4. **Cloud Functions** (`functions/`)
   - `onSOSCreated` – notify contacts, Twilio SMS, police API ping.
   - `onLocationUpdated` – stream location to contacts (FCM data message) & log.
   - `onSOSCancel` – notify resolution, update dashboards.
   - `sosBeacon` – HTTPS endpoint for low-data sendBeacon fallback.

### 2. Folder Structure (client)

```
src/
  app/
    routes.jsx
    layout.jsx
  layouts/
    DashboardLayout.jsx
    PublicLayout.jsx
  components/
    navigation/
    cards/
    map/
  features/
    auth/
    sos/
    contacts/
    pwa/
    analytics/
  hooks/
    useGestureDetection.js
    useTapPattern.js
    useWakeLock.js
    useInstallPrompt.js
  services/
    firebase/
    sosService.js
    locationService.js
    audioService.js
    notificationService.js
    policeService.js
  utils/
    constants.js
    formatters.js
    permissions.js
```

### 3. Firestore Models

#### `users/{userId}`
```json
{
  "name": "Aditi Rao",
  "email": "aditi@domain.com",
  "phone": "+91...",
  "role": "user|contact|admin",
  "contacts": [
    { "contactId": "uuid", "name": "", "phone": "", "email": "", "fcmToken": "", "relation": "Sister" }
  ],
  "fcmTokens": ["deviceToken1", "deviceToken2"],
  "createdAt": Timestamp,
  "lastLogin": Timestamp
}
```

#### `sos_sessions/{sessionId}`
```json
{
  "userId": "uid",
  "status": "active|resolved",
  "triggerType": "shake|tap|manual",
  "startTime": Timestamp,
  "endTime": Timestamp|null,
  "cancelled": false,
  "latestLocation": { "lat": 12.9, "lng": 77.6, "timestamp": Timestamp },
  "audioEvidence": [
    { "url": "...", "duration": 5, "createdAt": Timestamp }
  ],
  "policeAlertSent": true,
  "timeline": [
    { "type": "SOS_TRIGGERED", "timestamp": Timestamp, "meta": {} }
  ]
}
```

#### Subcollections
- `locations` – chronologically indexed.
- `events` – timeline feed for dashboards.
- `audio` – each clip metadata.

### 4. Security Rules (high level)

1. Users read/write own profile; contacts read limited projection.
2. `sos_sessions` write-only via Cloud Functions (client uses callable).
3. Contacts/admins granted read if included in `contacts` array or role admin.
4. Storage `sos_audio/{userId}` accessible to owner, contacts, admin.

### 5. PWA & Reliability Strategy

- `vite-plugin-pwa` with manifest + service worker notifications.
- Wake Lock + Background Sync registration.
- `navigator.sendBeacon` to `sosBeacon` plus IndexedDB queue for offline flush.
- Custom offline toast + retry button.

### 6. Outstanding Work Items

1. Build new routes/layout scaffolding.
2. Implement feature modules and shared hooks.
3. Replace placeholder security rules with robust rule-set.
4. Complete Cloud Function suite and Twilio/police integrations.
5. Polish UI theme, header/footer, responsive states, and admin tooling.

This plan drives the remaining implementation tasks.


