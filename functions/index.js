const functions = require('firebase-functions')
const admin = require('firebase-admin')
const axios = require('axios')

admin.initializeApp()
const db = admin.firestore()

// FCM messaging
const messaging = admin.messaging()

// Twilio configuration (optional - set in Firebase config)
const TWILIO_ACCOUNT_SID = functions.config().twilio?.account_sid || ''
const TWILIO_AUTH_TOKEN = functions.config().twilio?.auth_token || ''
const TWILIO_PHONE_NUMBER = functions.config().twilio?.phone_number || ''

// Police API endpoint (mock or real)
const POLICE_API_URL = functions.config().police?.api_url || 'https://police-hd-safe-api.mock/v1/alert'
const TEXTBELT_API_KEY = functions.config().textbelt?.api_key || 'textbelt'

/**
 * Triggered when a new SOS session is created
 */
exports.onSOSCreated = functions.firestore
  .document('sos_sessions/{sessionId}')
  .onCreate(async (snap, context) => {
    const sessionData = snap.data()
    const sessionId = context.params.sessionId
    const userId = sessionData.userId

    console.log(`SOS created: ${sessionId} for user: ${userId}`)

    try {
      // Get user data
      const userDoc = await db.collection('users').doc(userId).get()
      if (!userDoc.exists) {
        console.error(`User ${userId} not found`)
        return null
      }

      const userData = userDoc.data()
      const contacts = userData.contacts || []

      const latValue = sessionData.latestLocation?.lat
      const lngValue = sessionData.latestLocation?.lng
      const latText = typeof latValue === 'number' ? latValue.toFixed(4) : 'unknown'
      const lngText = typeof lngValue === 'number' ? lngValue.toFixed(4) : 'unknown'

      // Prepare notification payload
      const notification = {
        title: '🚨 Emergency Alert',
        body: `${userData.name || 'User'} has triggered an SOS. Location: ${latText}, ${lngText}`,
        data: {
          sessionId,
          userId,
          type: 'sos_alert',
          lat: typeof latValue === 'number' ? latValue.toString() : '',
          lng: typeof lngValue === 'number' ? lngValue.toString() : ''
        }
      }

      // Send FCM push notifications to all contacts
      const fcmPromises = contacts.map(async (contact) => {
        if (contact.fcmToken) {
          try {
            await messaging.send({
              token: contact.fcmToken,
              notification: notification,
              android: {
                priority: 'high',
                notification: {
                  channelId: 'emergency_alerts',
                  sound: 'default',
                  priority: 'high'
                }
              },
              apns: {
                payload: {
                  aps: {
                    sound: 'default',
                    badge: 1,
                    priority: 10
                  }
                }
              }
            })
            console.log(`FCM sent to contact: ${contact.name}`)
          } catch (error) {
            console.error(`FCM error for ${contact.name}:`, error)
          }
        }
      })

      await Promise.all(fcmPromises)

      let smsSentCount = 0
      const mapLink =
        typeof latValue === 'number' && typeof lngValue === 'number'
          ? `https://maps.google.com/?q=${latValue},${lngValue}`
          : 'Location unavailable'
      const smsMessage = `🚨 SOS ALERT: ${userData.name || 'User'} is in danger. ${
        userData.phone ? `Phone: ${userData.phone}. ` : ''
      }Location: ${mapLink}. Session ID: ${sessionId}`

      // Send SMS via Twilio (if configured)
      // Note: Install twilio package: npm install twilio --save (in functions directory)
      if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
        try {
          const twilio = require('twilio')(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
          const smsPromises = contacts.map(async (contact) => {
            if (contact.phone) {
              try {
                await twilio.messages.create({
                  body: smsMessage,
                  from: TWILIO_PHONE_NUMBER,
                  to: contact.phone
                })
                smsSentCount += 1
                console.log(`SMS sent to: ${contact.phone}`)
              } catch (error) {
                console.error(`SMS error for ${contact.phone}:`, error)
              }
            }
          })
          await Promise.all(smsPromises)
        } catch (twilioError) {
          console.log('Twilio not configured. Install twilio package for SMS support.')
        }
      } else if (TEXTBELT_API_KEY) {
        const smsPromises = contacts.map(async (contact) => {
          if (contact.phone) {
            try {
              const response = await axios.post('https://textbelt.com/text', {
                phone: contact.phone,
                message: smsMessage,
                key: TEXTBELT_API_KEY
              })
              if (response.data?.success) {
                smsSentCount += 1
                console.log(`Textbelt SMS sent to ${contact.phone}`)
              } else {
                console.warn(`Textbelt failed for ${contact.phone}`, response.data)
              }
            } catch (error) {
              console.error(`Textbelt error for ${contact.phone}:`, error.message)
            }
          }
        })
        await Promise.all(smsPromises)
      } else {
        console.log('No SMS provider configured (Twilio/Textbelt). Skipping SMS.')
      }

      // Alert Hubli-Dharwad Police Control Room (112)
      try {
        const policePayload = {
          name: userData.name || 'Unknown',
          phone: userData.phone || '',
          email: userData.email || '',
          lat: sessionData.latestLocation?.lat || 0,
          lng: sessionData.latestLocation?.lng || 0,
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
          sessionId: sessionId,
          triggerType: sessionData.triggerType || 'manual'
        }

        const response = await axios.post(POLICE_API_URL, policePayload, {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        })

        console.log('Police alert sent successfully:', response.status)

        // Update session with police alert status
        await db.collection('sos_sessions').doc(sessionId).update({
          policeAlertSent: true,
          policeAlertTime: admin.firestore.FieldValue.serverTimestamp()
        })
      } catch (policeError) {
        console.error('Police API error:', policeError.message)
        // Continue even if police API fails
      }

      // Log the event
      await db.collection('sos_sessions').doc(sessionId).collection('events').add({
        type: 'notifications_sent',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        contactsNotified: contacts.length,
        fcmSent: contacts.filter(c => c.fcmToken).length,
        smsSent: smsSentCount
      })

      return null
    } catch (error) {
      console.error('Error in onSOSCreated:', error)
      return null
    }
  })

