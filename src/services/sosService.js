import { collection, addDoc, serverTimestamp, query, where, getDocs, updateDoc, doc } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { httpsCallable } from 'firebase/functions'
import { db, storage, functions } from '../config/firebase'
import { recordAudio } from './audioService'
import { getCurrentLocation } from './locationService'

export const triggerSOS = async (userId, triggerType = 'manual', presetLocation = null) => {
  try {
    // Get current location (optional fallback)
    let location = presetLocation
    if (!location) {
      location = await getCurrentLocation()
    }

    const hasPreciseLocation =
      location && typeof location.lat === 'number' && typeof location.lng === 'number'
    const safeLocation = location || {
      lat: null,
      lng: null,
      accuracy: null,
      timestamp: new Date(),
    }
    
    // Record audio evidence
    let audioUrl = null
    try {
      const audioBlob = await recordAudio(3) // 3 seconds
      if (audioBlob) {
        const audioRef = ref(storage, `sos_audio/${userId}/${Date.now()}.webm`)
        await uploadBytes(audioRef, audioBlob)
        audioUrl = await getDownloadURL(audioRef)
      }
    } catch (audioError) {
      console.error('Audio recording failed:', audioError)
      // Continue even if audio fails
    }

    // Create SOS session
    const sosSession = {
      userId,
      startTime: serverTimestamp(),
      status: 'active',
      triggerType,
      latestLocation: hasPreciseLocation
        ? {
            lat: safeLocation.lat,
            lng: safeLocation.lng,
            timestamp: serverTimestamp()
          }
        : null,
      policeAlertSent: false,
      audioEvidence: audioUrl
    }

    const sessionRef = await addDoc(collection(db, 'sos_sessions'), sosSession)

    // Add initial location
    if (hasPreciseLocation) {
      await addDoc(collection(db, 'sos_sessions', sessionRef.id, 'locations'), {
        lat: safeLocation.lat,
        lng: safeLocation.lng,
        timestamp: serverTimestamp()
      })
    }

    // Trigger cloud function
    try {
      const onSOSCreated = httpsCallable(functions, 'onSOSCreated')
      await onSOSCreated({
        sessionId: sessionRef.id,
        userId,
        location: hasPreciseLocation ? { lat: safeLocation.lat, lng: safeLocation.lng } : null,
        audioUrl
      })
    } catch (cfError) {
      console.error('Cloud function error:', cfError)
      // Continue - local SOS is created
    }

    // Update location tracking with session ID and start tracking
    const { startLocationTracking } = await import('./locationService')
    startLocationTracking(userId, sessionRef.id)

    // Use sendBeacon as fallback for low connectivity
    // Store beacon data locally as fallback (cloud function will be called via normal HTTP)
    if (navigator.sendBeacon) {
      const beaconData = {
        sessionId: sessionRef.id,
        userId,
        lat: hasPreciseLocation ? safeLocation.lat : null,
        lng: hasPreciseLocation ? safeLocation.lng : null,
        timestamp: Date.now()
      }
      // Store in localStorage as backup
      try {
        const pendingBeacons = JSON.parse(localStorage.getItem('pendingBeacons') || '[]')
        pendingBeacons.push(beaconData)
        localStorage.setItem('pendingBeacons', JSON.stringify(pendingBeacons))
        
        // Try to send via beacon to cloud function HTTP endpoint
        // Replace with your actual deployed function URL
        const functionUrl = `https://us-central1-${import.meta.env.VITE_FIREBASE_PROJECT_ID || 'your-project'}.cloudfunctions.net/sosBeacon`
        navigator.sendBeacon(functionUrl, new Blob([JSON.stringify(beaconData)], { type: 'application/json' }))
      } catch (e) {
        console.log('Beacon storage completed locally')
      }
    }

    return sessionRef.id
  } catch (error) {
    console.error('SOS trigger error:', error)
    throw error
  }
}

export const cancelSOS = async (userId) => {
  try {
    // Find active SOS session
    const q = query(
      collection(db, 'sos_sessions'),
      where('userId', '==', userId),
      where('status', '==', 'active')
    )
    
    const querySnapshot = await getDocs(q)
    if (!querySnapshot.empty) {
      const sessionDoc = querySnapshot.docs[0]
      await updateDoc(doc(db, 'sos_sessions', sessionDoc.id), {
        status: 'resolved',
        endTime: serverTimestamp(),
        cancelled: true
      })

      // Trigger cancel cloud function
      try {
        const onSOSCancel = httpsCallable(functions, 'onSOSCancel')
        await onSOSCancel({
          sessionId: sessionDoc.id,
          userId
        })
      } catch (cfError) {
        console.error('Cancel cloud function error:', cfError)
      }
    }
  } catch (error) {
    console.error('SOS cancel error:', error)
    throw error
  }
}

export const getActiveSOS = async (userId) => {
  try {
    const q = query(
      collection(db, 'sos_sessions'),
      where('userId', '==', userId),
      where('status', '==', 'active')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.empty ? null : querySnapshot.docs[0]
  } catch (error) {
    console.error('Get active SOS error:', error)
    return null
  }
}

