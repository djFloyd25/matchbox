'use client'


import { useState, useEffect, useCallback } from "react"
import ChromaGrid, { ChromaItem } from "@/components/ChromaGrid"
import ProfileDetailsModal from "@/components/ProfileDetailsModal"
import { useCart } from "@/contexts/CartContext"
import { useAuth } from "@/lib/contexts/AuthContext"
import { useCartAnimation } from "@/contexts/CartAnimationContext"


interface Child {
  id: number
  first_name: string
  age: number
  birthday: string
  state_location: string
  grade_level: string
  bio: string
  interests: string[]
  match_score: number
  daysUntilBirthday: number
  assigned_toy_id?: string
  assigned_toy_title?: string
  assigned_toy_price?: number
  assigned_toy_image_url?: string
  assigned_toy_link?: string
  assigned_toy_source?: string
  assigned_at?: string
  note_url?: string
}


const ITEMS_PER_PAGE = 20


export default function FeedGrid() {
  const [selectedProfile, setSelectedProfile] = useState<{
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
  } | null>(null)
  const [children, setChildren] = useState<Child[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { profile } = useAuth()
  const { addItem, hasItem } = useCart()
  const { triggerAnimation } = useCartAnimation()


  const fetchChildren = useCallback(async () => {
    if (!profile?.id) return


    try {
      setLoading(true)


      const response = await fetch(
        `/api/children/feed?donor_id=${profile.id}&offset=0&limit=100`
      )


      if (!response.ok) {
        throw new Error('Failed to fetch children')
      }


      const data = await response.json()
      setChildren(data.children || [])
    } catch (err) {
      console.error('Error fetching children:', err)
      setError(err instanceof Error ? err.message : 'Failed to load children')
    } finally {
      setLoading(false)
    }
  }, [profile?.id])


  useEffect(() => {
    fetchChildren()
  }, [fetchChildren])


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-gray-700">Loading...</div>
      </div>
    )
  }


  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-red-600">Error: {error}</div>
      </div>
    )
  }


  if (children.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-gray-700">No matching children found</div>
      </div>
    )
  }


  const handleCardClick = (index: number) => {
    const child = children[index]
    const formattedFirstName = child.first_name.charAt(0).toUpperCase() + child.first_name.slice(1).toLowerCase()
    const lastInitial = String.fromCharCode(65 + (child.id % 26))
    const fullDisplayName = `${formattedFirstName} ${lastInitial}.`
    const pokemonId = (child.id % 898) + 1
    const avatar = child.assigned_toy_image_url || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`


    setSelectedProfile({
      id: child.id,
      name: fullDisplayName,
      age: child.age,
      location: child.state_location,
      avatar,
      bio: child.bio,
      interests: child.interests,
      toyId: child.assigned_toy_id,
      toyTitle: child.assigned_toy_title,
      toyPrice: child.assigned_toy_price,
      toyImageUrl: child.assigned_toy_image_url,
      toyLink: child.assigned_toy_link,
    })
  }


  const handleAddToCart = (index: number) => {
    const child = children[index]
    if (!child.id) return


    const formattedFirstName = child.first_name.charAt(0).toUpperCase() + child.first_name.slice(1).toLowerCase()
    const lastInitial = String.fromCharCode(65 + (child.id % 26))
    const fullDisplayName = `${formattedFirstName} ${lastInitial}.`
    const pokemonId = (child.id % 898) + 1
    const avatar = child.assigned_toy_image_url || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`


    addItem({
      childId: child.id,
      childName: fullDisplayName,
      childAge: child.age,
      childLocation: child.state_location,
      childAvatar: avatar,
      toyId: child.assigned_toy_id,
      toyTitle: child.assigned_toy_title,
      toyPrice: child.assigned_toy_price,
      toyImageUrl: child.assigned_toy_image_url,
      toyLink: child.assigned_toy_link,
    })
    triggerAnimation()
  }


  const chromaItems: ChromaItem[] = children.map((child, index) => {
    const formattedFirstName = child.first_name.charAt(0).toUpperCase() + child.first_name.slice(1).toLowerCase()
    const lastInitial = String.fromCharCode(65 + (child.id % 26))
    const fullDisplayName = `${formattedFirstName} ${lastInitial}.`
    const pokemonId = (child.id % 898) + 1
    const avatar = child.assigned_toy_image_url || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`


    return {
      image: child.note_url || avatar,
      image2: avatar,
      title: fullDisplayName,
      subtitle: `${child.age} years old`,
      location: child.state_location,
      borderColor: '#3f3f46',
      gradient: '#272725',
      isInCart: hasItem(child.id)
    }
  })


  return (
    <>
      <ChromaGrid
        items={chromaItems}
        columns={3}
        rows={Math.ceil(children.length / 3)}
        onCardClick={handleCardClick}
        onAddToCart={handleAddToCart}
      />


      {selectedProfile && (
        <ProfileDetailsModal
          open={!!selectedProfile}
          onOpenChange={(open) => !open && setSelectedProfile(null)}
          profile={selectedProfile}
        />
      )}
    </>
  )
}
