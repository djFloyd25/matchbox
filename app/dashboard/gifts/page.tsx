'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/AuthContext'
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Card, CardContent } from '@/components/ui/card'
import { OrganizationAPI } from '@/lib/api/organization'
import { GiftRequest, GiftStatus, GiftPriority } from '@/lib/types/organization'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { IconGift } from '@tabler/icons-react'

export default function GiftRequestsPage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()
  const [gifts, setGifts] = useState<GiftRequest[]>([])
  const [giftsLoading, setGiftsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<GiftStatus | 'all'>('all')
  const [priorityFilter, setPriorityFilter] = useState<GiftPriority | 'all'>('all')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
    if (!loading && user && profile && profile.user_type === 'donor') {
      router.push('/feed')
    }
  }, [user, loading, profile, router])

  // Load all gift requests
  useEffect(() => {
    const loadGifts = async () => {
      if (!user || !profile || profile.user_type !== 'organization') {
        return
      }

      try {
        setGiftsLoading(true)
        const data = await OrganizationAPI.getAllGiftRequests(user.id, {
          status: statusFilter !== 'all' ? statusFilter : undefined,
          priority: priorityFilter !== 'all' ? priorityFilter : undefined,
        })
        setGifts(data)
      } catch (error) {
        console.error('[Gift Requests] Error loading gifts:', error)
      } finally {
        setGiftsLoading(false)
      }
    }

    if (user && profile) {
      loadGifts()
    }
  }, [user, profile, statusFilter, priorityFilter])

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
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
              {/* Header */}
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Gift Requests</h1>
                <p className="text-muted-foreground mt-1">
                  All gift requests across all children
                </p>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as GiftStatus | 'all')}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="claimed">Claimed</SelectItem>
                    <SelectItem value="fulfilled">Fulfilled</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter(value as GiftPriority | 'all')}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Gifts List */}
              {giftsLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <div className="space-y-3">
                          <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4" />
                          <div className="h-3 bg-gray-200 animate-pulse rounded w-1/2" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : gifts.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <IconGift className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No gift requests found</h3>
                    <p className="text-sm text-muted-foreground">
                      Add children and their gift requests to get started
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {gifts.map((gift) => (
                    <Card
                      key={gift.id}
                      className="cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={() => {
                        // Navigate to gift detail (need child_id)
                        console.log('Gift clicked:', gift.id)
                      }}
                    >
                      <CardContent className="p-6">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <h3 className="font-semibold">{gift.item_name}</h3>
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                gift.status === 'pending'
                                  ? 'bg-orange-100 text-orange-800'
                                  : gift.status === 'claimed'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-green-100 text-green-800'
                              }`}
                            >
                              {gift.status}
                            </span>
                          </div>

                          {gift.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {gift.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between text-sm">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                gift.priority === 'high'
                                  ? 'bg-red-100 text-red-800'
                                  : gift.priority === 'medium'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {gift.priority} priority
                            </span>
                            {gift.estimated_price && (
                              <span className="font-semibold text-green-600">
                                ${gift.estimated_price.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
