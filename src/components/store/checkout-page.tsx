'use client'

import { useState, useEffect, useCallback } from 'react'
import { useCartStore } from '@/store/cart-store'
import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ArrowLeft,
  CreditCard,
  Banknote,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  Clock,
} from 'lucide-react'
import { toast } from 'sonner'

// Kuwait governorates with areas
const KUWAIT_AREAS: Record<string, { label: string; areas: string[] }> = {
  'al-asimah': {
    label: 'Al Asimah (Capital)',
    areas: ['Kuwait City', 'Sharq', 'Mirqab', 'Dasman', 'Jibla', 'Kaifan', 'Daiya', 'Sulaibikhat', 'Bneid Al-Qar', 'Mansouriya', 'Rai', 'Al-Shamiya', 'Nuzha', 'Rawda', 'Adailiya', 'Yarmouk', 'Shuwaikh', 'Qadsiya', 'Qurtoba', 'Surra'],
  },
  'hawally': {
    label: 'Hawally',
    areas: ['Salmiya', 'Hawally', 'Jabriya', 'Siddiq', 'Mishref', 'Salwa', 'Rumaithiya', 'Bayan', 'Shuhada', 'Zahra', 'Mubarak Al-Abdullah', 'Al-Siddeeq', 'Al-Shuhada', 'Hateen', 'Al-Naqra', 'Al-Salam'],
  },
  'farwaniya': {
    label: 'Al Farwaniyah',
    areas: ['Farwaniya', 'Khaitan', 'Jleeb Al-Shuyoukh', 'Al-Rai', 'Al-Andalous', 'Al-Ishbiliya', 'Al-Firdous', 'Al-Dajeej', 'Al-Rehab', 'Al-Rabia', 'Ash-Shadadiya'],
  },
  'mubarak-al-kabeer': {
    label: 'Mubarak Al-Kabeer',
    areas: ['Abu Fatira', 'Al-Adan', 'Al-Masayel', 'Al-Qusour', 'Al-Qurain', 'Al-Mubarak Al-Kabeer', 'Sabah Al-Salem', 'Fahaheel', 'Al-Manqaf', 'Al-Fintas', 'Abu Halifa', 'Al-Wafra', 'Al-Khairan'],
  },
  'ahmadi': {
    label: 'Ahmadi',
    areas: ['Ahmadi', 'Fahaheel', 'Al-Manqaf', 'Al-Fintas', 'Abu Halifa', 'Mina Abdullah', 'Al-Wafra', 'Al-Khairan', 'Al-Sabahiya', 'Al-Riqqa', 'Hadiya', 'Al-Nuwaisib', 'Al-Zoor'],
  },
  'jahra': {
    label: 'Al Jahra',
    areas: ['Jahra', 'Al-Naeem', 'Al-Oyoun', 'Al-Sulaibiya', 'Al-Jahra Industrial', 'Kabd', 'Al-Salmi', 'Al-Abdali', 'Naseem', 'Al-Tawseel', 'Saad Al-Abdullah', 'Al-Qasr', 'Al-Naqi'],
  },
}

const DELIVERY_FEE = 1.0
const TAX_RATE = 0.05

function formatKWD(amount: number): string {
  return `KWD ${amount.toFixed(3)}`
}

function validateKuwaitPhone(phone: string): string | null {
  const digitsOnly = phone.replace(/[\s\-()]/g, '')
  if (!digitsOnly.startsWith('+965')) {
    return 'Phone number must start with +965'
  }
  const afterPrefix = digitsOnly.slice(4)
  if (!/^\d+$/.test(afterPrefix)) {
    return 'Phone number must contain only digits after +965'
  }
  if (afterPrefix.length !== 8) {
    return 'Phone number must be 8 digits after +965 (e.g., +965 9XXX XXXX)'
  }
  if (!/^[24569]/.test(afterPrefix)) {
    return 'Phone number must start with 2, 4, 5, 6, or 9'
  }
  return null
}

