import { useEffect, useState } from 'react'
import { Download, WifiOff, BatteryCharging } from 'lucide-react'

const InstallBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showBanner, setShowBanner] = useState(false)
  const [isOffline, setIsOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowBanner(true)
    }

    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
    setShowBanner(false)
  }

  if (!showBanner && !isOffline) {
    return null
  }

  return (
    <div className="bg-gradient-to-r from-primary to-primary-light text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center space-x-2">
          {isOffline ? (
            <>
              <WifiOff className="w-4 h-4" />
              <p>You are offline. SOS events will queue and auto-sync when back online.</p>
            </>
          ) : (
            <>
              <BatteryCharging className="w-4 h-4" />
              <p>Install SaveHer as a PWA for always-on monitoring & wake lock support.</p>
            </>
          )}
        </div>

        {!isOffline && deferredPrompt && (
          <button
            onClick={handleInstall}
            className="flex items-center space-x-2 bg-white text-primary px-3 py-1 rounded-full text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>Install App</span>
          </button>
        )}
      </div>
    </div>
  )
}

export default InstallBanner

