import { useState, useMemo, useEffect, useRef } from 'react'
import {
  MapPin,
  Search,
  X,
  Layers
} from 'lucide-react'
import { ACADEMIC_BLOCK_FLOORS, getRoomFloor } from '../timetable/roomFloorMap'

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

// ── Complete Academic Block & Campus Venue Catalog ───────────────────────────
const ROOM_CATALOG = [
  // Classrooms (Lower Level -1 to 4th Floor)
  { id: 'CR-1', name: 'Classroom 1', category: 'CR', categoryLabel: 'Classroom', defaultFloor: 'Lower Level -1' },
  { id: 'CR-2', name: 'Classroom 2', category: 'CR', categoryLabel: 'Classroom', defaultFloor: 'Lower Level -1' },
  { id: 'CR-3', name: 'Classroom 3', category: 'CR', categoryLabel: 'Classroom', defaultFloor: 'Ground Floor' },
  { id: 'CR-4', name: 'Classroom 4', category: 'CR', categoryLabel: 'Classroom', defaultFloor: 'Ground Floor' },
  { id: 'CR-5', name: 'Classroom 5', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '1st Floor' },
  { id: 'CR-6', name: 'Classroom 6', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '1st Floor' },
  { id: 'CR-7', name: 'Classroom 7', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '1st Floor' },
  { id: 'CR-8', name: 'Classroom 8', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '1st Floor' },
  { id: 'CR-9', name: 'Classroom 9', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '1st Floor' },
  { id: 'CR-10', name: 'Classroom 10', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '1st Floor' },
  { id: 'CR-11', name: 'Classroom 11', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '2nd Floor' },
  { id: 'CR-12', name: 'Classroom 12', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '2nd Floor' },
  { id: 'CR-13', name: 'Classroom 13', category: 'CR', categoryLabel: 'Classroom', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'CR-14', name: 'Classroom 14', category: 'CR', categoryLabel: 'Classroom', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'CR-15', name: 'Classroom 15', category: 'CR', categoryLabel: 'Classroom', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'CR-16', name: 'Classroom 16', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '4th Floor' },
  { id: 'CR-17', name: 'Classroom 17', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '4th Floor' },
  { id: 'CR-18', name: 'Classroom 18', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '4th Floor' },
  { id: 'CR-19', name: 'Classroom 19', category: 'CR', categoryLabel: 'Classroom', defaultFloor: '4th Floor' },

  // Computer Labs (CL-1 to CL-12)
  { id: 'CL-1', name: 'Computer Lab 1', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '2nd Floor' },
  { id: 'CL-2', name: 'Computer Lab 2', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '2nd Floor' },
  { id: 'CL-3', name: 'Computer Lab 3', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '3rd Floor' },
  { id: 'CL-4', name: 'Computer Lab 4', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '3rd Floor' },
  { id: 'CL-5', name: 'Computer Lab 5', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '3rd Floor' },
  { id: 'CL-6', name: 'Computer Lab 6', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '3rd Floor' },
  { id: 'CL-7', name: 'Computer Lab 7', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: 'Ground Floor' },
  { id: 'CL-8', name: 'Computer Lab 8', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: 'Ground Floor' },
  { id: 'CL-9', name: 'Computer Lab 9', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '1st Floor' },
  { id: 'CL-10', name: 'Computer Lab 10', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '1st Floor' },
  { id: 'CL-11', name: 'Computer Lab 11', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '1st Floor' },
  { id: 'CL-12', name: 'Computer Lab 12', category: 'CL', categoryLabel: 'Computer Lab', defaultFloor: '3rd Floor' },

  // Tutorial Rooms (TR-1 to TR-9)
  { id: 'TR-1', name: 'Tutorial Room 1', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: '1st Floor' },
  { id: 'TR-2', name: 'Tutorial Room 2', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: '1st Floor' },
  { id: 'TR-3', name: 'Tutorial Room 3', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: '1st Floor' },
  { id: 'TR-4', name: 'Tutorial Room 4', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: '1st Floor' },
  { id: 'TR-5', name: 'Tutorial Room 5', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: '2nd Floor' },
  { id: 'TR-6', name: 'Tutorial Room 6', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: '2nd Floor' },
  { id: 'TR-7', name: 'Tutorial Room 7', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: '2nd Floor' },
  { id: 'TR-8', name: 'Tutorial Room 8', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'TR-9', name: 'Tutorial Room 9', category: 'TR', categoryLabel: 'Tutorial Room', defaultFloor: 'Ground Floor (Civil)' },

  // Lecture Theatres
  { id: 'LT-1', name: 'Lecture Theatre 1', category: 'LT', categoryLabel: 'Lecture Theatre', defaultFloor: 'Ground Floor' },
  { id: 'LT-2', name: 'Lecture Theatre 2', category: 'LT', categoryLabel: 'Lecture Theatre', defaultFloor: 'Ground Floor' },
  { id: 'LT-3', name: 'Lecture Theatre 3', category: 'LT', categoryLabel: 'Lecture Theatre', defaultFloor: '1st Floor' },

  // ECE Labs (ECL-1 to ECL-8)
  { id: 'ECL-1', name: 'ECE Lab 1', category: 'LAB', categoryLabel: 'Electronics Lab', defaultFloor: '1st Floor' },
  { id: 'ECL-2', name: 'ECE Lab 2', category: 'LAB', categoryLabel: 'Electronics Lab', defaultFloor: '2nd Floor' },
  { id: 'ECL-3', name: 'ECE Lab 3', category: 'LAB', categoryLabel: 'Electronics Lab', defaultFloor: '2nd Floor' },
  { id: 'ECL-4', name: 'ECE Lab 4', category: 'LAB', categoryLabel: 'Electronics Lab', defaultFloor: '2nd Floor' },
  { id: 'ECL-5', name: 'ECE Lab 5', category: 'LAB', categoryLabel: 'Electronics Lab', defaultFloor: '3rd Floor' },
  { id: 'ECL-6', name: 'ECE Lab 6', category: 'LAB', categoryLabel: 'Electronics Lab', defaultFloor: '3rd Floor' },
  { id: 'ECL-7', name: 'ECE Lab 7', category: 'LAB', categoryLabel: 'Electronics Lab', defaultFloor: '3rd Floor' },
  { id: 'ECL-8', name: 'ECE Lab 8', category: 'LAB', categoryLabel: 'Electronics Lab', defaultFloor: '3rd Floor' },

  // Physics Labs
  { id: 'PHLAB-1', name: 'Physics Lab 1', category: 'LAB', categoryLabel: 'Physics Lab', defaultFloor: '1st Floor' },
  { id: 'PHLAB-2', name: 'Physics Lab 2', category: 'LAB', categoryLabel: 'Physics Lab', defaultFloor: '3rd Floor' },

  // Specialized Labs & Engineering Facilities
  { id: 'GENOMELAB', name: 'Genome Research Lab', category: 'LAB', categoryLabel: 'Biotech Lab', defaultFloor: '2nd Floor' },
  { id: 'BIOCHEMLAB', name: 'Biochemistry Lab', category: 'LAB', categoryLabel: 'Biotech Lab', defaultFloor: '2nd Floor' },
  { id: 'BIL', name: 'Bioinformatics Lab', category: 'LAB', categoryLabel: 'Biotech Lab', defaultFloor: '2nd Floor' },
  { id: 'BPL', name: 'Bio Project Lab', category: 'LAB', categoryLabel: 'Biotech Lab', defaultFloor: '3rd Floor' },
  { id: 'MICROLAB', name: 'Microbiology Lab', category: 'LAB', categoryLabel: 'Biotech Lab', defaultFloor: '4th Floor' },
  { id: 'PTCLAB', name: 'Plant Tissue Culture Lab', category: 'LAB', categoryLabel: 'Biotech Lab', defaultFloor: '4th Floor' },
  { id: 'LANGULAB', name: 'Language & Comm. Lab', category: 'LAB', categoryLabel: 'Humanities Lab', defaultFloor: '3rd Floor' },
  { id: 'EMLAB', name: 'Engineering Mechanics Lab', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'CVD LAB', name: 'Chemical Vapor Deposition Lab', category: 'LAB', categoryLabel: 'Research Lab', defaultFloor: '3rd Floor' },
  { id: 'CHARACTERIZATION LAB', name: 'Characterization Lab', category: 'LAB', categoryLabel: 'Materials Lab', defaultFloor: '2nd Floor' },
  { id: 'MATERIAL SCIENCE LAB', name: 'Material Science Lab', category: 'LAB', categoryLabel: 'Materials Lab', defaultFloor: '3rd Floor' },
  { id: 'PROBIOTICS LAB', name: 'Probiotics Lab', category: 'LAB', categoryLabel: 'Biotech Lab', defaultFloor: '3rd Floor' },
  { id: 'CADLAB', name: 'CAD Engineering Lab', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'DRAWR', name: 'Engineering Drawing Hall', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'WORKLAB', name: 'Mechanical Workshop', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'HILAB', name: 'Highway Lab', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'CONCLAB', name: 'Concrete Tech Lab', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'SURVLAB', name: 'Surveying Lab', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'GEOLAB', name: 'Geology & Geotechnical Lab', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'ENVLAB', name: 'Environmental Engg Lab', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'FMLAB', name: 'Fluid Mechanics Lab', category: 'LAB', categoryLabel: 'Civil Lab', defaultFloor: 'Ground Floor (Civil)' },
  { id: 'ALAB-1', name: 'Apple Lab 1', category: 'LAB', categoryLabel: 'Apple Lab', defaultFloor: '3rd Floor' },
  { id: 'ALAB-2', name: 'Apple Lab 2', category: 'LAB', categoryLabel: 'Apple Lab', defaultFloor: '3rd Floor' },
  { id: 'UG-1', name: 'Forensic Science Lab 1', category: 'LAB', categoryLabel: 'Forensic Lab', defaultFloor: '4th Floor' },
  { id: 'UG-2', name: 'Forensic Science Lab 2', category: 'LAB', categoryLabel: 'Forensic Lab', defaultFloor: '4th Floor' },

  // Key Facilities
  { id: 'DLC', name: 'Digital Learning Centre (DLC)', category: 'FACILITY', categoryLabel: 'Academic Facility', defaultFloor: 'Ground Floor' },
  { id: 'LRC', name: 'Learning Resource Centre (LRC)', category: 'FACILITY', categoryLabel: 'Library & Resources', defaultFloor: 'Ground Floor' },
  { id: 'AUDITORIUM', name: 'University Auditorium', category: 'FACILITY', categoryLabel: 'Auditorium', defaultFloor: 'Ground Floor' },
  { id: 'AMPHITHEATRE', name: 'Open Air Amphitheatre', category: 'FACILITY', categoryLabel: 'Open Air Venue', defaultFloor: 'Ground Floor' },
  { id: 'GDROOM', name: 'Group Discussion Room', category: 'FACILITY', categoryLabel: 'Academic Facility', defaultFloor: '3rd Floor' },
  { id: 'SERVER ROOM', name: 'Central Computing Server Room', category: 'FACILITY', categoryLabel: 'Infrastructure', defaultFloor: '3rd Floor' },
]

