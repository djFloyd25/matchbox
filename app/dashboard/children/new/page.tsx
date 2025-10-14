'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
import { ChildStatus } from '@/lib/types/organization'
import { IconArrowLeft } from '@tabler/icons-react'

export default function NewChildPage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()

  const [firstName, setFirstName] = useState('')
  const [birthday, setBirthday] = useState('')
  const [gender, setGender] = useState('')
  const [gradeLevel, setGradeLevel] = useState('')
  const [bio, setBio] = useState('')
  const [interests, setInterests] = useState('')
  const [status, setStatus] = useState<ChildStatus>('active')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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

    if (!user) {
      setError('You must be logged in')
      return
    }

    try {
      setSaving(true)
      const child = await OrganizationAPI.createChild(user.id, {
        first_name: firstName.trim(),
        birthday: birthday, // ISO date string (YYYY-MM-DD)
        gender: gender.trim() || undefined,
        grade_level: gradeLevel.trim() || undefined,
        bio: bio.trim() || undefined,
        interests: interests.trim() ? interests.split(',').map(i => i.trim()).filter(Boolean) : undefined,
        status,
      })

      // Redirect to child detail page
      router.push(`/dashboard/children/${child.id}`)
    } catch (error) {
      console.error('[New Child] Error creating child:', error)
      setError('Failed to create child')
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
                <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/children')}>
                  <IconArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Add New Child</h1>
                  <p className="text-muted-foreground mt-1">
                    Create a profile for a child in your program
                  </p>
                </div>
              </div>

              {error && (
                <div className="rounded-md bg-red-50 p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Child Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="birthday">Birthday *</Label>
                      <Input
                        id="birthday"
                        type="date"
                        value={birthday}
                        onChange={(e) => setBirthday(e.target.value)}
                        required
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Used for matching birthday gifts
                      </p>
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
                      <p className="text-xs text-muted-foreground mt-1">
                        Separate multiple interests with commas
                      </p>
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

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push('/dashboard/children')}
                        className="flex-1"
                        disabled={saving}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1" disabled={saving}>
                        {saving ? 'Creating...' : 'Create Child'}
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
