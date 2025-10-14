import { NextResponse } from 'next/server'
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai'

export interface ChildDataForGemini {
  age: number
  gender?: string
  gradeLevel?: string
  bio?: string
  interests?: string[]
}

export interface SerperSearchResult {
  title: string
  link: string
  price?: string
  source?: string
  thumbnail?: string
  rating?: number
  reviews?: number
}

export interface GeminiGiftResult {
  recommendations: SerperSearchResult[]
  reasoning: string
  searchQuery: string
  searchQueries?: string[]
}

/**
 * Call Serper API to search for gifts
 */
async function callSerperAPI(searchQuery: string, numResults: number = 20): Promise<SerperSearchResult[]> {
  const apiKey = process.env.SERPER_API_KEY

  if (!apiKey) {
    console.error('[Serper] API key not found')
    return []
  }

  try {
    console.log('[Serper] Searching for:', searchQuery)

    const response = await fetch('https://google.serper.dev/shopping', {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: searchQuery,
        gl: 'us',
        num: numResults,
      }),
    })

    if (!response.ok) {
      throw new Error(`Serper API error: ${response.status}`)
    }

    const data = await response.json()
    const results = data.shopping || []

    return results.map((item: {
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
    })).filter((item: SerperSearchResult) => item.title && item.link)
  } catch (error) {
    console.error('[Serper] Error:', error)
    return []
  }
}

/**
 * Generate smart gift recommendations using Gemini AI with Serper tool
 */
async function generateGiftRecommendations(
  childData: ChildDataForGemini
): Promise<GeminiGiftResult> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    console.error('[Gemini] API key not found')
    // Fallback to basic search
    const fallbackQuery = generateFallbackQuery(childData)
    const results = await callSerperAPI(fallbackQuery)
    return {
      recommendations: results,
      reasoning: 'Using fallback query generation (no API key)',
      searchQuery: fallbackQuery,
    }
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
      tools: [
        {
          functionDeclarations: [
            {
              name: 'search_gifts_multiple',
              description: 'Search for gift products using Google Shopping with multiple diverse queries. Use this to find a variety of gift items.',
              parameters: {
                type: SchemaType.OBJECT,
                properties: {
                  queries: {
                    type: SchemaType.ARRAY,
                    description: 'Array of 3 diverse search queries to get varied gift options',
                    items: {
                      type: SchemaType.STRING,
                    },
                  },
                },
                required: ['queries'],
              },
            },
          ],
        },
      ],
    })

    const prompt = createToolPrompt(childData)
    console.log('[Gemini] Analyzing child profile with tools:', childData)

    const chat = model.startChat()
    const result = await chat.sendMessage(prompt)
    const response = result.response

    // Handle function calls
    if (response.functionCalls() && response.functionCalls()!.length > 0) {
      const functionCall = response.functionCalls()![0]

      if (functionCall.name === 'search_gifts_multiple') {
        const queries = (functionCall.args as { queries: string[] }).queries
        console.log('[Gemini] Requesting multiple gift searches:', queries)

        // Call Serper API concurrently for all queries with 10 results each
        const searchPromises = queries.map(query => callSerperAPI(query, 10))
        const allResults = await Promise.all(searchPromises)

        // Flatten and combine all results
        const combinedResults = allResults.flat()

        console.log(`[Gemini] Combined ${combinedResults.length} results from ${queries.length} queries`)

        // Return results immediately without sending back to Gemini for analysis
        return {
          recommendations: combinedResults,
          reasoning: '',
          searchQuery: queries.join(', '),
          searchQueries: queries,
        }
      }
    }

    // If no function call was made, use fallback
    const fallbackQuery = generateFallbackQuery(childData)
    const results = await callSerperAPI(fallbackQuery)
    return {
      recommendations: results,
      reasoning: '',
      searchQuery: fallbackQuery,
    }
  } catch (error) {
    console.error('[Gemini] Error:', error)
    // Fallback to basic search
    const fallbackQuery = generateFallbackQuery(childData)
    const results = await callSerperAPI(fallbackQuery)
    return {
      recommendations: results,
      reasoning: 'Error occurred, using fallback search',
      searchQuery: fallbackQuery,
    }
  }
}

/**
 * Create the prompt for Gemini with tool calling
 */
function createToolPrompt(childData: ChildDataForGemini): string {
  const { age, gender, gradeLevel, bio, interests } = childData

  return `You are a gift recommendation expert. Analyze this child's profile and use the search_gifts_multiple tool to find diverse gift options.

Child Profile:
- Age: ${age} years old
- Gender: ${gender || 'Not specified'}
- Grade Level: ${gradeLevel || 'Not specified'}
- Bio: ${bio || 'Not provided'}
- Interests: ${interests && interests.length > 0 ? interests.join(', ') : 'Not specified'}

Your task:
1. Analyze the child's profile deeply, considering developmental stage, likely preferences, and interests
2. Create 3 DIFFERENT optimized search queries that explore diverse gift categories
3. Each query should focus on a different aspect of their interests or different gift types
4. Use the search_gifts_multiple tool with your 3 queries

Guidelines for search queries:
- Keep each query concise and specific (3-6 words)
- Focus on age-appropriate items
- Make them DIVERSE - don't just vary keywords slightly
- Make them shopping-search optimized (e.g., "anime art supplies age 7", "girls chapter books age 7", "drawing tablet kids")
- Consider safety and developmental appropriateness

Example for a 7-year-old who likes drawing, anime, and reading:
Query 1: "anime drawing art set age 7"
Query 2: "chapter books manga style kids"
Query 3: "sketch pad colored pencils beginner"

Call the search_gifts_multiple tool now with your 3 diverse optimized queries.`
}

/**
 * Fallback query generation when Gemini is unavailable
 */
function generateFallbackQuery(childData: ChildDataForGemini): string {
  const { age, gender, interests } = childData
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
 * POST /api/gifts/suggestions
 * Generate gift suggestions based on child data
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const childData: ChildDataForGemini = body

    // Validate required fields
    if (!childData.age || childData.age <= 0) {
      return NextResponse.json(
        { error: 'Valid age is required' },
        { status: 400 }
      )
    }

    console.log('[Gift Suggestions API] Generating recommendations for:', childData)

    const result = await generateGiftRecommendations(childData)

    return NextResponse.json(result)
  } catch (error) {
    console.error('[Gift Suggestions API] Error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}
