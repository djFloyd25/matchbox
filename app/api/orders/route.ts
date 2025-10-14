import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false
})

interface OrderItem {
  toyPrice?: string | number
  [key: string]: unknown
}

export async function POST(request: NextRequest) {
  try {
    const { userId, items } = await request.json()

    // Calculate total
    const totalAmount = items.reduce((sum: number, item: OrderItem) => {
      const price = item.toyPrice ? Number(String(item.toyPrice).replace(/[$,]/g, '')) : 0
      return sum + price
    }, 0)

    // Generate order number
    const orderNumber = `#${Math.floor(Math.random() * 90000) + 10000}`

    // Insert order into database
    const result = await pool.query(
      `INSERT INTO orders (user_id, order_number, status, total_amount, items, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING id, order_number, total_amount, created_at`,
      [userId || null, orderNumber, 'completed', totalAmount, JSON.stringify(items)]
    )

    const order = result.rows[0]

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.order_number,
        totalAmount: order.total_amount,
        createdAt: order.created_at
      }
    })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create order' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('id')

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      )
    }

    const result = await pool.query(
      `SELECT id, user_id, order_number, status, total_amount, items, created_at, updated_at
       FROM orders
       WHERE id = $1`,
      [orderId]
    )

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      )
    }

    const order = result.rows[0]

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        userId: order.user_id,
        orderNumber: order.order_number,
        status: order.status,
        totalAmount: parseFloat(order.total_amount),
        items: order.items,
        createdAt: order.created_at,
        updatedAt: order.updated_at
      }
    })
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch order' },
      { status: 500 }
    )
  }
}
