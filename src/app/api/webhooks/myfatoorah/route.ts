import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')
    const paymentId = searchParams.get('paymentId')

    const host = request.headers.get('host') || 'localhost:3001'
    const protocol = request.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https')
    const siteUrl = `${protocol}://${host}`

    if (!orderId) {
      return NextResponse.redirect(`${siteUrl}/?payment_status=failed`)
    }

    const order = await db.order.findUnique({
      where: { id: orderId }
    })

    if (!order) {
      return NextResponse.redirect(`${siteUrl}/?payment_status=failed`)
    }

    if (!paymentId) {
      // Payment failed or cancelled
      await db.order.update({
        where: { id: orderId },
        data: { paymentStatus: 'failed' }
      })
      return NextResponse.redirect(`${siteUrl}/?payment_status=failed`)
    }

    // Verify payment with MyFatoorah
    const settings = await db.setting.findMany({
      where: { key: { in: ['myfatoorah_api_key', 'myfatoorah_env'] } }
    })
    const apiKey = settings.find(s => s.key === 'myfatoorah_api_key')?.value
    const env = settings.find(s => s.key === 'myfatoorah_env')?.value || 'test'

    if (apiKey) {
      const baseUrl = env === 'live' ? 'https://api.myfatoorah.com' : 'https://apitest.myfatoorah.com'
      
      const mfResponse = await fetch(`${baseUrl}/v2/GetPaymentStatus`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          Key: paymentId,
          KeyType: 'PaymentId'
        })
      })

      if (mfResponse.ok) {
        const data = await mfResponse.json()
        if (data.IsSuccess && data.Data.InvoiceStatus === 'Paid') {
          // Payment Successful
          await db.order.update({
            where: { id: orderId },
            data: { paymentStatus: 'paid' }
          })
          return NextResponse.redirect(`${siteUrl}/?payment_status=success&order_id=${order.orderNumber}`)
        }
      }
    }

    // Payment failed or verification failed
    await db.order.update({
      where: { id: orderId },
      data: { paymentStatus: 'failed' }
    })
    return NextResponse.redirect(`${siteUrl}/?payment_status=failed`)

  } catch (error) {
    console.error('Error handling MyFatoorah webhook:', error)
    const host = request.headers.get('host') || 'localhost:3001'
    const protocol = request.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https')
    return NextResponse.redirect(`${protocol}://${host}/?payment_status=failed`)
  }
}
