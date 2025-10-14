'use client'

import { useAuth } from '@/lib/contexts/AuthContext'
import FeedGrid from "@/components/FeedGrid"
import Sidebar from "@/components/Sidebar"

export default function FeedPage() {
  const { profile, loading } = useAuth()

  // Middleware ensures user is authenticated, onboarding completed, and is a donor

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5faf5]">
        <div className="text-lg text-gray-700">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5faf5] flex">
      <Sidebar />
      <main className="flex-1 ml-16 bg-[#f5faf5]">
        <div>
          <FeedGrid />
        </div>
      </main>
    </div>
  )
}