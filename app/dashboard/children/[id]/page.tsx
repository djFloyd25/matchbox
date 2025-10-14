'use client'

import { useEffect, useState } from 'react'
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
import { Child, ChildStatus, GiftRequest } from '@/lib/types/organization'
import { IconUser, IconEdit, IconTrash, IconPlus, IconArrowLeft } from '@tabler/icons-react'
import { calculateAge, formatBirthday } from '@/lib/utils/date'

export default function ChildDetailPage() {
  const router = useRouter()
  const params = useParams()
  const childId = params.id as string
  const { user, profile, loading } = useAuth()

  const [child, setChild] = useState<Child | null>(null)
  const [gifts, setGifts] = useState<GiftRequest[]>([])
  const [childLoading, setChildLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)

  // Form state
  const [firstName, setFirstName] = useState('')
  const [birthday, setBirthday] = useState('')
  const [gender, setGender] = useState('')
  const [gradeLevel, setGradeLevel] = useState('')
  const [bio, setBio] = useState('')
  const [interests, setInterests] = useState('')
  const [status, setStatus] = useState<ChildStatus>('active')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
    if (!loading && user && profile && profile.user_type === 'donor') {
      router.push('/feed')
    }
  }, [user, loading, profile, router])

  // Load child data
  useEffect(() => {
    const loadChild = async () => {
      if (!user || !profile || profile.user_type !== 'organization') {
        return
      }

      try {
        setChildLoading(true)
        const childData = await OrganizationAPI.getChild(childId)
        if (childData) {
          setChild(childData)
          // Populate form
          setFirstName(childData.first_name)
          setBirthday(childData.birthday || '') // ISO date string (YYYY-MM-DD)
          setGender(childData.gender || '')
          setGradeLevel(childData.grade_level || '')
          setBio(childData.bio || '')
          setInterests(childData.interests?.join(', ') || '')
          setStatus(childData.status)
        }

        // Load gifts
        const giftsData = await OrganizationAPI.getGiftRequests(childId)
        setGifts(giftsData)
      } catch (error) {
        console.error('[Child Detail] Error loading child:', error)
      } finally {
        setChildLoading(false)
      }
    }

    if (user && profile && childId) {
      loadChild()
    }
  }, [user, profile, childId])

  const handleSave = async () => {
    setError('')

    if (!firstName.trim()) {
      setError('Name is required')
      return
    }

    if (!birthday) {
      setError('Birthday is required')
      return
    }

    // Validate birthday is a valid date
    const birthdayDate = new Date(birthday)
    if (isNaN(birthdayDate.getTime())) {
      setError('Please enter a valid birthday')
      return
    }

    try {
      setSaving(true)
      await OrganizationAPI.updateChild(childId, {
        first_name: firstName.trim(),
        birthday: birthday, // ISO date string (YYYY-MM-DD)
        gender: gender.trim() || undefined,
        grade_level: gradeLevel.trim() || undefined,
        bio: bio.trim() || undefined,
        interests: interests.trim() ? interests.split(',').map(i => i.trim()).filter(Boolean) : undefined,
        status,
      })

      // Reload child data
      const updatedChild = await OrganizationAPI.getChild(childId)
      setChild(updatedChild)
      setEditMode(false)
    } catch (error) {
      console.error('[Child Detail] Error saving:', error)
      setError('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this child? This will also delete all their gift requests.')) {
      return
    }

    try {
      await OrganizationAPI.deleteChild(childId)
      router.push('/dashboard/children')
    } catch (error) {
      console.error('[Child Detail] Error deleting:', error)
      alert('Failed to delete child')
    }
  }

  const handleAddGift = () => {
    router.push(`/dashboard/children/${childId}/gifts/new`)
  }

  if (loading || (user && !profile) || childLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user || !child) {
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
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/children')}>
                    <IconArrowLeft className="h-5 w-5" />
                  </Button>
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">{child.first_name}</h1>
                    <p className="text-muted-foreground mt-1">
                      {child.birthday ? (
                        <>
                          {calculateAge(child.birthday)} years old • Birthday: {formatBirthday(child.birthday)}
                        </>
                      ) : (
                        'Birthday not set'
                      )}
                      {child.grade_level && ` • ${child.grade_level}`}
                    </p>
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

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Child Profile */}
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Profile Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    {editMode ? (
                      <>
                        <div>
                          <Label htmlFor="firstName">Name *</Label>
                          <Input
                            id="firstName"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="First name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="birthday">Birthday *</Label>
                          <Input
                            id="birthday"
                            type="date"
                            value={birthday}
                            onChange={(e) => setBirthday(e.target.value)}
                          />
                        </div>
                        <div>
                          <Label htmlFor="gender">Gender</Label>
                          <Input
                            id="gender"
                            value={gender}
                            onChange={(e) => setGender(e.target.value)}
                            placeholder="Gender (optional)"
                          />
                        </div>
                        <div>
                          <Label htmlFor="gradeLevel">Grade Level</Label>
                          <Input
                            id="gradeLevel"
                            value={gradeLevel}
                            onChange={(e) => setGradeLevel(e.target.value)}
                            placeholder="e.g., 3rd Grade"
                          />
                        </div>
                        <div>
                          <Label htmlFor="interests">Interests</Label>
                          <Input
                            id="interests"
                            value={interests}
                            onChange={(e) => setInterests(e.target.value)}
                            placeholder="Comma separated (e.g., art, reading, sports)"
                          />
                        </div>
                        <div>
                          <Label htmlFor="bio">Bio</Label>
                          <Textarea
                            id="bio"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell us about this child..."
                            rows={4}
                          />
                        </div>
                        <div>
                          <Label htmlFor="status">Status</Label>
                          <Select value={status} onValueChange={(value) => setStatus(value as ChildStatus)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                              <SelectItem value="matched">Matched</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-center">
                          {child.photo_url ? (
                            <Image
                              src={child.photo_url}
                              alt={child.first_name}
                              width={128}
                              height={128}
                              className="h-32 w-32 rounded-full object-cover"
                              unoptimized
                            />
                          ) : (
                            <div className="h-32 w-32 rounded-full bg-gray-100 flex items-center justify-center">
                              <IconUser className="h-16 w-16 text-gray-400" />
                            </div>
                          )}
                        </div>
                        {child.bio && (
                          <div>
                            <Label>Bio</Label>
                            <p className="text-sm mt-1">{child.bio}</p>
                          </div>
                        )}
                        {child.interests && child.interests.length > 0 && (
                          <div>
                            <Label>Interests</Label>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {child.interests.map((interest, i) => (
                                <span
                                  key={i}
                                  className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-full"
                                >
                                  {interest}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div>
                          <Label>Status</Label>
                          <div className="mt-2">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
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
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Drawing Section */}
                {child.drawing_url && (
                  <Card className="border-purple-200 bg-purple-50">
                    <CardHeader>
                      <CardTitle className="text-purple-900">Child&apos;s Drawing</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-white rounded-lg p-4 border-2 border-purple-300">
                        <Image
                          src={child.drawing_url}
                          alt={`${child.first_name}'s drawing`}
                          width={600}
                          height={400}
                          className="w-full h-auto rounded"
                          unoptimized
                        />
                      </div>
                      <p className="text-xs text-purple-700 mt-2 text-center">
                        This drawing shows what makes {child.first_name} happy and will be shared with donors
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

                {/* Gift Requests */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <CardTitle>Gift Requests ({gifts.length})</CardTitle>
                    <Button size="sm" onClick={handleAddGift}>
                      <IconPlus className="mr-2 h-4 w-4" />
                      Add Gift
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {gifts.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-sm text-muted-foreground mb-4">
                          No gift requests yet
                        </p>
                        <Button size="sm" onClick={handleAddGift}>
                          <IconPlus className="mr-2 h-4 w-4" />
                          Add First Gift
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {gifts.map((gift) => (
                          <div
                            key={gift.id}
                            className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                            onClick={() => router.push(`/dashboard/children/${childId}/gifts/${gift.id}`)}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-medium">{gift.item_name}</h4>
                                {gift.description && (
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {gift.description}
                                  </p>
                                )}
                                {gift.estimated_price && (
                                  <p className="text-sm font-medium text-green-600 mt-1">
                                    ${gift.estimated_price.toFixed(2)}
                                  </p>
                                )}
                              </div>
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
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
