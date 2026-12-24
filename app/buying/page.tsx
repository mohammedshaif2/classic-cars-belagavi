'use client'
import { useEffect, useState, useCallback } from 'react'
import Topbar from '@/components/Topbar'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuth } from '@/components/AuthProvider'
import { parsePriceInput, formatINRShort } from '@/lib/format'
import { SellerLead } from '@/lib/types'
import { Plus, X, ArrowRightLeft, Phone, MessageCircle } from 'lucide-react'

export default function BuyingPage() {
  const { canEdit } = useAuth()
  const [tab, setTab] = useState<'sellers' | 'sourcing'>('sellers')
  const [leads, setLeads] = useState<SellerLead[]>([])
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    make: '', model: '', variant: '', year: '2021', km: '', fuel_type: 'Petrol',
    transmission: 'Manual', reg_no: '', condition_rating: 'Good',
    seller_name: '', phone: '', seller_location: '',
    asking_price: '', estimated_buying_price: '', final_negotiated_price: '',
    wants_to_buy: false, source: 'Walk-in', status: 'New',
    follow_up_date: '', assigned_employee: '', notes: '',
  })

  const load = useCallback(async () => {
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('seller_leads').select('*').order('created_at', { ascending: false })
      setLeads(data || [])
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function createLead(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.make || !form.model || !form.seller_name || !form.phone) {
      setError('Make, Model, Seller Name and Phone are required.')
      return
    }
    const payload = {
      ...form,
      year: Number(form.year || 0),
      km: Number(form.km || 0),
      asking_price: parsePriceInput(form.asking_price),
      estimated_buying_price: parsePriceInput(form.estimated_buying_price),
      final_negotiated_price: parsePriceInput(form.final_negotiated_price),
      follow_up_date: form.follow_up_date || null,
    }
    if (isSupabaseConfigured) {
      const { error: err } = await supabase.from('seller_leads').insert(payload)
      if (err) { setError(err.message); return }
      await load()
    } else {
      setLeads([{ id: crypto.randomUUID(), ...payload } as any, ...leads])
    }
    setOpen(false)
  }

  async function convertToInventory(lead: SellerLead) {
    if (!confirm(`Convert ${lead.year} ${lead.make} ${lead.model} into Inventory?`)) return
    if (isSupabaseConfigured) {
      const { data: veh, error } = await supabase.from('vehicles').insert({
        title: `${lead.year} ${lead.make} ${lead.model} ${lead.variant || ''}`,
        make: lead.make, model: lead.model, variant: lead.variant,
        year: lead.year, km: lead.km || 0, fuel_type: lead.fuel_type || 'Petrol',
        transmission: lead.transmission || 'Manual', reg_no: lead.reg_no || null,
        price: lead.final_negotiated_price || lead.asking_price || 0,
        purchase_price: lead.final_negotiated_price || lead.estimated_buying_price || 0,
        purchase_source: 'Direct Seller', seller_name: lead.seller_name,
        seller_phone: lead.phone, status: 'Under Inspection',
      }).select('id').single()
      if (error) { alert(error.message); return }
      await supabase.from('seller_leads').update({ status: 'Purchased', converted_vehicle_id: veh.id }).eq('id', lead.id)
      await load()
    }
    alert('Converted to Inventory successfully!')
  }

  return (
    <>
      <Topbar title="Buying" />
      <main className="p-4 md:p-6 space-y-5 max-w-7xl">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Buying</h1>
            <p className="text-slate-400 text-sm">Cars people want to sell you, from the counter to stock</p>
          </div>
          {canEdit && (
            <button onClick={() => setOpen(true)} className="rgb-gradient-btn text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-lg">
              <Plus size={15} /> New seller lead
            </button>
          )}
        </div>

        <div className="flex gap-4 border-b border-white/10 text-sm">
          <button onClick={() => setTab('sellers')} className={`pb-2 font-medium ${tab === 'sellers' ? 'text-blue-400 border-b-2 border-blue-500' : 'text-slate-400'}`}>Seller leads ({leads.length})</button>
          <button onClick={() => setTab('sourcing')} className={`pb-2 font-medium ${tab === 'sourcing' ? 'text-blue-400 border-b-2 border-blue-500' : 'text-slate-400'}`}>Sourcing</button>
        </div>

        {tab === 'sellers' && leads.length === 0 && (
          <div className="glass-card rounded-2xl p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mx-auto text-blue-400"><ArrowRightLeft size={22} /></div>
            <h3 className="font-bold text-white">No seller leads yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">When someone wants to sell you a car, add it here. Name, phone, car and price are enough to start.</p>
            {canEdit && (
              <button onClick={() => setOpen(true)} className="rgb-gradient-btn text-white text-xs font-semibold px-4 py-2.5 rounded-xl inline-flex items-center gap-1">
                <Plus size={14} /> New seller lead
              </button>
            )}
          </div>
        )}

        {tab === 'sellers' && leads.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leads.map((l) => (
              <div key={l.id} className="glass-card rounded-2xl p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-white">{l.year} {l.make} {l.model} {l.variant}</h3>
                    <p className="text-xs text-slate-400">{l.km?.toLocaleString()} km · {l.fuel_type} · {l.reg_no || 'No Reg'}</p>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">{l.status || 'New'}</span>
                </div>
                <div className="flex justify-between text-xs bg-black/30 p-2.5 rounded-xl">
                  <div><p className="text-slate-500">Seller</p><p className="text-white font-semibold">{l.seller_name}</p></div>
                  <div><p className="text-slate-500">Wants</p><p className="text-green-400 font-bold">{formatINRShort(l.asking_price)}</p></div>
                  <div><p className="text-slate-500">Negotiated</p><p className="text-blue-400 font-bold">{l.final_negotiated_price ? formatINRShort(l.final_negotiated_price) : '-'}</p></div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex gap-2">
                    <a href={`tel:${l.phone}`} className="text-xs bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg text-slate-200 flex items-center gap-1"><Phone size={12} /> Call</a>
                    <a href={`https://wa.me/91${l.phone.replace(/\D/g, '')}`} target="_blank" className="text-xs bg-green-600/20 border border-green-500/30 px-2.5 py-1.5 rounded-lg text-green-400 flex items-center gap-1"><MessageCircle size={12} /> WhatsApp</a>
                  </div>
                  {canEdit && l.status !== 'Purchased' && (
                    <button onClick={() => convertToInventory(l)} className="text-xs bg-blue-600/20 border border-blue-500/40 px-3 py-1.5 rounded-lg text-blue-300">
                      Convert to Inventory →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {open && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-white">New seller lead</h3>
                <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
              </div>
              {error && <p className="text-xs text-red-400">{error}</p>}
              <form onSubmit={createLead} className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="text-xs text-slate-400">Make</label><input required value={form.make} onChange={e => setForm({ ...form, make: e.target.value })} placeholder="e.g. Honda" className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white" /></div>
                  <div><label className="text-xs text-slate-400">Model</label><input required value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} placeholder="e.g. City" className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white" /></div>
                  <div><label className="text-xs text-slate-400">Year</label><input type="number" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} placeholder="2021" className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white" /></div>
                  <div><label className="text-xs text-slate-400">KM driven</label><input type="number" value={form.km} onChange={e => setForm({ ...form, km: e.target.value })} placeholder="45,000" className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white" /></div>
                  <div><label className="text-xs text-slate-400">Seller name</label><input required value={form.seller_name} onChange={e => setForm({ ...form, seller_name: e.target.value })} className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white" /></div>
                  <div><label className="text-xs text-slate-400">Phone</label><input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="98220 41763" className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white" /></div>
                </div>
                <div>
                  <label className="text-xs text-slate-400">Seller wants (₹)</label>
                  <input value={form.asking_price} onChange={e => setForm({ ...form, asking_price: e.target.value })} placeholder="₹ 7,50,000 or 7.5L" className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white" />
                  <p className="text-[11px] text-slate-500 mt-1">Type 750000 or 7.5L</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div><label className="text-xs text-slate-400">Status</label>
                    <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white">
                      <option>New</option><option>Contacted</option><option>Negotiation</option><option>Inspection Scheduled</option><option>Purchased</option><option>Lost</option>
                    </select>
                  </div>
                  <div><label className="text-xs text-slate-400">Follow-up Date</label><input type="date" value={form.follow_up_date} onChange={e => setForm({ ...form, follow_up_date: e.target.value })} className="w-full mt-1 bg-black/40 border border-white/10 rounded-lg p-2.5 text-white" /></div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input type="checkbox" checked={form.wants_to_buy} onChange={e => setForm({ ...form, wants_to_buy: e.target.checked })} />
                  Also wants to buy a car from us
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg bg-white/5 text-slate-300 text-xs">Cancel</button>
                  <button type="submit" className="rgb-gradient-btn px-4 py-2 rounded-lg text-white text-xs font-semibold">Create lead</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  )
}