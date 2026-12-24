'use client'
import { useState } from 'react'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export default function LeadForm({ onCreated }: { onCreated?: (l: any) => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [source, setSource] = useState('Walk-in')
  const [temp, setTemp] = useState('Hot')
  const [followUp, setFollowUp] = useState('2026-12-20')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const payload = { name, phone, source, temp, status: 'New', follow_up: followUp }
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('leads').insert(payload).select().single()
      if (data) onCreated?.(data)
    } else {
      onCreated?.({ id: crypto.randomUUID(), ...payload })
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <input required placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
      <input required placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
      <div className="grid grid-cols-2 gap-2">
        <select value={source} onChange={e => setSource(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white">
          <option>Walk-in</option><option>Instagram</option><option>Referral</option><option>Marketplace</option>
        </select>
        <select value={temp} onChange={e => setTemp(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white">
          <option>Hot</option><option>Warm</option><option>Cold</option>
        </select>
      </div>
      <input type="date" value={followUp} onChange={e => setFollowUp(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
      <button className="w-full bg-blue-600 text-white py-2.5 rounded-lg min-h-[44px]">Add Lead</button>
    </form>
  )
}