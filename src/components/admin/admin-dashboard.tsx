'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/auth-store'
import { useUIStore } from '@/store/ui-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Package, BarChart3, ShoppingBag, Users, DollarSign, ChefHat, Truck, CheckCircle2, Clock, XCircle, Eye, Pencil, Plus, Search, Loader2, Shield, Settings } from 'lucide-react'
import { toast } from 'sonner'

interface Order {
  id: string
  orderNumber: string
  status: string
  total: number
  subtotal: number
  address: string
  phone: string | null
  guestName: string | null
  guestPhone: string | null
  paymentMethod: string
  paymentStatus: string
  createdAt: string
  user: { id: string; name: string; email: string; phone?: string } | null
  items: { id: string; name: string; price: number; quantity: number; image: string | null }[]
}

interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  comparePrice: number | null
  image: string | null
  categoryId: string
  active: boolean
  featured: boolean
  stock: number
  rating: number
  reviewCount: number
  category: { name: string }
}

interface Category {
  id: string
  name: string
  slug: string
}

interface Stats {
  totalProducts: number
  totalOrders: number
  totalUsers: number
  totalRevenue: number
  ordersByStatus: { status: string; _count: { status: number } }[]
  topProducts: { name: string; _sum: { quantity: number | null } }[]
}

const statusConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Pending' },
  confirmed: { icon: CheckCircle2, color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Confirmed' },
  preparing: { icon: ChefHat, color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Preparing' },
  delivering: { icon: Truck, color: 'bg-purple-100 text-purple-800 border-purple-200', label: 'Delivering' },
  delivered: { icon: CheckCircle2, color: 'bg-green-100 text-green-800 border-green-200', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'bg-red-100 text-red-800 border-red-200', label: 'Cancelled' },
}

export function AdminDashboard() {
  const { user, isAuthenticated } = useAuthStore()
  const { setViewMode, setStoreView } = useUIStore()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState<Stats | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [orderFilter, setOrderFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [showProductDialog, setShowProductDialog] = useState(false)
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [isSavingSettings, setIsSavingSettings] = useState(false)

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats')
      const data = await res.json()
      setStats(data)
    } catch {
      // Failed to fetch stats
    }
  }

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders')
      const data = await res.json()
      if (Array.isArray(data)) setOrders(data)
    } catch {
      // Failed to fetch orders
    }
  }

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products')
      const data = await res.json()
      if (Array.isArray(data)) setProducts(data)
    } catch {
      // Failed to fetch products
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories')
      const data = await res.json()
      if (Array.isArray(data)) setCategories(data)
    } catch {
      // Failed to fetch categories
    }
  }

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings')
      const data = await res.json()
      setSettings(data)
    } catch {
      // Failed to fetch settings
    }
  }

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchStats(), fetchOrders(), fetchProducts(), fetchCategories(), fetchSettings()])
      setIsLoading(false)
    }
    loadData()
  }, [])

  const handleSaveSetting = async (key: string, value: string) => {
    setIsSavingSettings(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      })
      if (res.ok) {
        toast.success('Settings saved successfully')
        fetchSettings()
      } else {
        toast.error('Failed to save settings')
      }
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setIsSavingSettings(false)
    }
  }

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status }),
      })
      if (res.ok) {
        toast.success(`Order status updated to ${status}`)
        fetchOrders()
        fetchStats()
      }
    } catch {
      toast.error('Failed to update order status')
    }
  }

  const filteredOrders = orders.filter((order) => {
    if (orderFilter !== 'all' && order.status !== orderFilter) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      const customerName = order.user?.name || order.guestName || ''
      if (!order.orderNumber.toLowerCase().includes(q) && !customerName.toLowerCase().includes(q)) return false
    }
    return true
  })

  // Access control: must be admin
  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <Shield className="h-16 w-16 text-amber-200 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-amber-900 mb-2">Admin Access Required</h2>
        <p className="text-muted-foreground mb-4">You need to be logged in as an admin to access this page.</p>
        <Button onClick={() => { setViewMode('store'); setStoreView('home') }} className="bg-amber-600 hover:bg-amber-700 text-white">
          Back to Store
        </Button>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <button
            onClick={() => { setViewMode('store'); setStoreView('home') }}
            className="flex items-center gap-1 text-amber-600 hover:text-amber-700 mb-2 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Store
          </button>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage your store, orders, and products</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-amber-50 mb-6">
          <TabsTrigger value="overview" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            <BarChart3 className="h-4 w-4 mr-1" /> Overview
          </TabsTrigger>
          <TabsTrigger value="orders" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            <Package className="h-4 w-4 mr-1" /> Orders
          </TabsTrigger>
          <TabsTrigger value="products" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            <ShoppingBag className="h-4 w-4 mr-1" /> Products
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            <Settings className="h-4 w-4 mr-1" /> Settings
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          {stats && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Card className="border-amber-100">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="text-xl font-bold text-amber-900">KWD {stats.totalRevenue.toFixed(2)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-amber-100">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Package className="h-5 w-5 text-blue-700" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Orders</p>
                        <p className="text-xl font-bold text-blue-900">{stats.totalOrders}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-amber-100">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <ShoppingBag className="h-5 w-5 text-green-700" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Products</p>
                        <p className="text-xl font-bold text-green-900">{stats.totalProducts}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-amber-100">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Users className="h-5 w-5 text-purple-700" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Users</p>
                        <p className="text-xl font-bold text-purple-900">{stats.totalUsers}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Order Status & Top Products */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <Card className="border-amber-100">
                  <CardHeader>
                    <CardTitle className="text-lg text-amber-900">Orders by Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {stats.ordersByStatus.map((item) => {
                        const config = statusConfig[item.status] || statusConfig.pending
                        return (
                          <div key={item.status} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge className={`${config.color} border`}>{config.label}</Badge>
                            </div>
                            <span className="font-semibold">{item._count.status}</span>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-amber-100">
                  <CardHeader>
                    <CardTitle className="text-lg text-amber-900">Top Selling Products</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {stats.topProducts.map((item, idx) => (
                        <div key={item.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center text-xs font-bold text-amber-600">{idx + 1}</span>
                            <span className="font-medium text-sm">{item.name}</span>
                          </div>
                          <span className="text-muted-foreground text-sm">{item._sum.quantity || 0} sold</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Orders */}
              <Card className="border-amber-100">
                <CardHeader>
                  <CardTitle className="text-lg text-amber-900">Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.slice(0, 5).map((order) => {
                        const config = statusConfig[order.status] || statusConfig.pending
                        return (
                          <TableRow key={order.id} className="cursor-pointer hover:bg-amber-50/50" onClick={() => setSelectedOrder(order)}>
                            <TableCell className="font-medium text-amber-600">#{order.orderNumber}</TableCell>
                            <TableCell>{order.user?.name || order.guestName || 'Guest'}</TableCell>
                            <TableCell><Badge className={`${config.color} border text-xs`}>{config.label}</Badge></TableCell>
                            <TableCell className="font-semibold">KWD {order.total.toFixed(2)}</TableCell>
                            <TableCell className="text-muted-foreground text-sm" suppressHydrationWarning>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders">
          <Card className="border-amber-100">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <CardTitle className="text-lg text-amber-900">Manage Orders</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search orders..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 w-48 border-amber-200 focus:border-amber-500"
                    />
                  </div>
                  <Select value={orderFilter} onValueChange={setOrderFilter}>
                    <SelectTrigger className="w-36 border-amber-200">
                      <SelectValue placeholder="Filter status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="preparing">Preparing</SelectItem>
                      <SelectItem value="delivering">Delivering</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => {
                    const config = statusConfig[order.status] || statusConfig.pending
                    return (
                      <TableRow key={order.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-amber-600">#{order.orderNumber}</p>
                            <p className="text-xs text-muted-foreground" suppressHydrationWarning>{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{order.user?.name || order.guestName || 'Guest'}</p>
                            <p className="text-xs text-muted-foreground">{order.user?.email || order.guestPhone || 'Guest checkout'}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{order.items.length} items</p>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${config.color} border text-xs`}>{config.label}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-xs ${order.paymentStatus === 'paid' ? 'border-green-200 text-green-700' : 'border-yellow-200 text-yellow-700'}`}>
                            {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold">KWD {order.total.toFixed(2)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSelectedOrder(order)}>
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            <Select onValueChange={(value) => handleUpdateOrderStatus(order.id, value)}>
                              <SelectTrigger className="h-7 w-7 p-0 border-0">
                                <SelectValue><Pencil className="h-3.5 w-3.5 text-muted-foreground" /></SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="preparing">Preparing</SelectItem>
                                <SelectItem value="delivering">Delivering</SelectItem>
                                <SelectItem value="delivered">Delivered</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products">
          <Card className="border-amber-100">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg text-amber-900">Manage Products</CardTitle>
                <Button className="bg-amber-600 hover:bg-amber-700 text-white" onClick={() => { setEditProduct(null); setShowProductDialog(true) }}>
                  <Plus className="h-4 w-4 mr-1" /> Add Product
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-amber-50 shrink-0">
                            {product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{product.name}</p>
                            {product.featured && <Badge className="bg-amber-100 text-amber-600 text-xs">Featured</Badge>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{product.category?.name}</TableCell>
                      <TableCell className="font-semibold text-sm">KWD {product.price.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={product.stock > 10 ? 'outline' : 'destructive'} className="text-xs">
                          {product.stock}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={product.active ? 'outline' : 'secondary'} className={`text-xs ${product.active ? 'border-green-200 text-green-700' : ''}`}>
                          {product.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditProduct(product); setShowProductDialog(true) }}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card className="border-amber-100 max-w-2xl">
            <CardHeader>
              <CardTitle className="text-lg text-amber-900">Payment Gateway Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label>MyFatoorah API Key</Label>
                  <Input
                    type="password"
                    placeholder="Enter API Key"
                    value={settings.myfatoorah_api_key || ''}
                    onChange={(e) => setSettings({ ...settings, myfatoorah_api_key: e.target.value })}
                    className="mt-1 border-amber-200"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Get this from your MyFatoorah dashboard.</p>
                </div>
                <div>
                  <Label>Environment</Label>
                  <Select
                    value={settings.myfatoorah_env || 'test'}
                    onValueChange={(val) => setSettings({ ...settings, myfatoorah_env: val })}
                  >
                    <SelectTrigger className="mt-1 border-amber-200">
                      <SelectValue placeholder="Select Environment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="test">Test Mode</SelectItem>
                      <SelectItem value="live">Live Mode</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  disabled={isSavingSettings}
                  onClick={async () => {
                    await handleSaveSetting('myfatoorah_api_key', settings.myfatoorah_api_key || '')
                    await handleSaveSetting('myfatoorah_env', settings.myfatoorah_env || 'test')
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  {isSavingSettings ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Save Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogTitle className="text-lg font-bold text-amber-900">Order #{selectedOrder?.orderNumber}</DialogTitle>
          <DialogDescription className="sr-only">Order details</DialogDescription>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedOrder.user?.name || selectedOrder.guestName || 'Guest'}</p>
                  <p className="text-muted-foreground">{selectedOrder.user?.email || selectedOrder.guestPhone || 'Guest checkout'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Delivery Address</p>
                  <p className="font-medium">{selectedOrder.address}</p>
                  {selectedOrder.phone && <p className="text-muted-foreground">{selectedOrder.phone}</p>}
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-muted-foreground text-sm mb-2">Order Items</p>
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-amber-50 overflow-hidden shrink-0">
                        {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.quantity}x KWD {item.price.toFixed(2)}</p>
                      </div>
                      <p className="font-semibold text-sm">KWD {(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div className="space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>KWD {selectedOrder.subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-amber-900"><span>Total</span><span>KWD {selectedOrder.total.toFixed(2)}</span></div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(statusConfig).map(([key, config]) => (
                    <Button
                      key={key}
                      size="sm"
                      variant={selectedOrder.status === key ? 'default' : 'outline'}
                      className={selectedOrder.status === key ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'border-amber-200'}
                      onClick={() => handleUpdateOrderStatus(selectedOrder.id, key)}
                    >
                      {config.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Product Edit Dialog */}
      <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogTitle className="text-lg font-bold text-amber-900">
            {editProduct ? 'Edit Product' : 'Add Product'}
          </DialogTitle>
          <DialogDescription className="sr-only">Product form</DialogDescription>
          <ProductForm
            product={editProduct}
            categories={categories}
            onClose={() => setShowProductDialog(false)}
            onSave={() => { setShowProductDialog(false); fetchProducts(); fetchStats(); }}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ProductForm({ product, categories, onClose, onSave }: { product: Product | null; categories: Category[]; onClose: () => void; onSave: () => void }) {
  const [name, setName] = useState(product?.name || '')
  const [price, setPrice] = useState(product?.price?.toString() || '')
  const [description, setDescription] = useState(product?.description || '')
  const [categoryId, setCategoryId] = useState(product?.categoryId || '')
  const [stock, setStock] = useState(product?.stock?.toString() || '100')
  const [active, setActive] = useState(product?.active ?? true)
  const [featured, setFeatured] = useState(product?.featured ?? false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      const body = {
        name,
        slug: product?.slug || slug,
        description,
        price: parseFloat(price),
        categoryId,
        stock: parseInt(stock),
        active,
        featured,
      }

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        toast.success(product ? 'Product updated' : 'Product created')
        onSave()
      } else {
        toast.error('Failed to save product')
      }
    } catch {
      toast.error('Failed to save product')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Product Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 border-amber-200" required />
        </div>
        <div>
          <Label>Price (KWD)</Label>
          <Input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 border-amber-200" required />
        </div>
      </div>
      <div>
        <Label>Description</Label>
        <Input value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 border-amber-200" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Category</Label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="mt-1 border-amber-200">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Stock</Label>
          <Input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="mt-1 border-amber-200" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="rounded" />
          Active
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="rounded" />
          Featured
        </label>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose} className="border-amber-200">Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="bg-amber-600 hover:bg-amber-700 text-white">
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
          {product ? 'Update' : 'Create'} Product
        </Button>
      </div>
    </form>
  )
}