export function CheckoutPage() {
  const { items, getSubtotal, clearCart, getItemCount } = useCartStore()
  const { setStoreView, goHome } = useUIStore()

  // Form state
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('+965 ')
  const [governorate, setGovernorate] = useState('')
  const [area, setArea] = useState('')
  const [block, setBlock] = useState('')
  const [jaddah, setJaddah] = useState('')
  const [street, setStreet] = useState('')
  const [propertyType, setPropertyType] = useState<'house' | 'apartment'>('house')
  const [houseNumber, setHouseNumber] = useState('')
  const [buildingNumber, setBuildingNumber] = useState('')
  const [floor, setFloor] = useState('')
  const [apartmentNumber, setApartmentNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [paymentStatusMessage, setPaymentStatusMessage] = useState<string | null>(null)

  // Handle callback from MyFatoorah
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const status = params.get('payment_status')
    const oid = params.get('order_id')
    
    if (status === 'success') {
      setOrderSuccess(true)
      if (oid) setOrderNumber(oid)
      clearCart()
    } else if (status === 'failed') {
      setPaymentStatusMessage('Payment failed or was cancelled. Please try again.')
    }
    
    // Clean up URL
    if (status) {
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [clearCart])

  // Live phone validation
  useEffect(() => {
    if (phone && phone.length > 4) {
      const error = validateKuwaitPhone(phone)
      setPhoneError(error)
    } else {
      setPhoneError(null)
    }
  }, [phone])

  // Reset area when governorate changes
  useEffect(() => {
    setArea('')
  }, [governorate])

  const subtotal = getSubtotal()
  const tax = subtotal * TAX_RATE
  const total = subtotal > 0 ? subtotal + tax + DELIVERY_FEE : 0
  const itemCount = getItemCount()

  const validateForm = useCallback((): boolean => {
    const errors: Record<string, string> = {}

    if (!fullName.trim()) {
      errors.fullName = 'Full name is required'
    }

    const phoneErr = validateKuwaitPhone(phone)
    if (phoneErr) {
      errors.phone = phoneErr
    }

    if (!governorate) {
      errors.governorate = 'Please select a governorate'
    }

    if (!area) {
      errors.area = 'Please select an area'
    }

    if (!block.trim()) {
      errors.block = 'Block is required'
    }

    if (!street.trim()) {
      errors.street = 'Street is required'
    }

    if (propertyType === 'house') {
      if (!houseNumber.trim()) errors.houseNumber = 'House number is required'
    } else {
      if (!buildingNumber.trim()) errors.buildingNumber = 'Building number is required'
      if (!floor.trim()) errors.floor = 'Floor is required'
      if (!apartmentNumber.trim()) errors.apartmentNumber = 'Apartment number is required'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }, [fullName, phone, governorate, area, block, street, propertyType, houseNumber, buildingNumber, floor, apartmentNumber])

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error('Please fix the form errors before placing your order')
      return
    }

    if (items.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    setIsSubmitting(true)
    try {
      const cityDisplay = area
      let fullAddress = `Block ${block}, Street ${street}`
      if (jaddah.trim()) fullAddress += `, Jaddah ${jaddah}`
      if (propertyType === 'house') {
        fullAddress += `, House ${houseNumber}`
      } else {
        fullAddress += `, Building ${buildingNumber}, Floor ${floor}, Apt ${apartmentNumber}`
      }

      const orderNotes = email.trim() ? `Email: ${email}\n${notes}` : notes

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: null,
          guestName: fullName,
          guestPhone: phone,
          total,
          subtotal,
          tax,
          deliveryFee: DELIVERY_FEE,
          notes: orderNotes,
          address: fullAddress,
          city: cityDisplay,
          phone,
          paymentMethod,
          items: items.map((item) => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
        }),
      })

      const data = await res.json()
      if (res.ok) {
        if (data.paymentUrl) {
          window.location.href = data.paymentUrl
          return
        }
        setOrderNumber(data.orderNumber || `MZ-${Date.now().toString(36).toUpperCase()}`)
        setOrderSuccess(true)
        clearCart()
        toast.success('Order placed successfully!')
      } else {
        toast.error(data.error || 'Failed to place order')
      }
    } catch {
      toast.error('Failed to place order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBack = () => {
    setStoreView('home')
  }

  const handleContinueShopping = () => {
    setOrderSuccess(false)
    goHome()
  }

  // ─── Success View ───────────────────────────────────────────────────
  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardContent className="pt-8 pb-8 text-center space-y-6">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-amber-900">Thank You!</h2>
              <p className="text-muted-foreground">
                Your order has been placed successfully
              </p>
            </div>

            <div className="bg-amber-50 rounded-xl p-4 space-y-2">
              <p className="text-sm text-muted-foreground">Order Number</p>
              <p className="text-xl font-bold text-amber-700">
                #{orderNumber}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm">
                Estimated delivery: 30-45 minutes
              </span>
            </div>

            <p className="text-sm text-muted-foreground">
              We&apos;ll start preparing your order right away. You&apos;ll
              receive updates on your delivery status.
            </p>

            <Button
              onClick={handleContinueShopping}
              className="w-full bg-amber-700 hover:bg-amber-800 text-white py-3 text-base font-semibold rounded-xl"
            >
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Checkout Form View ─────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/50 to-white flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-amber-100">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="h-9 w-9 rounded-full hover:bg-amber-100"
            >
              <ArrowLeft className="h-5 w-5 text-amber-900" />
            </Button>
            <div>
              <h1 className="text-lg font-bold text-amber-900">Checkout</h1>
              <p className="text-xs text-muted-foreground">
                {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>
          </div>

        </div>
      </header>

      {paymentStatusMessage && (
        <div className="max-w-5xl mx-auto w-full px-4 pt-6">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm font-medium">
            {paymentStatusMessage}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* ─── Left Column: Form ──────────────────────────────────────── */}
          <div className="md:col-span-3 space-y-6">
            {/* Delivery Address Section */}
            <Card className="border-amber-100 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-amber-900">
                  <MapPin className="h-5 w-5" />
                  Delivery Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-sm font-medium">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value)
                      if (formErrors.fullName)
                        setFormErrors((prev) => ({ ...prev, fullName: '' }))
                    }}
                    placeholder="Enter your full name"
                    className={`border-amber-200 focus:border-amber-500 ${
                      formErrors.fullName
                        ? 'border-red-400 focus:border-red-500'
                        : ''
                    }`}
                  />
                  {formErrors.fullName && (
                    <p className="text-xs text-red-500">{formErrors.fullName}</p>
                  )}
                </div>

                {/* Email (Optional) */}
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email <span className="text-muted-foreground font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="border-amber-200 focus:border-amber-500"
                  />
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-sm font-medium">
                    <span className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" />
                      Phone Number <span className="text-red-500">*</span>
                    </span>
                  </Label>
                  <div className="flex">
                    <div className="flex items-center px-3 bg-amber-50 border border-r-0 border-amber-200 rounded-l-md text-sm font-medium text-amber-800">
                      +965
                    </div>
                    <Input
                      id="phone"
                      value={phone.startsWith('+965') ? phone.slice(4).trim() : phone}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^\d]/g, '')
                        setPhone(`+965 ${raw}`)
                        if (formErrors.phone)
                          setFormErrors((prev) => ({ ...prev, phone: '' }))
                      }}
                      placeholder="9XXX XXXX"
                      maxLength={12}
                      className={`rounded-l-none border-amber-200 focus:border-amber-500 ${
                        phoneError || formErrors.phone
                          ? 'border-red-400 focus:border-red-500'
                          : ''
                      }`}
                    />
                  </div>
                  {(phoneError || formErrors.phone) && (
                    <p className="text-xs text-red-500">
                      {formErrors.phone || phoneError}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Must be 8 digits (e.g., 9123 4567)
                  </p>
                </div>

                {/* Governorate & Area - side by side on desktop, full width on mobile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Governorate */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">
                      Governorate <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={governorate}
                      onValueChange={(value) => {
                        setGovernorate(value)
                        setArea('')
                        if (formErrors.governorate)
                          setFormErrors((prev) => ({ ...prev, governorate: '' }))
                        if (formErrors.area)
                          setFormErrors((prev) => ({ ...prev, area: '' }))
                      }}
                    >
                      <SelectTrigger
                        className={`w-full border-amber-200 focus:border-amber-500 ${
                          formErrors.governorate
                            ? 'border-red-400 focus:border-red-500'
                            : ''
                        }`}
                      >
                        <SelectValue placeholder="Select governorate" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(KUWAIT_AREAS).map(([key, data]) => (
                          <SelectItem key={key} value={key}>
                            {data.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formErrors.governorate && (
                      <p className="text-xs text-red-500">{formErrors.governorate}</p>
                    )}
                  </div>

                  {/* Area */}
                  <div className="space-y-1.5">
                    <Label className="text-sm font-medium">
                      Area <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={area}
                      onValueChange={(value) => {
                        setArea(value)
                        if (formErrors.area)
                          setFormErrors((prev) => ({ ...prev, area: '' }))
                      }}
                      disabled={!governorate}
                    >
                      <SelectTrigger
                        className={`w-full border-amber-200 focus:border-amber-500 ${
                          formErrors.area
                            ? 'border-red-400 focus:border-red-500'
                            : ''
                        }`}
                      >
                        <SelectValue placeholder={governorate ? 'Select area' : 'Select governorate first'} />
                      </SelectTrigger>
                      <SelectContent>
                        {governorate && KUWAIT_AREAS[governorate] && (
                          <SelectGroup>
                            <SelectLabel>{KUWAIT_AREAS[governorate].label}</SelectLabel>
                            {KUWAIT_AREAS[governorate].areas.map((a) => (
                              <SelectItem key={a} value={a}>
                                {a}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        )}
                      </SelectContent>
                    </Select>
                    {formErrors.area && (
                      <p className="text-xs text-red-500">{formErrors.area}</p>
                    )}
                  </div>
                </div>

                {/* Address Split Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="block" className="text-sm font-medium">
                      Block <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="block"
                      value={block}
                      onChange={(e) => {
                        setBlock(e.target.value)
                        if (formErrors.block) setFormErrors((prev) => ({ ...prev, block: '' }))
                      }}
                      className={formErrors.block ? 'border-red-400 focus:border-red-500' : 'border-amber-200 focus:border-amber-500'}
                    />
                    {formErrors.block && <p className="text-xs text-red-500">{formErrors.block}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="jaddah" className="text-sm font-medium">
                      Jaddah <span className="text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <Input
                      id="jaddah"
                      value={jaddah}
                      onChange={(e) => setJaddah(e.target.value)}
                      className="border-amber-200 focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="street" className="text-sm font-medium">
                    Street <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="street"
                    value={street}
                    onChange={(e) => {
                      setStreet(e.target.value)
                      if (formErrors.street) setFormErrors((prev) => ({ ...prev, street: '' }))
                    }}
                    className={formErrors.street ? 'border-red-400 focus:border-red-500' : 'border-amber-200 focus:border-amber-500'}
                  />
                  {formErrors.street && <p className="text-xs text-red-500">{formErrors.street}</p>}
                </div>

                {/* Property Type Toggle */}
                <div className="pt-2">
                  <Label className="text-sm font-medium mb-2 block">Property Type</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPropertyType('house')
                        setFormErrors((prev) => ({ ...prev, buildingNumber: '', floor: '', apartmentNumber: '' }))
                      }}
                      className={`py-2 px-4 rounded-xl border-2 text-sm font-medium transition-colors ${
                        propertyType === 'house'
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-amber-100 bg-white text-muted-foreground hover:bg-amber-50/50'
                      }`}
                    >
                      House
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPropertyType('apartment')
                        setFormErrors((prev) => ({ ...prev, houseNumber: '' }))
                      }}
                      className={`py-2 px-4 rounded-xl border-2 text-sm font-medium transition-colors ${
                        propertyType === 'apartment'
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-amber-100 bg-white text-muted-foreground hover:bg-amber-50/50'
                      }`}
                    >
                      Apartment
                    </button>
                  </div>
                </div>

                {/* Conditional Fields based on Property Type */}
                {propertyType === 'house' ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="houseNumber" className="text-sm font-medium">
                      House Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="houseNumber"
                      value={houseNumber}
                      onChange={(e) => {
                        setHouseNumber(e.target.value)
                        if (formErrors.houseNumber) setFormErrors((prev) => ({ ...prev, houseNumber: '' }))
                      }}
                      className={formErrors.houseNumber ? 'border-red-400 focus:border-red-500' : 'border-amber-200 focus:border-amber-500'}
                    />
                    {formErrors.houseNumber && <p className="text-xs text-red-500">{formErrors.houseNumber}</p>}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="buildingNumber" className="text-sm font-medium">
                        Building <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="buildingNumber"
                        value={buildingNumber}
                        onChange={(e) => {
                          setBuildingNumber(e.target.value)
                          if (formErrors.buildingNumber) setFormErrors((prev) => ({ ...prev, buildingNumber: '' }))
                        }}
                        className={formErrors.buildingNumber ? 'border-red-400 focus:border-red-500' : 'border-amber-200 focus:border-amber-500'}
                      />
                      {formErrors.buildingNumber && <p className="text-xs text-red-500">{formErrors.buildingNumber}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="floor" className="text-sm font-medium">
                        Floor <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="floor"
                        value={floor}
                        onChange={(e) => {
                          setFloor(e.target.value)
                          if (formErrors.floor) setFormErrors((prev) => ({ ...prev, floor: '' }))
                        }}
                        className={formErrors.floor ? 'border-red-400 focus:border-red-500' : 'border-amber-200 focus:border-amber-500'}
                      />
                      {formErrors.floor && <p className="text-xs text-red-500">{formErrors.floor}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="apartmentNumber" className="text-sm font-medium">
                        Apt No. <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="apartmentNumber"
                        value={apartmentNumber}
                        onChange={(e) => {
                          setApartmentNumber(e.target.value)
                          if (formErrors.apartmentNumber) setFormErrors((prev) => ({ ...prev, apartmentNumber: '' }))
                        }}
                        className={formErrors.apartmentNumber ? 'border-red-400 focus:border-red-500' : 'border-amber-200 focus:border-amber-500'}
                      />
                      {formErrors.apartmentNumber && <p className="text-xs text-red-500">{formErrors.apartmentNumber}</p>}
                    </div>
                  </div>
                )}

                {/* Order Notes */}
                <div className="space-y-1.5">
                  <Label htmlFor="notes" className="text-sm font-medium">
                    Order Notes{' '}
                    <span className="text-muted-foreground font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any special instructions for delivery..."
                    className="border-amber-200 focus:border-amber-500 resize-none"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment Method Section */}
            <Card className="border-amber-100 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-amber-900">
                  <CreditCard className="h-5 w-5" />
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={setPaymentMethod}
                  className="space-y-3"
                >
                  <label
                    htmlFor="cash"
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === 'cash'
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-amber-100 hover:border-amber-200 hover:bg-amber-50/50'
                    }`}
                  >
                    <RadioGroupItem value="cash" id="cash" />
                    <Banknote className="h-5 w-5 text-amber-700" />
                    <div className="flex-1">
                      <p className="font-medium text-amber-900">
                        Cash on Delivery
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Pay when your order arrives
                      </p>
                    </div>
                  </label>

                  <label
                    htmlFor="knet"
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === 'knet'
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-amber-100 hover:border-amber-200 hover:bg-amber-50/50'
                    }`}
                  >
                    <RadioGroupItem value="knet" id="knet" />
                    <CreditCard className="h-5 w-5 text-amber-700" />
                    <div className="flex-1">
                      <p className="font-medium text-amber-900">
                        Pay with Card (KNet)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Secure online payment via KNet
                      </p>
                    </div>
                  </label>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Place Order Button */}
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || items.length === 0}
              className="w-full bg-amber-700 hover:bg-amber-800 text-white py-5 text-base font-semibold rounded-xl shadow-lg shadow-amber-700/20 transition-all active:scale-[0.98]"
              size="lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>
                  Place Order — {formatKWD(total)}
                </>
              )}
            </Button>
          </div>

          {/* ─── Right Column: Order Summary ────────────────────────────── */}
          <div className="md:col-span-2">
            <Card className="border-amber-100 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-amber-900">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items List */}
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                  {items.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Your cart is empty
                    </p>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3"
                      >
                        {item.image ? (
                          <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-amber-50">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-amber-700">
                              {item.name.charAt(0)}
                            </span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-amber-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-amber-800 flex-shrink-0">
                          {formatKWD(item.price * item.quantity)}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <Separator className="bg-amber-100" />

                {/* Totals */}
                <div className="space-y-2.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">
                      {formatKWD(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Delivery Fee
                    </span>
                    <span className="font-medium">
                      {subtotal > 0 ? formatKWD(DELIVERY_FEE) : 'KWD 0.000'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Tax (5%)
                    </span>
                    <span className="font-medium">
                      {formatKWD(tax)}
                    </span>
                  </div>

                  <Separator className="bg-amber-100" />

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-base font-bold text-amber-900">
                      Total
                    </span>
                    <span className="text-lg font-bold text-amber-700">
                      {formatKWD(total)}
                    </span>
                  </div>
                </div>

                {/* Security note */}
                <p className="text-xs text-center text-muted-foreground mt-2">
                  Your payment information is secure and encrypted
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
