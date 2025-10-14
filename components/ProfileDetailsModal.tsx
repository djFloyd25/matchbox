'use client'

import Image from 'next/image'
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useCartAnimation } from '@/contexts/CartAnimationContext'
import { useCart } from '@/contexts/CartContext'
import { Check, XIcon } from "lucide-react"
import { useState, useEffect } from 'react'
import Avatar from 'boring-avatars'

interface ProfileDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  profile: {
    id?: number
    name: string
    age: number
    location: string
    avatar: string
    bio: string
    interests: string[]
    toyId?: string
    toyTitle?: string
    toyPrice?: number
    toyImageUrl?: string
    toyLink?: string
  }
}

export default function ProfileDetailsModal({ open, onOpenChange, profile }: ProfileDetailsModalProps) {
  const [isAdded, setIsAdded] = useState(false)
  const { triggerAnimation } = useCartAnimation()
  const { addItem, hasItem } = useCart()

  // Check if item is already in cart when modal opens
  useEffect(() => {
    if (profile.id && hasItem(profile.id)) {
      setIsAdded(true)
    } else {
      setIsAdded(false)
    }
  }, [profile.id, hasItem])

  const handleAddToCart = () => {
    if (!profile.id) return

    addItem({
      childId: profile.id,
      childName: profile.name,
      childAge: profile.age,
      childLocation: profile.location,
      childAvatar: profile.avatar,
      toyId: profile.toyId,
      toyTitle: profile.toyTitle,
      toyPrice: profile.toyPrice,
      toyImageUrl: profile.toyImageUrl,
      toyLink: profile.toyLink,
    })
    setIsAdded(true)
    triggerAnimation()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-5xl w-full bg-black border border-gray-800 p-0 overflow-hidden"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">{profile.toyTitle || 'Gift for'} {profile.name}</DialogTitle>
        <div className="flex flex-col h-[98vh] relative">
          {/* Top Pane - Image */}
          <div className="h-2/3 relative bg-gradient-to-br from-gray-900 to-black flex flex-col">
            {/* Title, Price, and X Button Header */}
            <div className="flex justify-between items-center w-full pt-5 pl-8 pr-4 flex-shrink-0">
              <h2 className="text-2xl font-bold text-white leading-none">{profile.toyTitle || 'Product Title'}</h2>
              <div className="flex items-center gap-4">
                <span className="text-xl font-semibold text-green-400 leading-none">
                  {profile.toyPrice ? `$${Number(String(profile.toyPrice).replace(/[$,]/g, '')).toFixed(2)}` : '$99.99'}
                </span>
                <button
                  onClick={() => onOpenChange(false)}
                  className="text-white hover:text-gray-300 transition-colors cursor-pointer bg-black/50 hover:bg-black/70 rounded-full p-2 focus:outline-none focus:ring-0"
                  autoFocus={false}
                >
                  <XIcon className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center w-full overflow-hidden min-h-0">
              <Image
                src={profile.avatar}
                alt={profile.name}
                width={600}
                height={600}
                className="max-w-[70%] max-h-full object-contain"
                unoptimized
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 py-5 w-full justify-center flex-shrink-0">
              <div className="flex gap-3 w-full max-w-md px-8">
              {profile.toyLink ? (
                <a
                  href={profile.toyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-semibold transition-colors cursor-pointer text-center"
                >
                  Learn More
                </a>
              ) : (
                <button className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-semibold transition-colors cursor-pointer">
                  Learn More
                </button>
              )}
              <button
                onClick={handleAddToCart}
                disabled={isAdded}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAdded ? (
                  <>
                    <Check className="w-5 h-5 animate-checkmark" />
                    Added!
                  </>
                ) : (
                  'Add to Cart'
                )}
              </button>
              </div>
            </div>
          </div>

          {/* Bottom Pane - Info Panel */}
          <div className="h-1/3 bg-black p-6 relative">
            <div className="flex items-start justify-between gap-6 mb-3">
              <div className="flex items-center gap-3">
                <div className="rounded-full overflow-hidden border-2 border-gray-700 w-12 h-12 flex items-center justify-center flex-shrink-0">
                  <Avatar
                    name={profile.name}
                    variant="beam"
                    size={48}
                    colors={['#92A1C6', '#146A7C', '#F0AB3D', '#C271B4', '#C20D90']}
                  />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{profile.name}</h2>
                  <p className="text-sm text-gray-400">{profile.age} years old</p>
                </div>
              </div>

              <div className="text-right">
                <h3 className="text-xs font-semibold text-gray-400 uppercase">Location</h3>
                <p className="text-sm text-white">{profile.location}</p>
              </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-2 gap-4 border-t border-gray-800 pt-3">
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase mb-1.5">Interests</h3>
                <div className="flex flex-wrap gap-1.5">
                  {profile.interests && profile.interests.length > 0 ? (
                    profile.interests.map((interest, index) => (
                      <span key={index} className="px-2.5 py-0.5 bg-gray-800 text-white rounded-full text-xs">
                        {interest}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-400 text-xs">No interests listed</span>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase mb-1.5">About</h3>
                <p className="text-white text-xs leading-relaxed">
                  {profile.bio || 'No bio available'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
      <style jsx>{`
        @keyframes checkmark {
          0% {
            transform: scale(0) rotate(-45deg);
            opacity: 0;
          }
          50% {
            transform: scale(1.2) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
        :global(.animate-checkmark) {
          animation: checkmark 400ms ease-out;
        }
      `}</style>
    </Dialog>
  )
}
