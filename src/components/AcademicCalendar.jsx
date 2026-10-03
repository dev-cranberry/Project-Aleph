import { useState, useMemo } from 'react'
import {
  ArrowLeft,
  Search,
  Calendar as CalendarIcon,
  Sparkles,
  BookOpen,
  Palmtree,
  Award,
  X
} from 'lucide-react'
import calendarData from '../academic_calendar/calendar_data.json'

// Category colors and configuration matching JUIT Student Hub design tokens
const CATEGORY_CONFIG = {
  exam: {
    label: 'Exams & Results',
    color: '#3e83fa',
    bgBadge: '#000000',
    textBadge: '#3e83fa',
    borderBadge: 'rgba(62, 131, 250, 0.35)',
    icon: Award,
  },
  academic: {
    label: 'Classes & Registration',
    color: '#fabb3e',
    bgBadge: '#000000',
    textBadge: '#fabb3e',
    borderBadge: 'rgba(250, 187, 62, 0.35)',
    icon: BookOpen,
  },
  event: {
    label: 'Fests & Activities',
    color: '#ff63c3',
    bgBadge: '#000000',
    textBadge: '#ff63c3',
    borderBadge: 'rgba(255, 99, 195, 0.35)',
    icon: Sparkles,
  },
  vacation: {
    label: 'Vacations & Breaks',
    color: '#40ff4d',
    bgBadge: '#000000',
    textBadge: '#40ff4d',
    borderBadge: 'rgba(64, 255, 77, 0.35)',
    icon: Palmtree,
  },
}

