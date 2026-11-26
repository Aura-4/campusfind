/**
 * NotificationsPanel — dropdown panel for notifications with click navigation.
 * Clicking a notification navigates to the relevant page (item, claim, etc.)
 */
import { useNavigate } from 'react-router-dom'
import { useUiStore } from '@/store'
import { timeAgo } from '@/utils/formatters'

export function NotificationsPanel() {
  const navigate = useNavigate()
  const isOpen = useUiStore(s => s.isNotificationsPanelOpen)
  const closePanel = useUiStore(s => s.closeNotificationsPanel)
  const notifications = useUiStore(s => s.notifications)
  const markAsRead = useUiStore(s => s.markAsRead)

  const handleViewAll = () => {
    closePanel()
    navigate('/student/notifications')
  }

  const handleNotificationClick = (notif: (typeof notifications)[0]) => {
    markAsRead(notif.id)
    closePanel()
    
    // Navigate based on notification type
    switch (notif.type) {
      case 'found_item':
        // Found item notification: navigate to item details so student can claim it
        if (notif.itemId) {
          navigate(`/student/items/${notif.itemId}`)
        }
        break
      
      case 'lost_report':
        // Lost report notification: navigate to that specific lost item
        if (notif.itemId) {
          navigate(`/student/items/${notif.itemId}`)
        }
        break
      
      case 'claim_submitted':
      case 'claim_approved':
      case 'claim_rejected':
        // Claim notifications: navigate to claims page or specific claim
        if (notif.claimId) {
          // Navigate to claims page (specific claim details would require expansion)
          navigate('/student/claims')
        } else {
          navigate('/student/claims')
        }
        break
      
      case 'key_issued':
        // Key notification: navigate to profile where keys are displayed
        navigate('/student/profile')
        break
      
      default:
        // Fallback: open notifications page
        navigate('/student/notifications')
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop — close panel when clicked */}
      <div
        className="fixed inset-0 z-40"
        onClick={closePanel}
        aria-label="Close notifications"
      />

      {/* Panel — positioned below notification bell */}
      <div className="absolute top-full right-0 mt-2 w-96 max-w-[calc(100vw-1rem)]
                      bg-white dark:bg-navy-800 rounded-2xl shadow-lg z-50 overflow-hidden">
        
        {/* Header */}
        <div className="bg-navy-900 dark:bg-navy-900 px-4 py-3 flex items-center justify-between">
          <h3 className="text-white font-bold text-sm">Notifications</h3>
          <button
            onClick={closePanel}
            className="text-white/50 hover:text-white transition-colors"
            aria-label="Close"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Notifications list */}
        <div className="max-h-96 overflow-y-auto">
          {notifications.length > 0 ? (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className={`px-4 py-3 border-b border-gray-100 dark:border-navy-700 last:border-0
                             flex gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-navy-700 transition-colors
                             ${notif.read ? 'opacity-70 dark:opacity-60' : 'bg-blue-50/40 dark:bg-blue-900/20'}`}
              >
                <div className="text-2xl flex-shrink-0">{notif.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold text-gray-900 dark:text-white ${!notif.read ? 'font-bold' : ''}`}>
                    {notif.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                    {notif.message}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {timeAgo(notif.timestamp)}
                  </p>
                </div>
                {!notif.read && (
                  <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1" />
                )}
              </div>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
              <p className="text-sm">No notifications yet</p>
            </div>
          )}
        </div>

        {/* Footer — View all link */}
        {notifications.length > 0 && (
          <div className="bg-gray-50 dark:bg-navy-700 px-4 py-3 border-t border-gray-100 dark:border-navy-700">
            <button
              onClick={handleViewAll}
              className="text-navy-700 dark:text-blue-400 text-xs font-semibold hover:underline w-full text-center"
            >
              View all notifications
            </button>
          </div>
        )}
      </div>
    </>
  )
}
