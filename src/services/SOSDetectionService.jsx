import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { triggerSOS } from './sosService'
import { startLocationTracking, stopLocationTracking } from './locationService'

const SOSDetectionService = () => {
  const { currentUser } = useAuth()
  const [isTracking, setIsTracking] = useState(false)
  const shakeThreshold = 15
  const tapTimeout = 500
  const tapCountRef = useRef(0)
  const lastTapTimeRef = useRef(0)
  const cancelTapCountRef = useRef(0)
  const lastCancelTapTimeRef = useRef(0)
  const isSOSActiveRef = useRef(false)
  const wakeLockRef = useRef(null)

  useEffect(() => {
    if (!currentUser || !isTracking) return

    // Request wake lock to prevent screen sleep
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then(lock => {
        wakeLockRef.current = lock
      }).catch(err => {
        console.log('Wake lock not supported:', err)
      })
    }

    // Shake detection
    let lastAcceleration = { x: 0, y: 0, z: 0 }
    
    const handleDeviceMotion = (event) => {
      if (isSOSActiveRef.current) return

      const acceleration = event.accelerationIncludingGravity || event.acceleration
      if (!acceleration) return

      const deltaX = Math.abs(acceleration.x - lastAcceleration.x)
      const deltaY = Math.abs(acceleration.y - lastAcceleration.y)
      const deltaZ = Math.abs(acceleration.z - lastAcceleration.z)

      const totalDelta = deltaX + deltaY + deltaZ

      if (totalDelta > shakeThreshold) {
        handleSOSTrigger('shake')
      }

      lastAcceleration = { x: acceleration.x, y: acceleration.y, z: acceleration.z }
    }

    // Tap pattern detection (3 quick taps)
    const handleTap = () => {
      if (isSOSActiveRef.current) return

      const now = Date.now()
      if (now - lastTapTimeRef.current < tapTimeout) {
        tapCountRef.current++
      } else {
        tapCountRef.current = 1
      }
      lastTapTimeRef.current = now

      if (tapCountRef.current >= 3) {
        handleSOSTrigger('tap')
        tapCountRef.current = 0
      }
    }

    // Cancel SOS detection (triple tap with longer interval)
    const handleCancelTap = () => {
      if (!isSOSActiveRef.current) return

      const now = Date.now()
      if (now - lastCancelTapTimeRef.current < 1000) {
        cancelTapCountRef.current++
      } else {
        cancelTapCountRef.current = 1
      }
      lastCancelTapTimeRef.current = now

      if (cancelTapCountRef.current >= 3) {
        handleSOSCancel()
        cancelTapCountRef.current = 0
      }
    }

    // Combined tap handler
    const handleTouch = (e) => {
      handleTap()
      handleCancelTap()
    }

    // Request device motion permission
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission()
        .then(response => {
          if (response === 'granted') {
            window.addEventListener('devicemotion', handleDeviceMotion)
          }
        })
        .catch(console.error)
    } else {
      window.addEventListener('devicemotion', handleDeviceMotion)
    }

    // Listen for taps anywhere on screen
    window.addEventListener('touchstart', handleTouch)
    window.addEventListener('click', handleTouch)

    // Start location tracking
    startLocationTracking(currentUser.uid)

    return () => {
      window.removeEventListener('devicemotion', handleDeviceMotion)
      window.removeEventListener('touchstart', handleTouch)
      window.removeEventListener('click', handleTouch)
      stopLocationTracking()
      
      if (wakeLockRef.current) {
        wakeLockRef.current.release()
      }
    }
  }, [currentUser, isTracking])

  const handleSOSTrigger = async (triggerType) => {
    if (isSOSActiveRef.current) return
    
    isSOSActiveRef.current = true
    try {
      await triggerSOS(currentUser.uid, triggerType)
    } catch (error) {
      console.error('SOS trigger failed:', error)
      isSOSActiveRef.current = false
    }
  }

  const handleSOSCancel = async () => {
    try {
      const { cancelSOS } = await import('./sosService')
      await cancelSOS(currentUser.uid)
      isSOSActiveRef.current = false
    } catch (error) {
      console.error('SOS cancel failed:', error)
    }
  }

  // Expose tracking state (can be controlled from Home component)
  useEffect(() => {
    const handleTrackingToggle = (e) => {
      setIsTracking(e.detail.enabled)
    }
    window.addEventListener('toggleTracking', handleTrackingToggle)
    return () => window.removeEventListener('toggleTracking', handleTrackingToggle)
  }, [])

  return null
}

export default SOSDetectionService

