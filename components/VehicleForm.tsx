'use client'
import { useState } from 'react'
import { compressImageToWebp } from '@/lib/compressImage'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export default function VehicleForm({ onCreated }: { onCreated?: (v: any) => void }) {
  const [title, setTitle] = useState('')
  const [regNo, setRegNo] = useState('')
  const [price, setPrice] = useState('')
  const [km, setKm] = useState('')
  const [file, setFile] = useState<File | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    let image_url = ''
    if (file && isSupabaseConfigured) {
      const blob = await compressImageToWebp(file)
      const path = `${Date.now()}.webp`
      await supabase.storage.from('vehicle-images').upload(path, blob, { contentType: 'image/webp' })
      const { data } = await supabase.storage.from('vehicle-images').createSignedUrl(path, 31536000)
      image_url = data?.signedUrl || ''
    }

    const payload = { title, reg_no: regNo, price: Number(price || 0), km: Number(km || 0), status: 'In Stock', image_url }

    if (isSupabaseConfigured) {
      const { data } = await supabase.from('vehicles').insert(payload).select().single()
      if (data) onCreated?.(data)
    } else {
      onCreated?.({ id: crypto.randomUUID(), ...payload })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-sm">
      <input required placeholder="Title (e.g. 2024 Maruti Brezza)" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
      <div className="grid grid-cols-2 gap-2">
        <input placeholder="Reg No" value={regNo} onChange={e => setRegNo(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
        <input type="number" inputMode="numeric" placeholder="KM" value={km} onChange={e => setKm(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
      </div>
      <input type="number" inputMode="numeric" required placeholder="Price (₹)" value={price} onChange={e => setPrice(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
      <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full text-zinc-400 text-xs" />
      <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-lg min-h-[44px]">Save Vehicle</button>
    </form>
  )
}