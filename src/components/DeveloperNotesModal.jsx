import { useEffect } from 'react'
import { Star, X } from 'lucide-react'

export default function DeveloperNotesModal({ isOpen, onClose, data }) {
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen || !data) return null

  const notes = Array.isArray(data.notes) ? data.notes : []

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dev-notes-title"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141416] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 border border-zinc-700 text-yellow-400">
              <Star size={16} className="text-yellow-400 fill-yellow-400" />
            </div>
            <div>
              <h2 id="dev-notes-title" className="text-base sm:text-lg font-bold text-white tracking-tight">
                {data.title || "Developer's Notes"}
              </h2>
              {data.lastUpdated && (
                <p className="text-xs text-zinc-400">Updated: {data.lastUpdated}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors focus:outline-none"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Notes List */}
        <div className="overflow-y-auto space-y-3.5 pr-1 flex-1 text-sm">
          {notes.length === 0 ? (
            <p className="text-zinc-400 py-4 text-center">No notes available right now.</p>
          ) : (
            notes.map((item, idx) => {
              // If note is a plain string
              if (typeof item === 'string') {
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/[0.06] bg-zinc-900/60 p-3.5 text-zinc-300 leading-relaxed"
                  >
                    {item}
                  </div>
                )
              }

              // If note is an object
              return (
                <div
                  key={item.id || idx}
                  className="rounded-xl sm:rounded-2xl border border-white/[0.06] bg-zinc-900/60 p-3.5 sm:p-4 space-y-1.5 transition-colors hover:border-white/[0.12]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <h3 className="font-semibold text-white text-sm sm:text-base">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[11px]">
                      {item.tag && (
                        <span className="rounded-full bg-zinc-800 border border-zinc-700 px-2 py-0.5 font-medium text-zinc-300">
                          {item.tag}
                        </span>
                      )}
                      {item.date && (
                        <span className="text-zinc-500 font-mono">
                          {item.date}
                        </span>
                      )}
                    </div>
                  </div>
                  {item.content && (
                    <p className="text-xs sm:text-sm text-zinc-300/90 leading-relaxed">
                      {item.content}
                    </p>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-white/[0.08] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-1.5 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
