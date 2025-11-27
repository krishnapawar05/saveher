import { Link } from 'react-router-dom'
import AppFooter from '../components/layout/AppFooter'
import { Shield, Smartphone, BellRing, Activity } from 'lucide-react'

const features = [
  {
    title: 'Dual SOS Triggers',
    description: 'Shake detection + tap-pattern listener for discreet activation.',
    icon: Activity,
  },
  {
    title: 'Live Evidence Locker',
    description: 'Auto location stream, audio uploads, and police-ready timeline.',
    icon: BellRing,
  },
  {
    title: 'PWA Reliability',
    description: 'Wake lock, offline queueing, sendBeacon fallback, background sync.',
    icon: Smartphone,
  },
]

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-950 text-white">
      <header className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-3 mb-6">
            <Shield className="w-10 h-10 text-accent" />
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">SaveHer</p>
              <p className="text-2xl font-semibold text-white">Silent Guardian Platform</p>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
            Discreet protection with civic-grade reliability.
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mb-8">
            From SOS trigger to police notification in under 3 seconds. SaveHer combines gesture
            detection, live GPS, audio evidence and real-time dashboards for families, friends and
            authorities.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link to="/login" className="btn-primary">
              Launch App
            </Link>
            <Link
              to="/sos-monitor"
              className="btn-secondary bg-transparent border border-white/40 text-white hover:bg-white/10"
            >
              View Detection Hub
            </Link>
          </div>
        </div>
        <div className="bg-white/10 rounded-3xl border border-white/10 p-6 max-w-sm w-full">
          <p className="text-sm uppercase tracking-wider text-slate-300 mb-3">Next-gen stack</p>
          <ul className="space-y-2 text-slate-200 text-sm">
            <li>React + Vite + Tailwind</li>
            <li>Firebase Auth, Firestore, Functions, Storage</li>
            <li>Mapbox Live Maps</li>
            <li>Wake Lock + PWA + Background Sync</li>
            <li>FCM Notifications + Twilio fallback</li>
          </ul>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-12 grid gap-6 md:grid-cols-3">
        {features.map(feature => (
          <div
            key={feature.title}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col space-y-3"
          >
            <feature.icon className="w-10 h-10 text-accent" />
            <h3 className="text-xl font-semibold">{feature.title}</h3>
            <p className="text-slate-300 text-sm">{feature.description}</p>
          </div>
        ))}
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400 mb-4">
          Civic partnership
        </p>
        <h2 className="text-3xl font-semibold mb-4">Hubli–Dharwad Police Integration Ready</h2>
        <p className="text-slate-300 max-w-3xl mx-auto">
          The SOS pipeline ships with a simulated 112 API call plus drop-in support for silent calls
          or SMS triggers to the real control room. Judges can see the entire request-response log in
          the Admin console.
        </p>
      </section>

      <AppFooter />
    </div>
  )
}

export default Landing

