import { useState, useEffect } from 'react'
import { collection, query, orderBy, onSnapshot, getDocs } from 'firebase/firestore'
import { db } from '../config/firebase'
import { Shield, AlertCircle, Download, Calendar, MapPin } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

const AdminDashboard = () => {
  const [sosSessions, setSosSessions] = useState([])
  const [selectedSession, setSelectedSession] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const q = query(
      collection(db, 'sos_sessions'),
      orderBy('startTime', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessions = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        sessions.push({
          id: doc.id,
          ...data,
          startTime: data.startTime?.toDate() || new Date(),
          endTime: data.endTime?.toDate() || null
        })
      })
      setSosSessions(sessions)
    })

    return unsubscribe
  }, [])

  const exportData = async () => {
    const allSessions = await getDocs(collection(db, 'sos_sessions'))
    const data = []
    allSessions.forEach((doc) => {
      data.push({ id: doc.id, ...doc.data() })
    })

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sos-sessions-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const formatDate = (date) => {
    if (!date) return 'N/A'
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate('/')}
                className="text-gray-600 hover:text-primary"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <Shield className="w-8 h-8 text-primary" />
              <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
            </div>
            <button onClick={exportData} className="btn-primary flex items-center space-x-2">
              <Download className="w-5 h-5" />
              <span>Export Data</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">All SOS Sessions</h2>
          <p className="text-gray-600">Total: {sosSessions.length} sessions</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sessions List */}
          <div className="lg:col-span-2 space-y-4">
            {sosSessions.length === 0 ? (
              <div className="card text-center py-12">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No SOS sessions found</p>
              </div>
            ) : (
              sosSessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => setSelectedSession(session)}
                  className={`card cursor-pointer transition-all ${
                    selectedSession?.id === session.id
                      ? 'ring-2 ring-primary bg-blue-50'
                      : 'hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          session.status === 'active' ? 'bg-red-500 animate-pulse' : 'bg-green-500'
                        }`}
                      ></div>
                      <span className="font-bold text-gray-800">
                        {session.status === 'active' ? 'Active' : 'Resolved'}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {session.triggerType || 'manual'}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      Started: {formatDate(session.startTime)}
                    </div>
                    {session.endTime && (
                      <div className="flex items-center text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        Ended: {formatDate(session.endTime)}
                      </div>
                    )}
                    {session.latestLocation && (
                      <div className="flex items-center text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        {session.latestLocation.lat.toFixed(4)},{' '}
                        {session.latestLocation.lng.toFixed(4)}
                      </div>
                    )}
                    {session.policeAlertSent && (
                      <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                        Police Alerted
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Session Details */}
          <div className="lg:col-span-1">
            {selectedSession ? (
              <div className="card sticky top-4">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Session Details</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-semibold text-gray-600">Status:</span>
                    <span
                      className={`ml-2 px-2 py-1 rounded ${
                        selectedSession.status === 'active'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {selectedSession.status}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Trigger Type:</span>
                    <span className="ml-2">{selectedSession.triggerType || 'manual'}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Started:</span>
                    <span className="ml-2">{formatDate(selectedSession.startTime)}</span>
                  </div>
                  {selectedSession.endTime && (
                    <div>
                      <span className="font-semibold text-gray-600">Ended:</span>
                      <span className="ml-2">{formatDate(selectedSession.endTime)}</span>
                    </div>
                  )}
                  {selectedSession.latestLocation && (
                    <div>
                      <span className="font-semibold text-gray-600">Location:</span>
                      <p className="mt-1 text-gray-500">
                        Lat: {selectedSession.latestLocation.lat.toFixed(6)}
                      </p>
                      <p className="text-gray-500">
                        Lng: {selectedSession.latestLocation.lng.toFixed(6)}
                      </p>
                    </div>
                  )}
                  {selectedSession.audioEvidence && (
                    <div>
                      <span className="font-semibold text-gray-600">Audio Evidence:</span>
                      <audio controls className="w-full mt-2">
                        <source src={selectedSession.audioEvidence} type="audio/webm" />
                      </audio>
                    </div>
                  )}
                  {selectedSession.policeAlertSent && (
                    <div className="bg-blue-50 border border-blue-200 rounded p-2">
                      <span className="font-semibold text-blue-800">Police Alert Sent</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="card text-center py-8 text-gray-500">
                Select a session to view details
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard

