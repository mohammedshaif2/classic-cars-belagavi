'use client'
import Topbar from '@/components/Topbar'

export default function ReportsPage() {
  const ranges = ['Last week', 'Last month', 'This month', 'Last 3 months', 'Pick dates']

  return (
    <>
      <Topbar title="Reports" />
      <main className="p-4 md:p-6 space-y-5 max-w-5xl">
        <div className="flex flex-wrap justify-between items-center gap-3 print:hidden">
          <div>
            <h1 className="text-2xl font-bold">Reports</h1>
            <p className="text-zinc-500 text-sm">Your sales report. Read it here, or download the PDF to send on WhatsApp.</p>
          </div>
          <button onClick={() => window.print()} className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-4 py-2.5 rounded-lg">⬇ Download PDF</button>
        </div>

        <div className="flex gap-2 print:hidden">
          {ranges.map((r, i) => (
            <button key={r} className={`text-xs px-3 py-2 rounded-lg ${i === 3 ? 'bg-blue-600 text-white' : 'bg-zinc-950 border border-zinc-800 text-zinc-400'}`}>{r}</button>
          ))}
        </div>

        <div className="bg-white text-zinc-900 rounded-xl p-8 md:p-12 space-y-10 shadow-xl">
          <div className="space-y-8">
            <div>
              <p className="text-xs font-semibold text-blue-600">Sales report</p>
              <h2 className="text-3xl font-bold mt-1">Classic cars Belagavi</h2>
              <p className="text-zinc-500 text-sm mt-1">September to November 2026</p>
            </div>

            <div className="border-t border-zinc-300 pt-4 flex justify-between text-xs">
              <div className="flex gap-8">
                <div><p className="text-zinc-500">Cars sold</p><p className="text-lg font-bold">0</p></div>
                <div><p className="text-zinc-500">Sale value</p><p className="text-lg font-bold">₹0</p></div>
                <div><p className="text-zinc-500">Cars in stock</p><p className="text-lg font-bold">29</p></div>
              </div>
              <div className="space-y-1 text-zinc-600">
                <p className="font-semibold text-zinc-800">Inside this report</p>
                <p>01 &nbsp; At a glance</p>
                <p>02 &nbsp; Stock today</p>
                <p>03 &nbsp; What to do next</p>
                <p>A &nbsp;&nbsp; Full stock list</p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 py-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-20 bg-zinc-100 rounded flex items-center justify-center text-[10px] text-zinc-400">Car {i + 1}</div>
              ))}
            </div>

            <div className="flex justify-between text-[11px] text-zinc-500 border-t border-zinc-200 pt-3">
              <span>The cars in stock today.</span>
              <span>Prepared by <strong>MotorIQ</strong> on 22 December 2026</span>
            </div>
          </div>

          <div className="border-t-2 border-zinc-200 pt-8 space-y-4">
            <div className="flex justify-between text-[11px] text-zinc-500">
              <span>Classic cars Belagavi · Sales report, September to November 2026</span>
              <span>At a glance</span>
            </div>
            <p className="text-xs font-bold text-blue-600">01</p>
            <h3 className="text-2xl font-bold">At a glance</h3>
            <p className="text-sm text-zinc-600">No cars were sold in these three months.</p>
            <div className="grid grid-cols-4 gap-4 border-t border-zinc-300 pt-4 text-xs">
              <div><p className="text-zinc-500">Cars sold</p><p className="text-xl font-bold">0</p></div>
              <div><p className="text-zinc-500">Sale value</p><p className="text-xl font-bold">₹0</p></div>
              <div><p className="text-zinc-500">Cars in stock</p><p className="text-xl font-bold">29</p><p className="text-[10px] text-zinc-400">Asking ₹1.51 Cr</p></div>
              <div><p className="text-zinc-500">Waiting over 60 days</p><p className="text-xl font-bold">0</p></div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}