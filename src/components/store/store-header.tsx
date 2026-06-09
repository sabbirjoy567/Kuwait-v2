'use client'

import { useState, useRef, useEffect } from 'react'
import { useCartStore } from '@/store/cart-store'
import { useAuthStore } from '@/store/auth-store'
import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import {
  ShoppingCart,
  Search,
  Menu,
  User,
  Package,
  Shield,
  LogOut,
  Store,
  ChevronRight,
  X,
} from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
  image: string | null
  description: string | null
}

interface StoreHeaderProps {
  categories: Category[]
}

export function StoreHeader({ categories }: StoreHeaderProps) {
  const { getItemCount, openCart } = useCartStore()
  const { user, isAuthenticated, logout } = useAuthStore()
  const {
    viewMode,
    setViewMode,
    setStoreView,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    setShowAuthModal,
    setAuthMode,
    goHome,
  } = useUIStore()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const mobileSearchInputRef = useRef<HTMLInputElement>(null)
  const itemCount = getItemCount()

  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)

  const minSwipeDistance = 50

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX)

  const onTouchEndHandler = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    const isSwipe = Math.abs(distance) > minSwipeDistance
    if (isSwipe) {
      setMobileMenuOpen(false)
    }
  }

  // Focus search input when mobile search opens
  useEffect(() => {
    if (mobileSearchOpen && mobileSearchInputRef.current) {
      mobileSearchInputRef.current.focus()
    }
  }, [mobileSearchOpen])

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setStoreView('category')
    setMobileMenuOpen(false)
  }

  const handleLogoClick = () => {
    goHome()
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Search is reactive via the store, no additional action needed
  }

  const handleMobileSearchToggle = () => {
    setMobileSearchOpen((prev) => !prev)
    if (mobileSearchOpen) {
      setSearchQuery('')
    }
  }

  const handleLoginClick = () => {
    setShowAuthModal(true)
    setAuthMode('login')
  }

  const handleLogout = () => {
    logout()
    setViewMode('store')
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-amber-100/80 shadow-sm">
      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile Hamburger Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-amber-700 hover:bg-amber-50 h-9 w-9 sm:h-10 sm:w-10"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] sm:w-[320px] p-0">
              <div 
                className="h-full flex flex-col"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEndHandler}
              >
              {/* Side Menu Header */}
              <div className="bg-amber-700 px-5 pt-6 pb-5">
                <SheetTitle className="text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                      <span className="text-white font-extrabold text-sm">
                        MZ
                      </span>
                    </div>
                  </div>
                </SheetTitle>

                {/* User Info in Side Menu */}
                {isAuthenticated && (
                  <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-3">
                    <Avatar className="h-9 w-9 border-2 border-white/30">
                      <AvatarFallback className="bg-white/20 text-white text-sm font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col leading-tight">
                      <span className="text-white text-sm font-medium">
                        {user?.name}
                      </span>
                      <span className="text-amber-200 text-xs">
                        {user?.email}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Side Menu Navigation */}
              <nav className="py-3 px-2 space-y-0.5 max-h-[calc(100vh-140px)] overflow-y-auto">
                {/* Main Nav Links */}
                <button
                  onClick={() => {
                    setViewMode('store')
                    setStoreView('home')
                    setMobileMenuOpen(false)
                  }}
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-amber-50 text-amber-900 font-medium flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Store className="h-5 w-5 text-amber-600" />
                    Store
                  </span>
                  <ChevronRight className="h-4 w-4 text-amber-300" />
                </button>

                <button
                  onClick={() => {
                    setViewMode('user-dashboard')
                    setMobileMenuOpen(false)
                  }}
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-amber-50 text-amber-900 font-medium flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-amber-600" />
                    My Orders
                  </span>
                  <ChevronRight className="h-4 w-4 text-amber-300" />
                </button>

                {user?.role === 'admin' && (
                  <button
                    onClick={() => {
                      setViewMode('admin-dashboard')
                      setMobileMenuOpen(false)
                    }}
                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-amber-50 text-amber-900 font-medium flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-amber-600" />
                      Admin Dashboard
                    </span>
                    <ChevronRight className="h-4 w-4 text-amber-300" />
                  </button>
                )}

                {isAuthenticated && (
                  <button
                    onClick={() => {
                      handleLogout()
                      setMobileMenuOpen(false)
                    }}
                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-red-50 text-red-600 font-medium flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <LogOut className="h-5 w-5" />
                      Logout
                    </span>
                  </button>
                )}

                {!isAuthenticated && (
                  <button
                    onClick={() => {
                      handleLoginClick()
                      setMobileMenuOpen(false)
                    }}
                    className="w-full text-left px-4 py-3 rounded-xl bg-amber-700 text-white font-medium flex items-center justify-center gap-2 mt-2 shadow-sm hover:bg-amber-800 transition-colors"
                  >
                    <User className="h-5 w-5" />
                    Sign In
                  </button>
                )}

                {/* Categories Section */}
                <div className="pt-4 mt-2 border-t border-amber-100">
                  <p className="px-4 text-xs font-semibold text-amber-500 uppercase tracking-wider mb-2">
                    Categories
                  </p>
                  {categories.length === 0 && (
                    <p className="px-4 py-2 text-sm text-muted-foreground">
                      No categories available
                    </p>
                  )}
                  {categories?.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.id)}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm flex items-center justify-between text-amber-800 hover:bg-amber-50 transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        {cat.image && (
                          <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center overflow-hidden shrink-0">
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        {!cat.image && (
                          <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                            <ChevronRight className="h-3.5 w-3.5 text-amber-500" />
                          </div>
                        )}
                        {cat.name}
                      </span>
                      <ChevronRight className="h-4 w-4 text-amber-300" />
                    </button>
                  ))}
                </div>
              </nav>
              </div>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <button
            onClick={handleLogoClick}
            className="flex items-center gap-2 shrink-0 group"
            aria-label="Go to homepage"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-amber-700 rounded-xl flex items-center justify-center shadow-sm group-hover:bg-amber-800 transition-colors">
              <span className="text-white font-extrabold text-xs sm:text-sm tracking-tight">
                MZ
              </span>
            </div>
          </button>
        </div>

        {/* Desktop Search Bar (md+) */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-lg mx-4"
        >
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-400" />
            <Input
              placeholder="Search dishes, restaurants..."
              className="pl-10 h-10 bg-amber-50/60 border-amber-200/70 focus:border-amber-500 focus:ring-amber-500/20 placeholder:text-amber-400/80 rounded-full text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-600 transition-colors"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Mobile Search Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-amber-700 hover:bg-amber-50 h-9 w-9"
            onClick={handleMobileSearchToggle}
            aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
          >
            {mobileSearchOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </Button>

          {/* Cart Button */}
          <Button
            variant="ghost"
            size="icon"
            className="relative text-amber-700 hover:bg-amber-50 h-9 w-9 sm:h-10 sm:w-10"
            onClick={openCart}
            aria-label="Open cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <Badge className="absolute -top-0.5 -right-0.5 h-4.5 min-w-[18px] flex items-center justify-center p-0 bg-amber-700 text-white text-[10px] font-bold rounded-full border-2 border-white">
                {itemCount}
              </Badge>
            )}
          </Button>

          {/* User Menu / Login */}
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-1.5 text-amber-800 hover:bg-amber-50 px-2 h-9 sm:h-10"
                >
                  <Avatar className="h-7 w-7 sm:h-8 sm:w-8">
                    <AvatarFallback className="bg-amber-700 text-white text-xs font-semibold">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:block text-sm font-medium max-w-[80px] truncate">
                    {user?.name?.split(' ')[0]}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-0.5">
                    <p className="font-semibold text-sm">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    setViewMode('store')
                    setStoreView('home')
                  }}
                  className="cursor-pointer"
                >
                  <Store className="mr-2 h-4 w-4 text-amber-600" />
                  Store
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setViewMode('user-dashboard')}
                  className="cursor-pointer"
                >
                  <Package className="mr-2 h-4 w-4 text-amber-600" />
                  My Orders
                </DropdownMenuItem>
                {user?.role === 'admin' && (
                  <DropdownMenuItem
                    onClick={() => setViewMode('admin-dashboard')}
                    className="cursor-pointer"
                  >
                    <Shield className="mr-2 h-4 w-4 text-amber-600" />
                    Admin Dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={handleLoginClick}
              className="bg-amber-700 hover:bg-amber-800 text-white rounded-full px-3 sm:px-4 h-9 sm:h-10 text-sm font-medium shadow-sm"
            >
              <User className="h-4 w-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Login</span>
            </Button>
          )}

        </div>
      </div>

      {/* Mobile Search Bar (expandable) */}
      {mobileSearchOpen && (
        <div className="md:hidden border-t border-amber-100/80 px-3 py-2 bg-amber-50/40 animate-in slide-in-from-top-2 duration-200">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-400" />
            <Input
              ref={mobileSearchInputRef}
              placeholder="Search dishes, restaurants..."
              className="pl-10 pr-9 h-10 bg-white border-amber-200/70 focus:border-amber-500 focus:ring-amber-500/20 placeholder:text-amber-400/80 rounded-full text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-600 transition-colors"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      )}
    </header>
  )
}
