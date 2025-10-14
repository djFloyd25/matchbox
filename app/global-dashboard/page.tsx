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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Pie, PieChart, Cell } from "recharts"
import { IconGift, IconCurrencyDollar } from '@tabler/icons-react'
import { ComposableMap, Geographies, Geography, GeoFeature } from "react-simple-maps"
import confetti from 'canvas-confetti'

interface BarShapeProps {
  x?: number
  y?: number
  width?: number
  height?: number
  payload?: WeeklyGiftData
  [key: string]: unknown
}

interface PieLabelProps {
  cx?: number | string
  cy?: number | string
  midAngle?: number
  outerRadius?: number
  percent?: number
  ageRange?: string
  index?: number
  [key: string]: unknown
}

interface WeeklyGiftData {
  week: string
  gifts: number
  weekStart: string
}

interface PopularGift {
  name: string
  emoji: string
  count: number
}

interface StateGiftData {
  state: string
  gifts: number
}

interface AgeGiftData {
  ageRange: string
  gifts: number
  fill: string
  [key: string]: unknown
}

interface GlobalStats {
  totalGiftsGiven: number
  totalDonationValue: number
  weeklyGiftData: WeeklyGiftData[]
  popularGifts: PopularGift[]
  stateData: StateGiftData[]
  ageData: AgeGiftData[]
}

const ANNUAL_GIFT_TARGET = 10000

// US States TopoJSON URL
const geoUrl = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json"

// US State name to abbreviation mapping
const STATE_NAMES: { [key: string]: string } = {
  'Alabama': 'AL', 'Alaska': 'AK', 'Arizona': 'AZ', 'Arkansas': 'AR', 'California': 'CA',
  'Colorado': 'CO', 'Connecticut': 'CT', 'Delaware': 'DE', 'Florida': 'FL', 'Georgia': 'GA',
  'Hawaii': 'HI', 'Idaho': 'ID', 'Illinois': 'IL', 'Indiana': 'IN', 'Iowa': 'IA',
  'Kansas': 'KS', 'Kentucky': 'KY', 'Louisiana': 'LA', 'Maine': 'ME', 'Maryland': 'MD',
  'Massachusetts': 'MA', 'Michigan': 'MI', 'Minnesota': 'MN', 'Mississippi': 'MS', 'Missouri': 'MO',
  'Montana': 'MT', 'Nebraska': 'NE', 'Nevada': 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ',
  'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', 'Ohio': 'OH',
  'Oklahoma': 'OK', 'Oregon': 'OR', 'Pennsylvania': 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC',
  'South Dakota': 'SD', 'Tennessee': 'TN', 'Texas': 'TX', 'Utah': 'UT', 'Vermont': 'VT',
  'Virginia': 'VA', 'Washington': 'WA', 'West Virginia': 'WV', 'Wisconsin': 'WI', 'Wyoming': 'WY'
}

// Sample gift items for the leaderboard with emojis
const SAMPLE_GIFTS = [
  { name: 'LEGO Building Set', emoji: '🧱' },
  { name: 'Art Supplies Kit', emoji: '🎨' },
  { name: 'Soccer Ball', emoji: '⚽' },
  { name: 'Books Collection', emoji: '📚' },
  { name: 'Board Game', emoji: '🎲' },
  { name: 'Basketball', emoji: '🏀' },
  { name: 'Science Kit', emoji: '🔬' },
  { name: 'Stuffed Animal', emoji: '🧸' },
  { name: 'Bicycle', emoji: '🚲' },
  { name: 'Video Game', emoji: '🎮' },
  { name: 'Tablet', emoji: '📱' },
  { name: 'Headphones', emoji: '🎧' },
  { name: 'Backpack', emoji: '🎒' },
  { name: 'Winter Coat', emoji: '🧥' },
  { name: 'Skateboard', emoji: '🛹' },
  { name: 'Guitar', emoji: '🎸' },
  { name: 'Craft Supplies', emoji: '✂️' },
  { name: 'Sports Equipment', emoji: '⚾' },
  { name: 'Educational Toys', emoji: '🧩' },
  { name: 'Puzzle Set', emoji: '🧩' }
]

