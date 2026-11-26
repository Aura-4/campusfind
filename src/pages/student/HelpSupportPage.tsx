/**
 * Help & Support Page — Professional, modern design
 * Inspired by Google Account Settings and ChatGPT privacy interfaces
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/components/shared/AppLayout'
import { useUiStore } from '@/store'

export function HelpSupportPage() {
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
      title: 'Getting Started',
      icon: '→',
      content: [
        'CampusFind is a college Lost & Found portal where students report lost and found items on campus.',
        'Use the platform to search for your lost belongings or report items you\'ve found.',
        'All reports are reviewed by admin staff before display to maintain security and accuracy.',
      ],
    },
    {
      title: 'How to Report a Lost Item',
      icon: '→',
      content: [
        '1. Click "Report Lost Item" or navigate to the report section',
        '2. Fill in the item details: name, category, location, date lost',
        '3. Add photos from your camera or gallery (optional but helpful)',
        '4. Write a detailed description including color, brand, distinguishing marks',
        '5. Submit the report — admin will review and display it within 24 hours',
        '6. You\'ll receive notifications when potential matches are found',
      ],
    },
    {
      title: 'How to Report a Found Item',
      icon: '→',
      content: [
        '1. Click "Report Found Item" on the home page',
        '2. Provide details about what you found: name, category, location',
        '3. Specify where and when you found the item',
        '4. Add photos of the item (highly recommended)',
        '5. Include a collection point (usually Campus Security Office)',
        '6. Submit — admin reviews and publishes your report',
      ],
    },
    {
      title: 'How to Search for Lost Items',
      icon: '→',
      content: [
        'Use "Find My Item" to search for your lost belongings:',
        '1. Describe what you lost in detail — be specific about color, brand, and unique features',
        '2. Click "Text Search" to find similar found items (works immediately)',
        '3. Review results showing potential matches with relevance percentages',
        '4. Click on any result to see full details, photos, and contact information',
        '5. If the item matches yours, submit a claim with proof of ownership',
      ],
    },
    {
      title: 'Understanding Search Results',
      icon: '→',
      content: [
        '• Match Percentage: Shows how closely an item matches your description (higher = better)',
        '• Matched Fields: Shows which item details matched your search (title, description, etc.)',
        '• Text Search: Available immediately, searches through existing reported items',
        '• AI Search: Coming soon - will use advanced matching when backend is ready',
        'Better descriptions lead to more accurate search results',
      ],
    },
    {
      title: 'How to Submit a Claim',
      icon: '→',
      content: [
        'If you find a matching item, submit a claim:',
        '1. Click "Claim this Item" on the item detail page',
        '2. Describe how you can prove ownership (describe the item in detail, serial number, etc.)',
        '3. Optionally upload proof photos (receipt, ID, photo with item, etc.)',
        '4. Submit — admin and item reporter will review your claim',
        '5. For approved claims, admin will instruct collection arrangements',
      ],
    },
    {
      title: 'Ownership Verification Process',
      icon: '→',
      content: [
        '1. You submit a claim with ownership proof',
        '2. Admin or HOD reviews your claim and the item reporter\'s report',
        '3. Admin contacts you if more information is needed',
        '4. If verified: Your claim is Approved, and admin arranges collection',
        '5. Collection happens at the designated location with admin/reporter present',
        'Never collect items directly from other students without admin verification',
      ],
    },
    {
      title: 'After Your Claim is Approved',
      icon: '→',
      content: [
        'Your claim status changes to "Approved"',
        'Admin will send you collection instructions with:',
        '• Date and time for collection',
        '• Collection location (usually Campus Security Office or HOD Office)',
        '• Items to bring (ID, proof of ownership if needed)',
        'Contact CampusFind Admin or HOD if you don\'t receive instructions within 24 hours',
        'Please collect within the specified timeframe to free up space for others',
      ],
    },
    {
      title: 'Privacy & Security',
      icon: '→',
      content: [
        '• Your personal contact details are NOT shared with other students',
        '• Only admin/HOD can contact you regarding claims',
        '• Ownership proof is intended for admin verification only',
        '• Do NOT share private information in item descriptions',
        '• If you feel unsafe during collection, request admin presence',
      ],
    },
    {
      title: 'Common Questions',
      icon: '→',
      content: [
        'Q: How long does admin take to review my report?',
        'A: Usually within 24 hours. Check your notifications for updates.',
        '',
        'Q: What if no one claims my found item after 30 days?',
        'A: Contact CampusFind Admin about disposition options.',
        '',
        'Q: Can I edit my report after submitting?',
        'A: Contact CampusFind Admin with changes needed.',
        '',
        'Q: Is there a reward system for returning items?',
        'A: Rewards are arranged directly between students; CampusFind is neutral.',
      ],
    },
    {
      title: 'Need Further Help?',
      icon: '→',
      content: [
        '📧 Email: campusfind@college.edu',
        '📞 Contact: Campus Security Office or HOD Office',
        '📍 Location: Main Building, Room 101',
        '⏰ Hours: Monday-Friday, 9 AM - 5 PM',
        'Report issues, suggest improvements, or ask questions anytime',
      ],
    },
  ]

  return (
    <AppLayout showBack title="Help & Support">
      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-white'} min-h-screen px-4 sm:px-6 lg:px-8 py-6 sm:py-8`}>
        <div className="max-w-2xl mx-auto">
          {/* Page Header */}
          <div className="mb-8 sm:mb-10">
            <h1 className={`text-2xl sm:text-3xl font-semibold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
              Help & Support
            </h1>
            <p className={`text-sm sm:text-base ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Learn how to use CampusFind to report, search, and claim items on campus.
            </p>
          </div>

          {/* Expandable Sections */}
          <div className="space-y-1">
            {sections.map((section, idx) => (
              <div key={idx}>
                <button
                  onClick={() => toggleSection(idx)}
                  className={`w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between text-left transition-colors ${
                    isDarkMode
                      ? 'hover:bg-navy-800/50'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <span className={`font-medium text-sm sm:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {section.title}
                  </span>
                  <svg
                    className={`w-5 h-5 flex-shrink-0 transition-transform ${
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
                    <div className={`space-y-3 text-sm sm:text-base leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {section.content.map((line, i) => (
                        line.trim() === '' ? (
                          <div key={i} className="h-2" />
                        ) : (
                          <p key={i}>{line}</p>
                        )
                      ))}
                    </div>
                  </div>
                )}

                {/* Divider */}
                {idx < sections.length - 1 && (
                  <div className={`${isDarkMode ? 'bg-navy-800/30' : 'bg-gray-100'} h-px`} />
                )}
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className={`mt-8 sm:mt-10 pt-6 sm:pt-8 border-t ${isDarkMode ? 'border-navy-800' : 'border-gray-200'}`}>
            <p className={`text-xs sm:text-sm font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-600'} uppercase tracking-wide mb-4`}>
              Quick actions
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={() => navigate('/student/items')}
                className="flex-1 px-4 py-2.5 sm:py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg text-sm transition-colors"
              >
                Search Items
              </button>
              <button
                onClick={() => navigate('/student/report/lost')}
                className={`flex-1 px-4 py-2.5 sm:py-3 font-medium rounded-lg text-sm transition-colors ${
                  isDarkMode
                    ? 'bg-navy-800 text-white hover:bg-navy-700'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                Report Lost Item
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
