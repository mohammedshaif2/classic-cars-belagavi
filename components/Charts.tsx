'use client'
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ComposedChart, Legend } from 'recharts'

const monthly = [
  { month: 'Jan', sales: 0, revenue: 0 }, { month: 'Feb', sales: 0, revenue: 0 },
  { month: 'Mar', sales: 0, revenue: 0 }, { month: 'Apr', sales: 0, revenue: 0 },
  { month: 'May', sales: 0, revenue: 0 }, { month: 'Jun', sales: 0, revenue: 0 },
  { month: 'Jul', sales: 0, revenue: 0 }, { month: 'Aug', sales: 0, revenue: 0 },
  { month: 'Sep', sales: 0, revenue: 0 }, { month: 'Oct', sales: 0, revenue: 0 },
  { month: 'Nov', sales: 0, revenue: 0 }, { month: 'Dec', sales: 4, revenue: 1930000 },
]

export function RevenueLineChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={monthly}>
        <XAxis dataKey="month" stroke="#666" fontSize={10} />
        <YAxis stroke="#666" fontSize={10} />
        <Tooltip contentStyle={{ background: '#111', border: '1px solid #333' }} />
        <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function SalesDualChart() {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <ComposedChart data={monthly}>
        <XAxis dataKey="month" stroke="#666" fontSize={10} />
        <YAxis yAxisId="left" stroke="#666" fontSize={10} />
        <YAxis yAxisId="right" orientation="right" stroke="#666" fontSize={10} />
        <Tooltip contentStyle={{ background: '#111', border: '1px solid #333' }} />
        <Legend />
        <Bar yAxisId="left" dataKey="sales" name="Cars sold" fill="#2563eb" radius={[4, 4, 0, 0]} />
        <Line yAxisId="right" type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function ProfitChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={monthly}>
        <XAxis dataKey="month" stroke="#666" fontSize={10} />
        <YAxis stroke="#666" fontSize={10} />
        <Tooltip contentStyle={{ background: '#111', border: '1px solid #333' }} />
        <Legend />
        <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#3b82f6" strokeDasharray="4 4" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="sales" name="Gross profit" stroke="#10b981" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function StockDonut() {
  const data = [
    { name: 'Available', value: 29, color: '#2563eb' },
    { name: 'Sold', value: 4, color: '#10b981' },
  ]
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} dataKey="value" innerRadius={55} outerRadius={80}>
          {data.map((d, i) => <Cell key={i} fill={d.color} />)}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  )
}