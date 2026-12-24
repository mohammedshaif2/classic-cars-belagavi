'use client'
import { useEffect, useState, useCallback } from 'react'
import Topbar from '@/components/Topbar'
import AddVehicleModal from '@/components/AddVehicleModal'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuth } from '@/components/AuthProvider'
import { formatINRShort } from '@/lib/format'
import { Vehicle } from '@/lib/types'
import { Plus, Car, Grid, List, Search, Eye, Pencil, Trash2, X } from 'lucide-react'

const formatINRFull = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export default function InventoryPage() {
  const { canEdit, isAdmin } = useAuth()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Vehicle | null>(null)
  const [selected, setSelected] = useState<Vehicle | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [saleVehicle, setSaleVehicle] = useState<Vehicle | null>(null)
  const [saleForm, setSaleForm] = useState({
    customer_name: '', customer_phone: '', selling_price: '',
    discount: '0', booking_amount: '0', payment_status: 'Paid',
    salesperson: '', notes: ''
  })

  const load = useCallback(async () => {
    setLoading(true)
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('vehicles').select('*').order('created_at', { ascending: false })
      setVehicles(data || [])
    } else {
      setVehicles([
        { id: '1', make: 'Maruti', model: 'Brezza', variant: 'VXI', year: 2024, reg_no: 'KA01AB1234', price: 799000, km: 57000, status: 'Available', fuel_type: 'Petrol', transmission: 'Manual', previous_owners: 1, condition_rating: 'Excellent' },
        { id: '2', make: 'Tata', model: 'Punch', variant: 'ACC1.2', year: 2024, reg_no: 'KA19MP9137', price: 825000, km: 48000, status: 'Available', fuel_type: 'Petrol', transmission: 'Manual', previous_owners: 1, condition_rating: 'Good' },
        { id: '3', make: 'Hyundai', model: 'i20', variant: 'ASTA', year: 2018, reg_no: 'KA22MD3376', price: 625000, km: 87000, status: 'Available', fuel_type: 'Petrol', transmission: 'Manual', previous_owners: 1, condition_rating: 'Good' },
      ])
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete(id: string) {
    if (!confirm('Delete / archive this vehicle?')) return
    if (isSupabaseConfigured) await supabase.from('vehicles').delete().eq('id', id)
    setVehicles((v) => v.filter((x) => x.id !== id))
  }

  async function completeSale(e: React.FormEvent) {
    e.preventDefault()
    if (!saleVehicle) return
    const selling = Number(saleForm.selling_price || saleVehicle.price)
    const discount = Number(saleForm.discount || 0)
    const booking = Number(saleForm.booking_amount || 0)
    const remaining = Math.max(0, selling - discount - booking)

    if (isSupabaseConfigured) {
      await supabase.from('sales').insert({
        vehicle_id: saleVehicle.id,
        customer_name: saleForm.customer_name,
        customer_phone: saleForm.customer_phone,
        selling_price: selling,
        discount,
        booking_amount: booking,
        remaining_amount: remaining,
        payment_status: saleForm.payment_status,
        sale_date: new Date().toISOString().slice(0, 10),
        salesperson: saleForm.salesperson,
        notes: saleForm.notes,
      })
      await supabase.from('vehicles').update({ status: 'Sold' }).eq('id', saleVehicle.id)
      await load()
    }
    setSaleVehicle(null)
  }

  const filtered = vehicles
    .filter((v) => {
      const text = `${v.make} ${v.model} ${v.variant || ''} ${v.reg_no || ''}`.toLowerCase()
      if (search && !text.includes(search.toLowerCase())) return false
      if (statusFilter !== 'All' && v.status !== statusFilter) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'price_low') return a.price - b.price
      if (sortBy === 'price_high') return b.price - a.price
      if (sortBy === 'oldest') return (a.created_at || '').localeCompare(b.created_at || '')
      return (b.created_at || '').localeCompare(a.created_at || '')
    })

  return (
    <>
      <Topbar title="Inventory" />
      <main className="p-4 md:p-6 space-y-5 max-w-7xl">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Inventory</h1>
            <p className="text-slate-400 text-sm">{vehicles.length} vehicles in system</p>
          </div>
          <div className="flex gap-2">
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
              <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}><Grid size={15} /></button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}><List size={15} /></button>
            </div>
            {canEdit && (
              <button onClick={() => { setEditing(null); setModalOpen(true) }} className="rgb-gradient-btn text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-lg">
                <Plus size={15} /> Add Vehicle
              </button>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-2">
          <div className="relative md:col-span-2">
            <Search size={15} className="absolute left-3 top-3 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search make, model or reg no..." className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white" />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white">
            <option value="All">All Status</option><option value="Available">Available</option><option value="Reserved">Reserved</option><option value="Sold">Sold</option><option value="Under Inspection">Under Inspection</option>
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white">
            <option value="newest">Latest Added</option><option value="oldest">Oldest First</option><option value="price_low">Price Low → High</option><option value="price_high">Price High → Low</option>
          </select>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="glass-card h-64 rounded-2xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center space-y-3">
            <Car size={36} className="mx-auto text-blue-400" />
            <h3 className="font-bold text-white">No vehicles found</h3>
            <p className="text-xs text-slate-400">Add your first car to start building stock.</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((v) => (
              <div key={v.id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
                <div className="h-44 bg-black/50 relative flex items-center justify-center overflow-hidden">
                  {v.image_url || v.primary_image_url ? (
                    <img src={v.image_url || v.primary_image_url} alt={v.model} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="text-slate-600 text-xs flex flex-col items-center gap-1"><Car size={28} /> NO PHOTO</div>
                  )}
                  <span className="absolute top-3 right-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-black/75 text-green-400 border border-green-500/30">
                    {v.status}
                  </span>
                </div>
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-white">{v.year} {v.make} {v.model} {v.variant}</h3>
                    <p className="text-[11px] text-slate-400">{v.reg_no || 'No Reg'} · {v.fuel_type} · {v.transmission}</p>
                    <p className="text-xs text-slate-400 mt-1">{v.km?.toLocaleString()} km · {v.condition_rating || 'Good'} · {v.previous_owners || 1} owner</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="text-lg font-extrabold text-blue-400">{formatINRShort(v.price)}</span>
                    <div className="flex gap-1">
                      <button onClick={() => setSelected(v)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"><Eye size={15} /></button>
                      {canEdit && <button onClick={() => { setEditing(v); setModalOpen(true) }} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"><Pencil size={15} /></button>}
                      {isAdmin && <button onClick={() => handleDelete(v.id)} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400"><Trash2 size={15} /></button>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-2xl overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead className="text-xs text-slate-400 uppercase border-b border-white/10">
                <tr>
                  <th className="text-left p-3">Vehicle</th>
                  <th className="text-left">Reg No</th>
                  <th className="text-left">KM</th>
                  <th className="text-left">Price</th>
                  <th className="text-left">Status</th>
                  <th className="text-right p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => (
                  <tr key={v.id} className="border-b border-white/5">
                    <td className="p-3 font-semibold text-white">{v.year} {v.make} {v.model}</td>
                    <td className="text-slate-400">{v.reg_no || '-'}</td>
                    <td className="text-slate-400">{v.km?.toLocaleString()} km</td>
                    <td className="text-blue-400 font-bold">{formatINRShort(v.price)}</td>
                    <td><span className="text-xs text-green-400">{v.status}</span></td>
                    <td className="p-3 text-right space-x-1">
                      <button onClick={() => setSelected(v)} className="text-xs text-blue-400">View</button>
                      {canEdit && <button onClick={() => { setEditing(v); setModalOpen(true) }} className="text-xs text-slate-300">Edit</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selected && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-white">{selected.year} {selected.make} {selected.model} {selected.variant}</h3>
                  <p className="text-xs text-slate-400">{selected.reg_no} · {formatINRFull(selected.price)}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-white"><X size={18} /></button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Fuel / Trans</p><p className="text-white font-semibold mt-0.5">{selected.fuel_type} · {selected.transmission}</p></div>
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Odometer</p><p className="text-white font-semibold mt-0.5">{selected.km?.toLocaleString()} km</p></div>
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Condition</p><p className="text-white font-semibold mt-0.5">{selected.condition_rating || 'Good'}</p></div>
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Owners</p><p className="text-white font-semibold mt-0.5">{selected.previous_owners || 1}</p></div>
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Engine</p><p className="text-white font-semibold mt-0.5">{selected.engine_cc || '-'} CC</p></div>
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Colour</p><p className="text-white font-semibold mt-0.5">{selected.exterior_colour || '-'}</p></div>
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Insurance</p><p className="text-white font-semibold mt-0.5">{selected.insurance_company || '-'}</p></div>
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Purchase Price</p><p className="text-white font-semibold mt-0.5">{selected.purchase_price ? formatINRShort(selected.purchase_price) : '-'}</p></div>
                <div className="bg-black/30 p-3 rounded-xl"><p className="text-slate-500">Seller</p><p className="text-white font-semibold mt-0.5">{selected.seller_name || '-'}</p></div>
              </div>
              {selected.condition_description && (
                <div className="bg-black/30 p-3 rounded-xl text-xs">
                  <p className="text-slate-500 mb-1">Remarks</p>
                  <p className="text-slate-300">{selected.condition_description}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <AddVehicleModal open={modalOpen} onClose={() => setModalOpen(false)} editingVehicle={editing} onSaved={load} />
      </main>
    </>
  )
}
