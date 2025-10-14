'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { SerperSearchResult } from '@/lib/api/gemini'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { IconSparkles, IconRefresh, IconExternalLink } from '@tabler/icons-react'

interface ChildDataForGemini {
  age: number
  gender?: string
  gradeLevel?: string
  bio?: string
  interests?: string[]
}

interface GiftSuggestionsProps {
  childAge: number
  childGender?: string
  childGradeLevel?: string
  childBio?: string
  childInterests?: string[]
  onSelectGift: (gift: SerperSearchResult) => void
}

export function GiftSuggestions({
  childAge,
  childGender,
  childGradeLevel,
  childBio,
  childInterests,
  onSelectGift,
}: GiftSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<SerperSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchSuggestions = async () => {
    setLoading(true)
    setError('')

    try {
      const childData: ChildDataForGemini = {
        age: childAge,
        gender: childGender,
        gradeLevel: childGradeLevel,
        bio: childBio,
        interests: childInterests,
      }

      const response = await fetch('/api/gifts/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(childData),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const result = await response.json()

      if (result.recommendations.length === 0) {
        setError('No suggestions found. Try adding interests to the child profile.')
      } else {
        setSuggestions(result.recommendations)
      }
    } catch (err) {
      console.error('[Gift Suggestions] Error:', err)
      setError('Failed to load gift suggestions')
    } finally {
      setLoading(false)
    }
  }

  // Auto-fetch on mount
  useEffect(() => {
    if (childAge > 0) {
      fetchSuggestions()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount

  const handleRefresh = () => {
    fetchSuggestions()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <IconSparkles className="h-5 w-5 text-purple-500" />
              AI Gift Suggestions
            </CardTitle>
            <CardDescription>
              Powered by Google Gemini AI + Shopping Search for personalized recommendations
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <IconRefresh className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border rounded-lg p-4 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-20 h-20 bg-gray-200 rounded" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="text-sm text-muted-foreground text-center py-8">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && suggestions.length === 0 && (
          <div className="text-sm text-muted-foreground text-center py-8">
            <p>No suggestions available yet.</p>
            <p className="mt-2">Click the refresh button to search for gifts.</p>
          </div>
        )}

        {!loading && suggestions.length > 0 && (
          <div className="space-y-4">
            {/* Scrollable Results List */}
            <div className="border rounded-lg">
              <div className="h-[500px] overflow-y-auto">
                <div className="p-2 space-y-2">
                  {suggestions.map((gift, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-3 hover:bg-gray-50 transition-colors bg-white"
                    >
                      <div className="flex gap-3">
                        {/* Thumbnail */}
                        {gift.thumbnail && (
                          <div className="flex-shrink-0">
                            <Image
                              src={gift.thumbnail}
                              alt={gift.title}
                              width={64}
                              height={64}
                              className="w-16 h-16 object-cover rounded"
                              unoptimized
                            />
                          </div>
                        )}

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm line-clamp-2 mb-1">
                            {gift.title}
                          </h4>

                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2 flex-wrap">
                            {gift.price && (
                              <span className="font-semibold text-green-600">
                                {gift.price}
                              </span>
                            )}
                            {gift.source && (
                              <span className="text-xs">{gift.source}</span>
                            )}
                            {gift.rating && (
                              <span className="text-xs">
                                ⭐ {gift.rating} {gift.reviews && `(${gift.reviews})`}
                              </span>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => onSelectGift(gift)}
                            >
                              Use This Gift
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              asChild
                            >
                              <a
                                href={gift.link}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <IconExternalLink className="h-3 w-3 mr-1" />
                                View
                              </a>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              💡 Suggestions based on age {childAge}
              {childInterests && childInterests.length > 0 && ` and interests: ${childInterests.join(', ')}`}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
