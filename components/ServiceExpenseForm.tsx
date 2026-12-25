'use client'
import { useEffect, useState } from 'react'
import { Wrench, FileText } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export default function ServiceExpenseForm({
  vehicleId,
  vehicleTitle,
  vehicleReg,
  defaultOdometer,
  defaultTab = 'service',
  onSaved,
}: {
  vehicleId: string
  vehicleTitle: string
  vehicleReg?: string
  defaultOdometer?: number
  defaultTab?: 'service' | 'expense'
  onSaved?: () => void
}) {
  const [tab, setTab] = useState<'service' | 'expense'>(defaultTab)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Service fields
  const [details, setDetails] = useState('')
  const [cost, setCost] = useState('')
  const [status, setStatus] = useState('Completed')
  const [date, setDate] = useState('')
  const [odometer, setOdometer] = useState(String(defaultOdometer || ''))
  const [workshop, setWorkshop] = useState('')
  const [notes, setNotes] = useState('')

  // Expense fields
  const [category, setCategory] = useState('Transport')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseDate, setExpenseDate] = useState('')
  const [expenseNote, setExpenseNote] = useState('')

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    setDate(today)
    setExpenseDate(today)
  }, [])

  const categories = [
    'Transport',
    'RTO / paperwork',
    'Detailing',
    'Parts',
    'Insurance',
    'Commission',
    'Other',
  ]

  async function handleService(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!details.trim()) return setError('Please enter what was done.')
    if (!cost || Number(cost) <= 0) return setError('Enter a valid cost.')

    setSaving(true)
    try {
      const payload = {
        vehicle_id: vehicleId,
        type: 'service',
        category: 'Service',
        details: details.trim(),
        workshop: workshop.trim() || null,
        amount: Number(cost),
        date,
        odometer: odometer ? Number(odometer) : null,
        status,
        note: notes.trim() || null,
      }
      if (isSupabaseConfigured) {
        const { error: err } = await supabase.from('expenses').insert(payload)
        if (err) throw err
      }
      onSaved?.()
    } catch (err: any) {
      setError(err.message || 'Failed to log service')
    } finally {
      setSaving(false)
    }
  }

  async function handleExpense(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!expenseAmount || Number(expenseAmount) <= 0) {
      return setError('Enter a valid amount.')
    }

    setSaving(true)
    try {
      const payload = {
        vehicle_id: vehicleId,
        type: 'expense',
        category,
        details: expenseNote.trim() || category,
        workshop: null,
        amount: Number(expenseAmount),
        date: expenseDate,
        odometer: null,
        status: 'Completed',
        note: expenseNote.trim() || null,
      }
      if (isSupabaseConfigured) {
        const { error: err } = await supabase.from('expenses').insert(payload)
        if (err) throw err
      }
      onSaved?.()
    } catch (err: any) {
      setError(err.message || 'Failed to log expense')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 text-sm">
      <div>
        <h4 className="font-bold text-white text-sm">Log work or spend</h4>
        <p className="text-[11px] text-slate-400 mt-0.5">
          {vehicleTitle}
          {vehicleReg ? ` · ${vehicleReg}` : ''}
        </p>
      </div>

      <div className="grid grid-cols-2 bg-black/40 p-1 rounded-xl border border-white/10">
        <button
          type="button"
          onClick={() => {
            setTab('service')
            setError('')
          }}
          className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
            tab === 'service' ? 'bg-white/10 text-white' : 'text-slate-400'
          }`}
        >
          <Wrench size={13} /> Service
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('expense')
            setError('')
          }}
          className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
            tab === 'expense' ? 'bg-white/10 text-white' : 'text-slate-400'
          }`}
        >
          <FileText size={13} /> Expense
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-950/40 border border-red-500/30 p-2 rounded-lg">
          {error}
        </p>
      )}

      {tab === 'service' ? (
        <form onSubmit={handleService} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400">What was done *</label>
            <input
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g. Oil change, brake pads, denting"
              className="input-field mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">Cost *</label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-2.5 text-slate-500 text-xs">₹</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="input-field pl-7"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-400">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="input-field mt-1"
              >
                <option>Completed</option>
                <option>Pending</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Odometer (km)</label>
              <input
                type="number"
                inputMode="numeric"
                value={odometer}
                onChange={(e) => setOdometer(e.target.value)}
                placeholder="59000"
                className="input-field mt-1"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400">Workshop</label>
            <input
              value={workshop}
              onChange={(e) => setWorkshop(e.target.value)}
              placeholder="Who did the work"
              className="input-field mt-1"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Parts replaced, advice for next time"
              className="input-field mt-1"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rgb-gradient-btn text-white py-2.5 rounded-xl font-semibold text-xs min-h-[44px]"
          >
            {saving ? 'Saving...' : 'Log service'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleExpense} className="space-y-3">
          <div>
            <label className="text-xs text-slate-400">Category</label>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {categories.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                    category === c
                      ? 'bg-blue-600/25 border-blue-500 text-blue-300'
                      : 'border-white/10 text-slate-400 hover:border-white/25'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">Amount *</label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-2.5 text-slate-500 text-xs">₹</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  className="input-field pl-7"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-400">Date</label>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="input-field mt-1"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400">Note</label>
            <input
              value={expenseNote}
              onChange={(e) => setExpenseNote(e.target.value)}
              placeholder="Optional, e.g. towing from Pune"
              className="input-field mt-1"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rgb-gradient-btn text-white py-2.5 rounded-xl font-semibold text-xs min-h-[44px]"
          >
            {saving ? 'Saving...' : 'Log expense'}
          </button>
        </form>
      )}
    </div>
  )
}