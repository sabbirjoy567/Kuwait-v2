import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const status = searchParams.get('status')

    const where: Record<string, unknown> = {}
    if (userId) where.userId = userId
    if (status) where.status = status

    const orders = await db.order.findMany({
      where,
      include: {
        items: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const orderNumber = `MZ-${Date.now().toString(36).toUpperCase()}`

    const order = await db.order.create({
      data: {
        orderNumber,
        userId: body.userId || null,
        guestName: body.guestName || null,
        guestPhone: body.guestPhone || null,
        status: 'pending',
        total: body.total,
        subtotal: body.subtotal,
        tax: body.tax ?? 0,
        deliveryFee: body.deliveryFee ?? 0,
        discount: body.discount ?? 0,
        notes: body.notes,
        address: body.address,
        city: body.city,
        phone: body.phone,
        paymentMethod: body.paymentMethod ?? 'cash',
        paymentStatus: 'pending',
        items: {
          create: body.items.map((item: { productId: string; name: string; price: number; quantity: number; image?: string }) => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
        },
      },
      include: { items: true },
    })

    if (order.paymentMethod === 'knet') {
      const settings = await db.setting.findMany({
        where: { key: { in: ['myfatoorah_api_key', 'myfatoorah_env'] } }
      })
      const apiKey = settings.find(s => s.key === 'myfatoorah_api_key')?.value
      const env = settings.find(s => s.key === 'myfatoorah_env')?.value || 'test'

      if (apiKey) {
        const baseUrl = env === 'live' ? 'https://api.myfatoorah.com' : 'https://apitest.myfatoorah.com'
        const host = request.headers.get('host') || 'localhost:3001'
        const protocol = request.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https')
        const siteUrl = `${protocol}://${host}`

        const mfResponse = await fetch(`${baseUrl}/v2/SendPayment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            CustomerName: order.guestName || 'Guest Customer',
            DisplayCurrencyIso: 'KWD',
            CustomerMobile: order.guestPhone ? order.guestPhone.replace('+965 ', '').trim() : '',
            InvoiceValue: order.total,
            NotificationOption: 'LNK',
            CallBackUrl: `${siteUrl}/api/webhooks/myfatoorah?orderId=${order.id}`,
            ErrorUrl: `${siteUrl}/api/webhooks/myfatoorah?orderId=${order.id}`,
            Language: 'en',
            CustomerReference: order.orderNumber
          })
        })

        if (mfResponse.ok) {
          const data = await mfResponse.json()
          if (data.IsSuccess) {
            return NextResponse.json({ ...order, paymentUrl: data.Data.InvoiceURL }, { status: 201 })
          } else {
            console.error('MyFatoorah Error:', data.Message)
          }
        } else {
          const errText = await mfResponse.text()
          console.error('MyFatoorah HTTP Error:', mfResponse.status, errText)
        }
      } else {
        console.warn('MyFatoorah API key not configured, falling back to pending payment')
      }
    }

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { id, ...data } = body

    const order = await db.order.update({
      where: { id },
      data,
      include: { items: true, user: true },
    })

    return NextResponse.json(order)
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  }
}
