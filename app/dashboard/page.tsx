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
import { StatsCards } from '@/components/organization/stats-cards'
import { QuickActions } from '@/components/organization/quick-actions'
import { RecentActivity } from '@/components/organization/recent-activity'
import { BulkImportModal } from '@/components/organization/bulk-import-modal'
import { OrganizationAPI } from '@/lib/api/organization'
import { OrganizationStats, DashboardActivity } from '@/lib/types/organization'
import { generateCSV, downloadCSV } from '@/lib/utils/csv'

export default function DashboardPage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()
  const [stats, setStats] = useState<OrganizationStats | null>(null)
  const [activities] = useState<DashboardActivity[]>([])
  const [statsLoading, setStatsLoading] = useState(true)
  const [importModalOpen, setImportModalOpen] = useState(false)

  // Middleware ensures user is authenticated, onboarding completed, and is an organization

  // Load organization stats
  useEffect(() => {
    const loadStats = async () => {
      if (!user || !profile || profile.user_type !== 'organization') {
        return
      }

      try {
        setStatsLoading(true)
        const orgStats = await OrganizationAPI.getStats(user.id)
        setStats(orgStats)
      } catch (error) {
        console.error('[Dashboard] Error loading stats:', error)
      } finally {
        setStatsLoading(false)
      }
    }

    loadStats()
  }, [user, profile])

  const handleAddChild = () => {
    router.push('/dashboard/children/new')
  }

  const handleBulkImport = () => {
    setImportModalOpen(true)
  }

  const handleExport = async () => {
    if (!user) return

    try {
      // Fetch all children
      const children = await OrganizationAPI.getChildren(user.id)

      if (children.length === 0) {
        alert('No children to export')
        return
      }

      // Generate CSV
      const csv = generateCSV(children)

      // Download
      const filename = `children_${profile?.organization_name || 'export'}_${new Date().toISOString().split('T')[0]}.csv`
      downloadCSV(csv, filename)
    } catch (error) {
      console.error('[Dashboard] Error exporting:', error)
      alert('Failed to export children')
    }
  }

  const handleViewChildren = () => {
    router.push('/dashboard/children')
  }

  const handleImportSuccess = async () => {
    // Reload stats after import
    if (user) {
      try {
        const orgStats = await OrganizationAPI.getStats(user.id)
        setStats(orgStats)
      } catch (error) {
        console.error('[Dashboard] Error reloading stats:', error)
      }
    }
  }

  // Show loading while auth is initializing
  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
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
              {/* Page Title */}
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground mt-1">
                  Welcome back, {profile?.organization_name || 'Organization'}
                </p>
              </div>

              {/* Stats Cards */}
              <StatsCards stats={stats} loading={statsLoading} />

              {/* Quick Actions */}
              <QuickActions
                onAddChild={handleAddChild}
                onBulkImport={handleBulkImport}
                onExport={handleExport}
                onViewChildren={handleViewChildren}
              />

              {/* Recent Activity */}
              <RecentActivity activities={activities} loading={statsLoading} />
            </div>
          </div>
        </div>
      </SidebarInset>

      {/* Bulk Import Modal */}
      {user && (
        <BulkImportModal
          open={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          organizationId={user.id}
          onSuccess={handleImportSuccess}
        />
      )}
    </SidebarProvider>
  )
}
