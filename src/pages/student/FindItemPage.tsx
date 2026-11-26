import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUiStore } from '@/store'
import { AppLayout } from '@/components/shared/AppLayout'
import { ItemCard } from '@/components/shared/ItemCard'
import { useItemStore } from '@/store'
import type { Item } from '@/types'

export function FindItemPage() {
  const navigate = useNavigate()
  const isDarkMode = useUiStore(s => s.isDarkMode)
  const allItems = useItemStore(s => s.items)
  const [description, setDescription] = useState('')
  const [results, setResults] = useState<Item[] | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAiSearch = async () => {
    if (!description.trim()) return
    setIsSearching(true)
    setError(null)
    
    try {
      // Attempt to call AI search endpoint (backend-dependent)
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/ai/matches/search?description=${encodeURIComponent(description)}&limit=10`,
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
      
      // Results are ranked by score from backend
      setResults(data.matches.map((m: any) => m.item))
    } catch (err) {
      // Backend endpoint not yet implemented — show error and suggest fallback
      setError('AI matching is currently under development by our backend team. It will be available soon.')
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }

  // Manual search fallback: filter items by description/title on client side
  const handleManualSearch = () => {
    if (!description.trim()) return
    const q = description.toLowerCase()
    const filtered = allItems.filter(item =>
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    )
    setResults(filtered)
    setError(null)
  }

  return (
    <AppLayout showBack title="Find my item">
      <div className={`px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8 pb-8 ${isDarkMode ? 'bg-navy-950' : 'bg-surface'}`}>

        {/* Two-column layout on desktop: search left, info right */}
        <div className="max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Left: search form */}
          <div>
            <h2 className={`${isDarkMode ? 'text-white' : 'text-navy-900'} text-xl lg:text-2xl font-bold`}>What did you lose?</h2>
            <p className={`text-sm ${isDarkMode ? 'text-blue-400' : 'text-blue-500'} mt-1 mb-5`}>
              Describe your item and our AI will look for possible matches.
            </p>

            <div className="mb-1">
              <label className="form-label">Item description</label>
              <textarea
                className="form-textarea min-h-[140px] lg:min-h-[160px]"
                placeholder="I lost a black leather wallet near the library. It has a small silver logo and my college ID inside."
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
            <p className={`text-[11px] ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} mb-5`}>
              Include item type, color, brand, location, date and unique characteristics.
            </p>

            <button
              onClick={handleAiSearch}
              disabled={isSearching || !description.trim()}
              className="btn-primary disabled:opacity-50 mb-3"
            >
              {isSearching ? (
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

            <div className="flex items-center gap-3 my-3">
              <div className={`flex-1 h-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`} />
              <span className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>or</span>
              <div className={`flex-1 h-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`} />
            </div>

            <button
              onClick={() => navigate('/student/items')}
              className={`w-full py-3.5 rounded-full border font-semibold text-sm tracking-wide flex items-center justify-center gap-2
                           transition-all cursor-pointer ${
                             isDarkMode
                               ? 'border-navy-700 text-gray-300 hover:bg-navy-800 active:opacity-80 bg-navy-800'
                               : 'border-gray-300 text-gray-700 hover:bg-gray-50 active:opacity-80 bg-white'
                           }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Search Manually
            </button>
          </div>

          {/* Right: AI info box or results */}
          <div>
            {!results && !error ? (
              <div className={`${isDarkMode ? 'bg-navy-800' : 'bg-white'} rounded-2xl p-5 shadow-card dark:shadow-card-dark`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-xl ${isDarkMode ? 'bg-blue-900/40' : 'bg-navy-900/8'} flex items-center justify-center flex-shrink-0`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z" fill={isDarkMode ? '#93c5fd' : '#112240'}/>
                    </svg>
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>AI understands</p>
                    <p className={`text-xs ${isDarkMode ? 'text-blue-400' : 'text-blue-500'}`}>Natural descriptions and campus context</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {['Item type', 'Color', 'Brand', 'Location', 'Date'].map(tag => (
                    <span key={tag} className={`px-3 py-1 rounded-full ${isDarkMode ? 'bg-navy-700 text-gray-300' : 'bg-gray-100 text-gray-600'} text-xs font-medium`}>{tag}</span>
                  ))}
                </div>
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} font-medium mb-1`}>Unique details</p>
                <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Serial numbers, engravings, stickers, and other identifying features.</p>
              </div>
            ) : error ? (
              <div className={`${isDarkMode ? 'bg-orange-900/20 border-orange-700/50' : 'bg-amber-50 border-amber-200'} border rounded-2xl p-5`}>
                <div className="flex gap-3">
                  <div className="text-2xl flex-shrink-0">⚠️</div>
                  <div>
                    <p className={`font-semibold ${isDarkMode ? 'text-orange-400' : 'text-amber-900'} text-sm mb-1`}>AI Search Unavailable</p>
                    <p className={`text-xs ${isDarkMode ? 'text-orange-300/80' : 'text-amber-800'} mb-3`}>{error}</p>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={handleManualSearch}
                        className={`text-left text-xs font-semibold hover:underline ${isDarkMode ? 'text-orange-300' : 'text-amber-900'}`}
                      >
                        Try manual search instead →
                      </button>
                      <button
                        onClick={() => navigate('/student/items?type=found')}
                        className={`text-left text-xs font-semibold hover:underline ${isDarkMode ? 'text-orange-300' : 'text-amber-900'}`}
                      >
                        Browse found items →
                      </button>
                      <button
                        onClick={() => navigate('/student/report/lost')}
                        className={`text-left text-xs font-semibold hover:underline ${isDarkMode ? 'text-orange-300' : 'text-amber-900'}`}
                      >
                        Report your lost item →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} text-sm lg:text-base`}>
                    {(results as Item[]).length > 0
                      ? `${(results as Item[]).length} possible match${(results as Item[]).length > 1 ? 'es' : ''} found`
                      : 'No matches found'}
                  </h3>
                  <button onClick={() => { setResults(null); setError(null); }} className={`text-xs font-semibold hover:underline ${isDarkMode ? 'text-blue-400' : 'text-navy-700'}`}>
                    Clear
                  </button>
                </div>
                {(results as Item[]).length === 0 ? (
                  <div className={`text-center py-10 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>
                    <p className="text-3xl mb-2">🔍</p>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : ''}`}>No items matched.</p>
                    <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-600' : ''}`}>Try different keywords.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {(results as Item[]).map(item => <ItemCard key={item.id} item={item} />)}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