// Generate random data for weekly gifts this year and all-time totals
const generateRandomData = (): GlobalStats => {
  const today = new Date()
  const startOfYear = new Date(today.getFullYear(), 0, 1)

  // Find the first Monday of the year (or the Monday before Jan 1)
  const firstMonday = new Date(startOfYear)
  const dayOfWeek = firstMonday.getDay()
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  firstMonday.setDate(firstMonday.getDate() + daysToMonday)

  const weeklyData: WeeklyGiftData[] = []
  let yearGifts = 0

  // Generate weekly data from first Monday of year to today
  const currentDate = new Date(firstMonday)
  let weekNumber = 1

  while (currentDate <= today) {
    const giftsCount = Math.floor(Math.random() * 100) + 30 // Random 30-130 gifts per week
    const weekStart = new Date(currentDate)
    const weekEnd = new Date(currentDate)
    weekEnd.setDate(weekEnd.getDate() + 6)

    // Format week label
    const weekLabel = `Week ${weekNumber}`

    weeklyData.push({
      week: weekLabel,
      gifts: giftsCount,
      weekStart: weekStart.toISOString().split('T')[0]
    })

    yearGifts += giftsCount
    currentDate.setDate(currentDate.getDate() + 7)
    weekNumber++
  }

  // Generate all-time totals (much higher than just this year)
  const allTimeGifts = yearGifts + Math.floor(Math.random() * 1000) + 2000 // Add 2000-3000 historical gifts
  const totalDonationValue = allTimeGifts * (Math.random() * 60 + 40) // $40-$100 per gift average

  // Generate popular gifts data (top 10)
  const giftCounts = SAMPLE_GIFTS.map(gift => ({
    name: gift.name,
    emoji: gift.emoji,
    count: Math.floor(Math.random() * 150) + 50 // Random 50-200 gifts per item
  }))

  // Sort by count descending and take top 10
  const popularGifts = giftCounts
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  // Generate state data (random gifts per state)
  const stateData: StateGiftData[] = Object.keys(STATE_NAMES).map(state => ({
    state: state,
    gifts: Math.floor(Math.random() * 500) + 50 // Random 50-550 gifts per state
  }))

  // Generate age distribution data
  const ageData: AgeGiftData[] = [
    {
      ageRange: '0-3',
      gifts: Math.floor(Math.random() * 300) + 100, // Random 100-400 gifts
      fill: '#FFB74D' // Warm orange
    },
    {
      ageRange: '4-7',
      gifts: Math.floor(Math.random() * 400) + 150, // Random 150-550 gifts
      fill: '#4FC3F7' // Sky blue
    },
    {
      ageRange: '8-12',
      gifts: Math.floor(Math.random() * 450) + 200, // Random 200-650 gifts
      fill: '#81C784' // Soft green
    },
    {
      ageRange: '13-17',
      gifts: Math.floor(Math.random() * 350) + 100, // Random 100-450 gifts
      fill: '#F06292' // Pink
    }
  ]

  return {
    totalGiftsGiven: allTimeGifts,
    totalDonationValue: parseFloat(totalDonationValue.toFixed(2)),
    weeklyGiftData: weeklyData,
    popularGifts: popularGifts,
    stateData: stateData,
    ageData: ageData
  }
}

