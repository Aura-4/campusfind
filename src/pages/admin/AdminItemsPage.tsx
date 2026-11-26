import { useState } from 'react'
import { AppLayout } from '@/components/shared/AppLayout'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { MOCK_ITEMS } from '@/dev/mockItems'
import { timeAgo } from '@/utils/formatters'
import type { Item, ItemStatus } from '@/types'

const STATUSES: ItemStatus[] = [
  'Available', 'Claim Requested', 'Under Verification', 'Approved', 'Returned',
]

export function AdminItemsPage() {
  const [items, setItems] = useState<Item[]>(MOCK_ITEMS)
  const [selected, setSelected] = useState<Item | null>(null)

  const updateStatus = (id: string, status: ItemStatus) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, status } : i))
    setSelected(null)
  }

  return (
    <AppLayout>
      {/* Header */}
      <div className="bg-navy-900 px-4 sm:px-6 lg:px-8 pt-5 pb-8 lg:pt-8 lg:pb-10">
        <h2 className="text-white font-bold text-lg lg:text-2xl">All Items</h2>
        <p className="text-white/60 text-sm mt-0.5">{items.length} reports</p>
      </div>

      {/* Items grid: 1 col mobile → 2 col sm → 3 col lg */}
      <div className="px-4 sm:px-6 lg:px-8 mt-4
                      grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
        {items.map(item => (
          <div
            key={item.id}
            className="bg-white rounded-2xl shadow-card p-4 cursor-pointer
                       hover:shadow-md transition-shadow"
            onClick={() => setSelected(item)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${
                    item.type === 'lost' ? 'text-crimson-700' : 'text-navy-700'
                  }`}>{item.type}</span>
                  <StatusBadge status={item.status} type="item" />
                </div>
                <p className="font-semibold text-gray-900 text-sm truncate">{item.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {item.location} · {timeAgo(item.createdAt)}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">By: {item.reportedBy.name}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                className="text-gray-300 mt-1 flex-shrink-0">
                <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round"/>
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* Status update sheet — centred on desktop */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-t-3xl sm:rounded-2xl
                          w-full sm:max-w-sm p-6 pb-10 sm:pb-6">
            <h3 className="font-bold text-navy-900 text-base mb-1">{selected.title}</h3>
            <p className="text-xs text-gray-400 mb-4">Update item status</p>
            <div className="flex flex-col gap-2">
              {STATUSES.map(s => (
                <button
                  key={s}
                  onClick={() => updateStatus(selected.id, s)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium
                              transition-colors ${
                    selected.status === s
                      ? 'bg-navy-900 text-white'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
