import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/components/shared/AppLayout'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { useItemStore, useClaimStore, useAuthStore } from '@/store'
import { useUiStore } from '@/store'
import { formatDate, timeAgo } from '@/utils/formatters'
import type { Item, Claim } from '@/types'

export function HistoryPage() {
  const navigate = useNavigate()
  const isDarkMode = useUiStore(s => s.isDarkMode)
  const user = useAuthStore(s => s.user)

  // Item state
  const allItems = useItemStore(s => s.items)
  const isLoadingItems = useItemStore(s => s.isLoading)
  const itemsError = useItemStore(s => s.error)
  const fetchMyItems = useItemStore(s => s.fetchMyItems)
  const hydrate = useItemStore(s => s.hydrate)
  const clearItemsError = useItemStore(s => s.clearError)

  // Claim state
  const myClaims = useClaimStore(s => s.myClaims)
  const isLoadingClaims = useClaimStore(s => s.isLoading)
  const claimsError = useClaimStore(s => s.error)
  const fetchMyClaims = useClaimStore(s => s.fetchMyClaims)
  const clearClaimsError = useClaimStore(s => s.clearError)

  // Local state
  const [activeTab, setActiveTab] = useState<'reports' | 'claims'>('reports')
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null)

  useEffect(() => {
    hydrate()
    fetchMyItems()
    fetchMyClaims()
  }, [hydrate, fetchMyItems, fetchMyClaims])

  const myItems = allItems.filter(item => item.reportedBy.usn === user?.usn)

  const handleViewReport = (item: Item) => {
    setSelectedItem(item)
  }

  const handleViewClaim = (claim: Claim) => {
    setSelectedClaim(claim)
  }

  const handleCloseDetail = () => {
    setSelectedItem(null)
    setSelectedClaim(null)
  }

  const lostReports = myItems.filter(i => i.type === 'lost')
  const foundReports = myItems.filter(i => i.type === 'found')

  return (
    <AppLayout>
      {/* Header */}
      <div className={`${isDarkMode ? 'bg-navy-900' : 'bg-white'} px-4 sm:px-6 lg:px-8 pt-5 pb-8 lg:pt-8 lg:pb-10 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
        <h2 className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-bold text-lg lg:text-2xl`}>Activity History</h2>
        <p className={`${isDarkMode ? 'text-white/60' : 'text-gray-600'} text-xs lg:text-sm mt-0.5`}>View all your reports and claims</p>
      </div>

      {/* Tabs */}
      <div className={`${isDarkMode ? 'bg-navy-900' : 'bg-white'} px-4 sm:px-6 lg:px-8 pt-4 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('reports')}
            className={`pb-3 px-1 font-semibold text-sm relative transition-colors ${
              activeTab === 'reports'
                ? isDarkMode ? 'text-white' : 'text-gray-900'
                : isDarkMode ? 'text-white/50 hover:text-white/70' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Reports ({myItems.length})
            {activeTab === 'reports' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('claims')}
            className={`pb-3 px-1 font-semibold text-sm relative transition-colors ${
              activeTab === 'claims'
                ? isDarkMode ? 'text-white' : 'text-gray-900'
                : isDarkMode ? 'text-white/50 hover:text-white/70' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Claims ({myClaims.length})
            {activeTab === 'claims' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></div>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-gray-50'} px-4 sm:px-6 lg:px-8 py-6 min-h-[60vh]`}>
        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div>
            {itemsError && (
              <div className="mb-4 p-3 bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center justify-between">
                <span>{itemsError}</span>
                <button onClick={clearItemsError} className="text-red-600 dark:text-red-400 hover:opacity-80">×</button>
              </div>
            )}

            {isLoadingItems ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/20 dark:border-gray-300 border-t-white dark:border-t-white"></div>
              </div>
            ) : myItems.length === 0 ? (
              <div className={`text-center py-12 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                <p className="text-5xl mb-4">📋</p>
                <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} text-lg`}>No reports yet</p>
                <p className="text-sm mt-2">When you report a lost or found item, it will appear here</p>
                <button
                  onClick={() => navigate('/student/report/lost')}
                  className="mt-4 btn-primary"
                >
                  Report Lost Item
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Lost Reports Section */}
                {lostReports.length > 0 && (
                  <div>
                    <h3 className={`text-sm font-semibold uppercase tracking-widest ${isDarkMode ? 'text-white/50' : 'text-gray-500'} mb-2`}>Lost Items ({lostReports.length})</h3>
                    <div className="space-y-2">
                      {lostReports.map(item => (
                        <div
                          key={item.id}
                          onClick={() => handleViewReport(item)}
                          className={`${isDarkMode ? 'bg-navy-800 border-white/10 hover:bg-navy-700' : 'bg-white border-gray-200 hover:bg-gray-50'} border rounded-xl p-4 cursor-pointer transition-colors`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold uppercase tracking-widest text-crimson-600">Lost</span>
                                <StatusBadge status={item.status} type="item" />
                              </div>
                              <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>{item.title}</h4>
                              <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'} mt-1`}>Category: {item.category}</p>
                              <p className={`text-xs ${isDarkMode ? 'text-white/40' : 'text-gray-400'} mt-0.5`}>Reported {timeAgo(item.createdAt)}</p>
                            </div>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={isDarkMode ? 'text-white/30' : 'text-gray-300'}>
                              <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Found Reports Section */}
                {foundReports.length > 0 && (
                  <div>
                    <h3 className={`text-sm font-semibold uppercase tracking-widest ${isDarkMode ? 'text-white/50' : 'text-gray-500'} mb-2 ${lostReports.length > 0 ? 'mt-6' : ''}`}>Found Items ({foundReports.length})</h3>
                    <div className="space-y-2">
                      {foundReports.map(item => (
                        <div
                          key={item.id}
                          onClick={() => handleViewReport(item)}
                          className={`${isDarkMode ? 'bg-navy-800 border-white/10 hover:bg-navy-700' : 'bg-white border-gray-200 hover:bg-gray-50'} border rounded-xl p-4 cursor-pointer transition-colors`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">Found</span>
                                <StatusBadge status={item.status} type="item" />
                              </div>
                              <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>{item.title}</h4>
                              <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'} mt-1`}>Category: {item.category}</p>
                              <p className={`text-xs ${isDarkMode ? 'text-white/40' : 'text-gray-400'} mt-0.5`}>Reported {timeAgo(item.createdAt)}</p>
                            </div>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={isDarkMode ? 'text-white/30' : 'text-gray-300'}>
                              <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Claims Tab */}
        {activeTab === 'claims' && (
          <div>
            {claimsError && (
              <div className="mb-4 p-3 bg-red-500/15 border border-red-500/30 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center justify-between">
                <span>{claimsError}</span>
                <button onClick={clearClaimsError} className="text-red-600 dark:text-red-400 hover:opacity-80">×</button>
              </div>
            )}

            {isLoadingClaims ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-white/20 dark:border-gray-300 border-t-white dark:border-t-white"></div>
              </div>
            ) : myClaims.length === 0 ? (
              <div className={`text-center py-12 ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>
                <p className="text-5xl mb-4">📬</p>
                <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} text-lg`}>No claims yet</p>
                <p className="text-sm mt-2">When you claim an item, it will appear here</p>
                <button
                  onClick={() => navigate('/student/items')}
                  className="mt-4 btn-primary"
                >
                  Browse Items
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {myClaims.map(claim => (
                  <div
                    key={claim.id}
                    onClick={() => handleViewClaim(claim)}
                    className={`${isDarkMode ? 'bg-navy-800 border-white/10 hover:bg-navy-700' : 'bg-white border-gray-200 hover:bg-gray-50'} border rounded-xl p-4 cursor-pointer transition-colors`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs font-bold uppercase tracking-widest ${
                            claim.status === 'Approved' ? 'text-emerald-600' : claim.status === 'Rejected' ? 'text-red-600' : 'text-blue-600'
                          }`}>{claim.status}</span>
                        </div>
                        <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm`}>Claim on Item ID: {claim.itemId.slice(0, 8)}</h4>
                        <p className={`text-xs ${isDarkMode ? 'text-white/50' : 'text-gray-500'} mt-1 line-clamp-2`}>{claim.description}</p>
                        <p className={`text-xs ${isDarkMode ? 'text-white/40' : 'text-gray-400'} mt-0.5`}>Submitted {timeAgo(claim.submittedAt)}</p>
                      </div>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={isDarkMode ? 'text-white/30' : 'text-gray-300'}>
                        <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Report Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={handleCloseDetail} />
          <div className={`relative ${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-w-[430px] max-h-[80vh] overflow-y-auto p-6`}>
            <div className="flex items-start justify-between mb-4">
              <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-lg`}>{selectedItem.title}</h3>
              <button onClick={handleCloseDetail} className={`text-2xl font-light ${isDarkMode ? 'text-white/50 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>×</button>
            </div>

            <div className="space-y-4">
              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Type & Status</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs font-bold uppercase tracking-widest ${
                    selectedItem.type === 'lost' ? 'text-crimson-600' : 'text-emerald-600'
                  }`}>
                    {selectedItem.type}
                  </span>
                  <StatusBadge status={selectedItem.status} type="item" />
                </div>
              </div>

              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Category</p>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedItem.category}</p>
              </div>

              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Location</p>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedItem.location}</p>
                {selectedItem.locationDetail && (
                  <p className={`text-xs mt-1 ${isDarkMode ? 'text-white/60' : 'text-gray-600'}`}>{selectedItem.locationDetail}</p>
                )}
              </div>

              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Description</p>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedItem.description}</p>
              </div>

              {selectedItem.tags && selectedItem.tags.length > 0 && (
                <div>
                  <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Tags</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedItem.tags.map(tag => (
                      <span key={tag} className={`text-xs px-2 py-1 rounded-full ${isDarkMode ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-700'}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Reported</p>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{formatDate(selectedItem.createdAt)}</p>
              </div>

              <button
                onClick={handleCloseDetail}
                className={`w-full py-2 mt-4 rounded-lg font-semibold text-sm transition-colors ${
                  isDarkMode
                    ? 'bg-white/10 hover:bg-white/20 text-white'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Claim Detail Modal */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={handleCloseDetail} />
          <div className={`relative ${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-w-[430px] max-h-[80vh] overflow-y-auto p-6`}>
            <div className="flex items-start justify-between mb-4">
              <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-lg`}>Claim Details</h3>
              <button onClick={handleCloseDetail} className={`text-2xl font-light ${isDarkMode ? 'text-white/50 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>×</button>
            </div>

            <div className="space-y-4">
              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Status</p>
                <p className={`text-sm font-bold mt-1 ${
                  selectedClaim.status === 'Approved' ? 'text-emerald-600' : selectedClaim.status === 'Rejected' ? 'text-red-600' : 'text-blue-600'
                }`}>
                  {selectedClaim.status}
                </p>
              </div>

              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Item ID</p>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'} font-mono`}>{selectedClaim.itemId}</p>
              </div>

              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Description</p>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedClaim.description}</p>
              </div>

              {selectedClaim.adminNote && (
                <div>
                  <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Admin Note</p>
                  <p className={`text-sm mt-1 ${isDarkMode ? 'text-white/70' : 'text-gray-700'} italic`}>{selectedClaim.adminNote}</p>
                </div>
              )}

              <div>
                <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Submitted</p>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{formatDate(selectedClaim.submittedAt)}</p>
              </div>

              {selectedClaim.reviewedAt && (
                <div>
                  <p className={`text-xs font-semibold uppercase ${isDarkMode ? 'text-white/50' : 'text-gray-500'}`}>Reviewed</p>
                  <p className={`text-sm mt-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{formatDate(selectedClaim.reviewedAt)}</p>
                </div>
              )}

              <button
                onClick={handleCloseDetail}
                className={`w-full py-2 mt-4 rounded-lg font-semibold text-sm transition-colors ${
                  isDarkMode
                    ? 'bg-white/10 hover:bg-white/20 text-white'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
