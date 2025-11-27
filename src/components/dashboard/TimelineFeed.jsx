import { useEffect, useState } from 'react'
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '../../config/firebase'
import { Clock } from 'lucide-react'

const TimelineFeed = ({ sessionId }) => {
  const [events, setEvents] = useState([])

  useEffect(() => {
    if (!sessionId) return

    const eventsRef = collection(db, 'sos_sessions', sessionId, 'events')
    const q = query(eventsRef, orderBy('timestamp', 'desc'))
    const unsubscribe = onSnapshot(q, snapshot => {
      const next = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate() || new Date(),
      }))
      setEvents(next)
    })
    return unsubscribe
  }, [sessionId])

  if (!sessionId) {
    return (
      <div className="text-center text-slate-400 text-sm py-6">
        No SOS active right now. Trigger to create a timeline.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {events.length === 0 ? (
        <div className="text-center text-slate-400 text-sm py-6">Awaiting events…</div>
      ) : (
        events.map(event => (
          <div key={event.id} className="flex items-start space-x-3">
            <span className="w-2 h-2 bg-primary rounded-full mt-2"></span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800">{event.type}</p>
              {event.meta?.message && (
                <p className="text-xs text-slate-500">{event.meta.message}</p>
              )}
              <div className="flex items-center text-xs text-slate-400 mt-1">
                <Clock className="w-3 h-3 mr-1" />
                {new Intl.DateTimeFormat('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                }).format(event.timestamp)}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default TimelineFeed

