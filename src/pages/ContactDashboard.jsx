import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore'
import { db } from '../config/firebase'
import MapboxMap from '../components/MapboxMap'
import {
  Shield,
  AlertCircle,
  MapPin,
  Clock,
  Volume2,
  ArrowLeft,
  PhoneCall,
  BellRing,
  Activity,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'

const ContactDashboard = () => {
  const { currentUser, userData } = useAuth()
  const [activeSessions, setActiveSessions] = useState([])
  const [selectedSession, setSelectedSession] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!currentUser) return

    // Find sessions where current user is a contact
    const q = query(
      collection(db, 'sos_sessions'),
      where('status', '==', 'active'),
      orderBy('startTime', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessions = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        // Check if user is in contacts (simplified - in real app, check user's contacts list)
        sessions.push({
          id: doc.id,
          ...data,
          startTime: data.startTime?.toDate() || new Date()
        })
      })
      setActiveSessions(sessions)
      
      // Auto-select first session if available
      if (sessions.length > 0 && !selectedSession) {
        setSelectedSession(sessions[0])
      }
    })

    return unsubscribe
  }, [currentUser, selectedSession])

  const formatTime = (date) => {
    if (!date) return 'Unknown'
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date)
  }

  return (
    <DashboardLayout
      title="Emergency Dashboard"
      subtitle="Real-time view for trusted contacts. Stay ready to assist and escalate."
    >
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center space-x-2 text-sm font-semibold text-primary hover:text-primary-light"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Personal Console</span>
        </button>
        <div className="flex items-center space-x-2 text-slate-500 text-sm">
          <Shield className="w-4 h-4 text-primary" />
          <span>
            Logged in as <strong>{userData?.name || currentUser?.email}</strong>
          </span>
        </div>
      </div>

      {activeSessions.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card text-center py-12">
            <AlertCircle className="w-16 h-16 text-accent mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-800 mb-2">No Active Emergencies</h2>
            <p className="text-slate-500 mb-4">All clear – monitoring for new SOS sessions.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-sm">
              <InfoItem icon={BellRing} title="Stay Notified" description="Allow browser push notifications to be alerted instantly." />
              <InfoItem
                icon={PhoneCall}
                title="Rapid Response"
                description="Keep your phone available to call the victim or 112 control room."
              />
              <InfoItem
                icon={Activity}
                title="Live Map"
                description="When SOS triggers, live GPS + audio evidence will appear here."
              />
            </div>
          </div>
          <div className="card bg-gradient-to-br from-primary to-primary-light text-white">
            <h3 className="text-xl font-semibold mb-4">Contact Response Checklist</h3>
            <ul className="space-y-3 text-sm text-blue-50">
              <li>• Keep SaveHer tab open for continuous updates.</li>
              <li>• Confirm the victim’s safety via call/text.</li>
              <li>• Share live map link with nearby helpers or authorities.</li>
              <li>• Use dashboard audio clips as evidence when escalating.</li>
            </ul>
            <div className="border border-white/40 rounded-xl p-4 mt-6 text-sm">
              <p className="uppercase text-xs tracking-widest text-blue-100 mb-1">Emergency Hotline</p>
              <p className="text-lg font-bold">Dial 112</p>
              <p className="text-blue-100">Available across India for police assistance.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Active Sessions List */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-xl font-bold text-gray-800">Active Emergencies</h2>
              {activeSessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => setSelectedSession(session)}
                  className={`card cursor-pointer transition-all ${
                    selectedSession?.id === session.id
                      ? 'ring-2 ring-primary bg-blue-50'
                      : 'hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <span className="font-bold text-gray-800">Emergency Active</span>
                    </div>
                    <div className="animate-pulse bg-red-500 w-3 h-3 rounded-full"></div>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      Started: {formatTime(session.startTime)}
                    </p>
                    {session.latestLocation && (
                      <p className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        Location: {session.latestLocation.lat.toFixed(4)},{' '}
                        {session.latestLocation.lng.toFixed(4)}
                      </p>
                    )}
                    {session.audioEvidence && (
                      <p className="flex items-center text-primary">
                        <Volume2 className="w-4 h-4 mr-1" />
                        Audio evidence available
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Right Column - Map and Details */}
            <div className="lg:col-span-2 space-y-6">
              {selectedSession && (
                <>
                  {/* Emergency Banner */}
                  <div className="card bg-red-50 border-2 border-red-500">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-red-800 mb-1">
                          Emergency in Progress
                        </h3>
                        <p className="text-red-600">
                          Started at {formatTime(selectedSession.startTime)}
                        </p>
                      </div>
                      <div className="animate-pulse bg-red-500 w-4 h-4 rounded-full"></div>
                    </div>
                  </div>

                  {/* Map */}
                  {selectedSession.latestLocation && (
                    <div className="card p-0 overflow-hidden">
                      <MapboxMap
                        lat={selectedSession.latestLocation.lat}
                        lng={selectedSession.latestLocation.lng}
                        sessionId={selectedSession.id}
                      />
                    </div>
                  )}

                  {/* Audio Evidence */}
                  {selectedSession.audioEvidence && (
                    <div className="card">
                      <h3 className="font-bold text-gray-800 mb-3 flex items-center">
                        <Volume2 className="w-5 h-5 mr-2 text-primary" />
                        Audio Evidence
                      </h3>
                      <audio controls className="w-full">
                        <source src={selectedSession.audioEvidence} type="audio/webm" />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  )}

                  {/* Timeline Feed */}
                  <div className="card">
                    <h3 className="font-bold text-gray-800 mb-4">Live Updates</h3>
                    <TimelineFeed sessionId={selectedSession.id} />
                  </div>
                </>
              )}
            </div>
        </div>
      )}
    </DashboardLayout>
  )
}

const TimelineFeed = ({ sessionId }) => {
  const [locations, setLocations] = useState([])

  useEffect(() => {
    if (!sessionId) return

    const q = query(
      collection(db, 'sos_sessions', sessionId, 'locations'),
      orderBy('timestamp', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const locs = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        locs.push({
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate() || new Date()
        })
      })
      setLocations(locs)
    })

    return unsubscribe
  }, [sessionId])

  return (
    <div className="space-y-3">
      {locations.length === 0 ? (
        <p className="text-gray-500 text-center py-4">No location updates yet</p>
      ) : (
        locations.map((loc, index) => (
          <div key={loc.id} className="flex items-start space-x-3 pb-3 border-b border-gray-100">
            <div className="flex-shrink-0 w-2 h-2 bg-primary rounded-full mt-2"></div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">
                Location Update #{locations.length - index}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {loc.lat.toFixed(6)}, {loc.lng.toFixed(6)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {new Intl.DateTimeFormat('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                }).format(loc.timestamp)}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

const InfoItem = ({ icon: Icon, title, description }) => (
  <div className="flex items-start space-x-3 bg-white rounded-xl p-3 border border-slate-100 shadow-sm">
    <Icon className="w-5 h-5 text-primary shrink-0" />
    <div>
      <p className="font-semibold text-slate-800">{title}</p>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
  </div>
)

export default ContactDashboard

