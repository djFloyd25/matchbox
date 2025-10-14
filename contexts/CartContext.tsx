'use client'

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'

export interface CartItem {
  childId: number
  childName: string
  childAge: number
  childLocation: string
  childAvatar: string
  toyId?: string
  toyTitle?: string
  toyPrice?: number
  toyImageUrl?: string
  toyLink?: string
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (childId: number) => void
  clearCart: () => void
  itemCount: number
  totalPrice: number
  hasItem: (childId: number) => boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('matchbox-cart')
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (error) {
        console.error('Failed to load cart from localStorage:', error)
      }
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('matchbox-cart', JSON.stringify(items))
  }, [items])

  const addItem = useCallback((item: CartItem) => {
    setItems(prev => {
      // Don't add duplicate items
      if (prev.some(i => i.childId === item.childId)) {
        return prev
      }
      return [...prev, item]
    })
  }, [])

  const removeItem = useCallback((childId: number) => {
    setItems(prev => prev.filter(item => item.childId !== childId))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const hasItem = useCallback((childId: number) => {
    return items.some(item => item.childId === childId)
  }, [items])

  const itemCount = items.length

  const totalPrice = items.reduce((sum, item) => {
    const price = item.toyPrice
      ? Number(String(item.toyPrice).replace(/[$,]/g, ''))
      : 0
    return sum + price
  }, 0)

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart, itemCount, totalPrice, hasItem }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
