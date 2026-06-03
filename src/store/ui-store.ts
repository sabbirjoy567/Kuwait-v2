import { create } from 'zustand'

type ViewMode = 'store' | 'user-dashboard' | 'admin-dashboard'
type StoreView = 'home' | 'category' | 'product' | 'checkout'

interface NavigationState {
  viewMode: ViewMode
  storeView: StoreView
  selectedCategoryId: string | null
  selectedProductId: string | null
}

interface UIStore extends NavigationState {
  searchQuery: string
  showAuthModal: boolean
  authMode: 'login' | 'register'

  setViewMode: (mode: ViewMode) => void
  setStoreView: (view: StoreView) => void
  setSelectedCategory: (id: string | null) => void
  setSelectedProduct: (id: string | null) => void
  setSearchQuery: (query: string) => void
  setShowAuthModal: (show: boolean) => void
  setAuthMode: (mode: 'login' | 'register') => void
  goHome: () => void
  restoreState: (state: NavigationState) => void
}

// Helper: push a new history entry with state (URL stays as /)
function pushHistory(state: NavigationState) {
  window.history.pushState(
    {
      viewMode: state.viewMode,
      storeView: state.storeView,
      selectedCategoryId: state.selectedCategoryId,
      selectedProductId: state.selectedProductId,
    },
    '',
    '/'
  )
}

export const useUIStore = create<UIStore>()((set, get) => ({
  viewMode: 'store',
  storeView: 'home',
  selectedCategoryId: null,
  selectedProductId: null,
  searchQuery: '',
  showAuthModal: false,
  authMode: 'login',

  setViewMode: (mode) => {
    const current = get()
    const newState = { viewMode: mode }
    const fullState = { ...current, ...newState }
    pushHistory(fullState)
    set(newState)
  },

  setStoreView: (view) => {
    const current = get()
    const newState = { storeView: view }
    const fullState = { ...current, ...newState }
    pushHistory(fullState)
    set(newState)
  },

  setSelectedCategory: (id) => {
    const current = get()
    const newState = { selectedCategoryId: id, storeView: id ? 'category' : 'home' as StoreView }
    const fullState = { ...current, ...newState }
    pushHistory(fullState)
    set(newState)
  },

  setSelectedProduct: (id) => {
    const current = get()
    const newState = { selectedProductId: id, storeView: id ? 'product' : 'home' as StoreView }
    const fullState = { ...current, ...newState }
    pushHistory(fullState)
    set(newState)
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setShowAuthModal: (show) => set({ showAuthModal: show }),
  setAuthMode: (mode) => set({ authMode: mode }),

  goHome: () => {
    const newState = { viewMode: 'store' as ViewMode, storeView: 'home' as StoreView, selectedCategoryId: null as string | null, selectedProductId: null as string | null, searchQuery: '' }
    pushHistory(newState)
    set(newState)
  },

  restoreState: (state) => {
    set({
      viewMode: state.viewMode,
      storeView: state.storeView,
      selectedCategoryId: state.selectedCategoryId,
      selectedProductId: state.selectedProductId,
    })
  },
}))
