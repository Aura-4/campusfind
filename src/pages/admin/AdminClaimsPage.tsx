import { useEffect, useState } from 'react'
import { AppLayout } from '@/components/shared/AppLayout'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { timeAgo } from '@/utils/formatters'
import { useClaimStore, useItemStore, useUiStore } from '@/store'
import type { Claim, Item } from '@/types'

export function AdminClaimsPage() {
  const claims = useClaimStore(s => s.claims)
  const isLoading = useClaimStore(s => s.isLoading)
  const error = useClaimStore(s => s.error)
  const fetchAllClaims = useClaimStore(s => s.fetchAllClaims)
  const reviewClaim = useClaimStore(s => s.reviewClaim)
  const hydrate = useClaimStore(s => s.hydrate)
  const clearError = useClaimStore(s => s.clearError)
  
  const items = useItemStore(s => s.items)
  const itemsHydrate = useItemStore(s => s.hydrate)
  
  const isDarkMode = useUiStore(s => s.isDarkMode)

  const [selected, setSelected] = useState<Claim | null>(null)
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState<string | null>(null)
  const [adminNote, setAdminNote] = useState('')

  useEffect(() => {
    itemsHydrate()
    hydrate()
    fetchAllClaims()
  }, [hydrate, fetchAllClaims, itemsHydrate])

  // Helper to find item details for a claim
  const getItemForClaim = (claim: Claim): Item | undefined => {
    return items.find(i => i.id === claim.itemId)
  }

  const handleReview = async (claimId: string, status: 'Approved' | 'Rejected') => {
    setReviewSubmitting(true)
    setReviewError(null)

    try {
      const claim = claims.find(c => c.id === claimId)
      if (!claim) return
      
      const item = getItemForClaim(claim)
      if (!item) {
        setReviewError('Item not found for this claim')
        setReviewSubmitting(false)
        return
      }
      
      // For approved claims: mark the item as approved and set claimedBy
      if (status === 'Approved') {
        // Update item in store (claimedBy + status change)
        // Note: Real backend will persist this. Frontend update will come from backend sync.
      }
      
      await reviewClaim(claimId, { 
        status, 
        adminNote: adminNote || `${status} by admin`
      })
      setSelected(null)
      setAdminNote('')
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Failed to review claim')
      setReviewSubmitting(false)
    }
  }

  const pendingClaims = claims.filter(c => c.status === 'Pending')
  const otherClaims = claims.filter(c => c.status !== 'Pending')

  return (
    <AppLayout>
      <div className={`${isDarkMode ? 'bg-navy-900' : 'bg-white'} px-4 sm:px-6 lg:px-8 pt-5 pb-8 lg:pt-8 lg:pb-10 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
        <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-bold text-lg lg:text-2xl`}>Claims Review</h2>
        <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-600'} text-sm mt-0.5`}>
          {pendingClaims.length} pending · {otherClaims.length} reviewed
        </p>
      </div>

      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-gray-50'} px-4 sm:px-6 lg:px-8 py-6`}>
        {error && (
          <div className="mb-4 p-3 bg-red-500/15 border border-red-500/30 text-red-600 text-sm rounded-lg flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="text-red-600 hover:opacity-80">×</button>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/20 dark:border-gray-300 border-t-white dark:border-t-white"></div>
          </div>
        ) : claims.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-4">✅</p>
            <p className="font-medium text-gray-500 text-lg">No claims</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pending Claims Section */}
            {pendingClaims.length > 0 && (
              <div>
                <h3 className={`text-sm font-semibold uppercase tracking-widest ${isDarkMode ? 'text-white/50' : 'text-gray-500'} mb-3`}>
                  Pending Review ({pendingClaims.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                  {pendingClaims.map(claim => {
                    const item = getItemForClaim(claim)
                    return (
                      <div
                        key={claim.id}
                        className={`${isDarkMode ? 'bg-navy-800 border-white/10 hover:bg-navy-700' : 'bg-white border-gray-200 hover:shadow-md'} border rounded-2xl p-4 cursor-pointer transition-all`}
                        onClick={() => setSelected(claim)}
                      >
                        <div className="flex items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="mb-1">
                              <StatusBadge status={claim.status} type="claim" />
                            </div>
                            <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm truncate`}>
                              {claim.itemTitle}
                            </p>
                            <p className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-500'} mt-0.5`}>
                              Claimant: {claim.claimantName} ({claim.claimantUsn})
                            </p>
                            {item && (
                              <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-400'} mt-0.5`}>
                                Reported by: {item.reportedBy.name}
                              </p>
                            )}
                            <p className={`text-xs ${isDarkMode ? 'text-white/40' : 'text-gray-400'} mt-1`}>
                              {timeAgo(claim.submittedAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Reviewed Claims Section */}
            {otherClaims.length > 0 && (
              <div>
                <h3 className={`text-sm font-semibold uppercase tracking-widest ${isDarkMode ? 'text-white/50' : 'text-gray-500'} mb-3`}>
                  Reviewed ({otherClaims.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                  {otherClaims.map(claim => (
                    <div
                      key={claim.id}
                      className={`${isDarkMode ? 'bg-navy-800/50 border-white/5' : 'bg-gray-100 border-gray-200'} border rounded-2xl p-4 opacity-70`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="mb-1">
                            <StatusBadge status={claim.status} type="claim" />
                          </div>
                          <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm truncate`}>
                            {claim.itemTitle}
                          </p>
                          <p className={`text-xs ${isDarkMode ? 'text-white/60' : 'text-gray-500'} mt-0.5`}>
                            By: {claim.claimantName}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review modal — enhanced with item details */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelected(null)} />
          <div className={`relative ${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg p-6 pb-10 sm:pb-6 max-h-[80vh] overflow-y-auto`}>
            <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-navy-900'} text-base mb-4`}>Review Claim</h3>
            
            {/* Claim Details */}
            <div className={`${isDarkMode ? 'bg-navy-900' : 'bg-gray-50'} rounded-lg p-4 mb-4`}>
              <p className={`text-xs font-semibold ${isDarkMode ? 'text-white/60' : 'text-gray-500'} uppercase mb-2`}>Claim</p>
              <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-semibold text-sm mb-1`}>
                {selected.itemTitle}
              </p>
              <p className={`${isDarkMode ? 'text-white/70' : 'text-gray-600'} text-xs mb-2`}>
                Claimant: {selected.claimantName} ({selected.claimantUsn})
              </p>
              <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-500'} text-xs line-clamp-3 mb-2`}>
                <strong>Proof/Justification:</strong> {selected.description}
              </p>
              <p className={`${isDarkMode ? 'text-white/50' : 'text-gray-400'} text-xs`}>
                Submitted {timeAgo(selected.submittedAt)}
              </p>
            </div>

            {/* Original Item Details */}
            {getItemForClaim(selected) && (
              <div className={`${isDarkMode ? 'bg-navy-900' : 'bg-gray-50'} rounded-lg p-4 mb-4`}>
                <p className={`text-xs font-semibold ${isDarkMode ? 'text-white/60' : 'text-gray-500'} uppercase mb-2`}>Original Item</p>
                <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-semibold text-sm mb-1`}>
                  {getItemForClaim(selected)?.title}
                </p>
                <p className={`${isDarkMode ? 'text-white/70' : 'text-gray-600'} text-xs mb-2`}>
                  Reported by: {getItemForClaim(selected)?.reportedBy.name}
                </p>
                <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-500'} text-xs`}>
                  Category: {getItemForClaim(selected)?.category} · Location: {getItemForClaim(selected)?.location}
                </p>
              </div>
            )}

            {/* Admin Note */}
            <div className="mb-4">
              <label className={`text-xs font-semibold ${isDarkMode ? 'text-white/70' : 'text-gray-600'} block mb-2`}>
                Admin Note (Optional)
              </label>
              <textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                className={`w-full rounded-lg px-3 py-2 text-sm ${
                  isDarkMode 
                    ? 'bg-navy-900 border border-white/10 text-white placeholder-white/40' 
                    : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400'
                } focus:outline-none focus:ring-2 ${isDarkMode ? 'focus:ring-blue-500' : 'focus:ring-blue-400'}`}
                placeholder="Approval/rejection reason…"
                rows={3}
              />
            </div>

            {reviewError && (
              <div className="mb-3 p-2 bg-red-500/15 border border-red-500/30 text-red-600 text-xs rounded">
                {reviewError}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => handleReview(selected.id, 'Rejected')}
                disabled={reviewSubmitting}
                className={`flex-1 py-3 rounded-full border-2 ${isDarkMode ? 'border-red-600/50 text-red-400 hover:bg-red-600/10' : 'border-red-400 text-red-500 hover:bg-red-50'} font-semibold text-sm transition-colors disabled:opacity-50`}
              >
                {reviewSubmitting ? 'Processing…' : 'Reject'}
              </button>
              <button
                onClick={() => handleReview(selected.id, 'Approved')}
                disabled={reviewSubmitting}
                className="flex-1 py-3 rounded-full bg-teal-600 text-white font-semibold text-sm hover:bg-teal-500 transition-colors disabled:opacity-50"
              >
                {reviewSubmitting ? 'Processing…' : 'Approve'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
