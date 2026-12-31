import { useState, useMemo, useEffect, useRef, useId } from 'react'
import {
  ArrowLeft,
  Search,
  X,
  Clock,
  MapPin,
  Phone,
  BookOpen,
  FlaskConical,
  Users,
  CheckCircle2,
  Coffee,
  Calendar,
  LayoutGrid,
  List,
  Building2,
  Sparkles,
} from 'lucide-react'
import facultyDataset from '../timetable/faculty_even_sem.json'
import courseMappings from '../timetable/course_mappings.json'
import { getRoomFloor } from '../timetable/roomFloorMap'

const ACCENT = '#a855f7'
const DAYS = facultyDataset.days
const TIME_SLOTS = facultyDataset.timeSlots
const ALL_FACULTY = facultyDataset.faculty

const DAY_INDEX_MAP = {
  0: 'SUN',
  1: 'MON',
  2: 'TUE',
  3: 'WED',
  4: 'THU',
  5: 'FRI',
  6: 'SAT',
}

const DAY_FULL = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
}

const TYPE_CONFIG = {
  L: { label: 'Lecture', color: '#3e83fa', icon: BookOpen },
  P: { label: 'Practical', color: '#40ff4d', icon: FlaskConical },
  T: { label: 'Tutorial', color: '#fabb3e', icon: Users },
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function getSubjectName(courseCode) {
  if (!courseCode) return ''
  const trimmed = courseCode.trim()
  if (courseMappings[trimmed]) return courseMappings[trimmed]
  const parts = trimmed.split(/[\/,]/).map((p) => p.trim())
  for (const p of parts) {
    if (courseMappings[p]) return courseMappings[p]
  }
  return ''
}

function formatHourShort(minutes) {
  const h24 = Math.floor(minutes / 60)
  const m = minutes % 60
  const period = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return m === 0 ? `${h12}:00 ${period}` : `${h12}:${String(m).padStart(2, '0')} ${period}`
}

function getSlotStatus(entry) {
  if (entry === null || entry === undefined) return 'free'
  if (entry === 'L') return 'lunch'
  if (entry === '-') return 'off'
  return 'busy'
}

/**
 * Computes contiguous free time windows for a given day's schedule array.
 * Returns array of { startIdx, endIdx, startLabel, endLabel, durationHrs }.
 */
function getFreeWindows(daySchedule) {
  if (!daySchedule) return []
  const windows = []
  let startIdx = null

  for (let i = 0; i < daySchedule.length; i++) {
    const status = getSlotStatus(daySchedule[i])
    if (status === 'free') {
      if (startIdx === null) startIdx = i
    } else if (startIdx !== null) {
      const endIdx = i - 1
      const startMin = TIME_SLOTS[startIdx].start
      const endMin = TIME_SLOTS[endIdx].start + 60
      windows.push({
        startIdx,
        endIdx,
        startLabel: formatHourShort(startMin),
        endLabel: formatHourShort(endMin),
        durationHrs: endIdx - startIdx + 1,
      })
      startIdx = null
    }
  }

  if (startIdx !== null) {
    const endIdx = daySchedule.length - 1
    const startMin = TIME_SLOTS[startIdx].start
    const endMin = TIME_SLOTS[endIdx].start + 60
    windows.push({
      startIdx,
      endIdx,
      startLabel: formatHourShort(startMin),
      endLabel: formatHourShort(endMin),
      durationHrs: endIdx - startIdx + 1,
    })
  }

  return windows
}

/**
 * Computes a concise "free until ..." message starting at slotIdx.
 */
function getFreeUntilLabel(daySchedule, slotIdx) {
  if (!daySchedule || slotIdx < 0 || slotIdx >= daySchedule.length) return ''
  let endIdx = slotIdx
  while (endIdx + 1 < daySchedule.length && getSlotStatus(daySchedule[endIdx + 1]) === 'free') {
    endIdx++
  }
  const endMin = TIME_SLOTS[endIdx].start + 60
  return `until ${formatHourShort(endMin)}`
}

/**
 * Finds the next free slot index on the given day strictly after slotIdx.
 */
function getNextFreeSlot(daySchedule, slotIdx) {
  if (!daySchedule) return null
  for (let i = Math.max(0, slotIdx + 1); i < daySchedule.length; i++) {
    if (getSlotStatus(daySchedule[i]) === 'free') {
      return TIME_SLOTS[i]
    }
  }
  return null
}

/**
 * Determines the current live slot info based on real local clock.
 */
function getLiveContext(now) {
  const dayCode = DAY_INDEX_MAP[now.getDay()]
  const isSunday = dayCode === 'SUN'
  const minutes = now.getHours() * 60 + now.getMinutes()

  let currentSlotIdx = -1
  for (let i = 0; i < TIME_SLOTS.length; i++) {
    const start = TIME_SLOTS[i].start
    const nextStart = start + 60
    if (minutes >= start && minutes < nextStart) {
      currentSlotIdx = i
      break
    }
  }

  return {
    dayCode,
    effectiveDay: isSunday ? 'MON' : dayCode,
    isSunday,
    currentSlotIdx,
    isDuringHours: !isSunday && currentSlotIdx !== -1,
    minutes,
  }
}

function getFacultyLiveStatus(fac, live) {
  if (!live.isDuringHours) {
    return {
      kind: 'off-hours',
      label: live.isSunday ? 'Sunday' : 'Off hours',
      detail: '',
    }
  }
  const daySched = fac.schedule[live.dayCode]
  if (!daySched) return { kind: 'off', label: 'Off', detail: '' }
  const entry = daySched[live.currentSlotIdx]
  const status = getSlotStatus(entry)
  if (status === 'free') {
    return {
      kind: 'free',
      label: 'Free now',
      detail: getFreeUntilLabel(daySched, live.currentSlotIdx),
    }
  }
  if (status === 'lunch') {
    const next = getNextFreeSlot(daySched, live.currentSlotIdx)
    return {
      kind: 'lunch',
      label: 'Lunch',
      detail: next ? `Free at ${next.label}` : '',
    }
  }
  if (status === 'off') {
    return {
      kind: 'off',
      label: 'Off',
      detail: 'No classes remaining',
    }
  }
  const next = getNextFreeSlot(daySched, live.currentSlotIdx)
  return {
    kind: 'busy',
    label: entry.r ? `In ${entry.r}` : 'In class',
    detail: next ? `Free at ${next.label}` : 'Busy rest of day',
    entry,
  }
}

function highlightMatch(text, query) {
  if (!query || !text) return text
  const q = query.trim()
  if (!q) return text
  const idx = text.toLowerCase().indexOf(q.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <span className="font-bold text-[#c084fc] underline decoration-[#a855f7]/60 underline-offset-2">
        {text.slice(idx, idx + q.length)}
      </span>
      {text.slice(idx + q.length)}
    </>
  )
}

function matchFaculty(fac, query) {
  const q = query.trim().toLowerCase()
  if (!q) return { matched: true, score: 0 }
  const name = (fac.name || '').toLowerCase()
  const code = (fac.code || '').toLowerCase()
  const dept = (fac.dept || '').toLowerCase()
  const cabin = (fac.cabin || '').toLowerCase()

  if (code === q) return { matched: true, score: 100 }
  if (name === q) return { matched: true, score: 95 }
  if (name.startsWith(q)) return { matched: true, score: 80 }
  if (code.startsWith(q)) return { matched: true, score: 75 }
  if (name.split(/\s+/).some((w) => w.startsWith(q))) return { matched: true, score: 65 }
  if (name.includes(q)) return { matched: true, score: 50 }
  if (code.includes(q)) return { matched: true, score: 45 }
  if (dept.includes(q)) return { matched: true, score: 30 }
  if (cabin.includes(q)) return { matched: true, score: 25 }
  return { matched: false, score: 0 }
}

function StatusPill({ status, compact = false }) {
  const styles = {
    free: {
      bg: 'rgba(64, 255, 77, 0.14)',
      border: 'rgba(64, 255, 77, 0.45)',
      text: '#40ff4d',
      dot: '#40ff4d',
    },
    busy: {
      bg: 'rgba(255, 64, 80, 0.14)',
      border: 'rgba(255, 64, 80, 0.4)',
      text: '#ff6b78',
      dot: '#ff4050',
    },
    lunch: {
      bg: 'rgba(250, 187, 62, 0.14)',
      border: 'rgba(250, 187, 62, 0.4)',
      text: '#fabb3e',
      dot: '#fabb3e',
    },
    off: {
      bg: 'rgba(255, 255, 255, 0.06)',
      border: 'rgba(255, 255, 255, 0.16)',
      text: 'rgba(255, 255, 255, 0.55)',
      dot: 'rgba(255, 255, 255, 0.35)',
    },
    'off-hours': {
      bg: 'rgba(168, 85, 247, 0.12)',
      border: 'rgba(168, 85, 247, 0.35)',
      text: '#c084fc',
      dot: '#a855f7',
    },
  }
  const s = styles[status.kind] || styles.off
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
      style={{
        background: s.bg,
        border: `1px solid ${s.border}`,
        color: s.text,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ background: s.dot }}
      />
      {status.label}
    </span>
  )
}

