'use client'

import { useCartStore } from '@/store/cart-store'
import { useUIStore } from '@/store/ui-store'
import { ShoppingCart } from 'lucide-react'

export function FloatingCartButton() {
  const { getItemCount, getTotal, openCart } = useCartStore()
  const { storeView } = useUIStore()
  const itemCount = getItemCount()
  const totalPrice = getTotal()

  if (itemCount === 0) return null

  // Don't show on checkout page
  if (storeView === 'checkout') return null

  return (
    <button
      onClick={openCart}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white pl-4 pr-5 py-3 rounded-full shadow-lg shadow-amber-600/30 transition-all hover:scale-105 active:scale-95"
      aria-label="Open cart"
    >
      <ShoppingCart className="h-5 w-5" />
      <div className="flex flex-col items-start leading-tight border-l border-amber-500/50 pl-3">
        <span className="text-sm font-bold">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
        <span className="text-[11px] font-medium text-amber-100">KWD {totalPrice.toFixed(3)}</span>
      </div>
    </button>
  )
}
