'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutGrid, Car, Wrench, Users, BarChart3, Camera,
  ShoppingCart, LogOut
} from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'

const links = [
  { href: '/', icon: LayoutGrid, label: 'Home' },
  { href: '/inventory', icon: Car, label: 'Stock' },
  { href: '/buying', icon: ShoppingCart, label: 'Buying' },
  { href: '/crm', icon: Users, label: 'CRM' },
  { href: '/maintenance', icon: Wrench, label: 'Service' },
  { href: '/analytics', icon: BarChart3, label: 'Stats' },
  { href: '/catalogue', icon: Camera, label: 'Showroom' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { signOut } = useAuth()
  if (pathname === '/login') return null

  return (
    <>
      <aside className="hidden md:flex w-[68px] flex-col items-center justify-between py-4 bg-[#0B1220]/85 backdrop-blur-xl border-r border-white/10 shrink-0 print:hidden">
        <div className="flex flex-col items-center gap-3.5">
          <Link
            href="/"
            className="w-10 h-10 rounded-xl rgb-gradient-btn text-white flex items-center justify-center font-extrabold text-xs shadow-lg"
          >
            CC
          </Link>

          {links.map((l) => {
            const active = pathname === l.href
            return (
              <Link
                key={l.href}
                href={l.href}
                title={l.label}
                className={`nav-item w-10 h-10 ${active ? 'nav-item-active' : 'text-slate-400'}`}
              >
                <l.icon size={19} />
              </Link>
            )
          })}
        </div>

        <button
          onClick={signOut}
          title="Sign out"
          className="nav-item w-10 h-10 text-slate-400 hover:text-red-400"
        >
          <LogOut size={18} />
        </button>
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0B1220]/92 backdrop-blur-xl border-t border-white/10 flex justify-around py-2 z-50 mobile-safe-bottom print:hidden">
        {links.slice(0, 6).map((l) => {
          const active = pathname === l.href
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-col items-center gap-0.5 text-[10px] min-w-[48px] py-1.5 rounded-xl transition-all ${
                active
                  ? 'text-white bg-gradient-to-br from-blue-600/30 via-purple-600/25 to-cyan-500/25 border border-blue-500/30'
                  : 'text-slate-400'
              }`}
            >
              <l.icon size={18} />
              {l.label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}