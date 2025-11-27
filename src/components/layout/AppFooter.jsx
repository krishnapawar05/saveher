import { Shield, PhoneCall, Mail, ExternalLink } from 'lucide-react'

const footerLinks = [
  { label: 'Privacy', href: '#' },
  { label: 'Terms', href: '#' },
  { label: 'Support', href: '#' },
]

const AppFooter = () => {
  return (
    <footer className="bg-slate-900 text-slate-200 mt-12">
      <div className="max-w-7xl mx-auto px-6 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center space-x-3 mb-3">
            <Shield className="w-6 h-6 text-white" />
            <p className="font-semibold text-white text-lg">SaveHer</p>
          </div>
          <p className="text-sm text-slate-400">
            Built for rapid, discreet rescue coordination. Trusted by students, parents,
            working professionals and civic authorities.
          </p>
        </div>
        <div>
          <p className="text-sm uppercase tracking-wider text-slate-500 mb-3">Need help?</p>
          <div className="space-y-2">
            <p className="flex items-center space-x-2 text-slate-300">
              <PhoneCall className="w-4 h-4" />
              <span>Emergency Hotline: 112</span>
            </p>
            <p className="flex items-center space-x-2 text-slate-300">
              <Mail className="w-4 h-4" />
              <span>support@saveher.app</span>
            </p>
          </div>
        </div>
        <div>
          <p className="text-sm uppercase tracking-wider text-slate-500 mb-3">Resources</p>
          <div className="space-y-2">
            {footerLinks.map(link => (
              <a
                key={link.label}
                className="flex items-center space-x-1 text-slate-300 hover:text-white text-sm"
                href={link.href}
              >
                <span>{link.label}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} SaveHer. All rights reserved.
      </div>
    </footer>
  )
}

export default AppFooter

