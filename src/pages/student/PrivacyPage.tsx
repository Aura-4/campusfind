import { AppLayout } from '@/components/shared/AppLayout'
import { useUiStore } from '@/store'

export function PrivacyPage() {
  const isDarkMode = useUiStore(s => s.isDarkMode)

  return (
    <AppLayout showBack title="Privacy & Security">
      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-gray-50'} min-h-[calc(100vh-200px)] px-4 sm:px-6 lg:px-8 py-6`}>
        <div className="max-w-3xl mx-auto">
          <div className={`${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-2xl p-6 sm:p-8`}>
            <div className="text-center mb-8">
              <div className="text-5xl mb-4">🔒</div>
              <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Privacy & Security
              </h2>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                Learn how we protect your data
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Data Protection
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                  Your personal information is protected in accordance with HKBK College's data protection policies.
                </p>
              </div>

              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Privacy Policy
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                  We collect only the information necessary to operate the Lost & Found Portal and return items to their owners.
                </p>
              </div>

              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Security Measures
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                  Your account is secured with college authentication. Never share your credentials with anyone.
                </p>
              </div>

              <div>
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  User Rights
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                  You have the right to access, modify, or delete your personal information at any time.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/10">
              <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'} text-center`}>
                For detailed information, contact privacy@hkbk.edu
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
