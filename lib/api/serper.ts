/**
 * Serper API Integration for Gift Suggestions
 * Uses Serper's shopping search to find gift options
 * Note: This file is kept for backwards compatibility but the main
 * gift recommendation flow now uses gemini.ts directly with tool calling
 */

export interface SerperGiftSuggestion {
  title: string
  link: string
  price?: string
  source?: string
  thumbnail?: string
  rating?: number
  reviews?: number
}

export interface GiftSearchParams {
  age: number
  gender?: string
  gradeLevel?: string
  bio?: string
  interests?: string[]
  query?: string
}

/**
 * Generate search query based on child's preferences
 */
function generateSearchQuery(params: GiftSearchParams): string {
  const { age, gender, interests, query } = params

  // If custom query provided, use it
  if (query) return query

  // Build query from child's attributes
  const parts: string[] = []

  // Add age-appropriate descriptor
  if (age <= 5) {
    parts.push('toddler gift')
  } else if (age <= 8) {
    parts.push('kids gift')
  } else if (age <= 12) {
    parts.push('tween gift')
  } else {
    parts.push('teen gift')
  }

  // Add gender if specified
  if (gender) {
    parts.push(`for ${gender.toLowerCase()}`)
  }

  // Add primary interest if available
  if (interests && interests.length > 0) {
    parts.push(interests[0].toLowerCase())
  }

  // Add age
  parts.push(`age ${age}`)

  return parts.join(' ')
}

/**
 * Search for gift suggestions using Serper API
 * Note: For AI-powered recommendations, use generateGiftRecommendations from gemini.ts
 */
export async function searchGiftSuggestions(
  params: GiftSearchParams
): Promise<SerperGiftSuggestion[]> {
  const apiKey = process.env.NEXT_PUBLIC_SERPER_API_KEY

  if (!apiKey) {
    console.error('[Serper] API key not found')
    return []
  }

  try {
    const query = generateSearchQuery(params)
    console.log('[Serper] Using basic query:', query)

    const response = await fetch('https://google.serper.dev/shopping', {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: query,
        gl: 'us', // Country: United States
        num: 10, // Get 10 results to filter from
      }),
    })

    if (!response.ok) {
      throw new Error(`Serper API error: ${response.status}`)
    }

    const data = await response.json()

    // Extract shopping results
    const results = data.shopping || []

    // Transform and filter results
    const suggestions: SerperGiftSuggestion[] = results
      .slice(0, 3) // Take top 3 results
      .map((item: {
        title?: string
        link?: string
        price?: string
        source?: string
        imageUrl?: string
        rating?: number
        reviews?: number
      }) => ({
        title: item.title || '',
        link: item.link || '',
        price: item.price || undefined,
        source: item.source || undefined,
        thumbnail: item.imageUrl || undefined,
        rating: item.rating || undefined,
        reviews: item.reviews || undefined,
      }))
      .filter((item: SerperGiftSuggestion) => item.title && item.link)

    console.log('[Serper] Found', suggestions.length, 'suggestions')
    return suggestions
  } catch (error) {
    console.error('[Serper] Error fetching suggestions:', error)
    return []
  }
}

/**
 * Get multiple gift suggestions with different queries
 * Useful for showing variety
 */
export async function getVariedGiftSuggestions(
  params: GiftSearchParams
): Promise<SerperGiftSuggestion[]> {
  const suggestions: SerperGiftSuggestion[] = []

  // Try with first interest
  if (params.interests && params.interests.length > 0) {
    const results = await searchGiftSuggestions({
      ...params,
      query: undefined, // Let it generate from params
    })
    suggestions.push(...results)
  }

  // If we need more, try with second interest
  if (suggestions.length < 3 && params.interests && params.interests.length > 1) {
    const altParams = {
      ...params,
      interests: [params.interests[1]], // Use second interest
    }
    const results = await searchGiftSuggestions(altParams)
    suggestions.push(...results)
  }

  // Return unique suggestions (avoid duplicates)
  const uniqueSuggestions = suggestions.filter(
    (item, index, self) => index === self.findIndex((t) => t.link === item.link)
  )

  return uniqueSuggestions.slice(0, 3)
}
