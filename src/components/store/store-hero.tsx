'use client'

import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/ui/button'
import { ChevronRight, Clock } from 'lucide-react'

export function StoreHero() {
  const { setSelectedCategory, setStoreView } = useUIStore()

  const handleOrderNow = () => {
    const el = document.getElementById('categories-section')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section className="relative overflow-hidden">
      <div className="relative h-[200px] sm:h-[260px] md:h-[320px]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
        <div className="relative z-10 h-full flex flex-col justify-center px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
          <div className="max-w-md">
            <div className="inline-flex items-center gap-1.5 bg-amber-600/90 text-white px-2.5 py-1 rounded-full text-xs font-medium mb-3">
              <Clock className="h-3 w-3" />
              <span>Delivery in 30 min</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2 leading-tight">
              Taste the <span className="text-amber-400">Best</span> of Kuwait
            </h1>
            <p className="text-white/80 text-sm sm:text-base mb-4 leading-relaxed hidden sm:block">
              Authentic Middle Eastern dishes delivered fresh to your door. From shawarma to kunafa.
            </p>
            <Button
              onClick={handleOrderNow}
              className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 text-sm font-semibold rounded-full"
            >
              Order Now <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
