import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store'
import { useUiStore } from '@/store'
import { useKeyStore } from '@/store'
import { AppLayout } from '@/components/shared/AppLayout'
import { getInitials } from '@/utils/formatters'
import { formatDate } from '@/utils/formatters'
import { KEY_STATUS_META } from '@/utils/constants'

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export function ProfilePage() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const logout = useAuthStore(s => s.logout)
  const isDarkMode = useUiStore(s => s.isDarkMode)
  const toggleDarkMode = useUiStore(s => s.toggleDarkMode)
  
  const keys = useKeyStore(s => s.keys)
  const isLoadingKeys = useKeyStore(s => s.isLoading)
  const fetchKeys = useKeyStore(s => s.fetchKeys)

  useEffect(() => {
    if (user?.role === 'student') {
      fetchKeys()
    }
  }, [user, fetchKeys])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const handleMenuClick = (label: string) => {
    if (label === 'Full History') {
      navigate('/student/history')
    } else if (label === 'Notifications') {
      navigate('/student/notifications')
    } else if (label === 'Help & Support') {
      navigate('/student/help')
    } else if (label === 'Privacy & Security') {
      navigate('/student/privacy')
    } else if (label === 'Personal Information') {
      navigate('/student/personal')
    }
  }

  const isAdmin = user?.role === 'admin' || user?.role === 'hod'
  const userKeys = keys.filter(k => k.issuedTo?.usn === user?.usn)

  return (
    /* Profile keeps the dark navy background — wrap AppLayout content accordingly */
    <div className="min-h-screen bg-navy-950">
      {/* Reuse AppLayout just for TopBar + BottomNav frame */}
      <AppLayout>
        {/* Avatar header */}
        <div className="bg-navy-900 px-4 sm:px-6 lg:px-8 pt-8 pb-8
                        flex flex-col items-center sm:flex-row sm:items-center sm:gap-6">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/15
                          border-2 border-white/30 flex items-center justify-center
                          mb-3 sm:mb-0 flex-shrink-0">
            <span className="text-white text-2xl sm:text-3xl font-bold">
              {user ? getInitials(user.name) : 'U'}
            </span>
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-white font-bold text-xl sm:text-2xl">
              {user?.name ?? 'Student'}
            </h2>
            <p className="text-white/50 text-sm mt-0.5">{user?.usn ?? ''}</p>
            <p className="text-white/40 text-xs mt-0.5">
              {user?.department ?? ''}{user?.yearGroup ? ` · ${user.yearGroup}` : ''}
            </p>
          </div>
        </div>

        {/* Body — dark background */}
        <div className="bg-navy-950 px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-4xl mx-auto">
            {/* Desktop: two columns for Personal Details + Account menu, Keys section below */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

              {/* ── Left: Personal details + Appearance ── */}
              <div>
                <p className="text-xs font-semibold tracking-widest text-white/30
                               uppercase mb-3">Personal Details</p>
                <div className="bg-navy-800 rounded-2xl overflow-hidden mb-6">
                  {[
                    { label: 'Name',         value: user?.name ?? '—' },
                    { label: 'College email', value: user?.email ?? '—' },
                    { label: 'Department',   value: user?.department ?? '—' },
                    { label: 'Semester',     value: user?.yearGroup ?? '—' },
                    { label: 'College ID',   value: user?.usn ?? '—' },
                  ].map(({ label, value }) => (
                    <div key={label}
                      className="flex items-center justify-between px-4 py-3.5
                                 border-b border-white/5 last:border-0">
                      <span className="text-white/50 text-sm">{label}</span>
                      <span className="text-white text-sm font-semibold text-right
                                       max-w-[55%] truncate">{value}</span>
                    </div>
                  ))}
                </div>

                {/* Appearance */}
                <p className="text-xs font-semibold tracking-widest text-white/30
                               uppercase mb-3">Appearance</p>
                <div className="bg-navy-800 rounded-2xl px-4 py-3.5
                                flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/10
                                    flex items-center justify-center">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
                          stroke="white" strokeWidth="1.8"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">Dark Mode</p>
                      <p className="text-white/40 text-xs">
                        {isDarkMode ? 'On · Use light appearance' : 'Off · Use dark appearance'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleDarkMode}
                    className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0
                                ${isDarkMode ? 'bg-blue-500' : 'bg-white/20'}`}
                    aria-label="Toggle dark mode"
                  >
                    <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5
                                     transition-transform
                                     ${isDarkMode ? 'translate-x-6' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              </div>

              {/* ── Right: Account menu ── */}
              <div>
                <p className="text-xs font-semibold tracking-widest text-white/30
                               uppercase mb-3">Account</p>
                <div className="bg-navy-800 rounded-2xl overflow-hidden">
                  {[
                    { icon: '👤', label: 'Personal Information' },
                    { icon: '🔔', label: 'Notifications' },
                    { icon: '❓', label: 'Help & Support' },
                    { icon: '🔒', label: 'Privacy & Security' },
                    { icon: '🕐', label: 'Full History' },
                  ].map(({ icon, label }) => (
                    <button key={label} onClick={() => handleMenuClick(label)} className="list-row w-full text-left">
                      <div className="flex items-center gap-3">
                        <span className="text-base">{icon}</span>
                        <span className="text-white text-sm">{label}</span>
                      </div>
                      <span className="text-white/30"><ChevronRight /></span>
                    </button>
                  ))}

                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    className="list-row w-full text-left border-t border-white/10"
                  >
                    <div className="flex items-center gap-3">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                          stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round"
                          strokeLinejoin="round"/>
                      </svg>
                      <span className="text-red-400 text-sm font-semibold">Logout</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* ── Keys section (for students only) ── */}
            {!isAdmin && (
              <div>
                <p className="text-xs font-semibold tracking-widest text-white/30
                               uppercase mb-3">Your Keys</p>
                <div className="bg-navy-800 rounded-2xl overflow-hidden">
                  {isLoadingKeys ? (
                    <div className="flex justify-center items-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-white/20 border-t-white"></div>
                    </div>
                  ) : userKeys.length === 0 ? (
                    <div className="px-4 py-6 text-center">
                      <p className="text-white/50 text-sm">No keys issued to you yet.</p>
                    </div>
                  ) : (
                    userKeys.map((key, idx) => {
                      const meta = KEY_STATUS_META[key.status]
                      return (
                        <div key={key.id}
                          className={`px-4 py-3.5 flex items-start justify-between ${idx < userKeys.length - 1 ? 'border-b border-white/5' : ''}`}>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-mono text-white/50">{key.keyIdentifier}</span>
                              <span className={`badge ${meta.bgClass} ${meta.colorClass}`}>{meta.label}</span>
                            </div>
                            <p className="text-white font-semibold text-sm">{key.label}</p>
                            <p className="text-xs text-white/50 mt-0.5">{key.category}</p>
                            {key.issuedAt && (
                              <p className="text-xs text-white/40 mt-1">Issued {formatDate(key.issuedAt)}</p>
                            )}
                            {key.notes && (
                              <p className="text-xs text-white/60 mt-1 italic">Note: {key.notes}</p>
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </AppLayout>
    </div>
  )
}
