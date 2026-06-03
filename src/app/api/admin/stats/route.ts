import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const [totalProducts, totalOrders, totalUsers, totalRevenue] = await Promise.all([
      db.product.count({ where: { active: true } }),
      db.order.count(),
      db.user.count(),
      db.order.aggregate({ _sum: { total: true } }),
    ])

    const recentOrders = await db.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: true,
      },
    })

    const ordersByStatus = await db.order.groupBy({
      by: ['status'],
      _count: { status: true },
    })

    const topProducts = await db.orderItem.groupBy({
      by: ['name'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    })

    return NextResponse.json({
      totalProducts,
      totalOrders,
      totalUsers,
      totalRevenue: totalRevenue._sum.total || 0,
      recentOrders,
      ordersByStatus,
      topProducts,
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
