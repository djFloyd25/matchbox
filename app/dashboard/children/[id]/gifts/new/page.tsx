'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Image from 'next/image'
import { useAuth } from '@/lib/contexts/AuthContext'
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { OrganizationAPI } from '@/lib/api/organization'
import { GiftPriority, GiftCategory, Child } from '@/lib/types/organization'
import { GiftSuggestions } from '@/components/organization/gift-suggestions'
import { SerperSearchResult } from '@/lib/api/gemini'
import { calculateAge } from '@/lib/utils/date'
import { IconArrowLeft } from '@tabler/icons-react'

export default function NewGiftPage() {
  const router = useRouter()
  const params = useParams()
  const childId = params.id as string
  const { user, profile, loading } = useAuth()

  const [child, setChild] = useState<Child | null>(null)
  const [itemName, setItemName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<GiftCategory>('toy')
  const [estimatedPrice, setEstimatedPrice] = useState('')
  const [priority, setPriority] = useState<GiftPriority>('medium')
  const [url, setUrl] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadChild = async () => {
      if (!user || !profile || profile.user_type !== 'organization') {
        return
      }

      try {
        const childData = await OrganizationAPI.getChild(childId)
        setChild(childData)
      } catch (error) {
        console.error('[New Gift] Error loading child:', error)
      }
    }

    if (user && profile && childId) {
      loadChild()
    }
  }, [user, profile, childId])

  const handleSelectGift = (gift: SerperSearchResult) => {
    // Auto-fill form with suggested gift
    setItemName(gift.title)
    setUrl(gift.link)

    // Extract price if available
    if (gift.price) {
      // Parse price string (e.g., "$19.99" → "19.99")
      const priceMatch = gift.price.match(/[\d.]+/)
      if (priceMatch) {
        setEstimatedPrice(priceMatch[0])
      }
    }

    // Set image URL from thumbnail
    if (gift.thumbnail) {
      setImageUrl(gift.thumbnail)
    }

    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!itemName.trim()) {
      setError('Item name is required')
      return
    }

    try {
      setSaving(true)
      await OrganizationAPI.createGiftRequest({
        child_id: childId,
        item_name: itemName.trim(),
        description: description.trim() || undefined,
        category,
        estimated_price: estimatedPrice ? Number(estimatedPrice) : undefined,
        priority,
        url: url.trim() || undefined,
        image_url: imageUrl.trim() || undefined,
      })

      // Redirect back to child detail page
      router.push(`/dashboard/children/${childId}`)
    } catch (error) {
      console.error('[New Gift] Error creating gift:', error)
      setError('Failed to create gift request')
    } finally {
      setSaving(false)
    }
  }

  if (loading || (user && !profile)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" user={user} profile={profile} />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6 max-w-2xl mx-auto w-full">
              {/* Header */}
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => router.push(`/dashboard/children/${childId}`)}>
                  <IconArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Add Gift Request</h1>
                  {child && (
                    <p className="text-muted-foreground mt-1">
                      For {child.first_name}
                    </p>
                  )}
                </div>
              </div>

              {error && (
                <div className="rounded-md bg-red-50 p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              {/* AI Gift Suggestions */}
              {child && child.birthday && (
                <GiftSuggestions
                  childAge={calculateAge(child.birthday)}
                  childGender={child.gender}
                  childGradeLevel={child.grade_level}
                  childBio={child.bio}
                  childInterests={child.interests}
                  onSelectGift={handleSelectGift}
                />
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Gift Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="itemName">Item Name *</Label>
                      <Input
                        id="itemName"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="e.g., Art Supply Set"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Tell us more about this gift..."
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={category} onValueChange={(value) => setCategory(value as GiftCategory)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="toy">Toy</SelectItem>
                          <SelectItem value="book">Book</SelectItem>
                          <SelectItem value="clothing">Clothing</SelectItem>
                          <SelectItem value="school supplies">School Supplies</SelectItem>
                          <SelectItem value="electronics">Electronics</SelectItem>
                          <SelectItem value="sports">Sports</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="estimatedPrice">Estimated Price</Label>
                      <Input
                        id="estimatedPrice"
                        type="number"
                        step="0.01"
                        value={estimatedPrice}
                        onChange={(e) => setEstimatedPrice(e.target.value)}
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={priority} onValueChange={(value) => setPriority(value as GiftPriority)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="url">Product URL</Label>
                      <Input
                        id="url"
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://..."
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Optional link to the product online
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="imageUrl">Image URL</Label>
                      <Input
                        id="imageUrl"
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://..."
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Optional image URL (auto-filled from AI suggestions)
                      </p>
                      {imageUrl && (
                        <div className="mt-2">
                          <Image
                            src={imageUrl}
                            alt="Gift preview"
                            width={128}
                            height={128}
                            className="w-32 h-32 object-cover rounded-md border"
                            unoptimized
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push(`/dashboard/children/${childId}`)}
                        className="flex-1"
                        disabled={saving}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1" disabled={saving}>
                        {saving ? 'Creating...' : 'Create Gift Request'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
