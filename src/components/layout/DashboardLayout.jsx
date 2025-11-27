import AppHeader from './AppHeader'
import AppFooter from './AppFooter'
import InstallBanner from '../pwa/InstallBanner'

const DashboardLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-[#F4F7FB] flex flex-col">
      <AppHeader />
      <InstallBanner />
      <section className="max-w-7xl w-full mx-auto flex-1 px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-wide text-slate-400">Mission Control</p>
          <h1 className="text-2xl font-bold text-slate-900">{title || 'Live Dashboard'}</h1>
          {subtitle && <p className="text-slate-500 text-sm mt-1">{subtitle}</p>}
        </div>
        {children}
      </section>
      <AppFooter />
    </div>
  )
}

export default DashboardLayout

