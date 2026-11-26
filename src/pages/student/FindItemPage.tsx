import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUiStore, useItemStore } from '@/store'
import { AppLayout } from '@/components/shared/AppLayout'
import { searchFoundItems, type SearchResult } from '@/utils/searchEngine'

export function FindItemPage() {
  const navigate = useNavigate()
  const isDarkMode = useUiStore(s => s.isDarkMode)
  const allItems = useItemStore(s => s.items)
  
  const [description, setDescription] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchMode, setSearchMode] = useState<'ai' | 'text'>('text')

  const performTextSearch = () => {
    if (!description.trim()) return

    setIsSearching(true)
    setError(null)
    setSearchMode('text')

    // Simulate slight delay for UX
    setTimeout(() => {
      const foundItems = allItems.filter(item => item.type === 'found' && item.status === 'Available')

      if (foundItems.length === 0) {
        setError('No matching found-item reports are currently available.')
        setSearchResults([])
        setIsSearching(false)
        return
      }

      const results = searchFoundItems(description, foundItems)

      if (results.length === 0) {
        setError('No items matched your description. Try different keywords.')
        setSearchResults([])
      } else {
        setSearchResults(results)
      }
      setIsSearching(false)
    }, 400)
  }

  const handleAiSearch = async () => {
    if (!description.trim()) return
    setIsSearching(true)
    setError(null)
    setSearchMode('ai')

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/ai/matches/search?description=${encodeURIComponent(description)}&limit=10`,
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
      const results = data.data.matches.map((m: any) => ({
        item: m.item,
        relevanceScore: m.score,
        matchedFields: m.matchedFields || [],
      }))
      setSearchResults(results)
    } catch (err) {
      setError('Advanced AI matching requires backend support (coming soon). Try Text Search instead using keywords from your description.')
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <AppLayout showBack title="Find my item">
      <div className={`px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8 pb-8 ${isDarkMode ? 'bg-navy-950' : 'bg-surface'}`}>
        <div className="max-w-4xl mx-auto">
          {/* Search Header */}
          <div className="mb-8">
            <h2 className={`${isDarkMode ? 'text-white' : 'text-navy-900'} text-2xl font-bold mb-2`}>
              Find My Item
            </h2>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Describe what you lost. We'll search through available found-item reports and show you potential matches.
            </p>
          </div>

          {/* Search Input */}
          <div className={`${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-2xl p-6 mb-6 shadow-sm`}>
            <label className="form-label">What did you lose?</label>
            <textarea
              className="form-textarea min-h-[120px] mb-4"
              placeholder="Example: Black Boat wireless earbuds lost near the library on Monday. Have scratches on the charging case."
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
            <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} mb-6`}>
              Include: item type, color, brand, location, date, and any unique markings. Detailed descriptions get better results.
            </p>

            {/* Search Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={performTextSearch}
                disabled={isSearching || !description.trim()}
                className="flex-1 btn-primary disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSearching && searchMode === 'text' ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" strokeDasharray="32" strokeDashoffset="12"/>
                    </svg>
                    Searching…
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="11" cy="11" r="7" stroke="white" strokeWidth="2"/>
                      <path d="M21 21l-4.35-4.35" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Text Search
                  </>
                )}
              </button>
              <button
                onClick={handleAiSearch}
                disabled={isSearching || !description.trim()}
                className={`flex-1 py-3.5 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                  isDarkMode
                    ? 'border border-blue-500 text-blue-400 hover:bg-blue-500/10 disabled:opacity-50'
                    : 'border border-navy-700 text-navy-700 hover:bg-navy-700/5 disabled:opacity-50'
                }`}
              >
                {isSearching && searchMode === 'ai' ? (
                  <>
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeDasharray="32" strokeDashoffset="12"/>
                    </svg>
                    AI Searching…
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z" fill="currentColor"/>
                    </svg>
                    AI Search (Beta)
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className={`${isDarkMode ? 'bg-orange-900/20 border-orange-700/50' : 'bg-amber-50 border-amber-200'} border rounded-xl p-4 mb-6`}>
              <div className="flex gap-3">
                <div className="text-lg flex-shrink-0">⚠️</div>
                <div>
                  <p className={`font-semibold ${isDarkMode ? 'text-orange-400' : 'text-amber-900'} text-sm mb-1`}>
                    {searchMode === 'ai' ? 'AI Search Unavailable' : 'No Matches'}
                  </p>
                  <p className={`text-xs ${isDarkMode ? 'text-orange-300/80' : 'text-amber-800'}`}>
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Search Results */}
          {searchResults !== null && searchResults.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-base`}>
                  {searchResults.length} Potential Match{searchResults.length > 1 ? 'es' : ''} Found
                </h3>
                <span className={`text-xs font-semibold ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  {searchMode === 'ai' ? 'AI Matched' : 'Text Search'}
                </span>
              </div>

              <div className="space-y-3">
                {searchResults.map((result) => (
                  <div
                    key={result.item.id}
                    className={`${isDarkMode ? 'bg-navy-800 border-navy-700' : 'bg-white border-gray-200'} border rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer`}
                    onClick={() => navigate(`/student/items/${result.item.id}`)}
                  >
                    <div className="flex items-start gap-4">
                      {/* Relevance Score Badge */}
                      <div className="flex-shrink-0 w-14 h-14 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg flex-col">
                        <span>{Math.round(result.relevanceScore)}%</span>
                        <span className="text-[9px] font-normal">Match</span>
                      </div>

                      {/* Item Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
                            {result.item.title}
                          </h4>
                          <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-tight">
                            Found
                          </span>
                        </div>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} line-clamp-2 mb-2`}>
                          {result.item.description}
                        </p>
                        <div className="flex items-center gap-3 text-xs">
                          <span className={isDarkMode ? 'text-gray-500' : 'text-gray-500'}>
                            📍 {result.item.location}
                          </span>
                          <span className={isDarkMode ? 'text-gray-500' : 'text-gray-500'}>
                            📅 {new Date(result.item.date).toLocaleDateString()}
                          </span>
                        </div>
                        {result.matchedFields.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {result.matchedFields.slice(0, 3).map((field, i) => (
                              <span
                                key={i}
                                className={`text-[10px] font-semibold uppercase tracking-tight px-2 py-1 rounded ${
                                  field.includes('title')
                                    ? isDarkMode
                                      ? 'bg-blue-500/20 text-blue-300'
                                      : 'bg-blue-100 text-blue-700'
                                    : isDarkMode
                                    ? 'bg-gray-700 text-gray-300'
                                    : 'bg-gray-200 text-gray-600'
                                }`}
                              >
                                {field.split(':')[0]}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Arrow */}
                      <svg
                        className={`w-5 h-5 flex-shrink-0 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setSearchResults(null)
                  setDescription('')
                }}
                className={`w-full mt-4 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                  isDarkMode
                    ? 'text-gray-400 hover:text-gray-300'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Clear and Search Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {searchResults !== null && searchResults.length === 0 && !error && (
            <div className={`text-center py-12 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>
              <p className="text-3xl mb-2">🔍</p>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                No items matched. Try searching with different keywords.
              </p>
            </div>
          )}

          {/* Help Section (when not searching) */}
          {searchResults === null && (
            <div className={`${isDarkMode ? 'bg-navy-800/50 border-navy-700' : 'bg-gray-50 border-gray-200'} border rounded-xl p-5`}>
              <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm mb-3`}>
                📝 Search Tips
              </h4>
              <ul className={`text-xs space-y-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <li>• <strong>Be specific:</strong> "Black Sony headphones" instead of just "headphones"</li>
                <li>• <strong>Include location:</strong> "Lost near the main building" helps narrow results</li>
                <li>• <strong>Add details:</strong> Color, brand, markings, or damage helps identify your item</li>
                <li>• <strong>Use keywords:</strong> Text Search works best with specific words from your description</li>
              </ul>
            </div>
          )}

          {/* Help Link */}
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/student/report/lost')}
              className={`text-xs font-semibold ${isDarkMode ? 'text-blue-400 hover:text-blue-300' : 'text-navy-700 hover:text-navy-900'}`}
            >
              Can't find your item? Report it as lost →
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
