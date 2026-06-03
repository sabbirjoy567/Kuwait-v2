export interface Category {
  id: string
  name: string
  slug: string
  image: string | null
  description: string | null
  _count?: { products: number }
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  longDescription: string | null
  price: number
  comparePrice: number | null
  image: string | null
  categoryId: string
  featured: boolean
  rating: number
  reviewCount: number
  category?: { name: string }
}

export interface Review {
  id: string
  productId: string
  userId: string | null
  userName: string
  rating: number
  comment: string
  createdAt: string
}

export const ORDER_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  processing: { label: 'Processing', color: 'bg-blue-100 text-blue-800' },
  shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
}

export function getDiscountPercent(comparePrice: number | null, price: number): number | null {
  if (!comparePrice || comparePrice <= price) return null
  return Math.round(((comparePrice - price) / comparePrice) * 100)
}
