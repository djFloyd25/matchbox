'use client'

import { BadgeCheck } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { type CartItem } from '@/contexts/CartContext'

mapboxgl.accessToken = 'pk.eyJ1IjoiamZzaG9yZXMiLCJhIjoiY21nbjUzbWtvMGVqcTJtcTV6a3Z1Mnl4ZCJ9.Vxb89PV9d7Q67Huot91-JQ'

interface Order {
  id: string
  orderNumber: string
  totalAmount: number
  items: CartItem[]
  createdAt: string
}

export default function OrderCompletePage() {
  const params = useParams()
  const orderId = params.id as string
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)

  // Fetch order data
  useEffect(() => {
    async function fetchOrder() {
      try {
        const response = await fetch(`/api/orders?id=${orderId}`)
        const data = await response.json()

        if (!data.success) {
          setError(data.error || 'Failed to load order')
          setLoading(false)
          return
        }

        setOrder({
          id: data.order.id,
          orderNumber: data.order.orderNumber,
          totalAmount: data.order.totalAmount,
          items: data.order.items,
          createdAt: data.order.createdAt
        })
        setLoading(false)
      } catch {
        setError('Failed to load order')
        setLoading(false)
      }
    }

    if (orderId) {
      fetchOrder()
    }
  }, [orderId])

  // Initialize map
  useEffect(() => {
    if (map.current || !mapContainer.current || !order) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/jfshores/cmgn5fvvi005a01qvdxzma7sa',
      center: [-80.5, 34.5],
      zoom: 6.5
    })

    map.current.on('load', () => {
      if (!map.current) return

      const warehouse = [-81.0348, 34.0007]
      const destination = [-79.0193, 35.7596]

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

      new mapboxgl.Marker({ color: '#EF4444' })
        .setLngLat(warehouse as [number, number])
        .setPopup(new mapboxgl.Popup().setHTML('<strong>Warehouse</strong><br/>South Carolina'))
        .addTo(map.current)

      new mapboxgl.Marker({ color: '#10B981' })
        .setLngLat(destination as [number, number])
        .setPopup(new mapboxgl.Popup().setHTML('<strong>Destination</strong><br/>North Carolina'))
        .addTo(map.current)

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
  }, [order])

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white pl-16 flex items-center justify-center">
        <div className="text-xl">Loading order...</div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-black text-white pl-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-red-500 mb-4">{error || 'Order not found'}</div>
          <Link href="/cart" className="text-blue-400 hover:underline">
            Return to cart
          </Link>
        </div>
      </div>
    )
  }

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
                <span className="font-mono">{order.orderNumber}</span>
              </div>

              <div className="flex justify-between py-3 border-b border-gray-700">
                <span className="text-gray-400">Date</span>
                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="py-3 border-b border-gray-700">
                <h3 className="font-semibold mb-3">Items</h3>
                <div className="space-y-3">
                  {order.items.map((item) => (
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
                <span>${order.totalAmount.toFixed(2)}</span>
              </div>

              <div className="flex justify-between py-3">
                <span className="text-gray-400">Shipping</span>
                <span>Free</span>
              </div>

              <div className="flex justify-between py-3 border-t border-gray-700 pt-4">
                <span className="text-xl font-semibold">Total</span>
                <span className="text-xl font-bold text-green-400">${order.totalAmount.toFixed(2)}</span>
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
