'use client'

import { BadgeCheck } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useCart, type CartItem } from '@/contexts/CartContext'

mapboxgl.accessToken = 'pk.eyJ1IjoiamZzaG9yZXMiLCJhIjoiY21nbjUzbWtvMGVqcTJtcTV6a3Z1Mnl4ZCJ9.Vxb89PV9d7Q67Huot91-JQ'

export default function OrderCompletePage() {
  const router = useRouter()
  const { items, clearCart } = useCart()
  const [orderNumber, setOrderNumber] = useState<string>('')
  const [purchasedItems, setPurchasedItems] = useState<CartItem[]>([])
  const [orderTotal, setOrderTotal] = useState<number>(0)
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)

  // Store cart items and clear cart on mount
  useEffect(() => {
    if (items.length === 0) {
      // If cart is empty, redirect to cart page
      router.push('/cart')
      return
    }

    // Generate random order number
    const randomOrderNum = Math.floor(Math.random() * 90000) + 10000
    setOrderNumber(`#${randomOrderNum}`)

    // Store items before clearing
    setPurchasedItems([...items])

    // Calculate total before clearing cart
    const total = items.reduce((sum, item) => {
      const price = item.toyPrice ? Number(String(item.toyPrice).replace(/[$,]/g, '')) : 0
      return sum + price
    }, 0)
    setOrderTotal(total)

    // Clear cart after purchase
    clearCart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Run only once on mount

  useEffect(() => {
    if (map.current || !mapContainer.current) return

    // Initialize map
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/jfshores/cmgn5fvvi005a01qvdxzma7sa',
      center: [-80.5, 34.5], // Between SC and NC
      zoom: 6.5
    })

    map.current.on('load', () => {
      if (!map.current) return

      // South Carolina warehouse coordinates (Columbia, SC area)
      const warehouse = [-81.0348, 34.0007]
      // North Carolina destination
      const destination = [-79.0193, 35.7596]

      // Add the line between warehouse and destination
      map.current.addSource('route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: [warehouse, destination]
          }
        }
      })

      map.current.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#3B82F6',
          'line-width': 3,
          'line-dasharray': [2, 2]
        }
      })

      // Add warehouse marker
      new mapboxgl.Marker({ color: '#EF4444' })
        .setLngLat(warehouse as [number, number])
        .setPopup(new mapboxgl.Popup().setHTML('<strong>Warehouse</strong><br/>South Carolina'))
        .addTo(map.current)

      // Add destination marker
      new mapboxgl.Marker({ color: '#10B981' })
        .setLngLat(destination as [number, number])
        .setPopup(new mapboxgl.Popup().setHTML('<strong>Destination</strong><br/>North Carolina'))
        .addTo(map.current)

      // Fit the map to show both markers with padding
      const bounds = new mapboxgl.LngLatBounds()
      bounds.extend(warehouse as [number, number])
      bounds.extend(destination as [number, number])
      map.current.fitBounds(bounds, {
        padding: 80,
        duration: 0
      })
    })

    return () => {
      map.current?.remove()
    }
  }, [])
  return (
    <div className="min-h-screen bg-black text-white pl-16">
      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <BadgeCheck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Order Complete!</h1>
          <p className="text-gray-400">Thank you for your purchase</p>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Shipping Route Map */}
          <div className="bg-gray-900 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Shipping Route</h2>
            <div ref={mapContainer} className="w-full h-[600px] rounded-lg overflow-hidden" />
          </div>

          {/* Right: Order Info */}
          <div className="bg-gray-900 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-6">Order Details</h2>

            <div className="space-y-4">
              <div className="flex justify-between py-3 border-b border-gray-700">
                <span className="text-gray-400">Order Number</span>
                <span className="font-mono">{orderNumber}</span>
              </div>

              <div className="flex justify-between py-3 border-b border-gray-700">
                <span className="text-gray-400">Date</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>

              <div className="py-3 border-b border-gray-700">
                <h3 className="font-semibold mb-3">Items</h3>
                <div className="space-y-3">
                  {purchasedItems.map((item) => (
                    <div key={item.childId} className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gray-800 rounded flex items-center justify-center overflow-hidden">
                        {item.toyImageUrl ? (
                          <Image
                            src={item.toyImageUrl}
                            alt={item.toyTitle || 'Toy'}
                            width={48}
                            height={48}
                            className="object-contain w-full h-full"
                            unoptimized
                          />
                        ) : (
                          <span className="text-xl">🎁</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{item.toyTitle || 'Gift Item'}</p>
                        <p className="text-sm text-gray-400">For {item.childName}</p>
                      </div>
                      <span className="font-semibold">
                        ${item.toyPrice ? Number(String(item.toyPrice).replace(/[$,]/g, '')).toFixed(2) : '0.00'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between py-3">
                <span className="text-gray-400">Subtotal</span>
                <span>${orderTotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between py-3">
                <span className="text-gray-400">Shipping</span>
                <span>Free</span>
              </div>

              <div className="flex justify-between py-3 border-t border-gray-700 pt-4">
                <span className="text-xl font-semibold">Total</span>
                <span className="text-xl font-bold text-green-400">${orderTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-700 space-y-4">
              <p className="text-gray-400 text-sm">
                A confirmation email has been sent to your email address
              </p>
              <Link
                href="/"
                className="inline-block w-full py-3 bg-white text-black rounded-lg font-medium hover:bg-gray-200 transition-colors text-center"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
