'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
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
import { GiftRequest, GiftPriority, GiftCategory, GiftStatus, Child } from '@/lib/types/organization'
import { IconArrowLeft, IconEdit, IconTrash, IconExternalLink } from '@tabler/icons-react'

export default function GiftDetailPage() {
  const router = useRouter()
  const params = useParams()
  const childId = params.id as string
  const giftId = params.giftId as string
  const { user, profile, loading } = useAuth()

  const [child, setChild] = useState<Child | null>(null)
  const [gift, setGift] = useState<GiftRequest | null>(null)
  const [giftLoading, setGiftLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)

  // Form state
  const [itemName, setItemName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<GiftCategory>('toy')
  const [estimatedPrice, setEstimatedPrice] = useState('')
  const [priority, setPriority] = useState<GiftPriority>('medium')
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState<GiftStatus>('pending')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadData = async () => {
      if (!user || !profile || profile.user_type !== 'organization') {
        return
      }

      try {
        setGiftLoading(true)

        // Load child
        const childData = await OrganizationAPI.getChild(childId)
        setChild(childData)

        // Load gift
        const gifts = await OrganizationAPI.getGiftRequests(childId)
        const giftData = gifts.find(g => g.id === giftId)

        if (giftData) {
          setGift(giftData)
          // Populate form
          setItemName(giftData.item_name)
          setDescription(giftData.description || '')
          setCategory(giftData.category || 'toy')
          setEstimatedPrice(giftData.estimated_price?.toString() || '')
          setPriority(giftData.priority)
          setUrl(giftData.url || '')
          setStatus(giftData.status)
        }
      } catch (error) {
        console.error('[Gift Detail] Error loading data:', error)
      } finally {
        setGiftLoading(false)
      }
    }

    if (user && profile && childId && giftId) {
      loadData()
    }
  }, [user, profile, childId, giftId])

  const handleSave = async () => {
    setError('')

    if (!itemName.trim()) {
      setError('Item name is required')
      return
    }

    try {
      setSaving(true)
      await OrganizationAPI.updateGiftRequest(giftId, {
        item_name: itemName.trim(),
        description: description.trim() || undefined,
        category,
        estimated_price: estimatedPrice ? Number(estimatedPrice) : undefined,
        priority,
        url: url.trim() || undefined,
        status,
      })

      // Reload gift data
      const gifts = await OrganizationAPI.getGiftRequests(childId)
      const updatedGift = gifts.find(g => g.id === giftId)
      if (updatedGift) {
        setGift(updatedGift)
      }
      setEditMode(false)
    } catch (error) {
      console.error('[Gift Detail] Error saving:', error)
      setError('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this gift request?')) {
      return
    }

    try {
      await OrganizationAPI.deleteGiftRequest(giftId)
      router.push(`/dashboard/children/${childId}`)
    } catch (error) {
      console.error('[Gift Detail] Error deleting:', error)
      alert('Failed to delete gift request')
    }
  }

  if (loading || (user && !profile) || giftLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user || !gift) {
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
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" onClick={() => router.push(`/dashboard/children/${childId}`)}>
                    <IconArrowLeft className="h-5 w-5" />
                  </Button>
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">{gift.item_name}</h1>
                    {child && (
                      <p className="text-muted-foreground mt-1">
                        For {child.first_name}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {editMode ? (
                    <>
                      <Button variant="outline" onClick={() => setEditMode(false)} disabled={saving}>
                        Cancel
                      </Button>
                      <Button onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" size="icon" onClick={handleDelete}>
                        <IconTrash className="h-4 w-4" />
                      </Button>
                      <Button onClick={() => setEditMode(true)}>
                        <IconEdit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {error && (
                <div className="rounded-md bg-red-50 p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Gift Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {editMode ? (
                    <>
                      <div>
                        <Label htmlFor="itemName">Item Name *</Label>
                        <Input
                          id="itemName"
                          value={itemName}
                          onChange={(e) => setItemName(e.target.value)}
                          placeholder="e.g., Art Supply Set"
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
                        <Label htmlFor="status">Status</Label>
                        <Select value={status} onValueChange={(value) => setStatus(value as GiftStatus)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="claimed">Claimed</SelectItem>
                            <SelectItem value="fulfilled">Fulfilled</SelectItem>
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
                      </div>
                    </>
                  ) : (
                    <>
                      {gift.description && (
                        <div>
                          <Label>Description</Label>
                          <p className="text-sm mt-1">{gift.description}</p>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Category</Label>
                          <p className="text-sm mt-1 capitalize">{gift.category || 'N/A'}</p>
                        </div>
                        <div>
                          <Label>Priority</Label>
                          <p className="text-sm mt-1">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                gift.priority === 'high'
                                  ? 'bg-red-100 text-red-800'
                                  : gift.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {gift.priority.charAt(0).toUpperCase() + gift.priority.slice(1)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {gift.estimated_price && (
                          <div>
                            <Label>Estimated Price</Label>
                            <p className="text-sm font-semibold text-green-600 mt-1">
                              ${gift.estimated_price.toFixed(2)}
                            </p>
                          </div>
                        )}
                        <div>
                          <Label>Status</Label>
                          <p className="text-sm mt-1">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                gift.status === 'pending'
                                  ? 'bg-orange-100 text-orange-800'
                                  : gift.status === 'claimed'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-green-100 text-green-800'
                              }`}
                            >
                              {gift.status.charAt(0).toUpperCase() + gift.status.slice(1)}
                            </span>
                          </p>
                        </div>
                      </div>

                      {gift.url && (
                        <div>
                          <Label>Product Link</Label>
                          <a
                            href={gift.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline flex items-center gap-1 mt-1"
                          >
                            View Product <IconExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}

                      {gift.claimed_by && gift.claimed_at && (
                        <div>
                          <Label>Claimed</Label>
                          <p className="text-sm mt-1">
                            {new Date(gift.claimed_at).toLocaleDateString()}
                          </p>
                        </div>
                      )}

                      {gift.fulfilled_at && (
                        <div>
                          <Label>Fulfilled</Label>
                          <p className="text-sm mt-1">
                            {new Date(gift.fulfilled_at).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