function hexToRgba(hex, alpha) {
  let r = 255, g = 255, b = 255
  if (hex && hex.startsWith('#')) {
    const clean = hex.slice(1)
    if (clean.length === 3) {
      r = parseInt(clean[0] + clean[0], 16)
      g = parseInt(clean[1] + clean[1], 16)
      b = parseInt(clean[2] + clean[2], 16)
    } else if (clean.length === 6) {
      r = parseInt(clean.substring(0, 2), 16)
      g = parseInt(clean.substring(2, 4), 16)
      b = parseInt(clean.substring(4, 6), 16)
    }
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export default function AcademicCalendar({ onBack }) {
  const [activeSemester, setActiveSemester] = useState('odd') // 'odd' | 'even' | 'vacations' | 'supplementary'
  const [activeCategory, setActiveCategory] = useState('all') // 'all' | 'exam' | 'academic' | 'event'
  const [searchQuery, setSearchQuery] = useState('')

  // Current system date for live milestone highlighting (2026-09-22)
  const todayStr = useMemo(() => {
    const d = new Date()
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }, [])

  // Filter semester events to show only upcoming (and ongoing) events
  const filteredEvents = useMemo(() => {
    let list = []
    if (activeSemester === 'odd') list = calendarData.oddSemester
    else if (activeSemester === 'even') list = calendarData.evenSemester
    else return []

    return list.filter((event) => {
      // Do not display events that have already finished in the past
      const isPast = event.endDate ? event.endDate < todayStr : false
      if (isPast) return false

      const matchesCategory = activeCategory === 'all' || event.category === activeCategory
      const matchesSearch =
        !searchQuery.trim() ||
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.dateDisplay.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.responsibility?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.details?.some((d) => d.toLowerCase().includes(searchQuery.toLowerCase()))

      return matchesCategory && matchesSearch
    })
  }, [activeSemester, activeCategory, searchQuery, todayStr])

  // Identify immediate upcoming event in the current filtered category
  const immediateUpcomingEvent = useMemo(() => {
    return filteredEvents[0] || null
  }, [filteredEvents])

  // Filter vacations & holidays when searched
  const filteredVacations = useMemo(() => {
    if (!searchQuery.trim()) return calendarData.studentVacations
    const q = searchQuery.toLowerCase()
    return calendarData.studentVacations.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.dateDisplay.toLowerCase().includes(q) ||
        v.tag?.toLowerCase().includes(q)
    )
  }, [searchQuery])

  const filteredOddHolidays = useMemo(() => {
    if (!searchQuery.trim()) return calendarData.holidays.oddSemester
    const q = searchQuery.toLowerCase()
    return calendarData.holidays.oddSemester.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.date.toLowerCase().includes(q) ||
        h.day.toLowerCase().includes(q)
    )
  }, [searchQuery])

  const filteredEvenHolidays = useMemo(() => {
    if (!searchQuery.trim()) return calendarData.holidays.evenSemester
    const q = searchQuery.toLowerCase()
    return calendarData.holidays.evenSemester.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.date.toLowerCase().includes(q) ||
        h.day.toLowerCase().includes(q)
    )
  }, [searchQuery])

  // Next upcoming milestone for highlight banner
  const nextMilestone = useMemo(() => {
    const all = [...calendarData.oddSemester, ...calendarData.evenSemester]
    return all.find((ev) => ev.endDate >= todayStr) || all[0]
  }, [todayStr])

  return (
    <div className="mx-auto w-full max-w-4xl space-y-7 pb-12">
      {/* ── Top Navigation & Back Action ────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          onClick={onBack}
          type="button"
          className="group inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#000000] px-4 py-2 text-sm font-medium text-white/75 transition-all duration-150 hover:-translate-y-px hover:border-white/[0.25] hover:text-white"
        >
          <ArrowLeft size={16} className="transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>Back to JUIT Student Hub</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-[#000000] px-3.5 py-1.5 text-xs font-medium text-[#3e83fa]">
            <CalendarIcon size={13} />
            Academic Year {calendarData.academicYear}
          </span>
          <span className="hidden text-xs text-white/30 sm:inline">
            Ref: {calendarData.notificationRef}
          </span>
        </div>
      </div>

      {/* ── Header Title & Notification Info ────────────────────── */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Academic Calendar
        </h1>
      </div>

      {/* ── Featured Next Milestone & Search Bar ───────────────── */}
      <div className="space-y-3.5">
        {nextMilestone && (
          <div
            className="relative overflow-hidden rounded-3xl p-6 shadow-lg transition-all duration-150 sm:p-7"
            style={{
              background:
                'linear-gradient(to right, rgba(62, 131, 250, 0.22) 0%, rgba(255, 255, 255, 0.06) 40%, rgba(0, 0, 0, 0) 100%), #000000',
            }}
          >
            {/* Accent pill element on right side */}
            <div
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
              style={{ background: '#3e83fa' }}
            />
            <div className="relative flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-[#3e83fa]/30 bg-[#000000] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#3e83fa]">
                    Upcoming Milestone
                  </span>
                  <span className="rounded-full border border-white/[0.12] bg-[#000000] px-3 py-0.5 text-xs font-medium text-white/70">
                    {nextMilestone.dateDisplay}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">{nextMilestone.title}</h2>
                <p className="text-xs text-white/55 sm:text-[13px]">
                  {nextMilestone.details?.[0] || 'Scheduled academic event'}
                </p>
              </div>
              <div className="shrink-0 pt-1 sm:pt-0">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#000000] px-3 py-1.5 text-xs font-medium text-white/60">
                  Responsible: <strong className="text-white/90">{nextMilestone.responsibility}</strong>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── Search Bar (Enlarged Pill Placed Beneath Milestone Card) ── */}
        <div className="relative w-full overflow-hidden rounded-full border border-white/30 bg-[#000000] shadow-sm transition-all focus-within:border-white/60">
          <Search size={21} className="absolute left-5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Events"
            className="w-full bg-transparent py-4 pl-14 pr-12 text-base text-white placeholder-white/35 transition-colors focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-white/40 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* ── Semester Navigation Tabs (Pill Shaped Borders) ─────── */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-white/[0.08] pb-4">
        <button
          onClick={() => {
            setActiveSemester('odd')
            setActiveCategory('all')
          }}
          type="button"
          className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
            activeSemester === 'odd'
              ? 'border-white/35 bg-[#000000] text-white shadow-md'
              : 'border-white/[0.08] bg-[#000000] text-white/50 hover:border-white/[0.2] hover:text-white/80'
          }`}
        >
          Odd Semester 2026
        </button>

        <button
          onClick={() => {
            setActiveSemester('even')
            setActiveCategory('all')
          }}
          type="button"
          className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
            activeSemester === 'even'
              ? 'border-white/35 bg-[#000000] text-white shadow-md'
              : 'border-white/[0.08] bg-[#000000] text-white/50 hover:border-white/[0.2] hover:text-white/80'
          }`}
        >
          Even Semester 2027
        </button>

        <button
          onClick={() => setActiveSemester('vacations')}
          type="button"
          className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
            activeSemester === 'vacations'
              ? 'border-white/35 bg-[#000000] text-white shadow-md'
              : 'border-white/[0.08] bg-[#000000] text-white/50 hover:border-white/[0.2] hover:text-white/80'
          }`}
        >
          Vacations &amp; Holidays
        </button>

        <button
          onClick={() => setActiveSemester('supplementary')}
          type="button"
          className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
            activeSemester === 'supplementary'
              ? 'border-white/35 bg-[#000000] text-white shadow-md'
              : 'border-white/[0.08] bg-[#000000] text-white/50 hover:border-white/[0.2] hover:text-white/80'
          }`}
        >
          Supplementary &amp; Summer
        </button>
      </div>

      {/* ── Semester / Event View ───────────────────────────────── */}
      <div key={activeSemester} className="animate-tab-pane">
        {(activeSemester === 'odd' || activeSemester === 'even') && (
          <div className="space-y-4">
            {/* Controls: Category Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setActiveCategory('all')}
                type="button"
                className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
                  activeCategory === 'all'
                    ? 'border-white/40 bg-[#000000] text-white shadow-sm'
                    : 'border-white/[0.08] bg-[#000000] text-white/50 hover:border-white/[0.2] hover:text-white/80'
                }`}
              >
                All Events
              </button>

              {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => {
                if (key === 'vacation') return null
                const isActive = activeCategory === key
                return (
                  <button
                    key={key}
                    onClick={() => setActiveCategory(key)}
                    type="button"
                    className={`inline-flex items-center gap-2 rounded-full border bg-[#000000] px-5 py-2.5 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
                      isActive
                        ? 'text-white shadow-sm'
                        : 'border-white/[0.08] text-white/50 hover:border-white/[0.2] hover:text-white/80'
                    }`}
                    style={
                      isActive
                        ? {
                            borderColor: cfg.borderBadge,
                            color: cfg.textBadge,
                          }
                        : {}
                    }
                  >
                    <cfg.icon size={15} />
                    {cfg.label}
                  </button>
                )
              })}
            </div>

            {/* Clear Search Action if active */}
            {searchQuery && (
              <div className="flex items-center justify-end px-1 text-xs">
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-[#3e83fa] hover:underline"
                >
                  Clear search
                </button>
              </div>
            )}

            {/* Event Cards List (Solid Black) */}
            <div key={activeCategory} className="animate-tab-pane space-y-3">
            {filteredEvents.map((event) => {
              const cfg = CATEGORY_CONFIG[event.category] || CATEGORY_CONFIG.academic
              const IconComponent = cfg.icon

              const isImmediateUpcoming = immediateUpcomingEvent && event.id === immediateUpcomingEvent.id
              const isOngoing = isImmediateUpcoming && event.startDate <= todayStr && event.endDate >= todayStr

              let cardBg = `linear-gradient(to right, ${hexToRgba(cfg.color, 0.20)} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`
              let cardClass = 'hover:shadow-lg hover:shadow-black/60'
              let stripeColor = cfg.color

              if (isImmediateUpcoming) {
                cardBg = `linear-gradient(to right, ${hexToRgba(cfg.color, 0.28)} 0%, rgba(255, 255, 255, 0.07) 40%, rgba(0, 0, 0, 0) 100%), #000000`
                cardClass = 'shadow-xl'
                if (isOngoing) {
                  stripeColor = '#40ff4d'
                }
              }

              return (
                <div
                  key={event.id}
                  className={`group relative overflow-hidden rounded-3xl p-5 transition-all duration-150 sm:p-6 ${cardClass}`}
                  style={{
                    background: cardBg,
                    ...(isImmediateUpcoming
                      ? {
                          boxShadow: `0 10px 25px -5px ${hexToRgba(cfg.color, 0.28)}`,
                        }
                      : {}),
                  }}
                >
                  {/* Accent pill element on right side */}
                  <div
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
                    style={{ background: stripeColor }}
                  />

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    {/* Left: Icon & Details */}
                    <div className="flex items-start gap-4">
                      {/* Badge Icon (Pill Shaped) */}
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#000000]"
                        style={{
                          border: isImmediateUpcoming
                            ? `1.5px solid ${cfg.color}`
                            : `1px solid ${cfg.borderBadge}`,
                        }}
                      >
                        <IconComponent size={20} style={{ color: cfg.textBadge }} />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-semibold text-white/95 sm:text-lg">
                            {event.title}
                          </h3>

                          {isOngoing && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#40ff4d] px-2.5 py-0.5 text-[10px] font-bold text-black uppercase tracking-wider shadow-sm shadow-[#40ff4d]/30">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75" />
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-black" />
                              </span>
                              <span>Happening Now</span>
                            </span>
                          )}

                          {isImmediateUpcoming && !isOngoing && (
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-black uppercase tracking-wider shadow-sm"
                              style={{
                                background: cfg.color,
                                boxShadow: `0 2px 10px ${hexToRgba(cfg.color, 0.35)}`,
                              }}
                            >
                              <span>Next Up</span>
                            </span>
                          )}

                          <span
                            className="inline-block rounded-full bg-[#000000] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                            style={{
                              color: cfg.textBadge,
                              border: `1px solid ${cfg.borderBadge}`,
                            }}
                          >
                            {cfg.label}
                          </span>
                        </div>

                        {/* Event Sub-details list */}
                        {event.details && event.details.length > 0 && (
                          <ul className="space-y-1 text-xs text-white/50 sm:text-[13px]">
                            {event.details.map((detail, dIdx) => (
                              <li key={dIdx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-white/30" />
                                <span>{detail}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    {/* Right: Date Card (Pill Shaped) & Responsibility */}
                    <div className="flex shrink-0 flex-row items-center justify-between gap-3 pt-3 sm:flex-col sm:items-end sm:pt-0">
                      <div
                        className="rounded-full px-4 py-1.5 text-center sm:text-right shadow-sm flex items-center gap-1.5"
                        style={
                          isImmediateUpcoming
                            ? {
                                background: hexToRgba(cfg.color, 0.18),
                                border: `1px solid ${hexToRgba(cfg.color, 0.45)}`,
                              }
                            : {
                                background: '#000000',
                              }
                        }
                      >
                        {isImmediateUpcoming && (
                          <CalendarIcon size={12} style={{ color: cfg.color }} />
                        )}
                        <span className="text-xs font-semibold text-white sm:text-sm">
                          {event.dateDisplay}
                        </span>
                      </div>
                      {event.responsibility && (
                        <span className="text-[11px] font-medium text-white/35">
                          {event.responsibility}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {filteredEvents.length === 0 && (
              <div className="rounded-3xl bg-[#000000] p-12 text-center">
                <Search size={32} className="mx-auto mb-3 text-white/20" />
                <p className="text-sm font-medium text-white/70">No events found</p>
                <p className="mt-1 text-xs text-white/30">Try clearing filters or searching for something else.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Vacations & Holidays View (Solid Black) ─────────────── */}
      {activeSemester === 'vacations' && (
        <div className="space-y-8">
          {/* Student Vacations Section */}
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white">Student Vacations (2026 – 2027)</h2>
              <p className="text-xs text-white/40">Official semester breaks and festive vacation periods</p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredVacations.map((vac, idx) => (
                <div
                  key={idx}
                  className="group relative overflow-hidden rounded-3xl p-5 transition-all"
                  style={{
                    background: `linear-gradient(to right, ${hexToRgba('#40ff4d', 0.20)} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
                  }}
                >
                  {/* Accent pill element on right side */}
                  <div
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
                    style={{ background: '#40ff4d' }}
                  />
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="inline-block rounded-full bg-[#000000] px-2.5 py-0.5 text-[10px] font-semibold text-[#40ff4d] border border-[#40ff4d]/25">
                        {vac.tag}
                      </span>
                      <h3 className="text-base font-semibold text-white/90">{vac.name}</h3>
                      <p className="text-xs text-white/40">{vac.dateDisplay}</p>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#000000] text-xs font-bold text-[#40ff4d] border border-[#40ff4d]/25">
                      {vac.durationDays}d
                    </div>
                  </div>
                </div>
              ))}
              {filteredVacations.length === 0 && (
                <div className="col-span-full rounded-2xl bg-[#000000] p-6 text-center text-xs text-white/40">
                  No vacation breaks matching &quot;{searchQuery}&quot;
                </div>
              )}
            </div>
          </div>

          {/* List of University Holidays */}
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-white">Gazetted Holidays</h2>
              <p className="text-xs text-white/40">Official declared holidays for Odd &amp; Even semesters</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Odd Semester Holidays */}
              <div
                className="relative overflow-hidden space-y-2 rounded-3xl p-5"
                style={{
                  background: `linear-gradient(to right, ${hexToRgba('#fabb3e', 0.16)} 0%, rgba(255, 255, 255, 0.04) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
                }}
              >
                {/* Accent pill element on right side */}
                <div
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
                  style={{ background: '#fabb3e' }}
                />
                <div className="border-b border-white/[0.08] pb-2">
                  <h3 className="text-sm font-semibold text-[#fabb3e]">Odd Semester 2026 Holidays</h3>
                </div>
                <div className="divide-y divide-white/[0.04]">
                  {filteredOddHolidays.map((h, i) => (
                    <div key={i} className="flex items-center justify-between py-2 text-xs">
                      <div>
                        <p className="font-medium text-white/85">{h.name}</p>
                        <p className="text-[11px] text-white/35">{h.day}</p>
                      </div>
                      <span className="font-semibold text-white/70">{h.date}</span>
                    </div>
                  ))}
                  {filteredOddHolidays.length === 0 && (
                    <p className="py-3 text-xs text-white/30">No matching holidays</p>
                  )}
                </div>
              </div>

              {/* Even Semester Holidays */}
              <div
                className="relative overflow-hidden space-y-2 rounded-3xl p-5"
                style={{
                  background: `linear-gradient(to right, ${hexToRgba('#3e83fa', 0.16)} 0%, rgba(255, 255, 255, 0.04) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
                }}
              >
                {/* Accent pill element on right side */}
                <div
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
                  style={{ background: '#3e83fa' }}
                />
                <div className="border-b border-white/[0.08] pb-2">
                  <h3 className="text-sm font-semibold text-[#3e83fa]">Even Semester 2027 Holidays</h3>
                </div>
                <div className="divide-y divide-white/[0.04]">
                  {filteredEvenHolidays.map((h, i) => (
                    <div key={i} className="flex items-center justify-between py-2 text-xs">
                      <div>
                        <p className="font-medium text-white/85">{h.name}</p>
                        <p className="text-[11px] text-white/35">{h.day}</p>
                      </div>
                      <span className="font-semibold text-white/70">{h.date}</span>
                    </div>
                  ))}
                  {filteredEvenHolidays.length === 0 && (
                    <p className="py-3 text-xs text-white/30">No matching holidays</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Supplementary & Summer View (Solid Black) ───────────── */}
      {activeSemester === 'supplementary' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Supplementary &amp; Summer Semesters</h2>
            <p className="text-xs text-white/40">Accelerated semester, backlog exams, and condensed summer courses</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Supplementary Exam Card */}
            <div
              className="relative overflow-hidden rounded-3xl p-5 sm:p-6"
              style={{
                background: `linear-gradient(to right, ${hexToRgba('#3e83fa', 0.20)} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
              }}
            >
              {/* Accent pill element on right side */}
              <div
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
                style={{ background: '#3e83fa' }}
              />
              <h3 className="text-base font-semibold text-white/95">Supplementary Examinations</h3>
              <p className="mt-1 text-xs text-white/40">Winter and Summer supplementary cycles</p>

              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-2xl bg-[#000000] p-3 space-y-1">
                  <p className="font-semibold text-[#3e83fa]">Odd Semester Supplementary</p>
                  <p className="text-white/60">Registration: {calendarData.acceleratedAndSupplementary.supplementaryExam.oddSemReg}</p>
                  <p className="text-white/60">Exams: {calendarData.acceleratedAndSupplementary.supplementaryExam.oddSemExams}</p>
                  <p className="text-white/60">Results: {calendarData.acceleratedAndSupplementary.supplementaryExam.oddSemResults}</p>
                </div>

                <div className="rounded-2xl bg-[#000000] p-3 space-y-1">
                  <p className="font-semibold text-[#ff63c3]">Even Semester Supplementary</p>
                  <p className="text-white/60">Registration: {calendarData.acceleratedAndSupplementary.supplementaryExam.evenSemReg}</p>
                  <p className="text-white/60">Exams: {calendarData.acceleratedAndSupplementary.supplementaryExam.evenSemExams}</p>
                  <p className="text-white/60">Results: {calendarData.acceleratedAndSupplementary.supplementaryExam.evenSemResults}</p>
                </div>
              </div>
            </div>

            {/* Summer Condensed Semester Card */}
            <div
              className="relative overflow-hidden rounded-3xl p-5 sm:p-6"
              style={{
                background: `linear-gradient(to right, ${hexToRgba('#fabb3e', 0.20)} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
              }}
            >
              {/* Accent pill element on right side */}
              <div
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
                style={{ background: '#fabb3e' }}
              />
              <h3 className="text-base font-semibold text-white/95">Summer &amp; Condensed Semester</h3>
              <p className="mt-1 text-xs text-white/40">Short accelerated terms</p>

              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-2xl bg-[#000000] p-3 space-y-1">
                  <p className="font-semibold text-[#fabb3e]">Winter Condensed Term</p>
                  <p className="text-white/60">Registration: {calendarData.acceleratedAndSupplementary.summerSemester.oddReg}</p>
                  <p className="text-white/60">Exams: {calendarData.acceleratedAndSupplementary.summerSemester.oddExams}</p>
                </div>

                <div className="rounded-2xl bg-[#000000] p-3 space-y-1">
                  <p className="font-semibold text-[#40ff4d]">Summer Term 2027</p>
                  <p className="text-white/60">Registration: {calendarData.acceleratedAndSupplementary.summerSemester.evenReg}</p>
                  <p className="text-white/60">Exams: {calendarData.acceleratedAndSupplementary.summerSemester.evenExams}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}
