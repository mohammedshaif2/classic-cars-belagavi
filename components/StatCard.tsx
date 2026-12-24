export default function StatCard({ label, value, sub, green = false }: { label: string; value: string; sub?: string; green?: boolean }) {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
      <p className="text-[11px] uppercase tracking-wide text-zinc-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${green ? 'text-green-400' : 'text-white'}`}>{value}</p>
      {sub && <p className="text-xs text-zinc-500 mt-1">{sub}</p>}
    </div>
  )
}