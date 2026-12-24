'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')

  async function login(e: React.FormEvent) {
    e.preventDefault()
    if (!isSupabaseConfigured) {
      localStorage.setItem('cc_role', email.includes('viewer') ? 'viewer' : 'admin')
      router.push('/')
      return
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setErr(error.message)
    else router.push('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={login} className="w-full max-w-sm bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <div className="text-center">
          <h1 className="text-xl font-bold">Classic cars Belagavi</h1>
          <p className="text-xs text-zinc-500 mt-1">Staff & Admin Portal</p>
        </div>
        {err && <p className="text-xs text-red-400 bg-red-950/40 p-2 rounded">{err}</p>}
        <input required type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm" />
        <input required type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-sm" />
        <button className="w-full bg-blue-600 py-2.5 rounded-lg text-sm font-medium">Sign In</button>
      </form>
    </div>
  )
}