export default function Faculty({ onBack }) {
  const [now, setNow] = useState(() => new Date())
  const live = useMemo(() => getLiveContext(now), [now])

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(t)
  }, [])

  // Mode: 'directory' (search individual faculty & see schedule) | 'availability' (who is free at day/slot)
  const [mode, setMode] = useState('directory')
  const [searchQuery, setSearchQuery] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [highlightedIdx, setHighlightedIdx] = useState(0)
  const [selectedCode, setSelectedCode] = useState(null)
  const [activeDept, setActiveDept] = useState('ALL')

  // Day & view state for selected faculty
  const [activeDay, setActiveDay] = useState(live.effectiveDay) // 'MON'..'SAT' | 'WEEK'

  // Day, slot & filter state for "Who's Free?" mode
  const [availDay, setAvailDay] = useState(live.effectiveDay)
  const [availSlotIdx, setAvailSlotIdx] = useState(
    live.currentSlotIdx >= 0 && live.currentSlotIdx <= 7 ? live.currentSlotIdx : 0
  )
  const [availFilter, setAvailFilter] = useState('free') // 'free' | 'busy' | 'all'

  const searchInputRef = useRef(null)
  const dropdownContainerRef = useRef(null)
  const listboxId = useId()

  // Close auto-search dropdown on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownContainerRef.current && !dropdownContainerRef.current.contains(e.target)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  // Unique departments sorted
  const departments = useMemo(() => {
    const set = new Set()
    for (const f of ALL_FACULTY) {
      if (f.dept) set.add(f.dept)
    }
    return ['ALL', ...Array.from(set).sort((a, b) => a.localeCompare(b))]
  }, [])

  const selectedFaculty = useMemo(
    () => (selectedCode ? ALL_FACULTY.find((f) => f.code === selectedCode) || null : null),
    [selectedCode]
  )

  // Live auto-search matches (directory mode: only populated when searching)
  const searchResults = useMemo(() => {
    const q = searchQuery.trim()
    if (!q) return []
    return ALL_FACULTY
      .map((fac) => ({ fac, ...matchFaculty(fac, q) }))
      .filter((item) => item.matched)
      .sort((a, b) => b.score - a.score || a.fac.name.localeCompare(b.fac.name))
      .map((item) => item.fac)
  }, [searchQuery])

  const hasSearch = searchQuery.trim().length > 0

  // Dropdown suggestions ignore activeDept so typing any name/code always finds them immediately
  const dropdownSuggestions = useMemo(() => {
    const q = searchQuery.trim()
    if (!q) return []
    return ALL_FACULTY
      .map((fac) => ({ fac, ...matchFaculty(fac, q) }))
      .filter((item) => item.matched)
      .sort((a, b) => b.score - a.score || a.fac.name.localeCompare(b.fac.name))
      .slice(0, 12)
      .map((item) => item.fac)
  }, [searchQuery])

  useEffect(() => {
    setHighlightedIdx(0)
  }, [searchQuery])

  const handleSelectFaculty = (fac) => {
    setSelectedCode(fac.code)
    setSearchQuery(fac.name)
    setIsDropdownOpen(false)
    setMode('directory')
    if (activeDay === 'WEEK') {
      // keep week view
    } else if (!DAYS.includes(activeDay)) {
      setActiveDay(live.effectiveDay)
    }
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setSelectedCode(null)
    setIsDropdownOpen(false)
    searchInputRef.current?.focus()
  }

  const handleSearchKeyDown = (e) => {
    if (!isDropdownOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsDropdownOpen(true)
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIdx((prev) =>
        dropdownSuggestions.length > 0 ? (prev + 1) % dropdownSuggestions.length : 0
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIdx((prev) =>
        dropdownSuggestions.length > 0
          ? (prev - 1 + dropdownSuggestions.length) % dropdownSuggestions.length
          : 0
      )
    } else if (e.key === 'Enter') {
      if (isDropdownOpen && dropdownSuggestions[highlightedIdx]) {
        e.preventDefault()
        handleSelectFaculty(dropdownSuggestions[highlightedIdx])
      }
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false)
    }
  }

  // Availability counts & list for "Who's Free?" mode
  const availabilityData = useMemo(() => {
    const q = searchQuery.trim()
    const baseList = ALL_FACULTY
      .filter((fac) => activeDept === 'ALL' || fac.dept === activeDept)
      .filter((fac) => matchFaculty(fac, q).matched)

    let freeCount = 0
    let busyCount = 0
    let lunchCount = 0
    let offCount = 0

    const enriched = baseList.map((fac) => {
      const daySched = fac.schedule[availDay] || []
      const entry = daySched[availSlotIdx]
      const status = getSlotStatus(entry)
      if (status === 'free') freeCount++
      else if (status === 'busy') busyCount++
      else if (status === 'lunch') lunchCount++
      else offCount++

      return {
        fac,
        status,
        entry,
        freeUntil: status === 'free' ? getFreeUntilLabel(daySched, availSlotIdx) : '',
        nextFree: status !== 'free' ? getNextFreeSlot(daySched, availSlotIdx) : null,
      }
    })

    const filtered = enriched.filter((item) => {
      if (availFilter === 'free') return item.status === 'free'
      if (availFilter === 'busy') return item.status === 'busy'
      return true
    })

    // Sort: free first (when 'all'), then by name
    const order = { free: 0, lunch: 1, busy: 2, off: 3 }
    filtered.sort((a, b) => {
      if (availFilter === 'all' && order[a.status] !== order[b.status]) {
        return order[a.status] - order[b.status]
      }
      return a.fac.name.localeCompare(b.fac.name)
    })

    return { freeCount, busyCount, lunchCount, offCount, items: filtered }
  }, [availDay, availSlotIdx, activeDept, searchQuery, availFilter])

  const selectedLiveStatus = useMemo(
    () => (selectedFaculty ? getFacultyLiveStatus(selectedFaculty, live) : null),
    [selectedFaculty, live]
  )

  const selectedFreeWindows = useMemo(() => {
    if (!selectedFaculty || activeDay === 'WEEK') return []
    return getFreeWindows(selectedFaculty.schedule[activeDay])
  }, [selectedFaculty, activeDay])

  // Total live free count across all faculty for subtle header badge
  const liveFreeTotal = useMemo(() => {
    if (!live.isDuringHours) return null
    return ALL_FACULTY.filter(
      (f) => getSlotStatus(f.schedule[live.dayCode]?.[live.currentSlotIdx]) === 'free'
    ).length
  }, [live])

  return (
    <div className="mx-auto w-full max-w-4xl animate-tab-pane space-y-5">
      {/* ── Top Navigation Bar ───────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/70 px-3.5 py-1.5 text-sm font-medium text-white/80 transition-all hover:border-white/25 hover:bg-white/5 hover:text-white cursor-pointer"
        >
          <ArrowLeft size={15} />
          <span>Back to Hub</span>
        </button>

        {liveFreeTotal !== null && (
          <div
            className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium"
            style={{
              background: 'rgba(64, 255, 77, 0.1)',
              border: '1px solid rgba(64, 255, 77, 0.35)',
              color: '#40ff4d',
            }}
          >
            <span className="h-2 w-2 rounded-full bg-[#40ff4d] animate-pulse" />
            <span>
              {liveFreeTotal} of {ALL_FACULTY.length} faculty free right now
            </span>
          </div>
        )}
      </div>

      {/* ── Hero Header Card ─────────────────────────────── */}
      <section
        className="relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6"
        style={{
          background: `linear-gradient(115deg, ${hexToRgba(ACCENT, 0.22)} 0%, rgba(255,255,255,0.03) 45%, #000000 100%)`,
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full"
              style={{
                background: hexToRgba(ACCENT, 0.18),
                border: `1px solid ${hexToRgba(ACCENT, 0.5)}`,
              }}
            >
              <img src="/icons/faculty.png" alt="Faculty" className="h-9 w-9 rounded-full object-contain" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Faculty Availability</h2>
              <p className="mt-1 text-sm text-white/55">
                Auto-search any faculty by name, code, department, or cabin to see when they&apos;re free.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-white/45">
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
              {ALL_FACULTY.length} Faculty
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
              Even Sem 2027
            </span>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mt-5 inline-flex rounded-full border border-white/10 bg-black/70 p-1">
          <button
            type="button"
            onClick={() => setMode('directory')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
              mode === 'directory'
                ? 'bg-[#a855f7]/25 text-white shadow-sm border border-[#a855f7]/50'
                : 'text-white/55 hover:text-white border border-transparent'
            }`}
          >
            <Search size={14} />
            <span>Search Faculty</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('availability')
              setIsDropdownOpen(false)
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
              mode === 'availability'
                ? 'bg-[#a855f7]/25 text-white shadow-sm border border-[#a855f7]/50'
                : 'text-white/55 hover:text-white border border-transparent'
            }`}
          >
            <CheckCircle2 size={14} />
            <span>Who&apos;s Free?</span>
          </button>
        </div>
      </section>

      {/* ── Auto-Search Box with Instant Suggestions ─────── */}
      <div ref={dropdownContainerRef} className="relative z-30">
        <div
          className="flex items-center gap-2.5 rounded-full border bg-[#0b0b0d] px-5 py-3 transition-colors"
          style={{
            borderColor: isDropdownOpen ? hexToRgba(ACCENT, 0.7) : 'rgba(255,255,255,0.12)',
            boxShadow: isDropdownOpen ? `0 0 0 3px ${hexToRgba(ACCENT, 0.14)}` : 'none',
          }}
        >
          <Search size={18} className="shrink-0 text-white/45" />
          <input
            ref={searchInputRef}
            type="text"
            role="combobox"
            aria-expanded={mode === 'directory' && isDropdownOpen}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-label="Search faculty by name, code, department, or cabin"
            value={searchQuery}
            onFocus={() => {
              if (mode === 'directory') setIsDropdownOpen(true)
            }}
            onChange={(e) => {
              const val = e.target.value
              setSearchQuery(val)
              if (selectedCode && val.trim() === '') {
                setSelectedCode(null)
              }
              if (mode === 'directory') {
                setIsDropdownOpen(true)
              }
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder={
              mode === 'directory'
                ? 'Type faculty name, code (e.g. AKA), dept (CSE), or cabin...'
                : 'Filter free faculty by name, code, or cabin...'
            }
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-white/35 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/70 transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Instant Auto-Search Dropdown (Directory mode) */}
        {mode === 'directory' && isDropdownOpen && hasSearch && (
          <ul
            id={listboxId}
            role="listbox"
            className="mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-white/12 bg-[#0c0c10] p-1.5 shadow-2xl shadow-black/80"
          >
            {dropdownSuggestions.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-white/45">
                No faculty found matching &ldquo;{searchQuery}&rdquo;
              </li>
            ) : (
              dropdownSuggestions.map((fac, idx) => {
                const status = getFacultyLiveStatus(fac, live)
                const isActive = idx === highlightedIdx
                return (
                  <li
                    key={fac.code}
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      handleSelectFaculty(fac)
                    }}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                      isActive ? 'bg-[#a855f7]/20 text-white' : 'text-white/85 hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm truncate">
                          {highlightMatch(fac.name, searchQuery)}
                        </span>
                        <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-white/70">
                          {highlightMatch(fac.code, searchQuery)}
                        </span>
                        {fac.dept && (
                          <span className="text-[11px] text-white/40">
                            {highlightMatch(fac.dept, searchQuery)}
                          </span>
                        )}
                      </div>
                      {(fac.cabin || status.detail) && (
                        <div className="mt-0.5 flex flex-wrap items-center gap-2.5 text-[11px] text-white/45">
                          {fac.cabin && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={10} />
                              {highlightMatch(fac.cabin, searchQuery)}
                            </span>
                          )}
                          {status.detail && <span>{status.detail}</span>}
                        </div>
                      )}
                    </div>
                    <StatusPill status={status} compact />
                  </li>
                )
              })
            )}
          </ul>
        )}
      </div>

      {/* ── Mode 1: Search Faculty & Schedule Detail ─────── */}
      {mode === 'directory' && (
        <>
          {selectedFaculty ? (
            <div className="space-y-4 animate-tab-pane">
              {/* Faculty Info Card */}
              <section
                className="rounded-3xl border border-white/10 p-5 sm:p-6"
                style={{
                  background: `linear-gradient(135deg, ${hexToRgba(ACCENT, 0.14)} 0%, #050507 60%)`,
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-xl sm:text-2xl font-bold text-white">
                        {selectedFaculty.name}
                      </h3>
                      <span className="rounded-lg border border-white/15 bg-white/10 px-2 py-0.5 text-xs font-mono font-semibold text-white/85">
                        {selectedFaculty.code}
                      </span>
                      {selectedLiveStatus && <StatusPill status={selectedLiveStatus} />}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-white/60">
                      {selectedFaculty.dept && (
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 size={14} className="text-[#c084fc]" />
                          Dept: <strong className="text-white/90">{selectedFaculty.dept}</strong>
                        </span>
                      )}
                      {selectedFaculty.cabin && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={14} className="text-[#c084fc]" />
                          Cabin: <strong className="text-white/90">{selectedFaculty.cabin}</strong>
                        </span>
                      )}
                      {selectedFaculty.ext && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone size={14} className="text-[#c084fc]" />
                          Ext: <strong className="text-white/90">{selectedFaculty.ext}</strong>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} className="text-[#c084fc]" />
                        Load:{' '}
                        <strong className="text-white/90">{selectedFaculty.load} hrs/wk</strong>
                      </span>
                    </div>

                    {selectedLiveStatus?.detail && (
                      <p className="mt-2.5 text-xs sm:text-sm text-white/55">
                        <Sparkles size={13} className="inline mr-1.5 text-[#c084fc]" />
                        {selectedLiveStatus.kind === 'free'
                          ? `Available right now ${selectedLiveStatus.detail}.`
                          : selectedLiveStatus.detail}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCode(null)
                      setSearchQuery('')
                    }}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    New Search
                  </button>
                </div>

                {/* Day Selector Pills */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {DAYS.map((day) => {
                    const isToday = day === live.dayCode
                    const active = activeDay === day
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setActiveDay(day)}
                        className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                          active
                            ? 'bg-[#a855f7] text-white border-[#a855f7]'
                            : 'bg-black/60 text-white/65 border-white/10 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        {day}
                        {isToday && (
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              active ? 'bg-white' : 'bg-[#40ff4d]'
                            }`}
                            title="Today"
                          />
                        )}
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    onClick={() => setActiveDay('WEEK')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                      activeDay === 'WEEK'
                        ? 'bg-[#a855f7] text-white border-[#a855f7]'
                        : 'bg-black/60 text-white/65 border-white/10 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <LayoutGrid size={12} />
                    Week Grid
                  </button>
                </div>
              </section>

              {/* Selected Day Timeline */}
              {activeDay !== 'WEEK' ? (
                <section className="space-y-4">
                  {/* Free Windows Summary Banner */}
                  <div
                    className="rounded-2xl border p-4"
                    style={{
                      background:
                        selectedFreeWindows.length > 0
                          ? 'rgba(64, 255, 77, 0.06)'
                          : 'rgba(255, 255, 255, 0.03)',
                      borderColor:
                        selectedFreeWindows.length > 0
                          ? 'rgba(64, 255, 77, 0.28)'
                          : 'rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/70">
                      <CheckCircle2
                        size={14}
                        style={{
                          color: selectedFreeWindows.length > 0 ? '#40ff4d' : 'rgba(255,255,255,0.4)',
                        }}
                      />
                      <span>Free Slots on {DAY_FULL[activeDay]}</span>
                    </div>
                    {selectedFreeWindows.length > 0 ? (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {selectedFreeWindows.map((w, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#40ff4d]/35 bg-[#40ff4d]/10 px-3 py-1 text-xs font-semibold text-[#40ff4d]"
                          >
                            {w.startLabel} – {w.endLabel}
                            <span className="font-normal text-[#40ff4d]/75">
                              ({w.durationHrs} hr{w.durationHrs === 1 ? '' : 's'})
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs text-white/45">
                        No free slots on {DAY_FULL[activeDay]}.
                      </p>
                    )}
                  </div>

                  {/* Slot-by-Slot Timeline */}
                  <div className="space-y-2">
                    {TIME_SLOTS.map((slot, idx) => {
                      const entry = selectedFaculty.schedule[activeDay]?.[idx]
                      const status = getSlotStatus(entry)
                      const isNow =
                        live.isDuringHours &&
                        activeDay === live.dayCode &&
                        idx === live.currentSlotIdx

                      if (status === 'free') {
                        return (
                          <div
                            key={slot.label}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors"
                            style={{
                              background: isNow
                                ? 'rgba(64, 255, 77, 0.12)'
                                : 'rgba(64, 255, 77, 0.04)',
                              borderColor: isNow
                                ? 'rgba(64, 255, 77, 0.55)'
                                : 'rgba(64, 255, 77, 0.18)',
                            }}
                          >
                            <div className="flex items-center gap-3.5">
                              <span className="w-20 shrink-0 text-xs sm:text-sm font-mono text-white/80">
                                {slot.label}
                              </span>
                              <div>
                                <p className="text-sm font-semibold text-[#40ff4d]">Free</p>
                                <p className="text-[11px] text-white/40">{slot.range}</p>
                              </div>
                            </div>
                            <span className="rounded-full bg-[#40ff4d]/15 border border-[#40ff4d]/35 px-2.5 py-0.5 text-[11px] font-medium text-[#40ff4d]">
                              {isNow ? 'Free right now' : 'Available'}
                            </span>
                          </div>
                        )
                      }

                      if (status === 'lunch') {
                        return (
                          <div
                            key={slot.label}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-[#fabb3e]/20 bg-[#fabb3e]/5 px-4 py-2.5"
                          >
                            <div className="flex items-center gap-3.5">
                              <span className="w-20 shrink-0 text-xs sm:text-sm font-mono text-white/55">
                                {slot.label}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#fabb3e]">
                                <Coffee size={14} />
                                Lunch Break
                              </span>
                            </div>
                            {isNow && (
                              <span className="rounded-full bg-[#fabb3e]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#fabb3e]">
                                Now
                              </span>
                            )}
                          </div>
                        )
                      }

                      if (status === 'off') {
                        return (
                          <div
                            key={slot.label}
                            className="flex items-center gap-3.5 rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-2 text-white/30"
                          >
                            <span className="w-20 shrink-0 text-xs sm:text-sm font-mono">
                              {slot.label}
                            </span>
                            <span className="text-xs">No scheduled slot</span>
                          </div>
                        )
                      }

                      // Busy slot
                      const tc = TYPE_CONFIG[entry.t] || TYPE_CONFIG.L
                      const TypeIcon = tc.icon
                      const subject = getSubjectName(entry.c)
                      const floor = entry.r ? getRoomFloor(entry.r) : null

                      return (
                        <div
                          key={slot.label}
                          className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border px-4 py-3.5"
                          style={{
                            background: isNow
                              ? hexToRgba(tc.color, 0.14)
                              : hexToRgba(tc.color, 0.06),
                            borderColor: isNow
                              ? hexToRgba(tc.color, 0.65)
                              : hexToRgba(tc.color, 0.25),
                          }}
                        >
                          <div className="flex items-start gap-3.5 min-w-0 flex-1">
                            <span className="w-20 shrink-0 pt-0.5 text-xs sm:text-sm font-mono text-white/85">
                              {slot.label}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                                  style={{
                                    background: hexToRgba(tc.color, 0.2),
                                    color: tc.color,
                                  }}
                                >
                                  <TypeIcon size={10} />
                                  {tc.label}
                                </span>
                                <span className="text-sm font-semibold text-white">
                                  {subject || entry.c}
                                </span>
                                {subject && (
                                  <span className="text-xs font-mono text-white/45">
                                    {entry.c}
                                  </span>
                                )}
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/55">
                                {entry.r && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin size={12} style={{ color: tc.color }} />
                                    {entry.r}
                                    {floor && floor !== 'Unknown' && (
                                      <span className="text-white/35">· {floor}</span>
                                    )}
                                  </span>
                                )}
                                {entry.b && (
                                  <span className="truncate max-w-md" title={entry.b}>
                                    Batch: {entry.b.length > 48 ? `${entry.b.slice(0, 48)}…` : entry.b}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          {isNow && (
                            <span className="rounded-full bg-[#ff4050]/20 border border-[#ff4050]/45 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff6b78]">
                              Now
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </section>
              ) : (
                /* Weekly Overview Matrix */
                <section className="rounded-3xl border border-white/10 bg-[#050507] p-4 sm:p-5 overflow-x-auto">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/50">
                    <span>Click any day row to see full details</span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#40ff4d]/30 border border-[#40ff4d]/50" />
                        Free
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#3e83fa]/30 border border-[#3e83fa]/50" />
                        Class
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#fabb3e]/25 border border-[#fabb3e]/50" />
                        Lunch
                      </span>
                    </div>
                  </div>
                  <table className="w-full min-w-[640px] border-separate border-spacing-1.5 text-center text-[11px]">
                    <thead>
                      <tr className="text-white/45">
                        <th className="w-14 py-1 text-left font-medium">Day</th>
                        {TIME_SLOTS.slice(0, 8).map((s) => (
                          <th key={s.label} className="py-1 font-mono font-medium">
                            {s.label.replace(':00 ', '')}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {DAYS.map((day) => (
                        <tr key={day}>
                          <td className="text-left">
                            <button
                              type="button"
                              onClick={() => setActiveDay(day)}
                              className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                day === live.dayCode
                                  ? 'bg-[#a855f7]/25 text-[#d8b4fe]'
                                  : 'text-white/75 hover:bg-white/10'
                              }`}
                            >
                              {day}
                            </button>
                          </td>
                          {TIME_SLOTS.slice(0, 8).map((s, idx) => {
                            const entry = selectedFaculty.schedule[day]?.[idx]
                            const status = getSlotStatus(entry)
                            const isNow =
                              live.isDuringHours &&
                              day === live.dayCode &&
                              idx === live.currentSlotIdx

                            if (status === 'free') {
                              return (
                                <td
                                  key={s.label}
                                  onClick={() => setActiveDay(day)}
                                  className={`cursor-pointer rounded-lg border py-2 font-semibold text-[#40ff4d] transition-opacity hover:opacity-85 ${
                                    isNow
                                      ? 'border-[#40ff4d] bg-[#40ff4d]/25'
                                      : 'border-[#40ff4d]/25 bg-[#40ff4d]/10'
                                  }`}
                                >
                                  Free
                                </td>
                              )
                            }
                            if (status === 'lunch') {
                              return (
                                <td
                                  key={s.label}
                                  className="rounded-lg border border-[#fabb3e]/20 bg-[#fabb3e]/10 py-2 text-[#fabb3e]"
                                >
                                  Lunch
                                </td>
                              )
                            }
                            if (status === 'off') {
                              return (
                                <td
                                  key={s.label}
                                  className="rounded-lg border border-white/5 bg-white/[0.02] py-2 text-white/20"
                                >
                                  —
                                </td>
                              )
                            }
                            const tc = TYPE_CONFIG[entry.t] || TYPE_CONFIG.L
                            return (
                              <td
                                key={s.label}
                                onClick={() => setActiveDay(day)}
                                title={`${entry.c} ${entry.r ? `(${entry.r})` : ''}`}
                                className="cursor-pointer rounded-lg border py-2 font-medium transition-opacity hover:opacity-85"
                                style={{
                                  borderColor: isNow ? tc.color : hexToRgba(tc.color, 0.35),
                                  background: hexToRgba(tc.color, isNow ? 0.28 : 0.14),
                                  color: tc.color,
                                }}
                              >
                                {entry.r || entry.t}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}
            </div>
          ) : (
            /* Search-only state: no cards shown automatically until user types */
            <section className="space-y-4">
              {!hasSearch ? (
                <div className="rounded-3xl border border-dashed border-white/12 bg-[#050507] px-6 py-12 text-center">
                  <Search size={28} className="mx-auto mb-3 text-white/25" />
                  <p className="text-sm font-medium text-white/65">
                    Start typing to search faculty
                  </p>
                  <p className="mt-1 text-xs text-white/35">
                    Search by name, code (e.g. AKA), department, or cabin to see when they&apos;re free.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-white/45 px-1">
                    <span>
                      {searchResults.length} match{searchResults.length === 1 ? '' : 'es'} for &ldquo;{searchQuery.trim()}&rdquo;
                    </span>
                    <span>Tap a result to view full schedule</span>
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="rounded-3xl border border-white/10 bg-[#050507] p-10 text-center text-sm text-white/45">
                      No faculty match &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {searchResults.map((fac) => {
                        const status = getFacultyLiveStatus(fac, live)
                        return (
                          <button
                            key={fac.code}
                            type="button"
                            onClick={() => handleSelectFaculty(fac)}
                            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#070709] p-4 text-left transition-all hover:-translate-y-px hover:border-[#a855f7]/50 hover:bg-[#0d0a14] cursor-pointer"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-semibold text-sm text-white/95 group-hover:text-white leading-snug">
                                  {highlightMatch(fac.name, searchQuery)}
                                </p>
                                <span className="shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-white/65">
                                  {highlightMatch(fac.code, searchQuery)}
                                </span>
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-white/45">
                                {fac.dept && <span>{fac.dept}</span>}
                                {fac.cabin && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin size={10} />
                                    {fac.cabin}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/5 pt-2.5">
                              <StatusPill status={status} compact />
                              <span className="truncate text-[11px] text-white/40">
                                {status.detail || `${fac.load}h/wk`}
                              </span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </>
              )}
            </section>
          )}
        </>
      )}

      {/* ── Mode 2: Who's Free at a Selected Day & Slot ──── */}
      {mode === 'availability' && (
        <section className="space-y-4 animate-tab-pane">
          <div className="rounded-3xl border border-white/10 bg-[#050507] p-4 sm:p-5 space-y-4">
            {/* Day selector */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                <Calendar size={12} /> Day
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DAYS.map((day) => {
                  const active = availDay === day
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setAvailDay(day)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#a855f7] text-white border-[#a855f7]'
                          : 'bg-black/60 text-white/60 border-white/10 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Time slot selector */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                <Clock size={12} /> Time Slot
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TIME_SLOTS.slice(0, 8).map((slot, idx) => {
                  const active = availSlotIdx === idx
                  const isNow =
                    live.isDuringHours && availDay === live.dayCode && idx === live.currentSlotIdx
                  return (
                    <button
                      key={slot.label}
                      type="button"
                      onClick={() => setAvailSlotIdx(idx)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#40ff4d]/20 text-[#40ff4d] border-[#40ff4d]/60'
                          : 'bg-black/60 text-white/60 border-white/10 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {slot.label}
                      {isNow && <span className="h-1.5 w-1.5 rounded-full bg-[#40ff4d]" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Department filter */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                <Building2 size={12} /> Department
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {departments.map((dept) => {
                  const active = activeDept === dept
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setActiveDept(dept)}
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#a855f7] text-white border-[#a855f7]'
                          : 'bg-black/60 text-white/60 border-white/10 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {dept === 'ALL' ? 'All Depts' : dept}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Status toggle + live counts */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <div className="inline-flex rounded-full border border-white/10 bg-black p-0.5 text-xs">
                {[
                  { id: 'free', label: `Free (${availabilityData.freeCount})` },
                  { id: 'busy', label: `In Class (${availabilityData.busyCount})` },
                  { id: 'all', label: 'All' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAvailFilter(opt.id)}
                    className={`rounded-full px-3 py-1 font-medium transition-colors cursor-pointer ${
                      availFilter === opt.id
                        ? 'bg-white/15 text-white'
                        : 'text-white/50 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-white/45">
                <List size={12} />
                {DAY_FULL[availDay]} · {TIME_SLOTS[availSlotIdx].range}
              </span>
            </div>
          </div>

          {!hasSearch ? (
            <div className="rounded-3xl border border-dashed border-white/12 bg-[#050507] px-6 py-12 text-center">
              <Search size={28} className="mx-auto mb-3 text-white/25" />
              <p className="text-sm font-medium text-white/65">
                Search above to check who&apos;s free
              </p>
              <p className="mt-1 text-xs text-white/35">
                {availabilityData.freeCount} free and {availabilityData.busyCount} in class on {DAY_FULL[availDay]} at {TIME_SLOTS[availSlotIdx].label}. Type a name, code, or cabin to display results.
              </p>
            </div>
          ) : availabilityData.items.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#050507] p-10 text-center text-sm text-white/45">
              No matching faculty for this filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {availabilityData.items.map(({ fac, status, entry, freeUntil, nextFree }) => {
                const pill =
                  status === 'free'
                    ? { kind: 'free', label: 'Free' }
                    : status === 'lunch'
                    ? { kind: 'lunch', label: 'Lunch' }
                    : status === 'off'
                    ? { kind: 'off', label: 'Off' }
                    : { kind: 'busy', label: entry?.r ? `In ${entry.r}` : 'In class' }
                const floor = status === 'busy' && entry?.r ? getRoomFloor(entry.r) : null

                return (
                  <button
                    key={fac.code}
                    type="button"
                    onClick={() => {
                      setSelectedCode(fac.code)
                      setSearchQuery(fac.name)
                      setActiveDay(availDay)
                      setMode('directory')
                    }}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#070709] p-4 text-left transition-all hover:-translate-y-px hover:border-[#a855f7]/50 hover:bg-[#0d0a14] cursor-pointer"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm text-white/95 group-hover:text-white leading-snug">
                          {highlightMatch(fac.name, searchQuery)}
                        </p>
                        <span className="shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-white/65">
                          {highlightMatch(fac.code, searchQuery)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-white/45">
                        {fac.dept && <span>{fac.dept}</span>}
                        {fac.cabin && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={10} />
                            {fac.cabin}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/5 pt-2.5">
                      <StatusPill status={pill} compact />
                      <span className="truncate text-[11px] text-white/45">
                        {status === 'free'
                          ? freeUntil
                          : status === 'busy'
                          ? `${floor && floor !== 'Unknown' ? `${floor} · ` : ''}${
                              nextFree ? `Free ${nextFree.label}` : 'Last slot'
                            }`
                          : nextFree
                          ? `Free ${nextFree.label}`
                          : '—'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
