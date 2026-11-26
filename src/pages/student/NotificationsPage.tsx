import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/components/shared/AppLayout'
import { useUiStore } from '@/store'
import { timeAgo } from '@/utils/formatters'

export function NotificationsPage() {
  const navigate = useNavigate()
  const isDarkMode = useUiStore(s => s.isDarkMode)
  const notifications = useUiStore(s => s.notifications)
  const markAsRead = useUiStore(s => s.markAsRead)
  const markAllAsRead = useUiStore(s => s.markAllAsRead)

  const unreadCount = notifications.filter(n => !n.read).length

  const handleNotificationClick = (notif: (typeof notifications)[0]) => {
    markAsRead(notif.id)
    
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
        // Claim notifications: navigate to claims page
        navigate('/student/claims')
        break
      
      case 'key_issued':
        // Key notification: navigate to profile where keys are displayed
        navigate('/student/profile')
        break
      
      default:
        // No navigation for other types
        break
    }
  }

  return (
    <AppLayout showBack title="Notifications">
      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-gray-50'} min-h-[calc(100vh-200px)]`}>
        {/* Header */}
        <div className={`${isDarkMode ? 'bg-navy-900' : 'bg-white'} px-4 sm:px-6 lg:px-8 py-4 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-bold text-lg`}>
                All Notifications
              </h2>
              <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-600'} text-xs mt-0.5`}>
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs font-semibold text-blue-500 hover:text-blue-600 transition-colors"
              >
                Mark all as read
              </button>
            )}
          </div>
        </div>

        {/* Notifications list */}
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          {notifications.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-4">🔔</p>
              <p className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                No notifications yet
              </p>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>
                You'll receive notifications when items are found or your claims are updated
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-w-2xl">
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`${
                    isDarkMode
                      ? `bg-navy-800 border-white/10 ${!notif.read ? 'border-l-4 border-l-blue-500' : ''}`
                      : `bg-white border-gray-200 ${!notif.read ? 'border-l-4 border-l-blue-500' : ''}`
                  } border rounded-lg p-4 cursor-pointer transition-colors hover:opacity-80`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-2xl flex-shrink-0">{notif.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {notif.title}
                        </h3>
                        {!notif.read && (
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className={`text-sm ${isDarkMode ? 'text-white/70' : 'text-gray-700'}`}>
                        {notif.message}
                      </p>
                      <p className={`text-xs ${isDarkMode ? 'text-white/40' : 'text-gray-500'} mt-1`}>
                        {timeAgo(notif.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
