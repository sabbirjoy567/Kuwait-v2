'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { useCartStore } from '@/store/cart-store'
import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowLeft,
  Star,
  Minus,
  Plus,
  ShoppingCart,
  Clock,
  Flame,
  Heart,
  MessageSquare,
  Send,
  Loader2,
  Truck,
  RotateCcw,
  ShieldCheck,
  Check,
} from 'lucide-react'
import { toast } from 'sonner'

import { type Product, type Review, getDiscountPercent } from '@/lib/types'

interface ProductDetailProps {
  products: Product[]
}

export function ProductDetail({ products }: ProductDetailProps) {
  const { selectedProductId, setStoreView, selectedCategoryId, setSelectedProduct } = useUIStore()
  const { addItem, items, openCart } = useCartStore()
  const [quantity, setQuantity] = useState(1)
  const [fetchedProduct, setFetchedProduct] = useState<Product | null>(null)
  const [isFetching, setIsFetching] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [newRating, setNewRating] = useState(5)
  const [newComment, setNewComment] = useState('')
  const [reviewerName, setReviewerName] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  // Related products
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])

  // Check if product is already in cart
  const cartItem = useMemo(
    () => items.find((i) => i.id === selectedProductId),
    [items, selectedProductId]
  )

  // Find product from props first, then fallback to fetched product
  const productFromProps = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  )
  const product = productFromProps || fetchedProduct

  // Fetch product from API if not found in props
  const fetchProduct = useCallback(async (id: string) => {
    setIsFetching(true)
    try {
      const res = await fetch(`/api/products?id=${id}`)
      if (res.ok) {
        const data = await res.json()
        if (data.product) {
          setFetchedProduct(data.product)
        } else if (data.products && data.products.length > 0) {
          setFetchedProduct(data.products[0])
        }
      }
    } catch {
      // Silently fail
    } finally {
      setIsFetching(false)
    }
  }, [])

  useEffect(() => {
    if (selectedProductId && !productFromProps) {
      fetchProduct(selectedProductId)
    }
  }, [selectedProductId, productFromProps, fetchProduct])

  // Fetch reviews
  useEffect(() => {
    if (!selectedProductId) return
    setReviewsLoading(true)
    fetch(`/api/reviews?productId=${selectedProductId}`)
      .then(r => r.json())
      .then(data => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false))
  }, [selectedProductId])

  // Fetch related products (same category)
  useEffect(() => {
    if (!product?.categoryId || !product?.id) return
    fetch(`/api/products?categoryId=${product.categoryId}`)
      .then(r => r.json())
      .then((data: Product[]) => {
        if (Array.isArray(data)) {
          setRelatedProducts(data.filter(p => p.id !== product.id).slice(0, 4))
        }
      })
      .catch(() => setRelatedProducts([]))
  }, [product?.categoryId, product?.id])

  // Reset when product changes
  useEffect(() => {
    setQuantity(1)
    setIsFavorite(false)
    setNewRating(5)
    setNewComment('')
    setReviewerName('')
    window.scrollTo(0, 0)
  }, [selectedProductId])

  const handleGoBack = () => {
    if (selectedCategoryId) {
      setStoreView('category')
    } else {
      setStoreView('home')
    }
  }

  const handleAddToCart = () => {
    if (!product) return
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        categoryId: product.categoryId,
      })
    }
    toast.success(`${quantity}x ${product.name} added to cart`, {
      description: `KWD ${(product.price * quantity).toFixed(3)}`,
    })
    setQuantity(1)
    
    // Redirect back to category
    setStoreView('category')
  }

  const handleSubmitReview = async () => {
    if (!product) return
    if (!newComment.trim()) {
      toast.error('Please write a comment')
      return
    }
    if (!reviewerName.trim()) {
      toast.error('Please enter your name')
      return
    }
    setSubmittingReview(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          userId: null,
          userName: reviewerName.trim(),
          rating: newRating,
          comment: newComment.trim(),
        }),
      })
      if (res.ok) {
        const review = await res.json()
        setReviews(prev => [review, ...prev])
        setNewComment('')
        setNewRating(5)
        setReviewerName('')
        toast.success('Review submitted!')
      } else {
        toast.error('Failed to submit review')
      }
    } catch {
      toast.error('Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  const discountPercent = useMemo(() => {
    const pct = getDiscountPercent(product?.comparePrice ?? null, product?.price ?? 0)
    return pct ?? 0
  }, [product])

  const totalPrice = product ? product.price * quantity : 0

  // Format date for reviews
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-KW', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  // ─── Loading state ────────────────────────────────────────────────────────
  if (isFetching) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="animate-pulse">
          <div className="h-5 w-28 bg-muted rounded mb-8" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="aspect-square bg-muted rounded-2xl" />
            <div className="flex flex-col gap-4">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-8 w-3/4 bg-muted rounded" />
              <div className="h-5 w-32 bg-muted rounded" />
              <div className="h-10 w-40 bg-muted rounded" />
              <div className="h-12 w-full bg-muted rounded mt-4" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ─── Not found state ──────────────────────────────────────────────────────
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-amber-50 flex items-center justify-center">
          <ShoppingCart className="h-10 w-10 text-amber-300" />
        </div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Product not found</h2>
        <p className="text-muted-foreground mb-6">
          The product you&apos;re looking for is no longer available.
        </p>
        <Button
          onClick={() => setStoreView('home')}
          className="bg-amber-700 hover:bg-amber-800 text-white"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Menu
        </Button>
      </div>
    )
  }

  // ─── Main product detail ──────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Back button */}
      <button
        onClick={handleGoBack}
        className="inline-flex items-center gap-1.5 text-amber-700 hover:text-amber-800 mb-6 text-sm font-medium transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to {selectedCategoryId ? 'Category' : 'Menu'}
      </button>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* ── Image Section ─────────────────────────────────────────────── */}
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-amber-50/60 ring-1 ring-amber-100">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingCart className="h-20 w-20 text-amber-200" />
            </div>
          )}

          {/* Badges */}
          {product.featured && (
            <Badge className="absolute top-4 left-4 bg-amber-700 hover:bg-amber-700 text-white shadow-md">
              <Flame className="h-3 w-3 mr-1" />
              Popular
            </Badge>
          )}
          {discountPercent > 0 && (
            <Badge className="absolute top-4 right-4 bg-red-500 hover:bg-red-500 text-white shadow-md">
              {discountPercent}% OFF
            </Badge>
          )}

          {/* Favorite button */}
          <button
            onClick={() => {
              setIsFavorite(!isFavorite)
              toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites')
            }}
            className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center hover:bg-white transition-colors"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-500'
              }`}
            />
          </button>
        </div>

        {/* ── Info Section ──────────────────────────────────────────────── */}
        <div className="flex flex-col">
          {/* Category label */}
          {product.category && (
            <p className="text-amber-700 font-semibold text-xs uppercase tracking-wider mb-2">
              {product.category.name}
            </p>
          )}

          {/* Product name */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3 leading-tight">
            {product.name}
          </h1>

          {/* Star rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-0.5" aria-label={`${product.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= Math.round(product.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-200 fill-gray-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-foreground">{product.rating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">
              ({product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-5">
            <span className="text-3xl lg:text-4xl font-bold text-amber-700">
              KWD {product.price.toFixed(3)}
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="text-lg text-muted-foreground line-through">
                KWD {product.comparePrice.toFixed(3)}
              </span>
            )}
            {discountPercent > 0 && (
              <Badge variant="secondary" className="bg-red-50 text-red-600 border-red-100 text-xs">
                Save KWD {(product.comparePrice! - product.price).toFixed(3)}
              </Badge>
            )}
          </div>

          {/* Short description */}
          {product.description && (
            <p className="text-muted-foreground text-sm sm:text-base mb-5 leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Delivery time */}
          <div className="flex items-center gap-2 mb-5 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-100">
              <Clock className="h-4 w-4 text-amber-700" />
              <span className="font-medium text-amber-800">30-45 min</span>
              <span>delivery</span>
            </div>
          </div>

          <Separator className="mb-5" />

          {/* Quantity + Add to Cart */}
          <div className="mb-4">
            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm font-medium text-foreground">Quantity</span>
              <div className="flex items-center gap-1 bg-amber-50 rounded-xl p-1 border border-amber-100">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-lg text-amber-700 hover:bg-amber-100 hover:text-amber-800 transition-colors"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="text-lg font-bold w-10 text-center tabular-nums text-amber-900">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-lg text-amber-700 hover:bg-amber-100 hover:text-amber-800 transition-colors"
                  onClick={() => setQuantity(quantity + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Button
              onClick={handleAddToCart}
              className="w-full bg-amber-700 hover:bg-amber-800 text-white py-5 text-base font-semibold rounded-xl shadow-lg shadow-amber-700/20 transition-all active:scale-[0.98]"
              size="lg"
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart — KWD {totalPrice.toFixed(3)}
            </Button>

            {/* Already in cart indicator */}
            {cartItem && (
              <button
                onClick={openCart}
                className="w-full mt-3 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-green-50 border border-green-200 text-green-700 hover:bg-green-100 transition-colors"
              >
                <Check className="h-4 w-4" />
                <span className="text-sm font-medium">
                  Already in cart ({cartItem.quantity} {cartItem.quantity === 1 ? 'item' : 'items'}) — Tap to view cart
                </span>
              </button>
            )}
          </div>

          {/* Trust signals - Redesigned */}
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-100">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                <Truck className="h-4.5 w-4.5 text-amber-700" />
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-900 leading-tight">Free Delivery</p>
                <p className="text-[10px] text-amber-600 leading-tight">Orders over KWD 5</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-100">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                <RotateCcw className="h-4.5 w-4.5 text-amber-700" />
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-900 leading-tight">Easy Refunds</p>
                <p className="text-[10px] text-amber-600 leading-tight">Hassle-free returns</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Long Description ────────────────────────────────────────────────── */}
      {product.longDescription && (
        <div className="mt-8 sm:mt-10">
          <div className="bg-white border border-amber-100 rounded-2xl p-5 sm:p-7">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="h-5 w-5 text-amber-700" />
              <h2 className="text-lg font-bold text-foreground">About this dish</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
              {product.longDescription}
            </p>
          </div>
        </div>
      )}

      {/* ─── Reviews Section ────────────────────────────────────────────────── */}
      <div className="mt-10 sm:mt-14">
        <div className="flex items-center gap-2 mb-6">
          <MessageSquare className="h-5 w-5 text-amber-700" />
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">Reviews</h2>
          <span className="text-sm text-muted-foreground">({reviews.length})</span>
        </div>

        {/* Write a review - always visible, no login required */}
        <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 sm:p-6 mb-8">
          <h3 className="font-semibold text-foreground mb-4">Write a Review</h3>
          {/* Name input */}
          <div className="mb-3">
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="Your name"
              className="w-full px-3 py-2 rounded-lg border border-amber-200 bg-white text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/20 placeholder:text-amber-400/80"
            />
          </div>
          {/* Star rating selector */}
          <div className="flex items-center gap-1 mb-3">
            <span className="text-sm text-muted-foreground mr-2">Your rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setNewRating(star)}
                className="p-0.5 transition-transform hover:scale-110"
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              >
                <Star
                  className={`h-6 w-6 ${
                    star <= newRating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-200 fill-gray-200'
                  }`}
                />
              </button>
            ))}
          </div>
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your experience with this dish..."
            className="border-amber-200 focus:border-amber-500 resize-none mb-3"
            rows={3}
          />
          <Button
            onClick={handleSubmitReview}
            disabled={submittingReview || !newComment.trim() || !reviewerName.trim()}
            className="bg-amber-700 hover:bg-amber-800 text-white rounded-xl"
          >
            {submittingReview ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Submit Review
          </Button>
        </div>

        {/* Reviews list */}
        {reviewsLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 bg-amber-50/30 rounded-xl border border-amber-100/50">
            <MessageSquare className="h-10 w-10 text-amber-300 mx-auto mb-3" />
            <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white border border-amber-100 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center">
                      <span className="text-sm font-bold text-amber-700">
                        {review.userName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground">{review.userName}</p>
                      <p className="text-xs text-muted-foreground" suppressHydrationWarning>{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= review.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-200 fill-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── Related Products ────────────────────────────────────────────────── */}
      {relatedProducts.length > 0 && (
        <div className="mt-12 sm:mt-16">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6">You might also like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {relatedProducts.map((rp) => {
              const discountPct = getDiscountPercent(rp.comparePrice, rp.price)

              return (
                <div
                  key={rp.id}
                  className="cursor-pointer rounded-xl border border-amber-100 bg-card overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5 group flex flex-col"
                  onClick={() => setSelectedProduct(rp.id)}
                >
                  <div className="relative aspect-square overflow-hidden bg-amber-50">
                    {rp.image ? (
                      <img
                        src={rp.image}
                        alt={rp.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-amber-300">
                        <Star className="h-10 w-10" />
                      </div>
                    )}
                    {discountPct && (
                      <Badge className="absolute top-1.5 left-1.5 bg-red-500 hover:bg-red-600 text-white text-[10px] px-1.5 py-0 leading-4 font-bold">
                        {discountPct}% OFF
                      </Badge>
                    )}
                    {rp.featured && (
                      <Badge className="absolute top-1.5 right-1.5 bg-amber-700 hover:bg-amber-800 text-white text-[10px] px-1.5 py-0 leading-4 font-bold">
                        Popular
                      </Badge>
                    )}
                  </div>
                  <div className="p-2.5 sm:p-3 flex flex-col flex-1">
                    <h3 className="font-semibold text-xs sm:text-sm text-foreground line-clamp-1 leading-tight mb-1">
                      {rp.name}
                    </h3>
                    {rp.rating > 0 && (
                      <div className="flex items-center gap-1 mb-1.5">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
                        <span className="text-[11px] font-medium text-amber-700">
                          {rp.rating.toFixed(1)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline gap-1.5 mt-auto">
                      <span className="font-bold text-sm text-amber-900">
                        KWD {rp.price.toFixed(2)}
                      </span>
                      {rp.comparePrice && (
                        <span className="text-[10px] sm:text-xs text-muted-foreground line-through">
                          KWD {rp.comparePrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