export default function GlobalDashboardPage() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()
  const [stats, setStats] = useState<GlobalStats>({
    totalGiftsGiven: 0,
    totalDonationValue: 0,
    weeklyGiftData: [],
    popularGifts: [],
    stateData: [],
    ageData: []
  })
  const [statsLoading, setStatsLoading] = useState(true)
  const [tooltipContent, setTooltipContent] = useState('')
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
    // Redirect to onboarding if not completed
    if (!loading && user && profile && !profile.onboarding_completed) {
      router.push('/onboarding')
    }
  }, [user, loading, profile, router])

  // Load global statistics
  useEffect(() => {
    const loadGlobalStats = async () => {
      if (!user) return

      try {
        setStatsLoading(true)

        // TODO: Replace with real data when available
        // For now, using random generated data for demonstration
        const randomStats = generateRandomData()

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500))

        setStats(randomStats)

        /* Real data implementation (uncomment when ready):
        // Fetch all fulfilled/claimed gifts with dates
        const { data: giftsData, error: giftsError } = await supabase
          .from('gift_requests')
          .select(`
            id,
            estimated_price,
            status,
            fulfilled_at,
            claimed_at,
            created_at
          `)
          .in('status', ['fulfilled', 'claimed'])
          .gte('created_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())

        if (giftsError) throw giftsError

        // Calculate total gifts given and total donation value
        const totalGiftsGiven = giftsData?.length || 0
        const totalDonationValue = giftsData?.reduce((sum, gift) =>
          sum + (Number(gift.estimated_price) || 0), 0
        ) || 0

        // Group gifts by date
        const dailyGiftMap = new Map<string, number>()

        giftsData?.forEach((gift: any) => {
          const date = new Date(gift.fulfilled_at || gift.claimed_at || gift.created_at)
            .toISOString()
            .split('T')[0]
          const currentCount = dailyGiftMap.get(date) || 0
          dailyGiftMap.set(date, currentCount + 1)
        })

        // Convert map to array and sort by date
        const dailyGiftData: DailyGiftData[] = Array.from(dailyGiftMap.entries())
          .map(([date, gifts]) => ({ date, gifts }))
          .sort((a, b) => a.date.localeCompare(b.date))

        setStats({
          totalGiftsGiven,
          totalDonationValue,
          dailyGiftData
        })
        */
      } catch (error) {
        console.error('[GlobalDashboard] Error loading stats:', error)
      } finally {
        setStatsLoading(false)
      }
    }

    loadGlobalStats()
  }, [user])

  // Show loading while auth or profile is loading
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

  const chartConfig = {
    gifts: {
      label: "Gifts",
      color: "hsl(262 83% 58%)",
    },
  }

  const progressPercentage = Math.min((stats.totalGiftsGiven / ANNUAL_GIFT_TARGET) * 100, 100)
  const remainingGifts = Math.max(ANNUAL_GIFT_TARGET - stats.totalGiftsGiven, 0)

  // Find the maximum gifts in a week for the record
  const maxWeeklyGifts = Math.max(...stats.weeklyGiftData.map(d => d.gifts), 0)
  const recordWeek = stats.weeklyGiftData.find(d => d.gifts === maxWeeklyGifts)

  // Get current week's gifts (last week in the data)
  const currentWeekGifts = stats.weeklyGiftData.length > 0
    ? stats.weeklyGiftData[stats.weeklyGiftData.length - 1].gifts
    : 0

  // Color scale for state heatmap
  const maxStateGifts = Math.max(...stats.stateData.map(d => d.gifts), 1)
  const minStateGifts = Math.min(...stats.stateData.map(d => d.gifts), 0)

  const getStateColor = (stateName: string) => {
    const stateData = stats.stateData.find(d => d.state === stateName)
    if (!stateData) return '#fef3c7' // amber-100 for no data

    const normalized = (stateData.gifts - minStateGifts) / (maxStateGifts - minStateGifts)

    // Warm gradient from light yellow to deep orange
    if (normalized > 0.8) return '#ea580c' // orange-600
    if (normalized > 0.6) return '#f97316' // orange-500
    if (normalized > 0.4) return '#fb923c' // orange-400
    if (normalized > 0.2) return '#fbbf24' // amber-400
    return '#fcd34d' // amber-300
  }

  // Find the state with the most gifts
  const topState = stats.stateData.length > 0
    ? stats.stateData.reduce((max, state) => state.gifts > max.gifts ? state : max, stats.stateData[0])
    : null

  const getStateGifts = (stateName: string) => {
    const stateData = stats.stateData.find(d => d.state === stateName)
    return stateData ? stateData.gifts : 0
  }

  // Find the age group with the most gifts
  const topAge = stats.ageData.length > 0
    ? stats.ageData.reduce((max, age) => age.gifts > max.gifts ? age : max, stats.ageData[0])
    : null

  // Confetti animation for celebrations - rainbow confetti from top
  const triggerConfetti = (event: MouseEvent | React.MouseEvent) => {
    // Rainbow colors
    const colors = ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#9400d3']

    // Get the element's position
    const target = event.currentTarget as HTMLElement
    const rect = target.getBoundingClientRect()

    // Calculate center of the element
    const x = rect.left + rect.width / 2
    const y = rect.top

    // Convert to percentage of viewport
    const originX = x / window.innerWidth
    const originY = y / window.innerHeight

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { x: originX, y: originY },
      colors: colors,
      gravity: 1,
      scalar: 0.8,
      drift: 0,
      ticks: 200,
      startVelocity: 25,
      angle: 90,
      zIndex: 1000
    })
  }

  // Green confetti effect for money celebration
  const triggerGreenConfetti = (event: React.MouseEvent) => {
    // Green money colors
    const greenColors = ['#10b981', '#059669', '#047857', '#16a34a', '#22c55e', '#15803d']

    // Get the element's position
    const target = event.currentTarget as HTMLElement
    const rect = target.getBoundingClientRect()

    // Calculate center of the element
    const x = rect.left + rect.width / 2
    const y = rect.top

    // Convert to percentage of viewport
    const originX = x / window.innerWidth
    const originY = y / window.innerHeight

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { x: originX, y: originY },
      colors: greenColors,
      gravity: 1,
      scalar: 0.8,
      drift: 0,
      ticks: 200,
      startVelocity: 25,
      angle: 90,
      zIndex: 1000
    })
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
        <div className="flex flex-1 flex-col bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-6 py-6 md:gap-7 md:py-8 px-4 lg:px-8 max-w-[1600px] mx-auto w-full">
              {/* Page Title with Annual Progress */}
              <div className="space-y-4">
                <div className="space-y-1 text-center">
                  <h1 className="text-4xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
                    Annual Gifting Campaign
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400">
                    Track progress toward our {ANNUAL_GIFT_TARGET.toLocaleString()} gift goal for {new Date().getFullYear()}
                  </p>
                </div>

                {/* Annual Progress Card */}
                {!statsLoading && (
                  <Card className="border-blue-200 dark:border-blue-900 bg-gradient-to-br from-white to-blue-50/50 dark:from-slate-900 dark:to-blue-950/30 shadow-lg hover:scale-105 transition-transform duration-300 ease-in-out">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                        <CardTitle className="text-2xl font-semibold text-yellow-500 dark:text-yellow-400">
                          Annual Goal Progress
                        </CardTitle>
                          <CardDescription className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                            {stats.totalGiftsGiven.toLocaleString()} of {ANNUAL_GIFT_TARGET.toLocaleString()} gifts ({progressPercentage.toFixed(1)}%)
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                            {progressPercentage.toFixed(1)}%
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            {remainingGifts.toLocaleString()} to go
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {/* Progress Markers */}
                      <div className="flex items-center justify-between mb-2 px-1 relative">
                        {/* 1,000 gifts marker */}
                        <div className="flex flex-col items-center absolute" style={{ left: '10%', transform: 'translateX(-50%)' }}>
                          <div className={`text-xs font-semibold ${stats.totalGiftsGiven >= 1000 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                            1,000 🎁
                          </div>
                        </div>

                        {/* 5,000 gifts marker */}
                        <div className="flex flex-col items-center absolute" style={{ left: '50%', transform: 'translateX(-50%)' }}>
                          <div className={`text-xs font-semibold ${stats.totalGiftsGiven >= 5000 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                            5,000 🏅
                          </div>
                        </div>

                        {/* 10,000 gifts marker */}
                        <div className="flex flex-col items-center absolute" style={{ left: '100%', transform: 'translateX(-50%)' }}>
                          <div className={`text-xs font-semibold -ml-14 ${stats.totalGiftsGiven >= 10000 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                            10,000 🏆
                          </div>
                        </div>
                      </div>

                      <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-4 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-green-600 rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2"
                          style={{ width: `${progressPercentage}%` }}
                        >
                          {progressPercentage > 10 && (
                            <span className="text-xs font-semibold text-white drop-shadow">
                              {progressPercentage.toFixed(0)}%
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Bar Chart - Top Section */}
              <Card className="border-purple-200 dark:border-purple-900 bg-gradient-to-br from-white to-purple-50/30 dark:from-slate-900 dark:to-purple-950/20 shadow-lg hover:scale-[1.02] transition-transform duration-300 ease-in-out">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <CardTitle className="text-2xl font-semibold text-purple-600 dark:text-purple-400">
                        Weekly Gift Distribution
                      </CardTitle>
                      <CardDescription className="text-lg text-slate-600 dark:text-slate-400">
                        Gifts given per week throughout {new Date().getFullYear()}
                      </CardDescription>
                    </div>
                    <div className="flex gap-4">
                      <div className="text-right">
                        <div className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                          🔥 This Week
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {currentWeekGifts} gifts
                        </div>
                      </div>
                      {recordWeek && (
                        <div className="text-right">
                          <div className="text-lg font-semibold text-yellow-500 dark:text-yellow-400">
                            🎂 Weekly Record
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            {recordWeek.week}: {maxWeeklyGifts} gifts
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {statsLoading ? (
                    <div className="h-[420px] flex items-center justify-center">
                      <div className="text-slate-500 dark:text-slate-400">Loading chart data...</div>
                    </div>
                  ) : stats.weeklyGiftData.length === 0 ? (
                    <div className="h-[420px] flex items-center justify-center">
                      <div className="text-slate-500 dark:text-slate-400">No gift data available yet</div>
                    </div>
                  ) : (
                    <ChartContainer config={chartConfig} className="h-[420px] w-full">
                      <BarChart
                        data={stats.weeklyGiftData}
                        margin={{ top: 20, right: 10, bottom: 20, left: 10 }}
                      >
                        <defs>
                          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="hsl(262 83% 58%)" stopOpacity={0.9}/>
                            <stop offset="50%" stopColor="hsl(271 91% 65%)" stopOpacity={0.8}/>
                            <stop offset="100%" stopColor="hsl(280 100% 70%)" stopOpacity={0.7}/>
                          </linearGradient>
                          <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="hsl(32 95% 44%)" stopOpacity={0.95}/>
                            <stop offset="50%" stopColor="hsl(38 92% 50%)" stopOpacity={0.9}/>
                            <stop offset="100%" stopColor="hsl(45 100% 51%)" stopOpacity={0.85}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="hsl(var(--muted-foreground))"
                          opacity={0.15}
                        />
                        <XAxis
                          dataKey="week"
                          tickLine={false}
                          tickMargin={10}
                          axisLine={false}
                          interval="preserveStartEnd"
                          minTickGap={20}
                          className="text-xs font-bold text-slate-900 dark:text-slate-900"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          tickMargin={10}
                          allowDecimals={false}
                          className="text-xs font-bold text-slate-900 dark:text-slate-900"
                        />
                        <ChartTooltip
                          cursor={{ fill: 'hsl(262 83% 58%)', opacity: 0.1 }}
                          content={
                            <ChartTooltipContent
                              className="bg-white/95 dark:bg-slate-900/95 backdrop-blur border-purple-200 dark:border-purple-700"
                              labelFormatter={(value) => {
                                const item = stats.weeklyGiftData.find(d => d.week === value)
                                if (item) {
                                  const date = new Date(item.weekStart)
                                  const isRecord = item.gifts === maxWeeklyGifts
                                  return `${value} - Starting ${date.toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric'
                                  })}${isRecord ? ' 🎂 Record!' : ''}`
                                }
                                return value as string
                              }}
                            />
                          }
                        />
                        <Bar
                          dataKey="gifts"
                          radius={[8, 8, 0, 0]}
                          maxBarSize={45}
                          shape={(props: unknown) => {
                            const { x, y, width, height, payload } = props as BarShapeProps
                            const isRecord = payload?.gifts === maxWeeklyGifts
                            const fill = isRecord ? 'url(#goldGradient)' : 'url(#barGradient)'

                            return (
                              <g>
                                <rect
                                  x={x}
                                  y={y}
                                  width={width}
                                  height={height}
                                  fill={fill}
                                  rx={8}
                                  ry={8}
                                  style={{ cursor: isRecord ? 'pointer' : 'default' }}
                                  onMouseEnter={(e) => {
                                    if (isRecord) {
                                      triggerConfetti(e)
                                    }
                                  }}
                                />
                              </g>
                            )
                          }}
                        />
                      </BarChart>
                    </ChartContainer>
                  )}
                </CardContent>
              </Card>

              {/* Metrics Cards - Bottom Section */}
              {statsLoading ? (
                <div className="grid gap-5 grid-cols-1 sm:grid-cols-2">
                  {[...Array(2)].map((_, i) => (
                    <Card key={i} className="border-slate-200 dark:border-slate-800">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Loading...</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-10 bg-slate-200 dark:bg-slate-800 animate-pulse rounded" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid gap-5 grid-cols-1 sm:grid-cols-2">
                  {/* Total Gifts Given Card */}
                  <Card className="border-blue-200 dark:border-blue-900 bg-gradient-to-br from-white to-blue-50/50 dark:from-slate-900 dark:to-blue-950/30 hover:shadow-xl hover:scale-105 transition-all duration-300 shadow-lg cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
                        Total Gifts Given
                      </CardTitle>
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
                        <IconGift className="h-4 w-4 text-white" />
                      </div>
                    </CardHeader>
                    <CardContent className="pb-4">
                      <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent tracking-tight">
                        {stats.totalGiftsGiven.toLocaleString()}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
                        All-time gifts distributed
                      </p>
                    </CardContent>
                  </Card>

                  {/* Total Donation Value Card */}
                  <div
                    onMouseEnter={(e) => {
                      triggerGreenConfetti(e)
                    }}
                  >
                    <Card className="border-green-200 dark:border-green-900 bg-gradient-to-br from-white to-green-50/50 dark:from-slate-900 dark:to-green-950/30 hover:shadow-xl hover:scale-105 transition-all duration-300 shadow-lg cursor-pointer">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
                          Total $$$ Donated
                        </CardTitle>
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-green-500 to-green-600 shadow-lg">
                          <IconCurrencyDollar className="h-4 w-4 text-white" />
                        </div>
                      </CardHeader>
                      <CardContent className="pb-4">
                        <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent tracking-tight">
                          ${stats.totalDonationValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
                          Total value of all gifts
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* Popular Gifts Leaderboard */}
              {!statsLoading && stats.popularGifts.length > 0 && (
                <Card className="border-pink-200 dark:border-pink-900 bg-gradient-to-br from-white to-pink-50/30 dark:from-slate-900 dark:to-pink-950/20 shadow-lg hover:scale-[1.02] transition-transform duration-300 ease-in-out">
                  <CardHeader>
                  <CardTitle className="text-2xl font-semibold font-sans text-pink-600 dark:text-pink-400">
                    🏆 Most Popular Gifts
                  </CardTitle>
                    <CardDescription className="text-sm text-slate-600 dark:text-slate-400">
                      Top 10 most popular gifts - number of gifts donated shown on right
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3">
                      {stats.popularGifts.map((gift, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-4 rounded-lg bg-white/60 dark:bg-slate-800/60 border border-pink-100 dark:border-pink-900/50 hover:scale-[1.02] hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-center gap-4">
                            <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                              index === 0
                                ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white'
                                : index === 1
                                ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white'
                                : index === 2
                                ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white'
                                : 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400'
                            }`}>
                              {index + 1}
                            </div>
                            <div className="text-2xl">
                              {gift.emoji}
                            </div>
                            <div>
                              <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                                {gift.name}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-2xl font-bold text-pink-600 dark:text-pink-400">
                              {gift.count}
                            </div>
                            {index === 0 && <span className="text-2xl">🥇</span>}
                            {index === 1 && <span className="text-2xl">🥈</span>}
                            {index === 2 && <span className="text-2xl">🥉</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* State Heatmap */}
              {!statsLoading && stats.stateData.length > 0 && (
                <Card className="border-orange-200 dark:border-orange-900 bg-gradient-to-br from-white to-orange-50/30 dark:from-slate-900 dark:to-orange-950/20 shadow-lg hover:scale-[1.01] transition-transform duration-300 ease-in-out">
                  <CardHeader>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-2xl font-semibold text-orange-600 dark:text-orange-400">
                            📍 Gifts by State
                          </CardTitle>
                          <CardDescription className="text-sm text-slate-600 dark:text-slate-400">
                            Geographic distribution of gifts across the United States
                          </CardDescription>
                        </div>
                        {topState && (
                          <div
                            className="bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-950/50 dark:to-amber-950/50 px-5 py-2 rounded-lg border border-orange-300 dark:border-orange-800 hover:scale-105 transition-transform duration-200 cursor-pointer flex items-center gap-3"
                            onMouseEnter={(e) => {
                              triggerConfetti(e)
                            }}
                          >
                            <div className="text-left">
                              <div className="text-sm font-bold text-orange-600 dark:text-orange-400">
                                🏆 Top State
                              </div>
                              <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                {topState.state}
                              </div>
                            </div>
                            <div className="text-right border-l-2 border-orange-300 dark:border-orange-700 pl-3">
                              <div className="text-2xl font-bold text-red-600 dark:text-red-500 leading-none">
                                {topState.gifts}
                              </div>
                              <div className="text-xs text-slate-600 dark:text-slate-400">
                                gifts
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="relative" style={{ maxHeight: '450px' }}>
                      <ComposableMap
                        projection="geoAlbersUsa"
                        projectionConfig={{
                          scale: 850
                        }}
                        width={800}
                        height={450}
                        className="w-full h-auto"
                      >
                        <Geographies geography={geoUrl}>
                          {({ geographies }: { geographies: GeoFeature[] }) =>
                            geographies.map((geo: GeoFeature) => {
                              const stateName = geo.properties.name
                              const gifts = getStateGifts(stateName)

                              return (
                                <Geography
                                  key={geo.rsmKey}
                                  geography={geo}
                                  fill={getStateColor(stateName)}
                                  stroke="#ffffff"
                                  strokeWidth={0.5}
                                  style={{
                                    default: { outline: 'none' },
                                    hover: {
                                      fill: '#f59e0b',
                                      outline: 'none',
                                      cursor: 'pointer'
                                    },
                                    pressed: { outline: 'none' },
                                  }}
                                  onMouseEnter={() => {
                                    setTooltipContent(`${stateName}: ${gifts} gifts`)
                                  }}
                                  onMouseLeave={() => {
                                    setTooltipContent('')
                                  }}
                                />
                              )
                            })
                          }
                        </Geographies>
                      </ComposableMap>

                      {/* Tooltip */}
                      {tooltipContent && (
                        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white dark:bg-slate-800 px-4 py-2 rounded-lg shadow-lg border border-orange-200 dark:border-orange-700 text-sm font-semibold text-slate-900 dark:text-slate-100 z-10">
                          {tooltipContent}
                        </div>
                      )}
                    </div>

                    {/* Legend */}
                    <div className="flex items-center justify-center gap-4 mt-6 flex-wrap">
                      <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Fewer gifts
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-8 h-4 rounded" style={{ backgroundColor: '#fcd34d' }}></div>
                        <div className="w-8 h-4 rounded" style={{ backgroundColor: '#fbbf24' }}></div>
                        <div className="w-8 h-4 rounded" style={{ backgroundColor: '#fb923c' }}></div>
                        <div className="w-8 h-4 rounded" style={{ backgroundColor: '#f97316' }}></div>
                        <div className="w-8 h-4 rounded" style={{ backgroundColor: '#ea580c' }}></div>
                      </div>
                      <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        More gifts
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Age Distribution Pie Chart */}
              {!statsLoading && stats.ageData.length > 0 && (
                <Card className="border-indigo-200 dark:border-indigo-900 bg-gradient-to-br from-white to-indigo-50/30 dark:from-slate-900 dark:to-indigo-950/20 shadow-lg hover:scale-[1.01] transition-transform duration-300 ease-in-out">
                  <div className="p-6 pb-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-2xl font-semibold text-blue-600 dark:text-blue-400">
                          🎂 Gifts by Age
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          Distribution of gifts across different age groups
                        </p>
                      </div>
                      {topAge && (
                        <div
                          className="bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-950/50 dark:to-indigo-950/50 px-5 py-2 rounded-lg border border-blue-300 dark:border-blue-800 hover:scale-105 transition-transform duration-200 cursor-pointer flex items-center gap-3"
                          onMouseEnter={(e) => {
                            triggerConfetti(e)
                          }}
                        >
                          <div className="text-left">
                            <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                              🏆 Top Age
                            </div>
                            <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                              {topAge.ageRange} years
                            </div>
                          </div>
                          <div className="text-right border-l-2 border-blue-300 dark:border-blue-700 pl-3">
                            <div className="text-2xl font-bold text-red-600 dark:text-red-500 leading-none">
                              {topAge.gifts}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-400">
                              gifts
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-6 pb-3">
                    <div className="flex items-center justify-center w-full -mt-2">
                      <ChartContainer
                        config={{
                          gifts: {
                            label: "Gifts",
                          },
                        }}
                        className="h-[400px] w-full"
                      >
                        <PieChart width={600} height={400} key="age-pie-chart">
                          <Pie
                            data={stats.ageData}
                            dataKey="gifts"
                            nameKey="ageRange"
                            cx="50%"
                            cy="50%"
                            innerRadius={0}
                            outerRadius={140}
                            isAnimationActive={false}
                            onMouseEnter={(_, index) => setActiveIndex(index)}
                            onMouseLeave={() => setActiveIndex(undefined)}
                            label={(props: PieLabelProps) => {
                              const { cx, cy, midAngle, outerRadius, percent, ageRange, index } = props
                              const RADIAN = Math.PI / 180
                              const isActive = activeIndex === index
                              const radius = ((isActive ? (outerRadius || 0) + 10 : (outerRadius || 0))) + 40
                              const cxNum = typeof cx === 'string' ? parseFloat(cx) : (cx || 0)
                              const cyNum = typeof cy === 'string' ? parseFloat(cy) : (cy || 0)
                              const x = cxNum + radius * Math.cos(-(midAngle || 0) * RADIAN)
                              const y = cyNum + radius * Math.sin(-(midAngle || 0) * RADIAN)
                              const percentValue = ((percent || 0) * 100).toFixed(1)

                              return (
                                <text
                                  x={x}
                                  y={y}
                                  fill="#000000"
                                  textAnchor={x > cxNum ? 'start' : 'end'}
                                  dominantBaseline="central"
                                  style={{ fontSize: '15px', fontWeight: 'bold' }}
                                >
                                  {`${ageRange}: ${percentValue}%`}
                                </text>
                              )
                            }}
                            labelLine={true}
                          >
                            {stats.ageData.map((entry, index) => {
                              const isActive = activeIndex === index
                              return (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={entry.fill}
                                  stroke="#000000"
                                  strokeWidth={isActive ? 1.5 : 0.5}
                                  style={{
                                    filter: isActive ? 'brightness(1.1)' : 'none',
                                    cursor: 'pointer'
                                  }}
                                />
                              )
                            })}
                          </Pie>
                          <ChartTooltip
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload
                                return (
                                  <div className="bg-white dark:bg-slate-800 px-4 py-2 rounded-lg shadow-lg border border-indigo-200 dark:border-indigo-700">
                                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                                      Age {data.ageRange}
                                    </div>
                                    <div className="text-sm text-slate-600 dark:text-slate-400">
                                      {data.gifts.toLocaleString()} gifts
                                    </div>
                                  </div>
                                )
                              }
                              return null
                            }}
                          />
                        </PieChart>
                      </ChartContainer>
                    </div>

                    {/* Age Legend */}
                    <div className="grid grid-cols-2 gap-3 mt-1">
                      {stats.ageData.map((age, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between gap-3 p-4 rounded-lg bg-white/60 dark:bg-slate-800/60 border border-indigo-100 dark:border-indigo-900/50 hover:scale-105 hover:shadow-lg transition-all duration-200 cursor-pointer"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-5 h-5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: age.fill }}
                            />
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {age.ageRange} years
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-red-600 dark:text-red-500 leading-none">
                              {age.gifts.toLocaleString()}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-400">
                              gifts
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
