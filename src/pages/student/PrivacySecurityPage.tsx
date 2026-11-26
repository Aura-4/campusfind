/**
 * Privacy & Security Page — Professional, modern design
 * Inspired by Google Account Settings and ChatGPT privacy interfaces
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/components/shared/AppLayout'
import { useUiStore } from '@/store'

export function PrivacySecurityPage() {
  const navigate = useNavigate()
  const isDarkMode = useUiStore(s => s.isDarkMode)
  const [expandedSections, setExpandedSections] = useState<number[]>([0])

  const toggleSection = (idx: number) => {
    setExpandedSections(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    )
  }

  const sections = [
    {
      title: 'Personal Information Privacy',
      description: 'How CampusFind protects your identity',
      points: [
        'Your name, email, and contact number are stored securely and used only for account management and claim communication',
        'Admin and HOD staff can view your information when necessary to process reports and claims',
        'Your personal details are NEVER shared with other students',
        'Only Admin or HOD can contact you — CampusFind forwards messages; direct student-to-student contact is managed by admin',
        'Your department and year group help with organization but are not disclosed without your consent',
      ],
    },
    {
      title: 'Report Privacy',
      description: 'Privacy when reporting lost or found items',
      points: [
        'Your name appears on reports you create (for contact purposes)',
        'Your contact number is hidden from public view — only shown to authorized admin/HOD staff',
        'Your email is not displayed in public reports',
        'If someone is interested in your found item, they submit a claim rather than contacting you directly',
        'Admin facilitates all communication to protect both parties',
        'Do NOT include private information (home address, phone number, passwords) in item descriptions',
      ],
    },
    {
      title: 'Claim & Ownership Proof Privacy',
      description: 'Your ownership verification is kept confidential',
      points: [
        'Ownership proof (photos, serial numbers, descriptions) is intended for Admin/HOD verification only',
        'This information is NOT visible to the item reporter until after verification',
        'Supporting documents you upload are stored securely and accessed only by authorized staff',
        'After verification, collection arrangements are made through admin',
        'Your proof of ownership is kept on record for 90 days then securely deleted',
        'Never provide passwords, banking information, or sensitive IDs as proof',
      ],
    },
    {
      title: 'Account Security',
      description: 'Protecting your CampusFind account',
      points: [
        'Your password is encrypted and never stored in plain text',
        'Use a strong password combining uppercase, lowercase, numbers, and symbols',
        'Never share your login credentials with anyone, including admin staff',
        'Log out when using shared devices (computer labs, library computers)',
        'CampusFind admin will never ask for your password via email or message',
        'If you suspect unauthorized access, change your password immediately and contact admin',
        'Use different passwords on different platforms for security',
      ],
    },
    {
      title: 'Secure Login & Session',
      description: 'How your login is protected',
      points: [
        'CampusFind uses secure HTTPS connections to protect your login information',
        'Your session token is refreshed automatically for security',
        'Inactive sessions expire after 30 minutes for protection',
        'Only one active session per account is supported',
        'Logging in from a new device will sign out your previous session',
        'Clear your browser cookies after using shared computers',
      ],
    },
    {
      title: 'Data & Information Rights',
      description: 'Your rights regarding your data',
      points: [
        'You can request a copy of all data CampusFind has collected about you',
        'You can request deletion of your account and associated data',
        'You can correct any inaccurate personal information by updating your profile',
        'Report data breaches or privacy concerns to CampusFind Admin immediately',
        'Your data is not sold, shared, or used for purposes beyond CampusFind',
        'Data retention: Account data kept as long as your account is active; transaction history kept for 1 year',
      ],
    },
    {
      title: 'Privacy During Item Search',
      description: 'Your search activity is private',
      points: [
        'Your search queries and viewing history are not shared with other students',
        'Admin can see aggregate search statistics but not individual searches',
        'Found items are displayed to all students equally — no targeting or profiling',
        'Your claim submissions are confidential until reviewed by admin',
        'Search results are based on item details, not personal information',
      ],
    },
    {
      title: 'Shared Device Security',
      description: 'Using CampusFind on library/lab computers',
      points: [
        '1. Always log in using your credentials (never use someone else\'s account)',
        '2. Complete your task (search, report, review)',
        '3. Click "Logout" before leaving the device',
        '4. Close the browser tab (do not just minimize)',
        '5. Clear browser cookies: Settings > Privacy > Clear browsing data',
        'If you forget to log out, ask admin to sign you out remotely',
        'Never save your password in browser auto-fill on shared devices',
      ],
    },
    {
      title: 'Phishing & Social Engineering Prevention',
      description: 'How to stay safe from scams',
      points: [
        'CampusFind admin will NEVER ask for your password via email or message',
        'Verify emails: Check the sender address carefully (not just the display name)',
        'Suspicious links: Hover over links to see the actual URL before clicking',
        'Direct communication: Go directly to CampusFind rather than clicking email links',
        'Report suspicious emails to admin immediately',
        'If you receive unexpected payment requests or prize notifications, it\'s likely a scam',
        'CampusFind is completely free; never pay to use the service',
      ],
    },
    {
      title: 'Privacy of Other Students',
      description: 'Respecting others\' privacy on CampusFind',
      points: [
        'Do not share other students\' contact information or personal details',
        'Do not screenshot or publicly post item reports or personal information',
        'During item collection, treat the other person\'s privacy with respect',
        'Do not use CampusFind information for purposes other than the platform',
        'Report any misuse of student information to admin immediately',
        'Understand that your actions reflect on the entire college community',
      ],
    },
    {
      title: 'Support & Concerns',
      description: 'Report privacy or security issues',
      points: [
        '📧 Report privacy concerns: campusfind@college.edu',
        '📞 Contact Admin: Campus Security Office',
        '📍 In-person: Main Building, Room 101',
        '🚨 Urgent security issues: Contact HOD immediately',
        'CampusFind takes all privacy concerns seriously and investigates thoroughly',
        'Your report will be kept confidential',
      ],
    },
  ]

  return (
    <AppLayout showBack title="Privacy & Security">
      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-white'} min-h-screen px-4 sm:px-6 lg:px-8 py-6 sm:py-8`}>
        <div className="max-w-2xl mx-auto">
          {/* Page Header */}
          <div className="mb-8 sm:mb-10">
            <h1 className={`text-2xl sm:text-3xl font-semibold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
              Privacy & Security
            </h1>
            <p className={`text-sm sm:text-base ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Understand how CampusFind protects your data and keeps your account secure.
            </p>
          </div>

          {/* Important Notice */}
          <div className={`mb-8 sm:mb-10 p-4 rounded-lg border ${
            isDarkMode
              ? 'bg-blue-950/30 border-blue-800/50'
              : 'bg-blue-50 border-blue-200'
          }`}>
            <p className={`text-xs sm:text-sm font-medium ${isDarkMode ? 'text-blue-300' : 'text-blue-900'}`}>
              💡 CampusFind is designed with your privacy in mind. As a college platform, some information must be shared with admin/HOD for administrative purposes. Always use common sense when sharing information online.
            </p>
          </div>

          {/* Expandable Sections */}
          <div className="space-y-1">
            {sections.map((section, idx) => (
              <div key={idx}>
                <button
                  onClick={() => toggleSection(idx)}
                  className={`w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-start sm:items-center justify-between text-left transition-colors ${
                    isDarkMode
                      ? 'hover:bg-navy-800/50'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-sm sm:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {section.title}
                    </p>
                    <p className={`text-xs sm:text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-500'} mt-0.5`}>
                      {section.description}
                    </p>
                  </div>
                  <svg
                    className={`w-5 h-5 flex-shrink-0 ml-3 transition-transform ${
                      expandedSections.includes(idx) ? 'rotate-180' : ''
                    } ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </button>

                {/* Expanded Content */}
                {expandedSections.includes(idx) && (
                  <div className={`px-4 sm:px-5 py-3 sm:py-4 ${isDarkMode ? 'bg-navy-800/30' : 'bg-gray-50'}`}>
                    <ul className={`space-y-2.5 text-sm sm:text-base ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {section.points.map((point, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium ${
                            isDarkMode
                              ? 'bg-blue-500/20 text-blue-400'
                              : 'bg-blue-100 text-blue-600'
                          }`}>
                            •
                          </span>
                          <span className="flex-1">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Divider */}
                {idx < sections.length - 1 && (
                  <div className={`${isDarkMode ? 'bg-navy-800/30' : 'bg-gray-100'} h-px`} />
                )}
              </div>
            ))}
          </div>

          {/* Footer CTA */}
          <div className={`mt-8 sm:mt-10 pt-6 sm:pt-8 border-t ${isDarkMode ? 'border-navy-800' : 'border-gray-200'}`}>
            <p className={`text-xs sm:text-sm font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-600'} uppercase tracking-wide mb-4`}>
              More information
            </p>
            <button
              onClick={() => navigate('/student/help')}
              className="text-sm font-medium text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
            >
              View Help & Support →
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
