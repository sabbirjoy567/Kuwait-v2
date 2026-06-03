'use client'

export function StoreFooter() {
  return (
    <footer className="bg-amber-950 text-amber-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-amber-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">MZ</span>
              </div>
              <span className="text-xl font-bold text-white">Mazaya</span>
            </div>
            <p className="text-amber-300/80 text-sm leading-relaxed">
              Authentic Middle Eastern cuisine delivered to your door in Kuwait. Fresh, flavorful, and made with love.
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3 text-sm">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-amber-300/80 hover:text-white transition-colors">Our Menu</a></li>
              <li><a href="#" className="text-amber-300/80 hover:text-white transition-colors">Special Offers</a></li>
              <li><a href="#" className="text-amber-300/80 hover:text-white transition-colors">Catering</a></li>
              <li><a href="#" className="text-amber-300/80 hover:text-white transition-colors">Locations</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3 text-sm">Support</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-amber-300/80 hover:text-white transition-colors">Contact Us</a></li>
              <li><a href="#" className="text-amber-300/80 hover:text-white transition-colors">FAQ</a></li>
              <li><a href="#" className="text-amber-300/80 hover:text-white transition-colors">Delivery Policy</a></li>
              <li><a href="#" className="text-amber-300/80 hover:text-white transition-colors">Terms & Conditions</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3 text-sm">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li className="text-amber-300/80">+965 2222 3333</li>
              <li className="text-amber-300/80">hello@mazaya.kw</li>
              <li className="text-amber-300/80">Al Hamra, Sharq, Kuwait</li>
              <li className="text-amber-300/80">Daily: 11AM - 12AM</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-amber-800/50 mt-8 pt-6 text-center text-xs text-amber-300/60">
          <p suppressHydrationWarning>&copy; {new Date().getFullYear()} Mazaya Kuwait. All rights reserved. This is a demo site.</p>
        </div>
      </div>
    </footer>
  )
}
