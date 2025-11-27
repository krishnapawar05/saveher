import { Shield, Map, Bell, Menu } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/contact-dashboard', label: 'Contact View' },
  { to: '/admin', label: 'Admin', adminOnly: true },
  { to: '/sos-monitor', label: 'Detection Hub' },
]

const AppHeader = () => {
  const { currentUser, userData, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleNavigate = (path) => {
    setMenuOpen(false)
    if (location.pathname !== path) {
      navigate(path)
    }
  }

  return (
    <header className="bg-white/90 backdrop-blur border-b border-slate-100 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Shield className="w-8 h-8 text-primary" />
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">SaveHer</p>
            <p className="font-semibold text-slate-800">Rapid Response Network</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center space-x-6">
          {navLinks
            .filter(link => !(link.adminOnly && userData?.role !== 'admin'))
            .map(link => {
              const isActive = location.pathname === link.to
              return (
                <button
                  key={link.to}
                  onClick={() => handleNavigate(link.to)}
                  className={`text-sm font-medium transition-colors ${
                    isActive ? 'text-primary' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </button>
              )
            })}
        </nav>

        <div className="flex items-center space-x-3">
          <button className="p-2 rounded-full border border-slate-200 hover:bg-slate-50">
            <Bell className="w-5 h-5 text-slate-500" />
          </button>
          <button className="p-2 rounded-full border border-slate-200 hover:bg-slate-50 hidden md:block">
            <Map className="w-5 h-5 text-slate-500" />
          </button>
          <div className="hidden md:flex items-center space-x-2">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                {userData?.name || currentUser?.email}
              </p>
              <p className="text-xs text-slate-400 capitalize">{userData?.role || 'user'}</p>
            </div>
            <button
              onClick={signOut}
              className="text-xs font-semibold text-primary hover:text-primary-light"
            >
              Logout
            </button>
          </div>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg border border-slate-200"
          >
            <Menu className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white">
          <div className="px-4 py-3 space-y-3">
            {navLinks
              .filter(link => !(link.adminOnly && userData?.role !== 'admin'))
              .map(link => {
                const isActive = location.pathname === link.to
                return (
                  <button
                    key={link.to}
                    onClick={() => handleNavigate(link.to)}
                    className={`block text-left text-sm font-medium w-full ${
                      isActive ? 'text-primary' : 'text-slate-600'
                    }`}
                  >
                    {link.label}
                  </button>
                )
              })}
            <button
              onClick={signOut}
              className="w-full text-left text-sm font-semibold text-primary pt-2 border-t border-slate-100"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  )
}

export default AppHeader

