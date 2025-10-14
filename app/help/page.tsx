'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/AuthContext'
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { IconHelp, IconMail, IconBook, IconBrandGithub } from '@tabler/icons-react'

export default function HelpPage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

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
            <div className="flex flex-col gap-6 py-4 md:gap-8 md:py-6 px-4 lg:px-6 max-w-3xl mx-auto w-full">
              {/* Header */}
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Get Help</h1>
                <p className="text-muted-foreground mt-1">
                  Resources and support for using Matchbox
                </p>
              </div>

              {/* Help Resources */}
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <IconBook className="h-5 w-5" />
                      Documentation
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Learn how to use Matchbox with our comprehensive guides
                    </p>
                    <ul className="text-sm space-y-2">
                      <li>• Getting started guide</li>
                      <li>• Adding children and gifts</li>
                      <li>• Managing donations</li>
                      <li>• Bulk import/export</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <IconMail className="h-5 w-5" />
                      Contact Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Need help? Get in touch with our support team
                    </p>
                    <p className="text-sm">
                      Email: <a href="mailto:support@matchbox.org" className="text-blue-600 hover:underline">
                        support@matchbox.org
                      </a>
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <IconBrandGithub className="h-5 w-5" />
                      Report an Issue
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Found a bug or have a feature request?
                    </p>
                    <p className="text-sm">
                      Submit an issue on our GitHub repository
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <IconHelp className="h-5 w-5" />
                      FAQs
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Quick answers to common questions
                    </p>
                    <ul className="text-sm space-y-2">
                      <li>• How do I add multiple children?</li>
                      <li>• What CSV format is supported?</li>
                      <li>• How do donors find my gifts?</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Tips */}
              <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-lg">💡 Quick Tips</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-2">
                    <li><strong>Bulk Import:</strong> Use the CSV import feature on the dashboard to add multiple children at once</li>
                    <li><strong>Birthday Matching:</strong> Make sure to enter accurate birthdays for better gift matching</li>
                    <li><strong>Gift Details:</strong> Add clear descriptions and estimated prices to help donors</li>
                    <li><strong>Export Data:</strong> Download your children data anytime for backup or reporting</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
