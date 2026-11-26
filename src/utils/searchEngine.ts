/**
 * Text-based search engine for lost item descriptions
 * Uses relevance scoring to find similar found items
 */

import type { Item } from '@/types'

export interface SearchResult {
  item: Item
  relevanceScore: number // 0-100
  matchedFields: string[]
}

/**
 * Calculate relevance score between user's lost item description and a found item
 * Uses weighted scoring across multiple fields
 */
export function calculateRelevance(description: string, item: Item): SearchResult | null {
  const query = description.toLowerCase()
  const queryTerms = query.split(/\s+/).filter(t => t.length > 2) // words > 2 chars

  if (queryTerms.length === 0) return null

  let score = 0
  const matchedFields: string[] = []

  // Title matching (highest weight: 0-100)
  const titleLower = item.title.toLowerCase()
  if (titleLower === query) {
    score += 100
    matchedFields.push('title:exact')
  } else if (titleLower.includes(query)) {
    score += 85
    matchedFields.push('title:contains')
  } else {
    queryTerms.forEach(term => {
      if (titleLower.includes(term)) {
        score += 25
        if (!matchedFields.includes('title:term')) matchedFields.push('title:term')
      }
    })
  }

  // Description matching (medium weight: 0-60)
  const descLower = item.description.toLowerCase()
  if (descLower.includes(query)) {
    score += 60
    matchedFields.push('description:contains')
  } else {
    queryTerms.forEach(term => {
      if (descLower.includes(term)) {
        score += 15
        if (!matchedFields.includes('description:term')) matchedFields.push('description:term')
      }
    })
  }

  // Category matching (lower weight: 0-20)
  const categoryLower = item.category.toLowerCase()
  queryTerms.forEach(term => {
    if (categoryLower.includes(term)) {
      score += 20
      if (!matchedFields.includes('category')) matchedFields.push('category')
    }
  })

  // Location matching (lowest weight: 0-10)
  const locationLower = item.location.toLowerCase()
  queryTerms.forEach(term => {
    if (locationLower.includes(term)) {
      score += 10
      if (!matchedFields.includes('location')) matchedFields.push('location')
    }
  })

  if (score > 0) {
    return {
      item,
      relevanceScore: Math.min(100, score),
      matchedFields: [...new Set(matchedFields)],
    }
  }

  return null
}

/**
 * Search for found items matching the user's lost item description
 */
export function searchFoundItems(description: string, foundItems: Item[]): SearchResult[] {
  if (!description.trim() || foundItems.length === 0) return []

  const scored = foundItems
    .map(item => calculateRelevance(description, item))
    .filter((r): r is SearchResult => r !== null)
    .sort((a, b) => b.relevanceScore - a.relevanceScore)

  return scored
}
