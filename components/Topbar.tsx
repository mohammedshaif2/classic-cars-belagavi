'use client'
import { useState, useRef, useEffect } from 'react'
import { Search, ShieldCheck, LogOut, Mail, User, X } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'

export default function Topbar({ title }: { title: string }) {
  const { profile, displayName, signOut } = useAuth()
  const [openProfile, setOpenProfile] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpenProfile(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const initials = (profile?.full_name || profile?.email || 'U')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="h-14 border-b border-white/10 bg-[#0B1220]/85 backdrop-blur-xl px-4 flex items-center justify-between print:hidden sticky top-0 z-40">
      <div>
        <h2 className="text-sm font-bold text-white">{title}</h2>
        <p className="text-[10px] uppercase tracking-wider text-blue-400">
          Classic cars Belagavi · STAFF
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-400">
          <Search size={14} />
          <span>Search</span>
          <kbd className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded">Ctrl K</kbd>
        </div>

        {profile?.role && (
          <span className="text-[11px] bg-blue-500/15 text-blue-300 border border-blue-500/30 px-2 py-1 rounded-lg flex items-center gap-1 uppercase">
            <ShieldCheck size={12} /> {profile.role}
          </span>
        )}

        {/* Profile button — Bell removed */}
        <div className="relative" ref={boxRef}>
          <button
            onClick={() => setOpenProfile((v) => !v)}
            title="Account details"
            className="w-9 h-9 rounded-xl rgb-gradient-btn text-white flex items-center justify-center text-xs font-bold shadow-md"
          >
            {initials}
          </button>

          {openProfile && (
            <div className="absolute right-0 mt-2 w-72 glass-card rounded-2xl p-4 z-50 space-y-3 shadow-2xl">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl rgb-gradient-btn text-white flex items-center justify-center font-bold text-sm">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{displayName}</p>
                    <p className="text-[11px] text-blue-400 uppercase font-semibold">
                      {profile?.role || 'staff'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setOpenProfile(false)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="border-t border-white/10 pt-3 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <User size={14} className="text-slate-500 shrink-0" />
                  <span className="text-slate-500">Name:</span>
                  <span className="font-medium text-white truncate">{displayName}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Mail size={14} className="text-slate-500 shrink-0" />
                  <span className="text-slate-500">Email:</span>
                  <span className="font-medium text-white truncate">{profile?.email || '-'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <ShieldCheck size={14} className="text-slate-500 shrink-0" />
                  <span className="text-slate-500">Role:</span>
                  <span className="font-medium text-blue-300 uppercase">{profile?.role || 'staff'}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setOpenProfile(false)
                  signOut()
                }}
                className="w-full bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-semibold py-2 rounded-xl flex items-center justify-center gap-1.5 transition"
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}