/**
 * Triggered when SOS is cancelled
 */
exports.onSOSCancel = functions.firestore
  .document('sos_sessions/{sessionId}')
  .onUpdate(async (change, context) => {
    const beforeData = change.before.data()
    const afterData = change.after.data()
    const sessionId = context.params.sessionId

    // Check if status changed from active to resolved
    if (beforeData.status === 'active' && afterData.status === 'resolved' && afterData.cancelled) {
      console.log(`SOS cancelled: ${sessionId}`)

      try {
        const userId = afterData.userId
        const userDoc = await db.collection('users').doc(userId).get()
        if (!userDoc.exists) return null

        const userData = userDoc.data()
        const contacts = userData.contacts || []

        // Notify contacts that user is safe
        const notification = {
          title: '✅ User Safe',
          body: `${userData.name || 'User'} has cancelled the emergency. They are safe.`,
          data: {
            sessionId,
            userId,
            type: 'sos_cancelled'
          }
        }

        const fcmPromises = contacts.map(async (contact) => {
          if (contact.fcmToken) {
            try {
              await messaging.send({
                token: contact.fcmToken,
                notification: notification
              })
            } catch (error) {
              console.error(`FCM error for ${contact.name}:`, error)
            }
          }
        })

        await Promise.all(fcmPromises)

        // Log cancellation
        await db.collection('sos_sessions').doc(sessionId).collection('events').add({
          type: 'sos_cancelled',
          timestamp: admin.firestore.FieldValue.serverTimestamp()
        })

        return null
      } catch (error) {
        console.error('Error in onSOSCancel:', error)
        return null
      }
    }

    return null
  })

/**
 * HTTP endpoint for sendBeacon fallback
 */
exports.sosBeacon = functions.https.onRequest(async (req, res) => {
  // Handle CORS
  res.set('Access-Control-Allow-Origin', '*')
  res.set('Access-Control-Allow-Methods', 'POST')
  res.set('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    res.status(204).send('')
    return
  }

  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed')
    return
  }

  try {
    const { sessionId, userId, lat, lng, timestamp } = req.body

    if (!sessionId || !userId) {
      res.status(400).send('Missing required fields')
      return
    }

    // Log beacon data
    await db.collection('sos_beacons').add({
      sessionId,
      userId,
      lat,
      lng,
      timestamp: admin.firestore.Timestamp.fromMillis(timestamp || Date.now()),
      receivedAt: admin.firestore.FieldValue.serverTimestamp()
    })

    res.status(200).send('OK')
  } catch (error) {
    console.error('Beacon error:', error)
    res.status(500).send('Internal Server Error')
  }
})

