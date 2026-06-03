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
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Package, Clock, CheckCircle2, Truck, ChefHat, XCircle, MapPin, Phone, Mail, User as UserIcon, LogIn } from 'lucide-react'
import { toast } from 'sonner'

interface Order {
  id: string
  orderNumber: string
  status: string
  total: number
  subtotal: number
  tax: number
  deliveryFee: number
  address: string
  phone: string | null
  paymentMethod: string
  paymentStatus: string
  createdAt: string
  items: { id: string; name: string; price: number; quantity: number; image: string | null }[]
}

const statusConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
  confirmed: { icon: CheckCircle2, color: 'bg-blue-100 text-blue-800', label: 'Confirmed' },
  preparing: { icon: ChefHat, color: 'bg-orange-100 text-orange-800', label: 'Preparing' },
  delivering: { icon: Truck, color: 'bg-purple-100 text-purple-800', label: 'On the Way' },
  delivered: { icon: CheckCircle2, color: 'bg-green-100 text-green-800', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'bg-red-100 text-red-800', label: 'Cancelled' },
}

export function UserDashboard() {
  const { user, isAuthenticated, updateUser } = useAuthStore()
  const { setViewMode, setStoreView, setShowAuthModal, setAuthMode } = useUIStore()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('orders')

  // Profile form
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [address, setAddress] = useState(user?.address || '')
  const [city, setCity] = useState(user?.city || '')

  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  const fetchOrders = async () => {
    try {
      const res = await fetch(`/api/orders?userId=${user?.id}`)
      const data = await res.json()
      if (Array.isArray(data)) setOrders(data)
    } catch {
      // Failed to fetch orders
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateProfile = async () => {
    try {
      const res = await fetch(`/api/users/${user?.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, address, city }),
      })
      if (res.ok) {
        updateUser({ name, phone, address, city })
        toast.success('Profile updated successfully')
      }
    } catch {
      toast.error('Failed to update profile')
    }
  }

  // Access control: must be logged in
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <LogIn className="h-16 w-16 text-amber-200 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-amber-900 mb-2">Login Required</h2>
        <p className="text-muted-foreground mb-4">Please log in to view your dashboard and orders.</p>
        <Button onClick={() => { setShowAuthModal(true); setAuthMode('login') }} className="bg-amber-600 hover:bg-amber-700 text-white mr-2">
          <LogIn className="h-4 w-4 mr-1" /> Login
        </Button>
        <Button onClick={() => { setViewMode('store'); setStoreView('home') }} variant="outline" className="border-amber-200">
          Back to Store
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <button
            onClick={() => { setViewMode('store'); setStoreView('home') }}
            className="flex items-center gap-1 text-amber-600 hover:text-amber-700 mb-2 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Store
          </button>
          <h1 className="text-2xl font-bold text-foreground">My Dashboard</h1>
          <p className="text-muted-foreground text-sm">Welcome back, {user?.name}!</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-amber-50 mb-6">
          <TabsTrigger value="orders" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            <Package className="h-4 w-4 mr-1" /> My Orders
          </TabsTrigger>
          <TabsTrigger value="profile" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
            <UserIcon className="h-4 w-4 mr-1" /> Profile
          </TabsTrigger>
        </TabsList>

        {/* Orders Tab */}
        <TabsContent value="orders">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16">
              <Package className="h-16 w-16 text-amber-200 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
              <p className="text-muted-foreground mb-4">Start ordering your favorite dishes!</p>
              <Button onClick={() => { setViewMode('store'); setStoreView('home') }} className="bg-amber-600 hover:bg-amber-700 text-white">
                Browse Menu
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusConfig[order.status] || statusConfig.pending
                const StatusIcon = status.icon
                return (
                  <Card key={order.id} className="border-amber-100 overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex flex-col sm:flex-row">
                        {/* Status Bar */}
                        <div className={`${status.color} p-4 sm:w-32 flex sm:flex-col items-center justify-center gap-2`}>
                          <StatusIcon className="h-6 w-6" />
                          <span className="font-semibold text-sm">{status.label}</span>
                        </div>
                        {/* Order Details */}
                        <div className="flex-1 p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="font-semibold text-amber-900">#{order.orderNumber}</p>
                              <p className="text-xs text-muted-foreground" suppressHydrationWarning>
                                {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                            <p className="font-bold text-amber-600">KWD {order.total.toFixed(2)}</p>
                          </div>
                          <div className="space-y-1.5 mb-3">
                            {order.items.map((item) => (
                              <div key={item.id} className="flex items-center gap-2 text-sm">
                                <span className="text-muted-foreground">{item.quantity}x</span>
                                <span>{item.name}</span>
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {order.address}</span>
                            <span className="capitalize">{order.paymentMethod}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="border-amber-100">
            <CardHeader>
              <CardTitle className="text-amber-900">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative mt-1">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="pl-9 border-amber-200 focus:border-amber-500" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="email" value={user?.email || ''} disabled className="pl-9 bg-muted" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="user-phone">Phone</Label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input id="user-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="pl-9 border-amber-200 focus:border-amber-500" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 border-amber-200 focus:border-amber-500" />
                </div>
              </div>
              <div>
                <Label htmlFor="user-address">Delivery Address</Label>
                <div className="relative mt-1">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="user-address" value={address} onChange={(e) => setAddress(e.target.value)} className="pl-9 border-amber-200 focus:border-amber-500" />
                </div>
              </div>
              <Button onClick={handleUpdateProfile} className="bg-amber-600 hover:bg-amber-700 text-white">
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
