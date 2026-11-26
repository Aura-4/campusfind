import { useEffect, useState } from 'react'
import { aiMatchApi } from '@/api/aiMatchApi'
import { ItemCard } from './ItemCard'
import type { AiMatch } from '@/types'

interface AiMatchesProps {
  itemId: string
  limit?: number
  title?: string
}

export function AiMatches({ itemId, limit = 5, title }: AiMatchesProps) {
  const [matches, setMatches] = useState<AiMatch[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchMatches = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const { data } = await aiMatchApi.getMatches(itemId, limit)
        setMatches(data.matches)
      } catch (err) {
        setError('AI matching temporarily unavailable')
        setMatches([])
      } finally {
        setIsLoading(false)
      }
    }

    if (itemId) {
      fetchMatches()
    }
  }, [itemId, limit])

  if (error) {
    return (
      <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <p className="text-sm text-amber-700">{error}</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="mt-8 flex justify-center">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-gray-200 border-t-gray-900"></div>
      </div>
    )
  }

  if (matches.length === 0) {
    return (
      <div className="mt-8 p-4 bg-gray-50 rounded-xl text-center">
        <p className="text-sm text-gray-500">No possible matches found</p>
      </div>
    )
  }

  return (
    <div className="mt-8">
      <h2 className="text-lg font-bold text-gray-900 mb-4">
        {title ?? '🤖 AI Possible Matches'}
      </h2>
      <p className="text-xs text-gray-500 mb-4">Our AI found {matches.length} similar item(s)</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
        {matches.map((match) => (
          <div key={match.item.id} className="relative">
            <ItemCard item={match.item} />
            <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              {match.score}% match
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
