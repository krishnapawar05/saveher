// Application constants

export const APP_NAME = 'SaveHer'
export const APP_VERSION = '1.0.0'

// SOS Configuration
export const SHAKE_THRESHOLD = 15
export const TAP_TIMEOUT = 500 // milliseconds
export const TAP_COUNT_FOR_SOS = 3
export const TAP_COUNT_FOR_CANCEL = 3
export const CANCEL_TAP_TIMEOUT = 1000 // milliseconds

// Location Tracking
export const LOCATION_UPDATE_INTERVAL = 8000 // 8 seconds
export const LOCATION_TIMEOUT = 10000 // 10 seconds
export const LOCATION_MAX_AGE = 0

// Audio Recording
export const AUDIO_DURATION = 3 // seconds
export const AUDIO_MIME_TYPE = 'audio/webm;codecs=opus'

// Theme Colors
export const COLORS = {
  primary: '#1E3A8A',
  primaryLight: '#3B82F6',
  accent: '#3B82F6',
  background: '#F8FAFC',
  danger: '#EF4444',
  success: '#10B981'
}

// User Roles
export const ROLES = {
  USER: 'user',
  CONTACT: 'contact',
  ADMIN: 'admin'
}

// SOS Status
export const SOS_STATUS = {
  ACTIVE: 'active',
  RESOLVED: 'resolved'
}

// Trigger Types
export const TRIGGER_TYPES = {
  SHAKE: 'shake',
  TAP: 'tap',
  MANUAL: 'manual'
}