const QUICK_SUGGESTIONS = ['CL', 'CR', 'TR', 'LT', 'Lab']

function normalizeRoomCode(str) {
  if (!str) return ''
  return str
    .toLowerCase()
    .replace(/[-\s_]/g, '')
    .replace(/^([a-z]+)0+(\d+)$/, '$1$2')
}

export default function ClassFinderModal({ isOpen, onClose }) {
  const [searchQuery, setSearchQuery] = useState('')
  const inputRef = useRef(null)

  // Handle ESC key and body scroll lock
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    // Auto-focus input on open
    setTimeout(() => {
      inputRef.current?.focus()
    }, 50)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  // Build room directory with resolved floors
  const roomDirectory = useMemo(() => {
    return ROOM_CATALOG.map((room) => {
      const floor = ACADEMIC_BLOCK_FLOORS[room.id] || getRoomFloor(room.id) || room.defaultFloor || 'Academic Block'
      return {
        ...room,
        floor,
        building: room.defaultFloor && room.defaultFloor.includes('Workshop')
          ? 'Workshop Block'
          : room.defaultFloor && room.defaultFloor.includes('Civil')
          ? 'Civil Block'
          : 'Academic Block',
      }
    }).sort((a, b) => collator.compare(a.id, b.id))
  }, [])

  // Filtered rooms based on search query (supports typing without hyphen, e.g. "cl4", "cr6", "tr1")
  const filteredRooms = useMemo(() => {
    const rawQ = searchQuery.trim()
    if (!rawQ) return []

    const qLower = rawQ.toLowerCase()
    const qNorm = normalizeRoomCode(rawQ)
    const isLab = qLower === 'lab' || qLower === 'labs'

    return roomDirectory.filter((r) => {
      if (isLab) {
        return r.category === 'CL' || r.category === 'LAB' || r.name.toLowerCase().includes('lab')
      }

      const rNormId = normalizeRoomCode(r.id)
      const rNormName = normalizeRoomCode(r.name)

      // Direct normalized match: e.g. "cl4" matches "CL-4", "cr6" matches "CR-6"
      if (rNormId.includes(qNorm) || rNormName.includes(qNorm)) return true

      // Fallback substring search
      return (
        r.id.toLowerCase().includes(qLower) ||
        r.name.toLowerCase().includes(qLower) ||
        r.category.toLowerCase().includes(qLower) ||
        r.categoryLabel.toLowerCase().includes(qLower) ||
        r.floor.toLowerCase().includes(qLower)
      )
    }).sort((a, b) => {
      const aNormId = normalizeRoomCode(a.id)
      const bNormId = normalizeRoomCode(b.id)

      // Exact normalized match first (e.g. typing "cl4" puts "CL-4" at the very top)
      const aExact = aNormId === qNorm
      const bExact = bNormId === qNorm
      if (aExact && !bExact) return -1
      if (!aExact && bExact) return 1

      // Prefix match next
      const aStarts = aNormId.startsWith(qNorm) || a.name.toLowerCase().startsWith(qLower)
      const bStarts = bNormId.startsWith(qNorm) || b.name.toLowerCase().startsWith(qLower)
      if (aStarts && !bStarts) return -1
      if (!aStarts && bStarts) return 1

      return collator.compare(a.id, b.id)
    })
  }, [searchQuery, roomDirectory])

  // Single or top exact match when user types a specific room (e.g. "cl4", "cr6")
  const topExactMatch = useMemo(() => {
    const rawQ = searchQuery.trim()
    if (!rawQ) return null
    const qNorm = normalizeRoomCode(rawQ)
    if (filteredRooms.length === 1) return filteredRooms[0]
    return filteredRooms.find((r) => normalizeRoomCode(r.id) === qNorm) || null
  }, [searchQuery, filteredRooms])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="class-finder-modal-title"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-white/10 bg-[#141416] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-950/70 border border-blue-500/40 text-blue-400">
              <MapPin size={16} />
            </div>
            <div>
              <h2 id="class-finder-modal-title" className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>Class Finder</span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
                  Floor Maps
                </span>
              </h2>
              <p className="text-xs text-zinc-400">Find classroom and lab floors instantly</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors focus:outline-none cursor-pointer"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Pill-shaped Search Bar */}
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search venue (e.g. cl4, cr6, tr1, lt2, Lab)..."
            className="w-full rounded-full border border-white/10 bg-zinc-900/90 py-2.5 sm:py-3 pl-11 pr-10 text-sm text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 shadow-inner"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                inputRef.current?.focus()
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Just CL CR TR LT Lab Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {QUICK_SUGGESTIONS.map((tag) => {
            const isSelected = searchQuery.toUpperCase() === tag.toUpperCase()
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSearchQuery(isSelected ? '' : tag)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 border border-white/[0.06]'
                }`}
              >
                {tag}
              </button>
            )
          })}
        </div>

        {/* Room Results List (only shown when a tag or search query is active) */}
        {searchQuery.trim() && (
          <div className="overflow-y-auto space-y-2.5 pr-1 flex-1 text-sm max-h-[50vh]">
            {filteredRooms.length === 0 ? (
              <div className="text-center py-6 text-zinc-400">
                <p className="text-sm font-medium text-zinc-300">No rooms found matching "{searchQuery}"</p>
                <p className="text-xs text-zinc-500 mt-1">
                  Try clicking a pill above like <span className="text-blue-400 font-semibold">CL</span> for Computer Labs or <span className="text-blue-400 font-semibold">CR</span> for Classrooms.
                </p>
              </div>
            ) : (
              <>
                {/* Featured Exact Match Floor Card */}
                {topExactMatch && (
                  <div className="rounded-2xl border border-blue-500/50 bg-gradient-to-r from-blue-950/70 via-[#181a28] to-zinc-900/90 p-4 sm:p-5 shadow-lg shadow-blue-950/40">
                    <div className="flex items-center justify-between gap-3 sm:gap-4">
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-blue-400 bg-blue-500/20 border border-blue-500/40 px-3 py-0.5 sm:py-1 rounded-full text-xs font-bold shrink-0">
                            {topExactMatch.id}
                          </span>
                          <span className="text-xs text-zinc-400">
                            {topExactMatch.categoryLabel} · {topExactMatch.building}
                          </span>
                        </div>
                        <h3
                          className="text-base sm:text-lg font-bold text-white leading-snug break-words"
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                          }}
                        >
                          {topExactMatch.name}
                        </h3>
                      </div>

                      <div className="text-right shrink-0 pl-2 border-l border-white/[0.08]">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-blue-300/80 block">
                          Floor
                        </span>
                        <div className="text-2xl sm:text-3xl font-black text-blue-400 tracking-tight flex items-center justify-end gap-1.5 mt-0.5 whitespace-nowrap">
                          <Layers size={22} className="text-blue-400 shrink-0" />
                          <span>{topExactMatch.floor}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Other Matching Venues List with Large Floor Text */}
                {filteredRooms
                  .filter((room) => !topExactMatch || room.id !== topExactMatch.id)
                  .map((room) => {
                  return (
                    <div
                      key={room.id}
                      className="rounded-2xl border border-white/[0.08] bg-zinc-900/70 p-3.5 sm:p-4 transition-colors hover:border-white/[0.16] hover:bg-zinc-900/90"
                    >
                      <div className="flex items-center justify-between gap-3 sm:gap-4">
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-0.5 sm:py-1 font-mono text-xs font-bold text-blue-400 shrink-0">
                              {room.id}
                            </span>
                            <span className="text-xs text-zinc-400">
                              {room.categoryLabel} · {room.building}
                            </span>
                          </div>

                          <h3
                            className="text-sm sm:text-base font-semibold text-white leading-snug break-words"
                            style={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              whiteSpace: 'normal',
                              wordBreak: 'break-word',
                            }}
                          >
                            {room.name}
                          </h3>
                        </div>

                        {/* Floor in Large Text */}
                        <div className="text-right shrink-0 pl-2 border-l border-white/[0.06]">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block">
                            Floor
                          </span>
                          <span className="text-lg sm:text-xl font-black text-blue-400 tracking-tight flex items-center justify-end gap-1 whitespace-nowrap mt-0.5">
                            <Layers size={16} className="text-blue-400 shrink-0" />
                            <span>{room.floor}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-xs text-zinc-500">
          <span>
            {searchQuery.trim()
              ? `${filteredRooms.length} venue${filteredRooms.length === 1 ? '' : 's'} found`
              : 'Academic Block Floor Directory'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-1.5 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
