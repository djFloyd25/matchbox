'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'

interface CartAnimationContextType {
  triggerAnimation: () => void
  shouldAnimate: boolean
}

const CartAnimationContext = createContext<CartAnimationContextType | undefined>(undefined)

export function CartAnimationProvider({ children }: { children: ReactNode }) {
  const [shouldAnimate, setShouldAnimate] = useState(false)

  const triggerAnimation = useCallback(() => {
    setShouldAnimate(true)
    // Reset after animation completes (950ms total)
    setTimeout(() => setShouldAnimate(false), 950)
  }, [])

  return (
    <CartAnimationContext.Provider value={{ triggerAnimation, shouldAnimate }}>
      {children}
    </CartAnimationContext.Provider>
  )
}

export function useCartAnimation() {
  const context = useContext(CartAnimationContext)
  if (context === undefined) {
    throw new Error('useCartAnimation must be used within CartAnimationProvider')
  }
  return context
}
