'use client'
import { useEffect, useState, useCallback } from 'react'
import Topbar from '@/components/Topbar'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuth } from '@/components/AuthProvider'
import { formatINRShort } from '@/lib/format'
import { CustomerLead, Vehicle, TestDrive, WatchlistItem } from '@/lib/types'
import { Phone, MessageCircle, X, User } from 'lucide-react'

export default function CRMPage() {
  const { canEdit } = useAuth()
  const [tab, setTab] = useState<'today' | 'leads' | 'test_drives' | 'watchlist'>('leads')
  const [leads, setLeads] = useState<CustomerLead[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [testDrives, setTestDrives] = useState<TestDrive[]>([])
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([])
  const [openLead, setOpenLead] = useState(false)
  const [openDrive, setOpenDrive] = useState(false)
  const [error, setError] = useState('')
  const [todayStr, setTodayStr] = useState('')

  useEffect(() => {
    setTodayStr(new Date().toISOString().slice(0, 10))
  }, [])

  const [leadForm, setLeadForm] = useState({
    customer_name: '',
    phone: '',
    alt_phone: '',
    location: '',
    inquiry_type: 'Vehicle inquiry',
    source: 'Walk-in',
    temperature: 'Warm',
    vehicle_interested_id: '',
    budget_from: '',
    budget_to: '',
    follow_up_date: '',
    assigned_employee: '',
  })

  const [driveForm, setDriveForm] = useState({
    customer_name: '',
    customer_phone: '',
    vehicle_id: '',
    drive_date: '',
    drive_time: '10:00',
    assigned_employee: '',
    notes: '',
  })

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return
    const [{ data: l }, { data: v }, { data: t }, { data: w }] = await Promise.all([
      supabase.from('customer_leads').select('*').order('created_at', { ascending: false }),
      supabase.from('vehicles').select('*').order('created_at', { ascending: false }),
      supabase.from('test_drives').select('*').order('drive_date', { ascending: true }),
      supabase.from('watchlist').select('*').order('created_at', { ascending: false }),
    ])
    setLeads(l || [])
    setVehicles(v || [])
    setTestDrives(t || [])
    setWatchlist(w || [])
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function createLead(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!leadForm.customer_name || !leadForm.phone) {
      setError('Customer Name and Phone are required.')
      return
    }
    const payload = {
      ...leadForm,
      vehicle_interested_id: leadForm.vehicle_interested_id || null,
      budget_from: leadForm.budget_from ? Number(leadForm.budget_from) : null,
      budget_to: leadForm.budget_to ? Number(leadForm.budget_to) : null,
      follow_up_date: leadForm.follow_up_date || null,
      status: 'New',
    }
    if (isSupabaseConfigured) {
      const { error: err } = await supabase.from('customer_leads').insert(payload)
      if (err) {
        setError(err.message)
        return
      }
      await load()
    } else {
      setLeads([{ id: crypto.randomUUID(), ...payload } as any, ...leads])
    }
    setLeadForm({
      customer_name: '',
      phone: '',
      alt_phone: '',
      location: '',
      inquiry_type: 'Vehicle inquiry',
      source: 'Walk-in',
      temperature: 'Warm',
      vehicle_interested_id: '',
      budget_from: '',
      budget_to: '',
      follow_up_date: '',
      assigned_employee: '',
    })
    setOpenLead(false)
  }

  async function createTestDrive(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const selectedVeh = vehicles.find((v) => v.id === driveForm.vehicle_id)
    if (!selectedVeh || selectedVeh.status === 'Sold') {
      setError('Select an available (non-sold) vehicle.')
      return
    }
    const payload = { ...driveForm, status: 'Scheduled' }
    if (isSupabaseConfigured) {
      const { error: err } = await supabase.from('test_drives').insert(payload)
      if (err) {
        setError(err.message)
        return
      }
      await load()
    } else {
      setTestDrives([{ id: crypto.randomUUID(), ...payload } as any, ...testDrives])
    }
    setOpenDrive(false)
  }

  const dueToday = todayStr
    ? leads.filter(
        (l) => l.follow_up_date === todayStr && l.status !== 'Converted' && l.status !== 'Lost'
      )
    : []
  const shownLeads = tab === 'today' ? dueToday : leads

  return (
    <>
      <Topbar title="CRM" />
      <main className="p-4 md:p-6 space-y-5 max-w-7xl">
        {dueToday.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-amber-300 flex justify-between">
            <span>
              {dueToday.length} follow-ups due: {dueToday.map((d) => d.customer_name).join(', ')}
            </span>
            <button onClick={() => setTab('today')} className="underline">
              View
            </button>
          </div>
        )}

        <div className="flex flex-wrap justify-between items-center gap-2">
          <div>
            <h1 className="text-2xl font-extrabold text-white">CRM</h1>
            <p className="text-slate-400 text-sm">
              Manage leads, test drives and customer follow-ups
            </p>
          </div>
          {canEdit && (
            <div className="flex gap-2">
              <button
                onClick={() => setOpenDrive(true)}
                className="bg-white/5 border border-white/10 px-3 py-2 rounded-xl text-xs text-slate-200"
              >
                🔑 Log test drive
              </button>
              <button
                onClick={() => setOpenLead(true)}
                className="rgb-gradient-btn px-4 py-2 rounded-xl text-xs font-semibold text-white"
              >
                + Add lead
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-slate-400">ACTIVE LEADS</p>
            <p className="text-2xl font-bold mt-1">{leads.length}</p>
            <p className="text-[11px] text-slate-500">
              {leads.filter((l) => l.temperature === 'Hot').length} hot
            </p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-slate-400">FOLLOW-UPS DUE</p>
            <p className="text-2xl font-bold text-amber-400 mt-1">{dueToday.length}</p>
            <p className="text-[11px] text-slate-500">Today</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-slate-400">DEALS WON</p>
            <p className="text-2xl font-bold text-green-400 mt-1">
              {leads.filter((l) => l.status === 'Converted').length}
            </p>
            <p className="text-[11px] text-slate-500">Closed with sale</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-slate-400">LOST / DROPPED</p>
            <p className="text-2xl font-bold mt-1">
              {leads.filter((l) => l.status === 'Lost').length}
            </p>
            <p className="text-[11px] text-slate-500">Closed without deal</p>
          </div>
        </div>

        <div className="flex gap-3 border-b border-white/10 text-xs pb-2 overflow-x-auto">
          <button
            onClick={() => setTab('today')}
            className={`pb-1 whitespace-nowrap ${tab === 'today' ? 'text-blue-400 border-b-2 border-blue-500' : 'text-slate-400'}`}
          >
            ⚡ Today ({dueToday.length})
          </button>
          <button
            onClick={() => setTab('leads')}
            className={`pb-1 whitespace-nowrap ${tab === 'leads' ? 'text-blue-400 border-b-2 border-blue-500' : 'text-slate-400'}`}
          >
            👥 Leads ({leads.length})
          </button>
          <button
            onClick={() => setTab('test_drives')}
            className={`pb-1 whitespace-nowrap ${tab === 'test_drives' ? 'text-blue-400 border-b-2 border-blue-500' : 'text-slate-400'}`}
          >
            🔑 Test drives ({testDrives.length})
          </button>
          <button
            onClick={() => setTab('watchlist')}
            className={`pb-1 whitespace-nowrap ${tab === 'watchlist' ? 'text-blue-400 border-b-2 border-blue-500' : 'text-slate-400'}`}
          >
            📋 Watchlist ({watchlist.length})
          </button>
        </div>

        {(tab === 'leads' || tab === 'today') && (
          <div className="glass-card rounded-2xl overflow-x-auto">
            <table className="w-full text-sm min-w-[650px]">
              <thead className="bg-white/5 text-slate-400 text-[11px] uppercase">
                <tr>
                  <th className="text-left p-3">Customer</th>
                  <th className="text-left">Status</th>
                  <th className="text-left">Temp</th>
                  <th className="text-left">Source</th>
                  <th className="text-left">Budget</th>
                  <th className="text-left">Follow-up</th>
                  <th className="text-right p-3">Contact</th>
                </tr>
              </thead>
              <tbody>
                {shownLeads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-xs text-slate-500">
                      No leads yet. Click &quot;+ Add lead&quot; to create one.
                    </td>
                  </tr>
                ) : (
                  shownLeads.map((l) => (
                    <tr key={l.id} className="border-t border-white/5">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-blue-500/20 text-blue-300 text-xs flex items-center justify-center font-bold">
                            {l.customer_name[0]}
                          </span>
                          <div>
                            <p className="font-semibold text-white">{l.customer_name}</p>
                            <p className="text-[11px] text-slate-400">{l.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="text-xs bg-blue-500/15 text-blue-300 px-2 py-0.5 rounded-full">
                          ● {l.status}
                        </span>
                      </td>
                      <td>
                        <span
                          className={
                            l.temperature === 'Hot'
                              ? 'text-red-400 text-xs'
                              : 'text-amber-400 text-xs'
                          }
                        >
                          🔥 {l.temperature}
                        </span>
                      </td>
                      <td className="text-slate-400">{l.source}</td>
                      <td className="text-slate-300 text-xs">
                        {l.budget_from ? formatINRShort(l.budget_from) : '-'} –{' '}
                        {l.budget_to ? formatINRShort(l.budget_to) : '-'}
                      </td>
                      <td className="text-amber-400 text-xs">{l.follow_up_date || '-'}</td>
                      <td className="p-3 text-right space-x-2">
                        <a
                          href={`tel:${l.phone}`}
                          className="inline-block p-1.5 rounded-lg bg-white/5 text-slate-300"
                        >
                          <Phone size={13} />
                        </a>
                        <a
                          href={`https://wa.me/91${l.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          className="inline-block p-1.5 rounded-lg bg-green-600/20 text-green-400"
                        >
                          <MessageCircle size={13} />
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'test_drives' && (
          <div className="glass-card rounded-2xl p-4 space-y-3">
            {testDrives.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                No test drives scheduled yet.
              </p>
            ) : (
              testDrives.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap justify-between items-center bg-black/30 p-3 rounded-xl border border-white/5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {t.customer_name} · {t.customer_phone}
                    </p>
                    <p className="text-slate-400">
                      Vehicle: {t.vehicle_id.slice(0, 8)} · {t.drive_date} at {t.drive_time}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300">
                    {t.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'watchlist' && (
          <div className="glass-card rounded-2xl p-4 space-y-3">
            {watchlist.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                No vehicles on watchlist yet.
              </p>
            ) : (
              watchlist.map((w) => (
                <div
                  key={w.id}
                  className="flex justify-between items-center bg-black/30 p-3 rounded-xl border border-white/5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {w.customer_name || 'Staff shortlist'}
                    </p>
                    <p className="text-slate-400">{w.remarks || 'No remarks'}</p>
                  </div>
                  <span className="text-blue-400">Vehicle: {w.vehicle_id.slice(0, 8)}</span>
                </div>
              ))
            )}
          </div>
        )}

        {openLead && (
          <div className="modal-overlay fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end md:items-center justify-center md:p-4">
            <div className="modal-panel glass-card w-full md:max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-2xl md:rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <User size={16} /> Add new lead
                </h3>
                <button
                  onClick={() => setOpenLead(false)}
                  className="text-slate-400 hover:text-white p-1.5"
                >
                  <X size={18} />
                </button>
              </div>

              {error && (
                <p className="text-xs text-red-400 bg-red-950/40 p-2 rounded-lg">{error}</p>
              )}

              <form onSubmit={createLead} className="space-y-3 text-sm">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                  Customer Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400">Customer Name *</label>
                    <input
                      required
                      value={leadForm.customer_name}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, customer_name: e.target.value })
                      }
                      placeholder="Full name"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Phone *</label>
                    <input
                      required
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                      placeholder="10-digit number"
                      className="input-field mt-1"
                    />
                  </div>
                </div>

                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold pt-1">
                  Lead Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400">Inquiry Type</label>
                    <select
                      value={leadForm.inquiry_type}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, inquiry_type: e.target.value })
                      }
                      className="input-field mt-1"
                    >
                      <option>Vehicle inquiry</option>
                      <option>General inquiry</option>
                      <option>Finance</option>
                      <option>Exchange</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Source *</label>
                    <select
                      value={leadForm.source}
                      onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
                      className="input-field mt-1"
                    >
                      <option>Walk-in</option>
                      <option>WhatsApp</option>
                      <option>Phone Call</option>
                      <option>Website</option>
                      <option>Reference</option>
                      <option>Social Media</option>
                      <option>Instagram</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Temperature</label>
                    <select
                      value={leadForm.temperature}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, temperature: e.target.value })
                      }
                      className="input-field mt-1"
                    >
                      <option>Hot</option>
                      <option>Warm</option>
                      <option>Cold</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Vehicle of Interest</label>
                    <select
                      value={leadForm.vehicle_interested_id}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, vehicle_interested_id: e.target.value })
                      }
                      className="input-field mt-1"
                    >
                      <option value="">General inquiry, no car yet</option>
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.year} {v.make} {v.model}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Budget From (₹)</label>
                    <input
                      type="number"
                      value={leadForm.budget_from}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, budget_from: e.target.value })
                      }
                      placeholder="e.g. 300000"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Budget Up to (₹)</label>
                    <input
                      type="number"
                      value={leadForm.budget_to}
                      onChange={(e) => setLeadForm({ ...leadForm, budget_to: e.target.value })}
                      placeholder="e.g. 600000"
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Next Follow-up Date</label>
                    <input
                      type="date"
                      value={leadForm.follow_up_date}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, follow_up_date: e.target.value })
                      }
                      className="input-field mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400">Assign To</label>
                    <input
                      value={leadForm.assigned_employee}
                      onChange={(e) =>
                        setLeadForm({ ...leadForm, assigned_employee: e.target.value })
                      }
                      placeholder="Staff member name"
                      className="input-field mt-1"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setOpenLead(false)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-xs font-medium min-h-[44px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rgb-gradient-btn px-5 py-2.5 rounded-xl text-white text-xs font-semibold min-h-[44px]"
                  >
                    + Save lead
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {openDrive && (
          <div className="modal-overlay fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end md:items-center justify-center md:p-4">
            <div className="modal-panel glass-card w-full md:max-w-md rounded-t-2xl md:rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-white">Schedule Test Drive</h3>
                <button
                  onClick={() => setOpenDrive(false)}
                  className="text-slate-400 hover:text-white p-1.5"
                >
                  <X size={18} />
                </button>
              </div>
              {error && <p className="text-xs text-red-400">{error}</p>}
              <form onSubmit={createTestDrive} className="space-y-3 text-sm">
                <input
                  required
                  placeholder="Customer Name"
                  value={driveForm.customer_name}
                  onChange={(e) =>
                    setDriveForm({ ...driveForm, customer_name: e.target.value })
                  }
                  className="input-field"
                />
                <input
                  required
                  placeholder="Customer Phone"
                  value={driveForm.customer_phone}
                  onChange={(e) =>
                    setDriveForm({ ...driveForm, customer_phone: e.target.value })
                  }
                  className="input-field"
                />
                <select
                  required
                  value={driveForm.vehicle_id}
                  onChange={(e) => setDriveForm({ ...driveForm, vehicle_id: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select available vehicle</option>
                  {vehicles
                    .filter((v) => v.status !== 'Sold')
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.year} {v.make} {v.model}
                      </option>
                    ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    type="date"
                    value={driveForm.drive_date}
                    onChange={(e) => setDriveForm({ ...driveForm, drive_date: e.target.value })}
                    className="input-field"
                  />
                  <input
                    required
                    type="time"
                    value={driveForm.drive_time}
                    onChange={(e) => setDriveForm({ ...driveForm, drive_time: e.target.value })}
                    className="input-field"
                  />
                </div>
                <input
                  placeholder="Assigned Employee"
                  value={driveForm.assigned_employee}
                  onChange={(e) =>
                    setDriveForm({ ...driveForm, assigned_employee: e.target.value })
                  }
                  className="input-field"
                />
                <button className="w-full rgb-gradient-btn py-2.5 rounded-xl text-white font-semibold text-xs min-h-[44px]">
                  Schedule Test Drive
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  )
}