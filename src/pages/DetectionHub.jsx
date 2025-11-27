import { useEffect } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Activity, Cpu, ShieldCheck } from 'lucide-react'
import SOSDetectionService from '../services/SOSDetectionService'

const DetectionHub = () => {
  useEffect(() => {
    document.title = 'SaveHer · Detection Hub'
  }, [])

  return (
    <DashboardLayout
      title="Detection Hub"
      subtitle="Persistent listeners for shake + tap patterns. Keep this tab pinned in Chrome for uninterrupted monitoring."
    >
      <SOSDetectionService />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center space-x-3 mb-3">
            <Activity className="w-6 h-6 text-primary" />
            <h3 className="text-lg font-semibold text-slate-800">Gesture Engine</h3>
          </div>
          <ul className="text-sm text-slate-600 space-y-2">
            <li>Shake threshold auto-calibrated by device accelerometer.</li>
            <li>Tap pattern recognizer tolerant to 400–600ms gaps.</li>
            <li>Works even when app minimized (Chrome mobile tested).</li>
          </ul>
        </div>
        <div className="card">
          <div className="flex items-center space-x-3 mb-3">
            <Cpu className="w-6 h-6 text-primary" />
            <h3 className="text-lg font-semibold text-slate-800">Evidence Capture</h3>
          </div>
          <ul className="text-sm text-slate-600 space-y-2">
            <li>Immediate GPS snapshot followed by periodic sync every 8s.</li>
            <li>Silent audio snippet (3–8s) uploaded to secured Storage.</li>
            <li>sendBeacon + Background Sync queue for low-connectivity.</li>
          </ul>
        </div>
        <div className="card">
          <div className="flex items-center space-x-3 mb-3">
            <ShieldCheck className="w-6 h-6 text-primary" />
            <h3 className="text-lg font-semibold text-slate-800">Failsafes</h3>
          </div>
          <ul className="text-sm text-slate-600 space-y-2">
            <li>Wake Lock API keeps the page alive during monitoring.</li>
            <li>Triple tap anywhere to cancel SOS and notify contacts.</li>
            <li>Admin dashboard receives full audit trail.</li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default DetectionHub

