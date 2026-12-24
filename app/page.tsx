'use client'
import { useEffect, useState, useCallback } from 'react'
import Topbar from '@/components/Topbar'
import Link from 'next/link'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuth } from '@/components/AuthProvider'
import { formatINRShort } from '@/lib/format'
import { RevenueLineChart, StockDonut } from '@/components/Charts'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const { displayName } = useAuth()
  const [stats, setStats] = useState({
    available: 0, sold: 0, reserved: 0, totalVehicles: 0,
    totalCustomerLeads: 0, totalSellerLeads: 0, dueToday: 0,
    totalTestDrives: 0, pendingTestDrives: 0, watchlistCount: 0,
    inventoryValue: 0, totalSalesValue: 0, totalPurchaseValue: 0,
  })
  const [recent, setRecent] = useState<any[]>([])
  const [topModels, setTopModels] = useState<any[]>([])

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return
    const today = new Date().toISOString().slice(0, 10)
    const [
      { data: vehicles },
      { data: cLeads },
      { data: sLeads },
      { data: drives },
      { data: watch },
      { data: sales },
    ] = await Promise.all([
      supabase.from('vehicles').select('*').order('created_at', { ascending: false }),
      supabase.from('customer_leads').select('*'),
      supabase.from('seller_leads').select('*'),
      supabase.from('test_drives').select('*'),
      supabase.from('watchlist').select('*'),
      supabase.from('sales').select('*'),
    ])

    const vList = vehicles || []
    const available = vList.filter((v: any) => v.status === 'Available').length
    const sold = vList.filter((v: any) => v.status === 'Sold').length
    const reserved = vList.filter((v: { status: string }) => v.status === 'Reserved').length
    const inventoryValue = vList.filter((v: { status: string }) => v.status === 'Available').reduce((s: number, v: { price: any }) => s + Number(v.price || 0), 0)
    const totalPurchaseValue = vList.reduce((s: number, v: { purchase_price: any }) => s + Number(v.purchase_price || 0), 0)
    const totalSalesValue = (sales || []).reduce((s: number, x: { selling_price: any }) => s + Number(x.selling_price || 0), 0)
    const dueToday = (cLeads || []).filter((l: { follow_up_date: string; status: string }) => l.follow_up_date === today && l.status !== 'Converted' && l.status !== 'Lost').length

    setStats({
      available, sold, reserved, totalVehicles: vList.length,
      totalCustomerLeads: (cLeads || []).length,
      totalSellerLeads: (sLeads || []).length,
      dueToday,
      totalTestDrives: (drives || []).length,
      pendingTestDrives: (drives || []).filter((d: { status: string }) => d.status === 'Scheduled').length,
      watchlistCount: (watch || []).length,
      inventoryValue, totalSalesValue, totalPurchaseValue,
    })
    setRecent(vList.slice(0, 5))

    // Top models by revenue from sold/sales or asking price
    const modelMap: Record<string, number> = {}
    vList.forEach((v: { make: any; model: any; price: any }) => {
      const key = `${v.make} ${v.model}`.trim()
      modelMap[key] = (modelMap[key] || 0) + Number(v.price || 0)
    })
    const top = Object.entries(modelMap)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
    setTopModels(top)
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <>
      <Topbar title="Dashboard" />
      <main className="p-4 md:p-6 space-y-6 max-w-7xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Good evening, <span className="rgb-text">{displayName}</span></h1>
          <p className="text-slate-400 text-sm">Here is your Classic Cars Belagavi dealership today</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link href="/inventory" className="glass-card rounded-2xl p-4"><p className="text-sm font-bold text-white">+ Add Vehicle</p><p className="text-xs text-slate-400 mt-1">List a new car</p></Link>
          <Link href="/inventory" className="glass-card rounded-2xl p-4"><p className="text-sm font-bold text-white">View Inventory</p><p className="text-xs text-slate-400 mt-1">{stats.available} available now</p></Link>
          <Link href="/crm" className="glass-card rounded-2xl p-4"><p className="text-sm font-bold text-white">Manage Leads</p><p className="text-xs text-slate-400 mt-1">{stats.dueToday} follow-ups today</p></Link>
          <Link href="/buying" className="glass-card rounded-2xl p-4"><p className="text-sm font-bold text-white">Buying</p><p className="text-xs text-slate-400 mt-1">{stats.totalSellerLeads} seller leads</p></Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-4"><p className="text-[11px] text-slate-400 uppercase">Total Sales</p><p className="text-2xl font-extrabold text-green-400 mt-1">{formatINRShort(stats.totalSalesValue)}</p><p className="text-xs text-slate-500">{stats.sold} vehicles sold</p></div>
          <div className="glass-card rounded-2xl p-4"><p className="text-[11px] text-slate-400 uppercase">Inventory Value</p><p className="text-2xl font-extrabold text-blue-400 mt-1">{formatINRShort(stats.inventoryValue)}</p><p className="text-xs text-slate-500">{stats.available} available</p></div>
          <div className="glass-card rounded-2xl p-4"><p className="text-[11px] text-slate-400 uppercase">Purchase Value</p><p className="text-2xl font-extrabold text-white mt-1">{formatINRShort(stats.totalPurchaseValue)}</p><p className="text-xs text-slate-500">Total acquired cost</p></div>
          <div className="glass-card rounded-2xl p-4"><p className="text-[11px] text-slate-400 uppercase">Total Leads</p><p className="text-2xl font-extrabold text-white mt-1">{stats.totalCustomerLeads + stats.totalSellerLeads}</p><p className="text-xs text-slate-500">{stats.totalCustomerLeads} buyers · {stats.totalSellerLeads} sellers</p></div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white">Opportunity Radar</h3>
            <span className="text-xs text-blue-400">Live from database</span>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-black/30 p-3 rounded-xl"><p className="text-xs text-slate-400">STOCK READY TO SELL</p><p className="text-xl font-bold mt-1 text-white">{formatINRShort(stats.inventoryValue)}</p><p className="text-xs text-slate-500">{stats.available} cars available</p></div>
            <div className="bg-black/30 p-3 rounded-xl"><p className="text-xs text-slate-400">RESERVED / SOLD</p><p className="text-xl font-bold mt-1 text-white">{stats.reserved} / {stats.sold}</p><p className="text-xs text-slate-500">Total {stats.totalVehicles} vehicles</p></div>
            <div className="bg-black/30 p-3 rounded-xl"><p className="text-xs text-slate-400">TEST DRIVES & WATCHLIST</p><p className="text-xl font-bold mt-1 text-cyan-400">{stats.pendingTestDrives} pending · {stats.watchlistCount} watch</p><p className="text-xs text-slate-500">Today&apos;s follow-ups: {stats.dueToday}</p></div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-4">
            <h3 className="text-sm font-bold mb-2 text-white">Revenue, last 12 months</h3>
            <RevenueLineChart />
          </div>
          <div className="glass-card rounded-2xl p-4">
            <h3 className="text-sm font-bold mb-2 text-white">Stock breakdown</h3>
            <StockDonut />
            <div className="flex justify-center gap-4 text-xs text-slate-400 mt-2">
              <span className="text-blue-400">● Available: {stats.available}</span>
              <span className="text-green-400">● Sold: {stats.sold}</span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-4">
            <h3 className="text-sm font-bold mb-3 text-white">Top models by value</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topModels} layout="vertical">
                <XAxis type="number" stroke="#666" fontSize={10} />
                <YAxis dataKey="name" type="category" stroke="#666" fontSize={10} width={100} />
                <Tooltip contentStyle={{ background: '#101828', border: '1px solid #333' }} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <h3 className="text-sm font-bold mb-3 text-white">Recently added</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[400px]">
                <thead className="text-slate-400 uppercase">
                  <tr><th className="text-left py-2">Vehicle</th><th className="text-left">Reg</th><th className="text-left">Price</th><th className="text-left">Status</th></tr>
                </thead>
                <tbody>
                  {recent.map((v) => (
                    <tr key={v.id} className="border-t border-white/5">
                      <td className="py-2 font-medium text-white">{v.year} {v.make} {v.model}</td>
                      <td className="text-slate-400">{v.reg_no || '-'}</td>
                      <td className="text-blue-400">{formatINRShort(v.price)}</td>
                      <td><span className="text-green-400">{v.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}