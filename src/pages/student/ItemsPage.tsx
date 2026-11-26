import { useEffect, useState } from 'react'
import { AppLayout } from '@/components/shared/AppLayout'
import { ItemCard } from '@/components/shared/ItemCard'
import { useItemStore, useAuthStore } from '@/store'
import { ITEM_CATEGORIES } from '@/utils/constants'

export function ItemsPage() {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const user = useAuthStore(s => s.user)
  const items = useItemStore(s => s.items)
  const isLoading = useItemStore(s => s.isLoading)
  const hydrate = useItemStore(s => s.hydrate)

  useEffect(() => {
    // Ensure items are loaded from localStorage
    hydrate()
  }, [hydrate])

  // Filter only found items and apply visibility rules
  const foundItems = items.filter(item => {
    // Always include found items
    if (item.type !== 'found') return false
    
    // If the item is available, show it to everyone
    if (item.status === 'Available') return true
    
    // If item has been claimed (claimedBy is set), only show to:
    // 1. The person who reported it
    // 2. The person who claimed it
    if (item.claimedBy) {
      if (!user) return false
      const iReportedIt = item.reportedBy.id === user.id
      const iClaimedIt = item.claimedBy.id === user.id
      return iReportedIt || iClaimedIt
    }
    
    // Other statuses (Under Verification, Approved, Returned) - hide from general browsing
    return false
  })

  const filtered = foundItems.filter(item => {
    const q = search.toLowerCase()
    const matchSearch = !search ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    const matchCat = !categoryFilter || item.category === categoryFilter
    return matchSearch && matchCat
  })

  return (
    <AppLayout>
      {/* Header band */}
      <div className="bg-navy-900 dark:bg-navy-900 px-4 sm:px-6 lg:px-8 pt-5 pb-8 lg:pt-8 lg:pb-10">
        <h2 className="text-white font-bold text-lg lg:text-2xl mb-4">Browse Items</h2>
        {/* Search bar */}
        <div className="relative max-w-xl">
          <input
            className="w-full rounded-xl bg-white/15 backdrop-blur border border-white/20
                       px-4 py-2.5 pl-10 text-sm text-white placeholder-white/50
                       focus:outline-none focus:ring-2 focus:ring-white/30"
            placeholder="Search by title or description…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60"
            width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="white" strokeWidth="2"/>
            <path d="M21 21l-4.35-4.35" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-4 bg-surface dark:bg-navy-950">
        {/* Filters row - only category filter for found items */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <select
              className="pl-3 pr-7 py-1.5 rounded-full text-xs font-semibold
                         bg-white dark:bg-navy-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-navy-700 focus:outline-none appearance-none
                         hover:border-gray-300 dark:hover:border-blue-500 transition-colors"
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {ITEM_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <svg className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-600 dark:text-gray-400"
              width="10" height="10" viewBox="0 0 24 24" fill="none">
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>

          <span className="ml-auto text-xs text-gray-400 dark:text-gray-500 hidden sm:block">
            {filtered.length} item{filtered.length !== 1 ? 's' : ''} found
          </span>
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-500 mb-3 sm:hidden">
          {filtered.length} item{filtered.length !== 1 ? 's' : ''} found
        </p>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400 dark:text-gray-600">
          <p className="text-5xl mb-4">📭</p>
          <p className="font-medium text-gray-500 dark:text-gray-400 text-lg">No items match your search</p>
          <p className="text-sm mt-2">Try a different keyword or filter</p>
        </div>
      ) : isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 dark:border-gray-700 border-t-gray-900 dark:border-t-white"></div>
        </div>
      ) : (
        /* Grid: 1 col mobile → 2 col sm → 3 col lg → 4 col xl, properly centered */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5 pb-6">
          {filtered.map(item => <ItemCard key={item.id} item={item} />)}
        </div>
      )}
      </div>
    </AppLayout>
  )
}
