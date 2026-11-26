import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppLayout } from '@/components/shared/AppLayout'
import { ItemCard } from '@/components/shared/ItemCard'
import { useItemStore } from '@/store'
import { useUiStore } from '@/store'
import { ITEM_CATEGORIES } from '@/utils/constants'
import type { Item } from '@/types'

export function LostItemsPage() {
  const navigate = useNavigate()
  const isDarkMode = useUiStore(s => s.isDarkMode)
  
  // Items and filtering
  const allItems = useItemStore(s => s.items)
  const isLoading = useItemStore(s => s.isLoading)
  const hydrate = useItemStore(s => s.hydrate)

  // Manual search state
  const [manualSearch, setManualSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [showManual, setShowManual] = useState(false)

  // AI search state
  const [aiDescription, setAiDescription] = useState('')
  const [aiResults, setAiResults] = useState<Item[] | null>(null)
  const [isAiSearching, setIsAiSearching] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  // Filter only lost items for display
  const lostItems = allItems.filter(item => item.type === 'lost')

  // Manual search filtering
  const manuallyFiltered = lostItems.filter(item => {
    const q = manualSearch.toLowerCase()
    const matchSearch = !manualSearch ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    const matchCat = !categoryFilter || item.category === categoryFilter
    return matchSearch && matchCat
  })

  const handleAiSearch = async () => {
    if (!aiDescription.trim()) return
    setIsAiSearching(true)
    setAiError(null)
    setAiResults(null)

    try {
      // Attempt to call AI search endpoint
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/ai/matches/search?description=${encodeURIComponent(aiDescription)}&limit=10`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error('AI search endpoint not available')
      }

      const data = await response.json()

      // Filter results to show only found items (matches for lost items)
      const foundMatches = data.data.matches
        .map((m: any) => m.item)
        .filter((item: Item) => item.type === 'found')

      setAiResults(foundMatches)
      setShowManual(false)
    } catch (err) {
      // Backend endpoint not yet implemented
      setAiError('AI matching is currently under development by our backend team. It will be available soon.')
      setAiResults([])
    } finally {
      setIsAiSearching(false)
    }
  }

  const handleManualSearch = () => {
    setShowManual(true)
    setAiResults(null)
    setAiError(null)
  }

  const handleReportLost = () => {
    navigate('/student/report/lost')
  }

  return (
    <AppLayout>
      <div className={`${isDarkMode ? 'bg-navy-950' : 'bg-surface'}`}>
        {/* AI Search Section */}
        <div className="px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8 pb-8">
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="mb-6">
              <h2 className={`${isDarkMode ? 'text-white' : 'text-navy-900'} text-2xl font-bold mb-2`}>
                Find My Lost Item
              </h2>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Describe the item you lost, and CampusFind will help you discover potentially matching found items.
              </p>
            </div>

            {/* AI Search Form */}
            <div className={`${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-2xl p-6 mb-6`}>
              <label className="form-label">Item description</label>
              <textarea
                className="form-textarea min-h-[120px] mb-4"
                placeholder="Describe your lost item... e.g. Black Boat wireless earbuds lost near the library"
                value={aiDescription}
                onChange={e => setAiDescription(e.target.value)}
              />

              <button
                onClick={handleAiSearch}
                disabled={isAiSearching || !aiDescription.trim()}
                className="w-full btn-primary disabled:opacity-50 flex items-center justify-center gap-2 mb-4"
              >
                {isAiSearching ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" strokeDasharray="32" strokeDashoffset="12"/>
                    </svg>
                    Searching…
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z" fill="white"/>
                    </svg>
                    Search with AI
                  </>
                )}
              </button>

              {/* Error State */}
              {aiError && (
                <div className={`${isDarkMode ? 'bg-orange-900/20 border-orange-700/50' : 'bg-amber-50 border-amber-200'} border rounded-xl p-4 mb-4`}>
                  <div className="flex gap-3">
                    <div className="text-lg flex-shrink-0">⚠️</div>
                    <div>
                      <p className={`font-semibold ${isDarkMode ? 'text-orange-400' : 'text-amber-900'} text-sm mb-2`}>
                        AI Search Unavailable
                      </p>
                      <p className={`text-xs ${isDarkMode ? 'text-orange-300/80' : 'text-amber-800'} mb-3`}>
                        {aiError}
                      </p>
                      <button
                        onClick={handleManualSearch}
                        className={`text-xs font-semibold hover:underline ${isDarkMode ? 'text-orange-300' : 'text-amber-900'}`}
                      >
                        Try manual search instead →
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Divider */}
              <div className="flex items-center gap-3 my-4">
                <div className={`flex-1 h-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`} />
                <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>or</span>
                <div className={`flex-1 h-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`} />
              </div>

              {/* Manual Search Button */}
              <button
                onClick={handleManualSearch}
                className={`w-full py-3.5 rounded-full border font-semibold text-sm tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isDarkMode
                    ? 'border-navy-700 text-gray-300 hover:bg-navy-700 active:opacity-80 bg-navy-900'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50 active:opacity-80 bg-white'
                }`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Search Manually
              </button>
            </div>

            {/* AI Results */}
            {aiResults !== null && aiDescription && !aiError && (
              <div className={`${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-2xl p-6 mb-6`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-base`}>
                    {aiResults.length > 0
                      ? `${aiResults.length} possible match${aiResults.length > 1 ? 'es' : ''} found`
                      : 'No matches found'}
                  </h3>
                  <button
                    onClick={() => {
                      setAiResults(null)
                      setAiDescription('')
                    }}
                    className={`text-xs font-semibold hover:underline ${isDarkMode ? 'text-blue-400' : 'text-navy-700'}`}
                  >
                    Clear
                  </button>
                </div>

                {aiResults.length === 0 ? (
                  <div className={`text-center py-10 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>
                    <p className="text-3xl mb-2">🔍</p>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : ''}`}>No items matched.</p>
                    <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-600' : ''}`}>Try different keywords or browse manually.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {aiResults.map(item => (
                      <ItemCard key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* How AI Matching Helps */}
            {!aiResults && !showManual && (
              <div className={`${isDarkMode ? 'bg-navy-800/50 border-navy-700' : 'bg-gray-50 border-gray-200'} border rounded-2xl p-5 mb-6`}>
                <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm mb-3`}>
                  How AI Matching Helps
                </h4>
                <ul className={`text-xs space-y-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  <li className="flex gap-2">
                    <span className="font-semibold">1.</span>
                    <span>Describe the item you lost.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold">2.</span>
                    <span>CampusFind searches for potentially similar found-item reports.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold">3.</span>
                    <span>Review possible matches.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold">4.</span>
                    <span>Submit a claim if you believe an item belongs to you.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold">5.</span>
                    <span>The HOD/Admin verifies ownership before approval.</span>
                  </li>
                </ul>
              </div>
            )}

            {/* Can't Find CTA */}
            {!aiResults && !showManual && (
              <div className={`${isDarkMode ? 'bg-navy-800/50 border-navy-700' : 'bg-gray-50 border-gray-200'} border rounded-2xl p-5`}>
                <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm mb-2`}>
                  Can't find your item?
                </h4>
                <button
                  onClick={handleReportLost}
                  className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
                >
                  Report Lost Item →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Manual Search / Browse Section */}
        {showManual && (
          <div className="px-4 sm:px-6 lg:px-8 pb-8 border-t border-gray-200 dark:border-navy-700">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between mb-6 mt-6">
                <div>
                  <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-lg`}>
                    Browse All Lost Items
                  </h3>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                    View all lost-item reports from other students.
                  </p>
                </div>
                <button
                  onClick={() => setShowManual(false)}
                  className={`text-xs font-semibold hover:underline ${isDarkMode ? 'text-blue-400' : 'text-navy-700'}`}
                >
                  Back to AI Search
                </button>
              </div>

              {/* Manual Filters */}
              <div className="flex flex-wrap gap-3 items-center mb-6">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by title or description…"
                    value={manualSearch}
                    onChange={e => setManualSearch(e.target.value)}
                    className={`px-4 py-2.5 rounded-xl text-sm border ${
                      isDarkMode
                        ? 'bg-navy-800 border-navy-700 text-white placeholder-gray-500'
                        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:ring-2 ${isDarkMode ? 'focus:ring-blue-400' : 'focus:ring-navy-700'}`}
                  />
                </div>

                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className={`px-4 py-2.5 rounded-xl text-sm border appearance-none ${
                      isDarkMode
                        ? 'bg-navy-800 border-navy-700 text-white'
                        : 'bg-white border-gray-200 text-gray-900'
                    } focus:outline-none focus:ring-2 ${isDarkMode ? 'focus:ring-blue-400' : 'focus:ring-navy-700'}`}
                  >
                    <option value="">All Categories</option>
                    {ITEM_CATEGORIES.map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <svg
                    className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                      isDarkMode ? 'text-gray-500' : 'text-gray-400'
                    }`}
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                </div>

                <span className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} ml-auto`}>
                  {manuallyFiltered.length} item{manuallyFiltered.length !== 1 ? 's' : ''} found
                </span>
              </div>

              {/* Items Grid */}
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 dark:border-gray-700 border-t-gray-900 dark:border-t-white"/>
                </div>
              ) : manuallyFiltered.length === 0 ? (
                <div className={`text-center py-20 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>
                  <p className="text-5xl mb-4">📭</p>
                  <p className={`font-medium text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    No items match your search
                  </p>
                  <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-600' : ''}`}>
                    Try different keywords or report your lost item
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-6">
                  {manuallyFiltered.map(item => (
                    <ItemCard key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
