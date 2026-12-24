'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { ArrowLeft, Play, Share2, X, Download, MessageCircle, Car, Search } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { Vehicle } from '@/lib/types'

export default function CataloguePage() {
  const [cars, setCars] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [reelIndex, setReelIndex] = useState<number | null>(null)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    if (isSupabaseConfigured) {
      const { data } = await supabase
        .from('vehicles')
        .select('*')
        .in('status', ['Available', 'In Stock'])
        .order('created_at', { ascending: false })
      setCars(data || [])
    } else {
      setCars([])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const q = search.trim().toLowerCase()
  const filtered = cars.filter((c) => {
    if (!q) return true
    const text = `${c.year || ''} ${c.make || ''} ${c.model || ''} ${c.variant || ''} ${c.reg_no || ''} ${c.fuel_type || ''} ${c.transmission || ''}`.toLowerCase()
    return text.includes(q)
  })

  const activeCar = reelIndex !== null ? filtered[reelIndex] : null

  return (
    <div className="min-h-screen bg-[#0B1220] text-white">
      <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 sticky top-0 bg-[#0B1220]/90 backdrop-blur z-30">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
            <ArrowLeft size={14} /> Back to app
          </Link>
          <div>
            <h1 className="text-sm font-bold">Classic cars Belagavi</h1>
            <p className="text-[11px] text-green-400">
              ● {cars.length} vehicles available · Verified
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => filtered.length && setReelIndex(0)}
            disabled={!filtered.length}
            className="rgb-gradient-btn text-white text-xs px-3 py-2 rounded-xl flex items-center gap-1 disabled:opacity-50"
          >
            <Play size={13} /> Showreel
          </button>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: 'Classic cars Belagavi', url: window.location.href })
              }
            }}
            className="bg-white/5 border border-white/10 text-xs px-3 py-2 rounded-xl flex items-center gap-1"
          >
            <Share2 size={13} /> Share
          </button>
        </div>
      </div>

      <div className="p-4 max-w-5xl mx-auto space-y-4">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-3 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search make, model, year, reg no..."
            className="input-field pl-9"
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-card skeleton h-56 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center text-slate-400 text-sm">
            {search ? `No vehicles match "${search}".` : 'No available vehicles in catalogue yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filtered.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => setReelIndex(idx)}
                className="text-left glass-card rounded-2xl overflow-hidden"
              >
                <div className="h-36 bg-black/50 relative flex items-center justify-center overflow-hidden">
                  {c.image_url || c.primary_image_url ? (
                    <img
                      src={c.image_url || c.primary_image_url}
                      alt={c.model}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="text-slate-600 text-xs flex flex-col items-center gap-1">
                      <Car size={24} /> NO PHOTO
                    </div>
                  )}
                  <span className="absolute top-2 right-2 text-[10px] bg-black/75 px-1.5 py-0.5 rounded text-white">
                    +{c.photos?.length || 1}
                  </span>
                </div>
                <div className="p-3">
                  <p className="font-bold text-sm text-white">
                    {c.year} {c.make} {c.model}
                  </p>
                  <p className="text-[11px] text-slate-400">{c.variant || '-'}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {c.km?.toLocaleString()} km · {c.transmission || 'Manual'} · {c.previous_owners || 1} owner
                  </p>
                  <p className="text-blue-400 font-extrabold text-sm mt-2">
                    {c.hide_price ? 'Price on request' : `₹${Number(c.price).toLocaleString('en-IN')}`}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {activeCar && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4">
          <div className="flex gap-1">
            {filtered.map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-1 rounded ${i <= (reelIndex || 0) ? 'bg-white' : 'bg-zinc-700'}`}
              />
            ))}
          </div>

          <div className="flex justify-between items-center text-xs text-slate-300">
            <div>
              <p className="font-bold text-white">Classic cars Belagavi</p>
              <p className="text-[11px] text-slate-400">
                Vehicle {(reelIndex || 0) + 1} of {filtered.length}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setReelIndex(((reelIndex || 0) + 1) % filtered.length)}
                className="bg-white/10 px-2.5 py-1.5 rounded-lg"
              >
                Next ⏭
              </button>
              <button onClick={() => setReelIndex(null)} className="bg-white/10 p-2 rounded-lg">
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="my-auto flex items-center justify-center">
            <div className="w-full max-w-3xl h-72 md:h-96 bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden flex items-center justify-center text-slate-500">
              {activeCar.image_url || activeCar.primary_image_url ? (
                <img
                  src={activeCar.image_url || activeCar.primary_image_url}
                  alt={activeCar.model}
                  className="w-full h-full object-contain"
                />
              ) : (
                `${activeCar.year} ${activeCar.make} ${activeCar.model}`
              )}
            </div>
          </div>

          <div className="max-w-3xl mx-auto w-full space-y-3">
            <p className="text-[10px] tracking-widest text-slate-400">NOW SHOWING</p>
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-xl font-extrabold">
                  {activeCar.year} {activeCar.make} {activeCar.model}
                </h2>
                <p className="text-xs text-slate-400">
                  {activeCar.variant || ''} ·{' '}
                  {activeCar.hide_price
                    ? 'Price on request'
                    : `₹${Number(activeCar.price).toLocaleString('en-IN')}`}
                </p>
              </div>
              <div className="flex gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Interested in ${activeCar.year} ${activeCar.make} ${activeCar.model} at Classic cars Belagavi`
                  )}`}
                  target="_blank"
                  className="bg-green-600 p-2.5 rounded-full"
                >
                  <MessageCircle size={16} />
                </a>
                <a
                  href={activeCar.image_url || activeCar.primary_image_url || '#'}
                  download
                  className="bg-white/10 p-2.5 rounded-full"
                >
                  <Download size={16} />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-white/5 p-3 rounded-xl border border-white/10">
              <div>
                <p className="text-slate-500 text-[10px]">OWNERSHIP</p>
                <p>{activeCar.previous_owners || 1} Owner</p>
              </div>
              <div>
                <p className="text-slate-500 text-[10px]">FUEL</p>
                <p>{activeCar.fuel_type || 'Petrol'}</p>
              </div>
              <div>
                <p className="text-slate-500 text-[10px]">TRANSMISSION</p>
                <p>{activeCar.transmission || 'Manual'}</p>
              </div>
              <div>
                <p className="text-slate-500 text-[10px]">CONDITION</p>
                <p>{activeCar.condition_rating || 'Good'}</p>
              </div>
            </div>
            <p className="text-center text-[10px] text-slate-500">SWIPE UP · FULL REEL</p>
          </div>
        </div>
      )}
    </div>
  )
}