'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { IconPlus, IconUpload, IconDownload, IconUsers } from '@tabler/icons-react'

interface QuickActionsProps {
  onAddChild: () => void
  onBulkImport: () => void
  onExport: () => void
  onViewChildren: () => void
}

export function QuickActions({
  onAddChild,
  onBulkImport,
  onExport,
  onViewChildren,
}: QuickActionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Button onClick={onAddChild} className="w-full">
          <IconPlus className="mr-2 h-4 w-4" />
          Add Child
        </Button>
        <Button onClick={onViewChildren} variant="outline" className="w-full">
          <IconUsers className="mr-2 h-4 w-4" />
          Manage Children
        </Button>
        <Button onClick={onBulkImport} variant="outline" className="w-full">
          <IconUpload className="mr-2 h-4 w-4" />
          Bulk Import
        </Button>
        <Button onClick={onExport} variant="outline" className="w-full">
          <IconDownload className="mr-2 h-4 w-4" />
          Export Data
        </Button>
      </CardContent>
    </Card>
  )
}
