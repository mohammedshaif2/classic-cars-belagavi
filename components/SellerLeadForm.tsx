'use client'
import { useState } from 'react'
import { parsePriceInput } from '@/lib/format'

export default function SellerLeadForm({ onClose }: { onClose: () => void }) {
  const [make, setMake] = useState('Honda')
  const [model, setModel] = useState('City')
  const [year, setYear] = useState('2021')
  const [km, setKm] = useState('')
  const [sellerName, setSellerName] = useState('')
  const [phone, setPhone] = useState('')
  const [wants, setWants] = useState('')
  const [alsoBuy, setAlsoBuy] = useState(false)

  return (
    <form onSubmit={(e) => { e.preventDefault(); onClose() }} className="space-y-3 text-sm">
      <div className="grid grid-cols-2 gap-2">
        <select value={make} onChange={e => setMake(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white">
          <option>Honda</option><option>Maruti</option><option>Hyundai</option><option>Tata</option><option>Renault</option>
        </select>
        <select value={model} onChange={e => setModel(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white">
          <option>City</option><option>Brezza</option><option>i20</option><option>Punch</option><option>Kiger</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input value={year} onChange={e => setYear(e.target.value)} placeholder="Year" className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
        <input type="number" inputMode="numeric" value={km} onChange={e => setKm(e.target.value)} placeholder="KM driven" className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input required value={sellerName} onChange={e => setSellerName(e.target.value)} placeholder="Seller name" className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
        <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone" className="bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
      </div>
      <div>
        <input value={wants} onChange={e => setWants(e.target.value)} placeholder="Seller wants (750000 or 7.5L)" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-white" />
        <p className="text-[11px] text-zinc-500 mt-1">Type 750000 or 7.5L (parsed: ₹{parsePriceInput(wants).toLocaleString('en-IN')})</p>
      </div>
      <label className="flex items-center gap-2 text-xs text-zinc-300">
        <input type="checkbox" checked={alsoBuy} onChange={e => setAlsoBuy(e.target.checked)} />
        Also wants to buy a car from us
      </label>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300">Cancel</button>
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white">Create lead</button>
      </div>
    </form>
  )
}