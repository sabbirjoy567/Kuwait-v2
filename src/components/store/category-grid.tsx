'use client'

import { useUIStore } from '@/store/ui-store'

import { type Category } from '@/lib/types'

interface CategoryGridProps {
  categories: Category[]
}

const categoryIcons: Record<string, string> = {
  shawarma: '🌯',
  kebabs: '🍢',
  'hummus-dips': '🫕',
  falafel: '🧆',
  grills: '🥩',
  appetizers: '🥙',
  desserts: '🍯',
  beverages: '🥤',
}

const categoryColors: Record<string, string> = {
  shawarma: 'from-orange-400 to-amber-500',
  kebabs: 'from-red-400 to-rose-500',
  'hummus-dips': 'from-yellow-400 to-amber-400',
  falafel: 'from-lime-400 to-green-500',
  grills: 'from-red-500 to-orange-500',
  appetizers: 'from-amber-400 to-yellow-500',
  desserts: 'from-pink-400 to-rose-400',
  beverages: 'from-cyan-400 to-teal-500',
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  const { setSelectedCategory, setStoreView } = useUIStore()

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setStoreView('category')
  }

  if (categories.length === 0) return null

  return (
    <section id="categories-section" className="py-8 sm:py-12 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">What are you craving?</h2>
        <p className="text-muted-foreground text-sm sm:text-base">Browse our menu categories and find your favorite dish</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
        {categories.map((cat) => {
          const gradient = categoryColors[cat.slug] || 'from-amber-400 to-orange-500'
          const icon = categoryIcons[cat.slug] || '🍽️'
          const count = cat._count?.products || 0

          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className="group relative overflow-hidden rounded-2xl bg-white border border-amber-100 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col items-center text-center"
            >
              {/* Gradient top area */}
              <div className={`w-full h-28 sm:h-32 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
                <span className="text-5xl sm:text-6xl drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
                  {icon}
                </span>
                {/* Decorative circles */}
                <div className="absolute -top-4 -right-4 w-16 h-16 bg-white/10 rounded-full" />
                <div className="absolute -bottom-2 -left-2 w-10 h-10 bg-white/10 rounded-full" />
              </div>

              {/* Text content */}
              <div className="p-3 sm:p-4 flex flex-col items-center gap-1 w-full">
                <h3 className="font-bold text-sm sm:text-base text-foreground line-clamp-1">
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {cat.description}
                  </p>
                )}
                <span className="text-[11px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full mt-1">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
