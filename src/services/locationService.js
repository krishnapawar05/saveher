import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../config/firebase'

let locationInterval = null
let currentSessionId = null
let userId = null

export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date()
        })
      },
      (error) => {
        reject(error)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    )
  })
}

export const getApproxLocationFromIP = async () => {
  try {
    const response = await fetch('https://ipapi.co/json/')
    if (!response.ok) {
      throw new Error('IP lookup failed')
    }
    const data = await response.json()
    if (data && data.latitude && data.longitude) {
      return {
        lat: data.latitude,
        lng: data.longitude,
        accuracy: data.postal ? 5000 : 10000,
        timestamp: new Date(),
        source: 'ip'
      }
    }
  } catch (error) {
    console.error('Approx location lookup failed:', error)
  }
  return null
}

export const startLocationTracking = async (userUid, sessionId = null) => {
  userId = userUid
  currentSessionId = sessionId

  // Get initial location
  try {
    const location = await getCurrentLocation()
    if (currentSessionId) {
      await addDoc(
        collection(db, 'sos_sessions', currentSessionId, 'locations'),
        {
          lat: location.lat,
          lng: location.lng,
          timestamp: serverTimestamp()
        }
      )
    }
  } catch (error) {
    console.error('Initial location error:', error)
  }

  // Set up periodic updates every 5-10 seconds
  locationInterval = setInterval(async () => {
    try {
      const location = await getCurrentLocation()
      
      if (currentSessionId) {
        await addDoc(
          collection(db, 'sos_sessions', currentSessionId, 'locations'),
          {
            lat: location.lat,
            lng: location.lng,
            timestamp: serverTimestamp()
          }
        )

        // Update latest location in session
        const { doc, updateDoc } = await import('firebase/firestore')
        await updateDoc(doc(db, 'sos_sessions', currentSessionId), {
          latestLocation: {
            lat: location.lat,
            lng: location.lng,
            timestamp: serverTimestamp()
          }
        })
      }
    } catch (error) {
      console.error('Location update error:', error)
    }
  }, 8000) // Update every 8 seconds
}

export const stopLocationTracking = () => {
  if (locationInterval) {
    clearInterval(locationInterval)
    locationInterval = null
  }
  currentSessionId = null
  userId = null
}

export const updateSessionId = (sessionId) => {
  currentSessionId = sessionId
}

