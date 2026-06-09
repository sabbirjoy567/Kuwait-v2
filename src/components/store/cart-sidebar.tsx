'use client'

import { useCartStore } from '@/store/cart-store'
import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'

export function CartSidebar() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getSubtotal, getTax, getTotal, getItemCount, clearCart } = useCartStore()
  const { setViewMode, setStoreView, setSelectedProduct } = useUIStore()

  const subtotal = getSubtotal()
  const tax = getTax()
  const total = getTotal()
  const deliveryFee = subtotal > 0 ? 1.0 : 0

  const handleProductClick = (productId: string) => {
    closeCart()
    setViewMode('store')
    setSelectedProduct(productId)
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent className="w-[85vw] sm:max-w-md flex flex-col p-0">
        <SheetTitle className="px-5 pt-5 pb-3 flex items-center gap-2 border-b">
          <ShoppingBag className="h-5 w-5 text-amber-600" />
          Your Cart ({getItemCount()})
        </SheetTitle>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6">
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-4">
              <ShoppingBag className="h-9 w-9 text-amber-300" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Cart is empty</h3>
            <p className="text-muted-foreground text-sm text-center mb-4">Add items from our menu!</p>
            <Button onClick={closeCart} className="bg-amber-600 hover:bg-amber-700 text-white rounded-full">
              Browse Menu
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 p-3 rounded-xl border border-amber-100 bg-white hover:border-amber-200 transition-colors"
                  >
                    {/* Product image - clickable */}
                    <button
                      onClick={() => handleProductClick(item.id)}
                      className="w-14 h-14 rounded-xl overflow-hidden bg-amber-50 shrink-0 cursor-pointer hover:ring-2 hover:ring-amber-300 transition-all"
                    >
                      {item.image && (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      {/* Product name - clickable */}
                      <button
                        onClick={() => handleProductClick(item.id)}
                        className="font-medium text-sm truncate text-left hover:text-amber-700 transition-colors"
                      >
                        {item.name}
                      </button>
                      <p className="text-amber-600 font-semibold text-sm">KWD {item.price.toFixed(3)}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          className="w-7 h-7 rounded-full border border-amber-200 flex items-center justify-center text-amber-700 hover:bg-amber-50 transition-colors"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
                        <button
                          className="w-7 h-7 rounded-full border border-amber-200 flex items-center justify-center text-amber-700 hover:bg-amber-50 transition-colors"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          className="ml-auto w-7 h-7 rounded-full flex items-center justify-center text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="font-semibold text-sm shrink-0 self-center">KWD {(item.price * item.quantity).toFixed(3)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t bg-amber-50/50 px-5 py-4 pb-6">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>KWD {subtotal.toFixed(3)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span>KWD {deliveryFee.toFixed(3)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (5%)</span>
                  <span>KWD {tax.toFixed(3)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-amber-700">KWD {total.toFixed(3)}</span>
                </div>
              </div>
              <Button
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 text-base font-semibold rounded-full"
                onClick={() => {
                  closeCart()
                  setViewMode('store')
                  setStoreView('checkout')
                }}
              >
                Checkout <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                className="w-full text-muted-foreground mt-2 text-sm"
                onClick={() => { clearCart(); toast.success('Cart cleared') }}
              >
                Clear Cart
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
