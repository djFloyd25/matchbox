'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useCart } from '@/contexts/CartContext'
import { X } from 'lucide-react'
import Avatar from 'boring-avatars'
import CardPaymentMethod from '@/components/payment-method-01'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'

export default function CartPage() {
  const router = useRouter()
  const { items, removeItem, itemCount, totalPrice } = useCart()
  const [showPayment, setShowPayment] = useState(false)

  const handlePaymentComplete = async () => {
    try {
      // Create order in database
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: null, // TODO: Add user authentication
          items: items,
        }),
      })

      const data = await response.json()

      if (data.success && data.order) {
        setShowPayment(false)
        router.push(`/cart/complete/${data.order.id}`)
      } else {
        console.error('Failed to create order:', data.error)
        // Fallback: still close modal and redirect
        setShowPayment(false)
        router.push('/cart')
      }
    } catch (error) {
      console.error('Error creating order:', error)
      // Fallback: still close modal
      setShowPayment(false)
      router.push('/cart')
    }
  }

  return (
    <div className="min-h-screen bg-black text-white pl-16">
      <div className="max-w-6xl mx-auto px-8 py-12">
        <h1 className="text-3xl font-bold mb-8">Your Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})</h1>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg mb-4">Your cart is empty</p>
            <a href="/feed" className="text-green-500 hover:text-green-400 underline">
              Browse children profiles
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Cart items */}
            {items.map((item) => (
              <div key={item.childId} className="flex gap-6 p-6 bg-gray-900 rounded-lg">
                <div className="w-32 h-32 bg-gray-800 rounded-lg flex items-center justify-center overflow-hidden">
                  {item.toyImageUrl ? (
                    <Image
                      src={item.toyImageUrl}
                      alt={item.toyTitle || 'Toy'}
                      width={128}
                      height={128}
                      className="object-contain w-full h-full"
                      unoptimized
                    />
                  ) : (
                    <span className="text-4xl">🎁</span>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-1">{item.toyTitle || 'Gift Item'}</h3>
                  <p className="text-gray-400 mb-2 text-sm">For {item.childName}</p>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden">
                      <Avatar
                        name={item.childName}
                        variant="beam"
                        size={32}
                        colors={['#92A1C6', '#146A7C', '#F0AB3D', '#C271B4', '#C20D90']}
                      />
                    </div>
                    <span className="text-sm text-gray-400">{item.childAge} years old • {item.childLocation}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-green-400">
                      ${item.toyPrice ? Number(String(item.toyPrice).replace(/[$,]/g, '')).toFixed(2) : '0.00'}
                    </span>
                    {item.toyLink && (
                      <a
                        href={item.toyLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-400 hover:text-blue-300 underline"
                      >
                        View Product
                      </a>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => removeItem(item.childId)}
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label="Remove from cart"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            ))}

            {/* Cart summary */}
            <div className="bg-gray-900 rounded-lg p-6">
              <div className="flex justify-between mb-4">
                <span className="text-gray-400">Subtotal</span>
                <span className="font-semibold">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mb-4">
                <span className="text-gray-400">Shipping</span>
                <span className="font-semibold">Free</span>
              </div>
              <div className="border-t border-gray-800 pt-4 flex justify-between mb-6">
                <span className="text-xl font-semibold">Total</span>
                <span className="text-xl font-bold text-green-400">${totalPrice.toFixed(2)}</span>
              </div>
              <button
                onClick={() => setShowPayment(true)}
                className="w-full py-3 bg-white text-black rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Checkout
              </button>
            </div>
          </div>
        )}

        {/* Payment Modal */}
        <Dialog open={showPayment} onOpenChange={setShowPayment}>
          <DialogContent className="max-w-2xl bg-transparent border-0 p-0" showCloseButton={false}>
            <DialogTitle className="sr-only">Payment</DialogTitle>
            <CardPaymentMethod onComplete={handlePaymentComplete} />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
