import { AppLayout } from '@/components/shared/AppLayout'
import { useUiStore } from '@/store'

export function HelpPage() {
  const isDarkMode = useUiStore(s => s.isDarkMode)

  return (
    <AppLayout showBack title="Help & Support">
      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-gray-50'} min-h-[calc(100vh-200px)] px-4 sm:px-6 lg:px-8 py-6`}>
        <div className="max-w-3xl mx-auto">
          <div className={`${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-2xl p-6 sm:p-8`}>
            <div className="text-center mb-8">
              <div className="text-5xl mb-4">❓</div>
              <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Help & Support
              </h2>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                Find answers to your questions about CampusFind
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Getting Started
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                  Welcome to CampusFind, the HKBK College Lost & Found Portal. This help section will guide you through using the platform.
                </p>
              </div>

              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Reporting Items
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                  You can report lost or found items using the Report button in the navigation bar.
                </p>
              </div>

              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Finding Items
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                  Browse all reported items in the Search section or use AI-powered matching to find your item.
                </p>
              </div>

              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Contact Support
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                  For more help, contact the administration office or email: lost-found@hkbk.edu
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/10">
              <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'} text-center`}>
                CampusFind v1.0 — HKBK College Lost & Found Portal
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
