'use client'

import { useCartStore } from '@/store/cart-store'
import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Minus, Star } from 'lucide-react'
import { toast } from 'sonner'

import { type Product, getDiscountPercent } from '@/lib/types'

interface ProductGridProps {
  products: Product[]
}

export function ProductGrid({ products }: ProductGridProps) {
  const { items, addItem, updateQuantity, removeItem } = useCartStore()
  const { setSelectedProduct } = useUIStore()

  const getCartQuantity = (productId: string): number => {
    const item = items.find((i) => i.id === productId)
    return item ? item.quantity : 0
  }

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation()
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      categoryId: product.categoryId,
    })
    toast.success(`${product.name} added to cart`)
  }

  const handleIncrement = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation()
    const currentQty = getCartQuantity(product.id)
    updateQuantity(product.id, currentQty + 1)
  }

  const handleDecrement = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const currentQty = getCartQuantity(productId)
    if (currentQty <= 1) {
      removeItem(productId)
    } else {
      updateQuantity(productId, currentQty - 1)
    }
  }

  const handleCardClick = (productId: string) => {
    setSelectedProduct(productId)
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground text-lg">No products found</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
      {products.map((product) => {
        const cartQty = getCartQuantity(product.id)
        const discountPercent = getDiscountPercent(product.comparePrice, product.price)

        return (
          <div
            key={product.id}
            className="cursor-pointer rounded-xl border border-amber-100 bg-card overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5 group flex flex-col"
            onClick={() => handleCardClick(product.id)}
          >
            {/* Image area */}
            <div className="relative aspect-square overflow-hidden bg-amber-50">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-300">
                  <Star className="h-10 w-10" />
                </div>
              )}

              {/* Sale badge */}
              {discountPercent && (
                <Badge className="absolute top-1.5 left-1.5 bg-red-500 hover:bg-red-600 text-white text-[10px] px-1.5 py-0 leading-4 font-bold">
                  {discountPercent}% OFF
                </Badge>
              )}

              {/* Popular badge */}
              {product.featured && (
                <Badge className="absolute top-1.5 right-1.5 bg-amber-700 hover:bg-amber-800 text-white text-[10px] px-1.5 py-0 leading-4 font-bold">
                  Popular
                </Badge>
              )}
            </div>

            {/* Product info */}
            <div className="p-2.5 sm:p-3 flex flex-col flex-1">
              {/* Name */}
              <h3 className="font-semibold text-xs sm:text-sm text-foreground line-clamp-1 leading-tight mb-1">
                {product.name}
              </h3>

              {/* Rating */}
              {product.rating > 0 && (
                <div className="flex items-center gap-1 mb-1.5">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
                  <span className="text-[11px] font-medium text-amber-700">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    ({product.reviewCount})
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-1.5 mb-2 mt-auto">
                <span className="font-bold text-sm text-amber-900">
                  KWD {product.price.toFixed(2)}
                </span>
                {product.comparePrice && (
                  <span className="text-[10px] sm:text-xs text-muted-foreground line-through">
                    KWD {product.comparePrice.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Add / Quantity selector */}
              {cartQty === 0 ? (
                <Button
                  className="w-full h-8 text-xs font-semibold bg-amber-700 hover:bg-amber-800 text-white rounded-lg"
                  onClick={(e) => handleAddToCart(product, e)}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add
                </Button>
              ) : (
                <div
                  className="flex items-center justify-between bg-amber-50 rounded-lg border border-amber-200 h-8 px-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="flex items-center justify-center w-7 h-6 rounded-md bg-amber-700 hover:bg-amber-800 text-white transition-colors"
                    onClick={(e) => handleDecrement(product.id, e)}
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="text-sm font-bold text-amber-900 min-w-[24px] text-center select-none">
                    {cartQty}
                  </span>
                  <button
                    className="flex items-center justify-center w-7 h-6 rounded-md bg-amber-700 hover:bg-amber-800 text-white transition-colors"
                    onClick={(e) => handleIncrement(product, e)}
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
