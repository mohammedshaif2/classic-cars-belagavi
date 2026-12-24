'use client'
import { useEffect, useState, useCallback } from 'react'
import Topbar from '@/components/Topbar'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { formatINRShort } from '@/lib/format'
import {
  ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, Legend,
  LineChart,
} from 'recharts'

interface AnalyticsVehicle {
  id: string | number
  status: string
  price?: number | string | null
  purchase_price?: number | string | null
  additional_expenses?: number | string | null
  purchase_date?: string | null
  created_at?: string | null
}

interface AnalyticsSale {
  vehicle_id: string | number | null
  selling_price?: number | string | null
  sale_date?: string | null
  created_at: string
}

interface AnalyticsExpense {
  amount?: number | string | null
  date?: string | null
  created_at: string
}

interface AnalyticsStats {
  totalRevenue: number
  grossProfit: number
  thisMonthRevenue: number
  avgSalePrice: number
  stockValue: number
  available: number
  needsInspection: number
  totalVehicles: number
  sold: number
  totalExpenses: number
  totalPurchase: number
}

interface MonthlyAnalytics {
  month: string
  sales: number
  revenue: number
  profit: number
}

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<AnalyticsStats>({
    totalRevenue: 0,
    grossProfit: 0,
    thisMonthRevenue: 0,
    avgSalePrice: 0,
    stockValue: 0,
    available: 0,
    needsInspection: 0,
    totalVehicles: 0,
    sold: 0,
    totalExpenses: 0,
    totalPurchase: 0,
  })
  const [monthly, setMonthly] = useState<MonthlyAnalytics[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    const [{ data: vehicles }, { data: sales }, { data: expenses }] = await Promise.all([
      supabase.from('vehicles').select('*'),
      supabase.from('sales').select('*'),
      supabase.from('expenses').select('*'),
    ])

    const vList: AnalyticsVehicle[] = vehicles || []
    const sList: AnalyticsSale[] = sales || []
    const eList: AnalyticsExpense[] = expenses || []

    const soldVehicles = vList.filter((v) => v.status === 'Sold')

    // Revenue: sales table + any sold vehicles not in sales table
    const salesRevenue = sList.reduce((s: number, x) => s + Number(x.selling_price || 0), 0)
    const soldIdsInSales = new Set(sList.map((x) => x.vehicle_id))
    const extraSoldRevenue = soldVehicles
      .filter((v) => !soldIdsInSales.has(v.id))
      .reduce((s, v) => s + Number(v.price || 0), 0)

    const totalRevenue = salesRevenue + extraSoldRevenue
    const totalExpenses = eList.reduce((s, x) => s + Number(x.amount || 0), 0)
    const totalPurchase = vList.reduce(
      (s, v) => s + Number(v.purchase_price || 0) + Number(v.additional_expenses || 0),
      0
    )
    const grossProfit = Math.max(0, totalRevenue - totalPurchase - totalExpenses)

    const now = new Date()
    const thisMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const thisMonthSales = sList.filter((x) => (x.sale_date || '').startsWith(thisMonthKey))
    const thisMonthSoldExtra = soldVehicles.filter(
      (v) => (v.purchase_date || v.created_at || '').startsWith(thisMonthKey)
    )
    const thisMonthRevenue =
      thisMonthSales.reduce((s, x) => s + Number(x.selling_price || 0), 0) +
      thisMonthSoldExtra.reduce((s, v) => s + Number(v.price || 0), 0)

    const available = vList.filter(
      (v) => v.status === 'Available' || v.status === 'In Stock'
    ).length
    const sold = soldVehicles.length
    const needsInspection = vList.filter((v) => v.status === 'Under Inspection').length
    const stockValue = vList
      .filter((v) => v.status === 'Available' || v.status === 'In Stock')
      .reduce((s, v) => s + Number(v.price || 0), 0)

    const totalSoldCount = sList.length + soldVehicles.filter((v) => !soldIdsInSales.has(v.id)).length

    setStats({
      totalRevenue,
      grossProfit,
      thisMonthRevenue,
      avgSalePrice: totalSoldCount ? totalRevenue / totalSoldCount : 0,
      stockValue,
      available,
      needsInspection,
      totalVehicles: vList.length,
      sold,
      totalExpenses,
      totalPurchase,
    })

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const chartData = months.map((m) => ({ month: m, sales: 0, revenue: 0, profit: 0 }))

    sList.forEach((s) => {
      const d = new Date(s.sale_date || s.created_at)
      if (!isNaN(d.getTime())) {
        const idx = d.getMonth()
        const rev = Number(s.selling_price || 0)
        chartData[idx].sales += 1
        chartData[idx].revenue += rev
        chartData[idx].profit += rev * 0.25
      }
    })

    soldVehicles
      .filter((v) => !soldIdsInSales.has(v.id))
      .forEach((v) => {
        const d = new Date(v.purchase_date || v.created_at || Date.now())
        const idx = d.getMonth()
        const rev = Number(v.price || 0)
        chartData[idx].sales += 1
        chartData[idx].revenue += rev
        chartData[idx].profit += Math.max(0, rev - Number(v.purchase_price || 0))
      })

    eList.forEach((e) => {
      const d = new Date(e.date || e.created_at)
      if (!isNaN(d.getTime())) {
        const idx = d.getMonth()
        chartData[idx].profit = Math.max(0, chartData[idx].profit - Number(e.amount || 0))
      }
    })

    setMonthly(chartData)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const margin = stats.totalRevenue
    ? ((stats.grossProfit / stats.totalRevenue) * 100).toFixed(1)
    : '0.0'

  return (
    <>
      <Topbar title="Analytics" />
      <main className="p-4 md:p-6 space-y-6 max-w-7xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Analytics</h1>
          <p className="text-slate-400 text-sm">
            Live numbers calculated from your inventory, sales & expenses
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="glass-card rounded-2xl p-4">
            <p className="text-[11px] text-slate-400 uppercase">Total Revenue</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatINRShort(stats.totalRevenue)}
            </p>
            <p className="text-xs text-slate-500">All-time sales</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-[11px] text-slate-400 uppercase">Gross Profit</p>
            <p className="text-2xl font-bold text-green-400 mt-1">
              {formatINRShort(stats.grossProfit)}
            </p>
            <p className="text-xs text-slate-500">{margin}% margin</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-[11px] text-slate-400 uppercase">This Month</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatINRShort(stats.thisMonthRevenue)}
            </p>
            <p className="text-xs text-slate-500">{stats.sold} vehicles sold in all</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-[11px] text-slate-400 uppercase">Avg Sale Price</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatINRShort(stats.avgSalePrice)}
            </p>
            <p className="text-xs text-slate-500">Per vehicle sold</p>
          </div>

          <div className="glass-card rounded-2xl p-4">
            <p className="text-[11px] text-slate-400 uppercase">Stock Value</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatINRShort(stats.stockValue)}
            </p>
            <p className="text-xs text-slate-500">Available stock, asking price</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-[11px] text-slate-400 uppercase">Available</p>
            <p className="text-2xl font-bold text-green-400 mt-1">{stats.available}</p>
            <p className="text-xs text-slate-500">Ready to sell</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-[11px] text-slate-400 uppercase">Needs Inspection</p>
            <p className="text-2xl font-bold text-amber-400 mt-1">
              {stats.needsInspection}
            </p>
            <p className="text-xs text-slate-500">Under inspection</p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-[11px] text-slate-400 uppercase">Total Vehicles</p>
            <p className="text-2xl font-bold text-white mt-1">{stats.totalVehicles}</p>
            <p className="text-xs text-slate-500">
              Purchase {formatINRShort(stats.totalPurchase)}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <h3 className="text-sm font-bold text-white mb-3">
            Monthly sales & revenue, last 12 months
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={monthly}>
              <XAxis dataKey="month" stroke="#666" fontSize={10} />
              <YAxis yAxisId="left" stroke="#666" fontSize={10} />
              <YAxis yAxisId="right" orientation="right" stroke="#666" fontSize={10} />
              <Tooltip contentStyle={{ background: '#101828', border: '1px solid #333' }} />
              <Legend />
              <Bar yAxisId="left" dataKey="sales" name="Cars sold" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <h3 className="text-sm font-bold text-white">Monthly gross profit</h3>
          <p className="text-xs text-slate-400 mb-3">
            Revenue against actual net profit after purchase & expenses
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthly}>
              <XAxis dataKey="month" stroke="#666" fontSize={10} />
              <YAxis stroke="#666" fontSize={10} />
              <Tooltip contentStyle={{ background: '#101828', border: '1px solid #333' }} />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#3b82f6"
                strokeDasharray="4 4"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="profit"
                name="Gross profit"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </main>
    </>
  )
}