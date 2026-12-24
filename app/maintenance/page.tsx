'use client'
import { useEffect, useState, useCallback } from 'react'
import Topbar from '@/components/Topbar'
import Modal from '@/components/Modal'
import ServiceExpenseForm from '@/components/ServiceExpenseForm'
import { useAuth } from '@/components/AuthProvider'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { Vehicle } from '@/lib/types'
import { Wrench, FileText, Car, Search, Image as ImageIcon } from 'lucide-react'

type Expense = {
  id: string
  vehicle_id: string
  type: 'service' | 'expense'
  amount: number | string | null
  status?: string | null
  date: string
  details?: string | null
  category?: string | null
  workshop?: string | null
}

export default function MaintenancePage() {
  const { canEdit } = useAuth()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [entries, setEntries] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)

  const [view, setView] = useState<'vehicles' | 'entries'>('vehicles')
  const [statusFilter, setStatusFilter] = useState<'instock' | 'sold' | 'all'>('instock')
  const [entryFilter, setEntryFilter] = useState<'all' | 'service' | 'expense'>('all')
  const [search, setSearch] = useState('')

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)
  const [formType, setFormType] = useState<'service' | 'expense'>('service')

  const load = useCallback(async () => {
    setLoading(true)
    if (isSupabaseConfigured) {
      const [{ data: v }, { data: e }] = await Promise.all([
        supabase.from('vehicles').select('*').order('created_at', { ascending: false }),
        supabase.from('expenses').select('*').order('date', { ascending: false }),
      ])
      setVehicles(v || [])
      setEntries(e || [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const inStockVehicles = vehicles.filter(
    (v) => v.status === 'Available' || v.status === 'In Stock' || v.status === 'Reserved'
  )
  const soldVehicles = vehicles.filter((v) => v.status === 'Sold')

  const totalServices = entries
    .filter((e) => e.type === 'service')
    .reduce((s, e) => s + Number(e.amount || 0), 0)
  const totalExpenses = entries
    .filter((e) => e.type === 'expense')
    .reduce((s, e) => s + Number(e.amount || 0), 0)
  const openJobs = entries.filter(
    (e) => e.type === 'service' && e.status === 'Pending'
  ).length

  const q = search.trim().toLowerCase()

  const baseVehicles =
    statusFilter === 'instock'
      ? inStockVehicles
      : statusFilter === 'sold'
      ? soldVehicles
      : vehicles

  const filteredVehicles = baseVehicles.filter((v) => {
    if (!q) return true
    const text = `${v.year || ''} ${v.make || ''} ${v.model || ''} ${v.variant || ''} ${v.reg_no || ''}`.toLowerCase()
    return text.includes(q)
  })

  const filteredEntries = entries.filter((e) => {
    if (entryFilter !== 'all' && e.type !== entryFilter) return false
    if (!q) return true
    const v = vehicles.find((x) => x.id === e.vehicle_id)
    const text = `${e.details || ''} ${e.category || ''} ${e.workshop || ''} ${
      v ? `${v.year || ''} ${v.make || ''} ${v.model || ''} ${v.reg_no || ''}` : ''
    }`.toLowerCase()
    return text.includes(q)
  })

  return (
    <>
      <Topbar title="Maintenance & expenses" />
      <main className="p-4 md:p-6 space-y-5 max-w-7xl">
        {/* Header row */}
        <div className="flex flex-wrap justify-between items-start gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-white">
              Maintenance & Expenses
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Pick a car and log a service or an expense.
              <br className="hidden sm:block" /> Every entry builds that car&apos;s service history.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-3 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search cars or plates..."
                className="input-field pl-8 w-52"
              />
            </div>

            <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => setView('vehicles')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  view === 'vehicles' ? 'bg-white/15 text-white' : 'text-slate-400'
                }`}
              >
                <Car size={13} /> Vehicles
              </button>
              <button
                onClick={() => setView('entries')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  view === 'entries' ? 'bg-white/15 text-white' : 'text-slate-400'
                }`}
              >
                <FileText size={13} /> All entries
              </button>
            </div>
          </div>
        </div>

        {/* Filter chips + summary */}
        <div className="flex flex-wrap justify-between items-center gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            {view === 'vehicles' ? (
              <>
                <button
                  onClick={() => setStatusFilter('instock')}
                  className={`px-3 py-1.5 rounded-full border font-medium transition ${
                    statusFilter === 'instock'
                      ? 'bg-blue-600/25 border-blue-500 text-blue-300'
                      : 'bg-black/30 border-white/10 text-slate-400'
                  }`}
                >
                  In stock {inStockVehicles.length}
                </button>
                <button
                  onClick={() => setStatusFilter('sold')}
                  className={`px-3 py-1.5 rounded-full border font-medium transition ${
                    statusFilter === 'sold'
                      ? 'bg-blue-600/25 border-blue-500 text-blue-300'
                      : 'bg-black/30 border-white/10 text-slate-400'
                  }`}
                >
                  Sold {soldVehicles.length}
                </button>
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-full border font-medium transition ${
                    statusFilter === 'all'
                      ? 'bg-blue-600/25 border-blue-500 text-blue-300'
                      : 'bg-black/30 border-white/10 text-slate-400'
                  }`}
                >
                  All {vehicles.length}
                </button>
              </>
            ) : (
              <>
                {(['all', 'service', 'expense'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setEntryFilter(t)}
                    className={`px-3 py-1.5 rounded-full border font-medium capitalize transition ${
                      entryFilter === t
                        ? 'bg-blue-600/25 border-blue-500 text-blue-300'
                        : 'bg-black/30 border-white/10 text-slate-400'
                    }`}
                  >
                    {t === 'all' ? 'All' : t === 'service' ? 'Services' : 'Expenses'}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="flex gap-4 text-slate-400">
            <span>
              Services <strong className="text-white">₹{totalServices.toLocaleString('en-IN')}</strong>
            </span>
            <span>
              Expenses <strong className="text-white">₹{totalExpenses.toLocaleString('en-IN')}</strong>
            </span>
            <span>
              Open jobs <strong className="text-white">{openJobs}</strong>
            </span>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-card skeleton h-40 rounded-2xl" />
            ))}
          </div>
        ) : view === 'vehicles' ? (
          filteredVehicles.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center text-slate-400 text-sm">
              No vehicles found for this filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVehicles.map((v) => {
                const vEntries = entries.filter((e) => e.vehicle_id === v.id)
                const sTotal = vEntries
                  .filter((e) => e.type === 'service')
                  .reduce((s, e) => s + Number(e.amount || 0), 0)
                const eTotal = vEntries
                  .filter((e) => e.type === 'expense')
                  .reduce((s, e) => s + Number(e.amount || 0), 0)
                const last = vEntries[0]?.date
                const hasEntries = vEntries.length > 0

                return (
                  <div key={v.id} className="glass-card rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-16 h-14 rounded-xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                          {v.image_url || v.primary_image_url ? (
                            <img
                              src={v.image_url || v.primary_image_url}
                              alt={v.model}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon size={18} className="text-slate-600" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-white text-sm truncate">
                            {v.year} {v.make} {v.model}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {v.reg_no || 'No Reg'} | {Number(v.km || 0).toLocaleString()} km
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400">
                      {hasEntries
                        ? `${vEntries.length} entries · last ${last}`
                        : 'Nothing logged yet'}
                    </p>

                    {hasEntries && (
                      <div className="grid grid-cols-3 gap-2 text-center bg-black/30 rounded-xl p-2.5 border border-white/5">
                        <div>
                          <p className="text-[10px] text-slate-500">SERVICES</p>
                          <p className="text-sm font-bold text-white">
                            ₹{sTotal.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500">EXPENSES</p>
                          <p className="text-sm font-bold text-white">
                            ₹{eTotal.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500">TOTAL</p>
                          <p className="text-sm font-bold text-white">
                            ₹{(sTotal + eTotal).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    )}

                    {canEdit && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            setSelectedVehicle(v)
                            setFormType('service')
                          }}
                          className="bg-white/5 border border-white/10 hover:border-blue-500/40 py-2 rounded-xl text-xs text-slate-200 flex items-center justify-center gap-1.5 transition min-h-[40px]"
                        >
                          <Wrench size={13} /> Service
                        </button>
                        <button
                          onClick={() => {
                            setSelectedVehicle(v)
                            setFormType('expense')
                          }}
                          className="bg-white/5 border border-white/10 hover:border-blue-500/40 py-2 rounded-xl text-xs text-slate-200 flex items-center justify-center gap-1.5 transition min-h-[40px]"
                        >
                          <FileText size={13} /> Expense
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )
        ) : (
          <div className="glass-card rounded-2xl overflow-x-auto">
            <table className="w-full text-sm min-w-[650px]">
              <thead className="text-slate-400 text-xs uppercase border-b border-white/10">
                <tr>
                  <th className="text-left p-3">Vehicle</th>
                  <th className="text-left">Details</th>
                  <th className="text-left">Date</th>
                  <th className="text-left">Workshop / Category</th>
                  <th className="text-right p-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-xs text-slate-500">
                      No entries found.
                    </td>
                  </tr>
                ) : (
                  filteredEntries.map((e) => {
                    const v = vehicles.find((x) => x.id === e.vehicle_id)
                    return (
                      <tr key={e.id} className="border-b border-white/5">
                        <td className="p-3">
                          <p className="font-semibold text-white">
                            {v ? `${v.year} ${v.make} ${v.model}` : 'Unknown Vehicle'}
                          </p>
                          <p className="text-[11px] text-slate-500">{v?.reg_no || '-'}</p>
                        </td>
                        <td className="text-slate-200">
                          {e.type === 'service' ? '🔧 ' : '📄 '}
                          {e.details || '-'}
                        </td>
                        <td className="text-slate-400">{e.date}</td>
                        <td className="text-slate-400">{e.workshop || e.category || '-'}</td>
                        <td className="text-right p-3 font-bold text-white">
                          ₹{Number(e.amount || 0).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          open={Boolean(selectedVehicle)}
          onClose={() => setSelectedVehicle(null)}
          title=""
        >
          {selectedVehicle && (
            <ServiceExpenseForm
              vehicleId={selectedVehicle.id}
              vehicleTitle={`${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}`}
              vehicleReg={selectedVehicle.reg_no}
              defaultOdometer={selectedVehicle.km}
              defaultTab={formType}
              onSaved={() => {
                setSelectedVehicle(null)
                load()
              }}
            />
          )}
        </Modal>
      </main>
    </>
  )
}