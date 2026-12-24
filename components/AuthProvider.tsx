'use client'
import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { Profile } from '@/lib/types'

type AuthCtx = {
  profile: Profile | null
  loading: boolean
  isAdmin: boolean
  canEdit: boolean
  displayName: string
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthCtx>({
  profile: null,
  loading: true,
  isAdmin: false,
  canEdit: false,
  displayName: 'Staff',
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  const loadProfile = useCallback(async (user: any) => {
    if (!user) {
      setProfile(null)
      setLoading(false)
      return
    }

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    if (data) {
      setProfile(data)
    } else {
      const isMainAdmin = user.email === 'shaifmomin14@gmail.com'
      const fallback = {
        id: user.id,
        email: user.email || '',
        full_name:
          user.user_metadata?.full_name ||
          (user.email ? user.email.split('@')[0] : 'Staff'),
        role: isMainAdmin ? 'admin' : 'sales',
      }
      await supabase.from('profiles').upsert(fallback)
      setProfile(fallback as any)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      const role =
        (typeof window !== 'undefined' && localStorage.getItem('cc_role')) || 'admin'
      setProfile({
        id: 'demo',
        email: 'admin@classiccars.in',
        full_name: 'Admin',
        role: role as any,
      })
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }: any) => {
      const user = data.session?.user
      if (!user) {
        setProfile(null)
        setLoading(false)
        if (pathname !== '/login' && pathname !== '/catalogue') router.push('/login')
      } else {
        loadProfile(user)
        if (pathname === '/login') router.push('/')
      }
    })

    const { data: sub } = supabase.auth.onAuthStateChange(
      (_event: any, session: any) => {
        if (session?.user) loadProfile(session.user)
        else setProfile(null)
      }
    )

    return () => sub.subscription.unsubscribe()
  }, [pathname, router, loadProfile])

  const displayName =
    profile?.full_name?.trim() ||
    profile?.email?.split('@')[0] ||
    'Staff'

  const role = profile?.role
  const isAdmin = role === 'admin'
  const canEdit = role === 'admin' || role === 'manager' || role === 'sales'

  const signOut = async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <Ctx.Provider
      value={{ profile, loading, isAdmin, canEdit, displayName, signOut }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)