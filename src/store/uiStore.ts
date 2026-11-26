// ─────────────────────────────────────────────────────────────
// UI Store — modal state, global notifications, sidebar
// ─────────────────────────────────────────────────────────────

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

type ModalId =
  | 'camera'
  | 'report-lost'
  | 'report-found'
  | 'claim'
  | 'add-key'
  | 'revoke-key'
  | 'confirm-action'
  | null

interface Toast {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
}

interface ConfirmDialog {
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
}

export interface Notification {
  id: string
  title: string
  message: string
  timestamp: string
  read: boolean
  icon: string
  type: 'found_item' | 'lost_report' | 'claim_submitted' | 'claim_approved' | 'claim_rejected' | 'key_issued' | 'other'
  itemId?: string
  claimId?: string
}

interface UiState {
  // ─── Modals ──────────────────────────────────────────────
  activeModal: ModalId
  modalPayload: Record<string, unknown> | null

  // ─── Sidebar ─────────────────────────────────────────────
  isSidebarOpen: boolean

  // ─── Theme ───────────────────────────────────────────────
  isDarkMode: boolean

  // ─── Notifications ───────────────────────────────────────
  notifications: Notification[]
  isNotificationsPanelOpen: boolean

  // ─── Toast notifications ──────────────────────────────────
  toasts: Toast[]

  // ─── Confirm dialog ───────────────────────────────────────
  confirmDialog: ConfirmDialog | null

  // ─── Actions ─────────────────────────────────────────────
  openModal: (id: ModalId, payload?: Record<string, unknown>) => void
  closeModal: () => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setDarkMode: (isDark: boolean) => void
  toggleDarkMode: () => void
  toggleNotificationsPanel: () => void
  closeNotificationsPanel: () => void
  updateNotifications: (notifications: Notification[]) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  getUnreadCount: () => number
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  showConfirm: (dialog: ConfirmDialog) => void
  closeConfirm: () => void
}

let _toastCounter = 0

// Mock notifications for initialization
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'Item Found',
    message: 'Your lost student ID card has been found in the library.',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    read: false,
    icon: '📍',
    type: 'found_item',
    itemId: 'item-found-1', // Reference to a found item
  },
  {
    id: '2',
    title: 'Claim Approved',
    message: 'Your claim for the blue water bottle has been approved.',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    read: false,
    icon: '✅',
    type: 'claim_approved',
    claimId: 'claim-1', // Reference to the specific claim
  },
  {
    id: '3',
    title: 'Key Issued',
    message: 'Your lab key access has been activated.',
    timestamp: new Date(Date.now() - 172800000).toISOString(),
    read: true,
    icon: '🔑',
    type: 'key_issued',
  },
]

export const useUiStore = create<UiState>()(
  devtools(
    (set, get) => ({
      activeModal: null,
      modalPayload: null,
      isSidebarOpen: false,
      isDarkMode: localStorage.getItem('theme') === 'light' ? false : true,
      notifications: MOCK_NOTIFICATIONS,
      isNotificationsPanelOpen: false,
      toasts: [],
      confirmDialog: null,

      openModal: (id, payload) =>
        set({ activeModal: id, modalPayload: payload ?? null }),

      closeModal: () => set({ activeModal: null, modalPayload: null }),

      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

      setSidebarOpen: (open) => set({ isSidebarOpen: open }),

      setDarkMode: (isDark) => {
        localStorage.setItem('theme', isDark ? 'dark' : 'light')
        if (isDark) {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
        set({ isDarkMode: isDark })
      },

      toggleDarkMode: () => {
        set((state) => {
          const newIsDark = !state.isDarkMode
          localStorage.setItem('theme', newIsDark ? 'dark' : 'light')
          if (newIsDark) {
            document.documentElement.classList.add('dark')
          } else {
            document.documentElement.classList.remove('dark')
          }
          return { isDarkMode: newIsDark }
        })
      },

      toggleNotificationsPanel: () =>
        set((state) => ({ isNotificationsPanelOpen: !state.isNotificationsPanelOpen })),

      closeNotificationsPanel: () => set({ isNotificationsPanelOpen: false }),

      updateNotifications: (notifications) => set({ notifications }),

      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }))
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }))
      },

      getUnreadCount: () => {
        return get().notifications.filter((n) => !n.read).length
      },

      addToast: (toast) => {
        const id = String(++_toastCounter)
        set((state) => ({
          toasts: [...state.toasts, { ...toast, id }],
        }))
        // Auto-dismiss after 4 s
        setTimeout(() => {
          set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
          }))
        }, 4_000)
      },

      removeToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      showConfirm: (dialog) => set({ confirmDialog: dialog }),

      closeConfirm: () => set({ confirmDialog: null }),
    }),
    { name: 'UiStore' }
  )
)
