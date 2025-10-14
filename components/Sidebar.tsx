'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Gift, ShoppingCart, Home, Search, User } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import ProfileDialog from '@/components/ProfileDialog'
import { useCartAnimation } from '@/contexts/CartAnimationContext'

export default function Sidebar() {
  const pathname = usePathname()
  const [searchQuery, setSearchQuery] = useState('')
  const { shouldAnimate } = useCartAnimation()

  return (
    <aside className="fixed left-0 top-0 h-screen w-16 bg-[#eff7ec] border-r border-gray-300 flex flex-col items-center py-6 z-50">
      {/* Logo/Home */}
      <Link
        href="/feed"
        className="mb-8 flex items-center justify-center w-12 h-12 rounded-lg text-gray-700 transition-colors hover:text-black cursor-pointer"
      >
        <Gift className="w-7 h-7" />
      </Link>

      {/* Navigation Icons */}
      <nav className="flex-1 flex flex-col items-center justify-center gap-6">
        {/* Home */}
        <Link
          href="/feed"
          className={`flex items-center justify-center w-12 h-12 rounded-lg transition-colors cursor-pointer ${
            pathname === '/feed' ? 'text-black' : 'text-gray-700 hover:text-black'
          }`}
        >
          <Home className="w-6 h-6" />
        </Link>

        {/* Search */}
        <Popover>
          <PopoverTrigger asChild>
            <button className="flex items-center justify-center w-12 h-12 rounded-lg text-gray-700 transition-colors hover:text-black cursor-pointer">
              <Search className="w-6 h-6" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-96 bg-white border-gray-300 text-gray-700 ml-4" align="start" side="top">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-gray-700" />
                <input
                  type="text"
                  placeholder="Search organizations, keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="flex-1 bg-transparent text-gray-700 placeholder-gray-500 outline-none"
                />
              </div>
              {searchQuery && (
                <div className="mt-2 py-4 text-center text-gray-600 text-sm border-t border-gray-300">
                  No results found
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>

        {/* Cart */}
        <Link
          href="/cart"
          className={`flex items-center justify-center w-12 h-12 rounded-lg transition-colors cursor-pointer ${
            pathname === '/cart' ? 'text-black' : 'text-gray-700 hover:text-black'
          }`}
        >
          <ShoppingCart
            className="w-6 h-6"
            style={{
              animation: shouldAnimate ? 'cartBounce 950ms ease-in-out' : 'none',
              color: shouldAnimate ? '#22c55e' : undefined,
            }}
          />
        </Link>
        <style jsx>{`
          @keyframes cartBounce {
            0% {
              transform: rotate(0deg);
            }
            15.8% {
              transform: rotate(-20deg);
            }
            33.7% {
              transform: rotate(25deg);
            }
            78.9% {
              transform: rotate(25deg);
            }
            100% {
              transform: rotate(0deg);
            }
          }
        `}</style>
      </nav>

      {/* Profile at bottom */}
      <ProfileDialog>
        <button className="mt-auto flex items-center justify-center w-12 h-12 rounded-full text-gray-700 transition-colors hover:text-black cursor-pointer">
          <User className="w-6 h-6" />
        </button>
      </ProfileDialog>
    </aside>
  )
}
