'use client'

import { useState } from 'react'
import { useAuthStore } from '@/store/auth-store'
import { useUIStore } from '@/store/ui-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Loader2, Mail, Lock, User as UserIcon, Phone } from 'lucide-react'
import { toast } from 'sonner'

export function AuthModal() {
  const { setShowAuthModal, authMode, setAuthMode } = useUIStore()
  const { login } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  const [loginEmail, setLoginEmail] = useState('ahmed@example.com')
  const [loginPassword, setLoginPassword] = useState('customer123')

  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regPhone, setRegPhone] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      })
      const data = await res.json()
      if (res.ok) {
        login(data.user)
        setShowAuthModal(false)
        toast.success(`Welcome back, ${data.user.name}!`)
      } else {
        toast.error(data.error || 'Login failed')
      }
    } catch {
      toast.error('Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    // Validate Kuwait phone
    const phoneDigits = regPhone.replace(/\D/g, '')
    if (phoneDigits.length > 0 && (phoneDigits.length < 11 || !phoneDigits.startsWith('965'))) {
      toast.error('Please enter a valid Kuwait phone number (+965 XXXX XXXX)')
      return
    }
    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          phone: regPhone ? `+${phoneDigits}` : undefined,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        login(data.user)
        setShowAuthModal(false)
        toast.success('Account created successfully!')
      } else {
        toast.error(data.error || 'Registration failed')
      }
    } catch {
      toast.error('Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={() => setShowAuthModal(false)}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogTitle className="text-xl font-bold text-center">
          Welcome to Mazaya
        </DialogTitle>
        <DialogDescription className="text-center text-muted-foreground">
          Sign in to track your orders and more
        </DialogDescription>

        <Tabs value={authMode} onValueChange={(v) => setAuthMode(v as 'login' | 'register')} className="mt-2">
          <TabsList className="grid w-full grid-cols-2 bg-amber-50 rounded-full">
            <TabsTrigger value="login" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white rounded-full">Login</TabsTrigger>
            <TabsTrigger value="register" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white rounded-full">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="login-email">Email</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="pl-9 border-amber-200 focus:border-amber-500 rounded-xl"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="login-password">Password</Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="login-password"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="pl-9 border-amber-200 focus:border-amber-500 rounded-xl"
                    required
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-full"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Login
              </Button>
              <div className="text-center text-xs text-muted-foreground space-y-0.5">
                <p>Demo Customer: ahmed@example.com / customer123</p>
                <p>Demo Admin: admin@mazaya.kw / admin123</p>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="register" className="mt-4">
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <Label htmlFor="reg-name">Full Name</Label>
                <div className="relative mt-1">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="reg-name"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ahmed Hassan"
                    className="pl-9 border-amber-200 focus:border-amber-500 rounded-xl"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="reg-email">Email</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="pl-9 border-amber-200 focus:border-amber-500 rounded-xl"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="reg-phone">Phone (Kuwait)</Label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="reg-phone"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+965 9XXX XXXX"
                    className="pl-9 border-amber-200 focus:border-amber-500 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="reg-password">Password</Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="reg-password"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="pl-9 border-amber-200 focus:border-amber-500 rounded-xl"
                    required
                    minLength={6}
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-full"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Create Account
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
