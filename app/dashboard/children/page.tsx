'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from '@/components/ui/card'
import { OrganizationAPI } from '@/lib/api/organization'
import { Child, ChildStatus } from '@/lib/types/organization'
import { IconPlus, IconSearch, IconUser } from '@tabler/icons-react'
import { calculateAge } from '@/lib/utils/date'

export default function ChildrenPage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()
  const [children, setChildren] = useState<Child[]>([])
  const [childrenLoading, setChildrenLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ChildStatus | 'all'>('all')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
    if (!loading && user && profile && profile.user_type === 'donor') {
      router.push('/feed')
    }
  }, [user, loading, profile, router])

  // Load children
  useEffect(() => {
    const loadChildren = async () => {
      if (!user || !profile || profile.user_type !== 'organization') {
        return
      }

      try {
        setChildrenLoading(true)
        const filters = {
          searchQuery: searchQuery || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
        }
        const data = await OrganizationAPI.getChildren(user.id, filters)
        setChildren(data)
      } catch (error) {
        console.error('[Children] Error loading children:', error)
      } finally {
        setChildrenLoading(false)
      }
    }

    if (user && profile) {
      loadChildren()
    }
  }, [user, profile, searchQuery, statusFilter])

  const handleAddChild = () => {
    router.push('/dashboard/children/new')
  }

  const handleViewChild = (childId: string) => {
    router.push(`/dashboard/children/${childId}`)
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
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Children</h1>
                  <p className="text-muted-foreground mt-1">
                    Manage children and their gift requests
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => router.push('/dashboard/children/template')}
                  >
                    Download Template
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push('/dashboard/children/upload')}
                  >
                    <IconPlus className="mr-2 h-4 w-4" />
                    Upload Forms
                  </Button>
                  <Button onClick={handleAddChild}>
                    <IconPlus className="mr-2 h-4 w-4" />
                    Add Manually
                  </Button>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as ChildStatus | 'all')}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="matched">Matched</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Children Grid */}
              {childrenLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <div className="space-y-3">
                          <div className="h-24 w-24 bg-gray-200 animate-pulse rounded-full mx-auto" />
                          <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4 mx-auto" />
                          <div className="h-3 bg-gray-200 animate-pulse rounded w-1/2 mx-auto" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : children.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <IconUser className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No children found</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Get started by adding your first child
                    </p>
                    <Button onClick={handleAddChild}>
                      <IconPlus className="mr-2 h-4 w-4" />
                      Add Child
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {children.map((child) => (
                    <Card
                      key={child.id}
                      className="cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={() => handleViewChild(child.id)}
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col items-center text-center">
                          {/* Photo */}
                          <div className="relative mb-4">
                            {child.photo_url ? (
                              <Image
                                src={child.photo_url}
                                alt={child.first_name}
                                width={96}
                                height={96}
                                className="h-24 w-24 rounded-full object-cover"
                                unoptimized
                              />
                            ) : (
                              <div className="h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center">
                                <IconUser className="h-12 w-12 text-gray-400" />
                              </div>
                            )}
                            {/* Status Badge */}
                            <div
                              className={`absolute -top-1 -right-1 h-4 w-4 rounded-full border-2 border-white ${
                                child.status === 'active'
                                  ? 'bg-green-500'
                                  : child.status === 'matched'
                                  ? 'bg-blue-500'
                                  : 'bg-gray-400'
                              }`}
                            />
                          </div>

                          {/* Name */}
                          <h3 className="text-lg font-semibold mb-1">{child.first_name}</h3>

                          {/* Details */}
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p>
                              {child.birthday ? `${calculateAge(child.birthday)} years old` : 'Age not set'}
                              {child.grade_level && ` • ${child.grade_level}`}
                            </p>
                            {child.gender && <p>{child.gender}</p>}
                          </div>

                          {/* Interests */}
                          {child.interests && child.interests.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-3 justify-center">
                              {child.interests.slice(0, 3).map((interest, i) => (
                                <span
                                  key={i}
                                  className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded"
                                >
                                  {interest}
                                </span>
                              ))}
                              {child.interests.length > 3 && (
                                <span className="text-xs text-muted-foreground px-2 py-1">
                                  +{child.interests.length - 3} more
                                </span>
                              )}
                            </div>
                          )}

                          {/* Status */}
                          <div className="mt-3">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                child.status === 'active'
                                  ? 'bg-green-100 text-green-800'
                                  : child.status === 'matched'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {child.status.charAt(0).toUpperCase() + child.status.slice(1)}
                            </span>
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
