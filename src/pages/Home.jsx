import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { db } from '../config/firebase'
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import {
  UserPlus,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  Activity,
  ShieldCheck,
  Mic,
} from 'lucide-react'
import { getActiveSOS, triggerSOS } from '../services/sosService'
import { updateSessionId, getCurrentLocation, getApproxLocationFromIP } from '../services/locationService'
import DashboardLayout from '../components/layout/DashboardLayout'
import TimelineFeed from '../components/dashboard/TimelineFeed'

const Home = () => {
  const { currentUser, userData } = useAuth()
  const [isTracking, setIsTracking] = useState(false)
  const [activeSOS, setActiveSOS] = useState(null)
  const [contacts, setContacts] = useState([])
  const [newContact, setNewContact] = useState({ name: '', phone: '', email: '' })
  const [showAddContact, setShowAddContact] = useState(false)
  const [location, setLocation] = useState(null)
  const [triggerLoading, setTriggerLoading] = useState(false)
  const [triggerMessage, setTriggerMessage] = useState(null)

  useEffect(() => {
    if (userData?.contacts) {
      setContacts(userData.contacts)
    }
  }, [userData])

  useEffect(() => {
    if (currentUser) {
      checkActiveSOS()
      const interval = setInterval(checkActiveSOS, 5000)
      return () => clearInterval(interval)
    }
  }, [currentUser])

  useEffect(() => {
    if (isTracking) {
      getLocation()
      const locationInterval = setInterval(getLocation, 10000)
      return () => clearInterval(locationInterval)
    }
  }, [isTracking])

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('toggleTracking', { detail: { enabled: isTracking } }))
  }, [isTracking])

  const checkActiveSOS = async () => {
    if (!currentUser) return
    const sos = await getActiveSOS(currentUser.uid)
    if (sos) {
      setActiveSOS(sos)
      const data = sos.data()
      if (data.latestLocation) {
        setLocation(data.latestLocation)
      }
      updateSessionId(sos.id)
    } else {
      setActiveSOS(null)
    }
  }

  const getLocation = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        error => console.error('Location error:', error)
      )
    }
  }

  const toggleTracking = () => setIsTracking(prev => !prev)

  const handleManualTrigger = async () => {
    if (!currentUser || triggerLoading) return
    setTriggerLoading(true)
    setTriggerMessage(null)

    let currentLocation = null

    try {
      currentLocation = await getCurrentLocation()
    } catch (error) {
      console.warn('Unable to fetch precise location, attempting fallbacks', error)
      if (location) {
        currentLocation = location
      } else {
        currentLocation = await getApproxLocationFromIP()
      }
    }

    try {
      await triggerSOS(currentUser.uid, 'manual-button', currentLocation)
      setTriggerMessage({
        type: 'success',
        text: 'Emergency alert sent. Contacts + police mock API notified.',
      })
      await checkActiveSOS()
    } catch (error) {
      console.error('Manual SOS trigger failed:', error)
      setTriggerMessage({
        type: 'error',
        text: 'Failed to trigger SOS. Please check permissions (location + microphone) and try again.',
      })
    } finally {
      setTriggerLoading(false)
    }
  }

  const addContact = async () => {
    if (!newContact.name || !newContact.phone) return

    const contact = {
      id: Date.now().toString(),
      name: newContact.name,
      phone: newContact.phone,
      email: newContact.email || '',
      relation: newContact.relation || 'Trusted',
      addedAt: new Date(),
    }

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        contacts: arrayUnion(contact),
      })
      setContacts([...contacts, contact])
      setNewContact({ name: '', phone: '', email: '' })
      setShowAddContact(false)
    } catch (error) {
      console.error('Error adding contact:', error)
    }
  }

  const removeContact = async contactId => {
    const contact = contacts.find(c => c.id === contactId)
    if (!contact) return

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        contacts: arrayRemove(contact),
      })
      setContacts(contacts.filter(c => c.id !== contactId))
    } catch (error) {
      console.error('Error removing contact:', error)
    }
  }

  return (
    <DashboardLayout
      title="Personal Safety Console"
      subtitle="Enable tracking to keep gesture listeners, GPS, and audio capture running."
    >
      {activeSOS && (
        <div className="mb-6 bg-red-50 border-2 border-red-500 rounded-xl p-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-10 h-10 text-red-600" />
            <div>
              <p className="text-sm uppercase tracking-wider text-red-500">Emergency Active</p>
              <p className="text-2xl font-bold text-red-800">
                Contacts + Police have been notified
              </p>
              {location && (
                <p className="text-sm text-red-500 mt-1">
                  {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                </p>
              )}
            </div>
          </div>
          <div className="animate-pulse bg-red-500 w-4 h-4 rounded-full" />
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Safety Tracking</h2>
                <p className="text-sm text-slate-500">
                  {isTracking
                    ? 'Shake or triple tap to trigger SOS silently.'
                    : 'Enable to arm SOS gesture detection.'}
                </p>
              </div>
              <button
                onClick={toggleTracking}
                className={`relative inline-flex h-12 w-24 items-center rounded-full transition-colors ${
                  isTracking ? 'bg-primary' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-10 w-10 transform rounded-full bg-white shadow transition-transform ${
                    isTracking ? 'translate-x-12' : 'translate-x-2'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard
                icon={Activity}
                title="Gesture Engine"
                description={
                  isTracking ? 'Listening for shake + tap pattern' : 'Detector paused - enable toggle'
                }
              />
              <StatCard
                icon={ShieldCheck}
                title="Police Relay"
                description={activeSOS ? 'Mock 112 alert queued' : 'Awaiting SOS activation'}
              />
              <StatCard
                icon={Mic}
                title="Audio Snippets"
                description="3–8 second silent clips captured per SOS"
              />
            </div>

            <div className="mt-6 flex flex-col md:flex-row md:items-center md:space-x-4 space-y-3 md:space-y-0">
              <button
                onClick={handleManualTrigger}
                disabled={triggerLoading}
                className="btn-primary flex-1 text-center disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {triggerLoading ? 'Triggering...' : 'Emergency Happened – Send Alert'}
              </button>
              <p className="text-xs text-slate-500 flex-1">
                Prefer manual SOS when gestures are unavailable. This sends SMS + push (with name,
                phone, and live maps link) to all saved contacts instantly.
              </p>
            </div>

            {triggerMessage && (
              <div
                className={`mt-4 text-sm font-medium px-4 py-3 rounded-lg ${
                  triggerMessage.type === 'success'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-600 border border-red-200'
                }`}
              >
                {triggerMessage.text}
              </div>
            )}
          </div>

          <div className="card bg-gradient-to-r from-primary to-primary-light text-white">
            <h3 className="text-lg font-semibold mb-3">Emergency Instructions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-blue-50">
              <p>• Shake vigorously or tap 3 times anywhere to trigger SOS.</p>
              <p>• Triple tap again to cancel and mark yourself safe.</p>
              <p>• Keep Chrome active for background motion access.</p>
              <p>• Audio + GPS are sent to contacts and police mock API.</p>
            </div>
          </div>

          {location && (
            <div className="card flex flex-col md:flex-row items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-wide text-slate-400">Current Location</p>
                <p className="text-2xl font-bold text-slate-900">
                  {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                </p>
                <p className="text-sm text-slate-500">
                  Updated{' '}
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="flex items-center space-x-2 mt-4 md:mt-0">
                <MapPin className="w-5 h-5 text-primary" />
                <p className="text-sm text-slate-500">Streaming to sos_sessions/locations</p>
              </div>
            </div>
          )}

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Live Timeline</h3>
              <p className="text-xs text-slate-400">
                Real-time updates from Firestore events subcollection.
              </p>
            </div>
            <TimelineFeed sessionId={activeSOS?.id} />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">Emergency Contacts</h3>
              <p className="text-sm text-slate-500">People who receive alerts + map links.</p>
            </div>
            <button
              onClick={() => setShowAddContact(!showAddContact)}
              className="btn-primary px-4 py-2 text-sm"
            >
              <UserPlus className="w-4 h-4 inline-block mr-1" />
              {showAddContact ? 'Close' : 'Add'}
            </button>
          </div>

          {showAddContact && (
            <div className="mb-5 space-y-3 bg-slate-50 border border-slate-100 rounded-xl p-4">
              <input
                type="text"
                placeholder="Full name"
                value={newContact.name}
                onChange={e => setNewContact({ ...newContact, name: e.target.value })}
                className="input-field"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={newContact.phone}
                onChange={e => setNewContact({ ...newContact, phone: e.target.value })}
                className="input-field"
              />
              <input
                type="email"
                placeholder="Email (optional)"
                value={newContact.email}
                onChange={e => setNewContact({ ...newContact, email: e.target.value })}
                className="input-field"
              />
              <button onClick={addContact} className="btn-primary w-full text-sm py-2">
                Save contact
              </button>
            </div>
          )}

          <div className="space-y-3">
            {contacts.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-8">
                Add at least one trusted contact to activate notifications.
              </p>
            ) : (
              contacts.map(contact => (
                <div
                  key={contact.id}
                  className="border border-slate-100 rounded-xl p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-800">{contact.name}</p>
                    <div className="text-sm text-slate-500 flex flex-col">
                      <span className="flex items-center space-x-1">
                        <Phone className="w-3 h-3" />
                        <span>{contact.phone}</span>
                      </span>
                      {contact.email && (
                        <span className="flex items-center space-x-1">
                          <Mail className="w-3 h-3" />
                          <span>{contact.email}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => removeContact(contact.id)}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

const StatCard = ({ icon: Icon, title, description }) => (
  <div className="border border-slate-100 rounded-xl p-4">
    <div className="flex items-center space-x-2 text-primary mb-1">
      <Icon className="w-5 h-5" />
      <p className="text-xs uppercase tracking-wider">{title}</p>
    </div>
    <p className="text-sm text-slate-600">{description}</p>
  </div>
)

export default Home

