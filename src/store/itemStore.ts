// ─────────────────────────────────────────────────────────────
// Item Store — lost & found item state
// ─────────────────────────────────────────────────────────────

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { itemsApi } from '@/api/itemsApi'
import type {
  Item,
  ItemListFilters,
  ReportItemRequest,
  UpdateItemStatusRequest,
} from '@/types'
import { DEFAULT_PAGE_SIZE } from '@/utils/constants'
import { MOCK_ITEMS } from '@/dev/mockItems'

interface ItemState {
  // ─── State ──────────────────────────────────────────────
  items: Item[]
  myItems: Item[]
  selectedItem: Item | null
  pagination: {
    total: number
    page: number
    totalPages: number
  }
  filters: ItemListFilters
  isLoading: boolean
  isSubmitting: boolean
  error: string | null

  // ─── Actions ─────────────────────────────────────────────
  fetchItems: (filters?: ItemListFilters) => Promise<void>
  fetchMyItems: (filters?: ItemListFilters) => Promise<void>
  fetchItemById: (id: string) => Promise<void>
  reportLost: (payload: ReportItemRequest, userUsn: string, userName: string) => Promise<Item>
  reportFound: (payload: ReportItemRequest, userUsn: string, userName: string) => Promise<Item>
  updateItemStatus: (
    id: string,
    payload: UpdateItemStatusRequest
  ) => Promise<void>
  reloadItemsFromStorage: () => void
  hydrate: () => void
  setFilters: (filters: Partial<ItemListFilters>) => void
  resetFilters: () => void
  clearSelectedItem: () => void
  clearError: () => void
}

const DEFAULT_FILTERS: ItemListFilters = {
  page: 1,
  limit: DEFAULT_PAGE_SIZE,
}

const STORAGE_KEY = 'hkbk-items'

// ─── Storage helpers ────────────────────────────────────────

function saveItemsToStorage(items: Item[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (err) {
    console.error('Failed to save items to localStorage:', err)
  }
}

function loadItemsFromStorage(): Item[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (err) {
    console.error('Failed to load items from localStorage:', err)
  }
  return []
}

function generateId(): string {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useItemStore = create<ItemState>()(
  devtools(
    (set, get) => ({
      // ─── Initial state ──────────────────────────────────
      items: [],
      myItems: [],
      selectedItem: null,
      pagination: { total: 0, page: 1, totalPages: 1 },
      filters: DEFAULT_FILTERS,
      isLoading: false,
      isSubmitting: false,
      error: null,

      // ─── Hydrate from localStorage on startup ───────────
      hydrate: () => {
        const stored = loadItemsFromStorage()
        if (stored.length > 0) {
          set({ items: stored })
        } else {
          // First time: use mock data and save to storage
          set({ items: MOCK_ITEMS })
          saveItemsToStorage(MOCK_ITEMS)
        }
      },

      // ─── Fetch all items ─────────────────────────────────
      fetchItems: async (overrides = {}) => {
        const filters = { ...get().filters, ...overrides }
        set({ isLoading: true, error: null, filters })
        try {
          const { data } = await itemsApi.getItems(filters)
          set({
            items: data.items,
            pagination: { total: data.total, page: data.page, totalPages: data.totalPages },
          })
        } catch (err) {
          set({ error: extractMessage(err, 'Failed to load items') })
        } finally {
          set({ isLoading: false })
        }
      },

      // ─── Fetch current user's items ───────────────────────
      fetchMyItems: async () => {
        set({ isLoading: true, error: null })
        try {
          // Load from in-memory items (populated by hydrate or new submissions)
          const allItems = get().items
          const myItems = allItems
          set({
            myItems,
            pagination: {
              total: myItems.length,
              page: 1,
              totalPages: 1,
            },
          })
        } catch (err) {
          set({ error: extractMessage(err, 'Failed to load your items') })
        } finally {
          set({ isLoading: false })
        }
      },

      // ─── Fetch single item ────────────────────────────────
      fetchItemById: async (id) => {
        set({ isLoading: true, error: null })
        try {
          const allItems = get().items
          const item = allItems.find(i => i.id === id)
          if (item) {
            set({ selectedItem: item })
          } else {
            set({ error: 'Item not found' })
          }
        } catch (err) {
          set({ error: extractMessage(err, 'Failed to load item') })
        } finally {
          set({ isLoading: false })
        }
      },

      // ─── Report lost ──────────────────────────────────────
      reportLost: async (payload, userUsn, userName) => {
        set({ isSubmitting: true, error: null })
        try {
          const newItem: Item = {
            id: generateId(),
            type: 'lost',
            title: payload.title,
            description: payload.description,
            category: payload.category,
            status: 'Available',
            location: payload.location,
            locationDetail: payload.locationDetail,
            date: payload.date,
            images: [],
            reportedBy: {
              id: `user-${userUsn}`,
              name: userName,
              usn: userUsn,
            },
            tags: payload.tags,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }

          // Add to store and persist
          set((state) => {
            const updated = [newItem, ...state.items]
            saveItemsToStorage(updated)
            return { items: updated }
          })

          return newItem
        } catch (err) {
          const message = extractMessage(err, 'Failed to report item')
          set({ error: message })
          throw err
        } finally {
          set({ isSubmitting: false })
        }
      },

      // ─── Report found ─────────────────────────────────────
      reportFound: async (payload, userUsn, userName) => {
        set({ isSubmitting: true, error: null })
        try {
          const newItem: Item = {
            id: generateId(),
            type: 'found',
            title: payload.title,
            description: payload.description,
            category: payload.category,
            status: 'Available',
            location: payload.location,
            locationDetail: payload.locationDetail,
            date: payload.date,
            images: [],
            reportedBy: {
              id: `user-${userUsn}`,
              name: userName,
              usn: userUsn,
            },
            tags: payload.tags,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }

          // Add to store and persist
          set((state) => {
            const updated = [newItem, ...state.items]
            saveItemsToStorage(updated)
            return { items: updated }
          })

          return newItem
        } catch (err) {
          const message = extractMessage(err, 'Failed to report item')
          set({ error: message })
          throw err
        } finally {
          set({ isSubmitting: false })
        }
      },

      // ─── Admin: update item status ────────────────────────
      updateItemStatus: async (id, payload) => {
        set({ isSubmitting: true, error: null })
        try {
          const { data } = await itemsApi.updateStatus(id, payload)
          // Update in-place across all lists
          set((state) => ({
            items: state.items.map((i) => (i.id === id ? data : i)),
            myItems: state.myItems.map((i) => (i.id === id ? data : i)),
            selectedItem:
              state.selectedItem?.id === id ? data : state.selectedItem,
          }))
        } catch (err) {
          const message = extractMessage(err, 'Failed to update status')
          set({ error: message })
          throw err
        } finally {
          set({ isSubmitting: false })
        }
      },

      // ─── Filter helpers ───────────────────────────────────
      setFilters: (partial) =>
        set((state) => ({
          filters: { ...state.filters, ...partial, page: 1 },
        })),

      resetFilters: () => set({ filters: DEFAULT_FILTERS }),

      reloadItemsFromStorage: () => {
        const stored = loadItemsFromStorage()
        set({ items: stored })
      },

      clearSelectedItem: () => set({ selectedItem: null }),

      clearError: () => set({ error: null }),
    }),
    { name: 'ItemStore' }
  )
)

// ─── Helpers ──────────────────────────────────────────────────

function extractMessage(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const e = err as { response?: { data?: { error?: { message?: string } } } }
    return e.response?.data?.error?.message ?? fallback
  }
  return fallback
}
