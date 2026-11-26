// ─────────────────────────────────────────────────────────────
// Claim Store — claim request state
// ─────────────────────────────────────────────────────────────

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { claimsApi } from '@/api/claimsApi'
import type {
  Claim,
  ClaimListFilters,
  SubmitClaimRequest,
  ReviewClaimRequest,
} from '@/types'
import { DEFAULT_PAGE_SIZE } from '@/utils/constants'

interface ClaimState {
  // ─── State ──────────────────────────────────────────────
  claims: Claim[]               // admin/hod view
  myClaims: Claim[]             // student's own claims
  selectedClaim: Claim | null
  pagination: { total: number; page: number; totalPages: number }
  isLoading: boolean
  isSubmitting: boolean
  error: string | null

  // ─── Actions ─────────────────────────────────────────────
  hydrate: () => void
  fetchAllClaims: (filters?: ClaimListFilters) => Promise<void>
  fetchMyClaims: (filters?: ClaimListFilters) => Promise<void>
  fetchClaimById: (id: string) => Promise<void>
  submitClaim: (payload: SubmitClaimRequest, userUsn: string) => Promise<Claim>
  reviewClaim: (id: string, payload: ReviewClaimRequest) => Promise<void>
  withdrawClaim: (id: string) => Promise<void>
  clearSelectedClaim: () => void
  clearError: () => void
}

const ITEM_STORAGE_KEY = 'hkbk-items'
const STORAGE_KEY = 'hkbk-claims'
const DEFAULT_PAGE_SIZE_PARAM = DEFAULT_PAGE_SIZE

function saveClaimsToStorage(claims: Claim[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(claims))
  } catch (err) {
    console.error('Failed to save claims to localStorage:', err)
  }
}

function loadClaimsFromStorage(): Claim[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (err) {
    console.error('Failed to load claims from localStorage:', err)
  }
  return []
}

function generateClaimId(): string {
  return `claim-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

// Helper: Update item when claim is submitted (marks item as claimed)
function updateItemWhenClaimSubmitted(
  itemId: string,
  claimantId: string,
  claimantName: string,
  claimantUsn: string
): void {
  try {
    const stored = localStorage.getItem(ITEM_STORAGE_KEY)
    if (!stored) return
    
    const items = JSON.parse(stored)
    const itemIndex = items.findIndex((i: any) => i.id === itemId)
    
    if (itemIndex !== -1) {
      items[itemIndex] = {
        ...items[itemIndex],
        claimedBy: {
          id: claimantId,
          name: claimantName,
          usn: claimantUsn,
        },
        status: 'Claim Requested',
        updatedAt: new Date().toISOString(),
      }
      localStorage.setItem(ITEM_STORAGE_KEY, JSON.stringify(items))
    }
  } catch (err) {
    console.error('Failed to update item when claim submitted:', err)
  }
}

export const useClaimStore = create<ClaimState>()(
  devtools(
    (set, get) => ({
      claims: [],
      myClaims: [],
      selectedClaim: null,
      pagination: { total: 0, page: 1, totalPages: 1 },
      isLoading: false,
      isSubmitting: false,
      error: null,

      hydrate: () => {
        const stored = loadClaimsFromStorage()
        set({ claims: stored })
      },

      fetchAllClaims: async (filters = { page: 1, limit: DEFAULT_PAGE_SIZE_PARAM }) => {
        set({ isLoading: true, error: null })
        try {
          const { data } = await claimsApi.getAllClaims(filters)
          set({
            claims: data.claims,
            pagination: {
              total: data.total,
              page: data.page,
              totalPages: data.totalPages,
            },
          })
        } catch (err) {
          set({ error: extractMessage(err, 'Failed to load claims') })
        } finally {
          set({ isLoading: false })
        }
      },

      fetchMyClaims: async () => {
        set({ isLoading: true, error: null })
        try {
          const allClaims = get().claims
          const myClaims = allClaims
          set({
            myClaims,
            pagination: {
              total: myClaims.length,
              page: 1,
              totalPages: 1,
            },
          })
        } catch (err) {
          set({ error: extractMessage(err, 'Failed to load your claims') })
        } finally {
          set({ isLoading: false })
        }
      },

      fetchClaimById: async (id) => {
        set({ isLoading: true, error: null })
        try {
          const allClaims = get().claims
          const claim = allClaims.find(c => c.id === id)
          if (claim) {
            set({ selectedClaim: claim })
          } else {
            set({ error: 'Claim not found' })
          }
        } catch (err) {
          set({ error: extractMessage(err, 'Failed to load claim') })
        } finally {
          set({ isLoading: false })
        }
      },

      submitClaim: async (payload, userUsn) => {
        set({ isSubmitting: true, error: null })
        try {
          const newClaim: Claim = {
            id: generateClaimId(),
            itemId: payload.itemId,
            itemTitle: 'Unknown Item',
            claimantId: `user-${userUsn}`,
            claimantName: 'Student',
            claimantUsn: userUsn,
            status: 'Pending',
            description: payload.description,
            proofImages: [],
            submittedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }

          // Add to store and persist
          set((state) => {
            const updated = [newClaim, ...state.claims]
            saveClaimsToStorage(updated)
            return {
              claims: updated,
              myClaims: [newClaim, ...state.myClaims],
            }
          })

          // Also update the item to mark it as claimed
          updateItemWhenClaimSubmitted(payload.itemId, `user-${userUsn}`, 'Student', userUsn)

          return newClaim
        } catch (err) {
          const message = extractMessage(err, 'Failed to submit claim')
          set({ error: message })
          throw err
        } finally {
          set({ isSubmitting: false })
        }
      },

      reviewClaim: async (id, payload) => {
        set({ isSubmitting: true, error: null })
        try {
          const { data } = await claimsApi.reviewClaim(id, payload)
          set((state) => ({
            claims: state.claims.map((c) => (c.id === id ? data : c)),
            selectedClaim:
              state.selectedClaim?.id === id ? data : state.selectedClaim,
          }))
        } catch (err) {
          const message = extractMessage(err, 'Failed to review claim')
          set({ error: message })
          throw err
        } finally {
          set({ isSubmitting: false })
        }
      },

      withdrawClaim: async (id) => {
        set({ isSubmitting: true, error: null })
        try {
          await claimsApi.withdrawClaim(id)
          set((state) => ({
            claims: state.claims.filter((c) => c.id !== id),
            myClaims: state.myClaims.filter((c) => c.id !== id),
          }))
          // Persist updated list
          set((state) => {
            saveClaimsToStorage(state.claims)
            return state
          })
        } catch (err) {
          const message = extractMessage(err, 'Failed to withdraw claim')
          set({ error: message })
          throw err
        } finally {
          set({ isSubmitting: false })
        }
      },

      clearSelectedClaim: () => set({ selectedClaim: null }),

      clearError: () => set({ error: null }),
    }),
    { name: 'ClaimStore' }
  )
)

function extractMessage(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const e = err as { response?: { data?: { error?: { message?: string } } } }
    return e.response?.data?.error?.message ?? fallback
  }
  return fallback
}
