'use client'

import { useState, useEffect, useRef, startTransition } from 'react'
import { useUIStore } from '@/store/ui-store'
import { useCartStore } from '@/store/cart-store'
import { StoreHeader } from '@/components/store/store-header'
import { StoreHero } from '@/components/store/store-hero'
import { CategoryGrid } from '@/components/store/category-grid'
import { ProductGrid } from '@/components/store/product-grid'
import { CartSidebar } from '@/components/store/cart-sidebar'
import { CheckoutPage } from '@/components/store/checkout-page'
import { ProductDetail } from '@/components/store/product-detail'
import { FloatingCartButton } from '@/components/store/floating-cart'
import { AuthModal } from '@/components/store/auth-modal'
import { StoreFooter } from '@/components/store/store-footer'
import { UserDashboard } from '@/components/dashboard/user-dashboard'
import { AdminDashboard } from '@/components/admin/admin-dashboard'
import { Toaster } from 'sonner'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

import { type Category, type Product } from '@/lib/types'

export default function HomePage() {
  const { viewMode, storeView, selectedCategoryId, showAuthModal, goHome, restoreState } = useUIStore()
  const [isLoading, setIsLoading] = useState(true)
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [isFetchingProducts, setIsFetchingProducts] = useState(false)
  const [seeded, setSeeded] = useState(false)
  const prevCategoryId = useRef<string | null>(null)

  const currentKey = `${viewMode}-${storeView}-${selectedCategoryId}`
  const [prevKey, setPrevKey] = useState(currentKey)
  const [isTransitioning, setIsTransitioning] = useState(false)

  if (currentKey !== prevKey) {
    setPrevKey(currentKey)
    setIsTransitioning(true)
  }

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      startTransition(() => {
        if (event.state && event.state.viewMode) {
          restoreState({
            viewMode: event.state.viewMode,
            storeView: event.state.storeView || 'home',
            selectedCategoryId: event.state.selectedCategoryId || null,
            selectedProductId: event.state.selectedProductId || null,
          })
        } else {
          // No state — go home
          restoreState({
            viewMode: 'store',
            storeView: 'home',
            selectedCategoryId: null,
            selectedProductId: null,
          })
        }
      })
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [restoreState])

  // Set initial history state so the first page has a proper entry
  // This MUST use replaceState (not pushState) so it doesn't create an extra entry
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const currentSearch = window.location.search
      window.history.replaceState(
        { viewMode: 'store', storeView: 'home', selectedCategoryId: null, selectedProductId: null },
        '',
        `/${currentSearch}`
      )
    }
  }, [])

  // Check for payment redirects
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.has('payment_status')) {
        restoreState({
          viewMode: 'store',
          storeView: 'checkout',
          selectedCategoryId: null,
          selectedProductId: null,
        })
      }
    }
  }, [restoreState])

  // Seed database on first load
  useEffect(() => {
    if (!seeded) {
      fetch('/api/seed', { method: 'POST' })
        .then(r => r.json())
        .then(() => setSeeded(true))
        .catch(console.error)
    }
  }, [seeded])

  // Fetch categories
  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setCategories(data)
      })
      .catch(console.error)
  }, [])

  // Fetch products based on category
  useEffect(() => {
    if (prevCategoryId.current === selectedCategoryId) return
    prevCategoryId.current = selectedCategoryId

    setIsFetchingProducts(true)
    setProducts([])

    const params = new URLSearchParams()
    if (selectedCategoryId) params.set('categoryId', selectedCategoryId)
    fetch(`/api/products?${params.toString()}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setProducts(data)
      })
      .catch(console.error)
      .finally(() => setIsFetchingProducts(false))
  }, [selectedCategoryId])

  // Initial loading state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])

  // Transition loading state
  useEffect(() => {
    if (isTransitioning) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      const timer = setTimeout(() => setIsTransitioning(false), 400)
      return () => clearTimeout(timer)
    }
  }, [isTransitioning])


  const renderContent = () => {
    // Dashboard views
    if (viewMode === 'user-dashboard') {
      return <UserDashboard />
    }
    if (viewMode === 'admin-dashboard') {
      return <AdminDashboard />
    }

    // Store views
    let content = null
    let key = storeView

    switch (storeView) {
      case 'product':
        content = <ProductDetail products={products} />
        break
      case 'checkout':
        content = <CheckoutPage />
        break
      case 'category':
        content = (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-6">
            <Button
              variant="ghost"
              onClick={goHome}
              className="mb-4 text-amber-700 hover:text-amber-900 hover:bg-amber-50 -ml-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Home
            </Button>
            {isFetchingProducts ? (
              <div className="flex flex-col items-center justify-center py-20 min-h-[50vh]">
                <Loader2 className="h-10 w-10 animate-spin text-amber-600 mb-4" />
                <p className="text-muted-foreground text-sm font-medium">Loading menu...</p>
              </div>
            ) : (
              <ProductGrid products={products} />
            )}
          </div>
        )
        break
      default:
        content = (
          <>
            <StoreHero />
            <CategoryGrid categories={categories} />
          </>
        )
        break
    }

    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {content}
        </motion.div>
      </AnimatePresence>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Toaster position="top-right" richColors toastOptions={{ style: { pointerEvents: 'auto' } }} />
      <StoreHeader categories={categories} />
      <main className="flex-1">
        {isLoading || isTransitioning ? (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-amber-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-muted-foreground text-sm">Loading...</p>
            </div>
          </div>
        ) : (
          renderContent()
        )}
      </main>
      <StoreFooter />
      <CartSidebar />
      <FloatingCartButton />
      {showAuthModal && <AuthModal />}
    </div>
  )
}
