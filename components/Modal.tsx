'use client'

export default function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  if (!open) return null

  return (
    <div className="modal-overlay fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end md:items-center justify-center md:p-4">
      <div className="modal-panel glass-card w-full md:max-w-md max-h-[92dvh] md:max-h-[90vh] overflow-y-auto rounded-t-2xl md:rounded-2xl p-4 md:p-5">
        <div className="flex items-center justify-between mb-4 sticky top-0 bg-[#101828]/90 backdrop-blur pb-2 z-10">
          <h3 className="font-bold text-white">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 min-h-[40px] min-w-[40px] rounded-lg hover:bg-white/5 transition"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}