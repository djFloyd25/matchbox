'use client'

import { OrganizationStats } from '@/lib/types/organization'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { IconUsers, IconGift, IconCheck, IconClock } from '@tabler/icons-react'

interface StatsCardsProps {
  stats: OrganizationStats | null
  loading?: boolean
}

export function StatsCards({ stats, loading }: StatsCardsProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Loading...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) {
    return null
  }

  const cards = [
    {
      title: 'Total Children',
      value: stats.totalChildren,
      subtitle: `${stats.activeChildren} active`,
      icon: IconUsers,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Pending Gifts',
      value: stats.pendingGifts,
      subtitle: `${stats.totalGifts} total requests`,
      icon: IconClock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Claimed Gifts',
      value: stats.claimedGifts,
      subtitle: `${Math.round((stats.claimedGifts / stats.totalGifts) * 100) || 0}% claimed`,
      icon: IconGift,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Fulfilled Gifts',
      value: stats.fulfilledGifts,
      subtitle: `$${stats.totalGiftValue.toFixed(2)} total value`,
      icon: IconCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
