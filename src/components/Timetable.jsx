import { useState, useMemo, useEffect, useRef } from 'react'
import {
  ArrowLeft,
  Clock,
  BookOpen,
  FlaskConical,
  Users,
  MapPin,
  Sparkles,
  Search,
  Check,
  ChevronRight,
  GraduationCap,
  AlertCircle,
  Pencil,
  ArrowRight,
  Coffee,
  X
} from 'lucide-react'
import oddSemData from '../timetable/odd_sem.json'
import evenSemData from '../timetable/even_sem.json'
import summerSemData from '../timetable/summer_sem.json'
import courseMappings from '../timetable/course_mappings.json'
import { getRoomFloor } from '../timetable/roomFloorMap'

const batchCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

/**
 * Highlights the matching portion of a batch code matching the search query.
 */
function highlightMatch(text, query) {
  if (!query) return text
  const cleanQ = query.trim()
  if (!cleanQ) return text
  const idx = text.toUpperCase().indexOf(cleanQ.toUpperCase())
  if (idx === -1) return text
  const before = text.slice(0, idx)
  const match = text.slice(idx, idx + cleanQ.length)
  const after = text.slice(idx + cleanQ.length)
  return (
    <span>
      {before}
      <span className="text-[#3e83fa] font-bold underline decoration-[#3e83fa]/50 underline-offset-2">
        {match}
      </span>
      {after}
    </span>
  )
}

/**
 * Resolves human-readable subject name from course code using the official JUIT mapping.
 * Handles compound codes like "25B11CI112/25BC1CI112" and safely falls back to courseCode.
 */
function getSubjectName(courseCode) {
  if (!courseCode) return ''
  const trimmed = courseCode.trim()
  if (courseMappings[trimmed]) return courseMappings[trimmed]

  const parts = trimmed.split(/[\/,]/).map((p) => p.trim())
  for (const p of parts) {
    if (courseMappings[p]) return courseMappings[p]
  }

  return trimmed
}

// ── Color tokens matching JUIT Student Hub design language ──────────────────
const TYPE_CONFIG = {
  L: {
    code: 'L',
    label: 'Lecture',
    shortLabel: 'Lecture (L)',
    color: '#3e83fa',
    badgeBorder: 'rgba(62, 131, 250, 0.35)',
    icon: BookOpen,
  },
  P: {
    code: 'P',
    label: 'Practical',
    shortLabel: 'Practical (P)',
    color: '#40ff4d',
    badgeBorder: 'rgba(64, 255, 77, 0.35)',
    icon: FlaskConical,
  },
  T: {
    code: 'T',
    label: 'Tutorial',
    shortLabel: 'Tutorial (T)',
    color: '#fabb3e',
    badgeBorder: 'rgba(250, 187, 62, 0.35)',
    icon: Users,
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

// Map JavaScript Date.getDay() (0=Sun, 1=Mon, ..., 6=Sat) to day code
const DAY_INDEX_MAP = {
  1: 'MON',
  2: 'TUE',
  3: 'WED',
  4: 'THU',
  5: 'FRI',
  6: 'SAT',
}

const WEEKDAYS = [
  { id: 'MON', label: 'Monday', short: 'Mon' },
  { id: 'TUE', label: 'Tuesday', short: 'Tue' },
  { id: 'WED', label: 'Wednesday', short: 'Wed' },
  { id: 'THU', label: 'Thursday', short: 'Thu' },
  { id: 'FRI', label: 'Friday', short: 'Fri' },
  { id: 'SAT', label: 'Saturday', short: 'Sat' },
]

// Common batches for quick 1-click selection on the first visit screen
const QUICK_SUGGESTION_BATCHES = [
  '26BT16',
  '26BT01',
  '26BT22',
  '25A11',
  '25I12',
  '24A15',
  '23I11',
]

/**
 * Parses time string like "09:00 AM", "09:00 AM - 09:55 AM", or "09:00–10:00" into minutes from midnight.
 */
function parseTimeMinutes(str) {
  if (!str) return 9999
  const clean = str.trim()
  const match12 = clean.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  if (match12) {
    let hours = parseInt(match12[1], 10)
    const minutes = parseInt(match12[2], 10)
    const meridian = match12[3].toUpperCase()
    if (meridian === 'PM' && hours !== 12) hours += 12
    if (meridian === 'AM' && hours === 12) hours = 0
    return hours * 60 + minutes
  }
  const match24 = clean.match(/(\d{1,2}):(\d{2})/)
  if (match24) {
    const hours = parseInt(match24[1], 10)
    const minutes = parseInt(match24[2], 10)
    return hours * 60 + minutes
  }
  return 9999
}

function getTimeSlotMinutes(timeStr) {
  if (!timeStr) return 9999
  const parts = timeStr.split(/[-–—]/)
  return parseTimeMinutes(parts[0])
}

function getTimeSlotEndMinutes(timeStr) {
  if (!timeStr) return 9999
  const parts = timeStr.split(/[-–—]/)
  if (parts.length > 1) {
    return parseTimeMinutes(parts[parts.length - 1])
  }
  return parseTimeMinutes(timeStr) + 55
}

/**
 * Checks if two timetable period times are consecutive.
 * Matches if the end time of timeA exactly matches start time of timeB (0-min gap),
 * or standard JUIT 55-minute period transition (5-min gap ending at :55 and starting at :00).
 */
function areConsecutivePeriods(timeA, timeB) {
  if (!timeA || !timeB) return false
  const endA = getTimeSlotEndMinutes(timeA)
  const startB = getTimeSlotMinutes(timeB)
  if (endA === 9999 || startB === 9999) return false
  const gap = startB - endA
  return gap === 0 || (gap === 5 && endA % 60 === 55 && startB % 60 === 0)
}

/**
 * Merges two consecutive time strings into one continuous block:
 * e.g. "09:00 AM - 09:55 AM" + "10:00 AM - 10:55 AM" -> "09:00 AM - 10:55 AM"
 */
function mergeTimeStrings(timeA, timeB) {
  const startA = timeA.split(/[-–—]/)[0].trim()
  const partsB = timeB.split(/[-–—]/)
  const endB = (partsB[partsB.length - 1] || timeB).trim()
  return `${startA} - ${endB}`
}

/**
 * Formats minutes from midnight into 12-hour time string "11:00 AM"
 */
function formatMinutesTo12Hour(minutes) {
  let h = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  const meridian = h >= 12 ? 'PM' : 'AM'
  let displayH = h % 12
  if (displayH === 0) displayH = 12
  const strH = String(displayH).padStart(2, '0')
  const strM = String(m).padStart(2, '0')
  return `${strH}:${strM} ${meridian}`
}

/**
 * Computes break details between two class time slots if a gap exists.
 * Returns null if slots directly follow each other (0-gap or standard 5-minute transition).
 */
function getBreakBetween(prevTimeStr, nextTimeStr) {
  if (!prevTimeStr || !nextTimeStr) return null
  const endA = getTimeSlotEndMinutes(prevTimeStr)
  const startB = getTimeSlotMinutes(nextTimeStr)
  if (endA === 9999 || startB === 9999) return null

  // If startB <= endA, no break (overlapping or contiguous)
  if (startB <= endA) return null

  const rawGap = startB - endA
  // If rawGap is standard 5-minute transition between periods (:55 to :00), no break
  if (rawGap === 5 && endA % 60 === 55 && startB % 60 === 0) {
    return null
  }
  if (rawGap <= 0) return null

  // Determine normalized start of break: if previous class ended at :55, the gap slot begins at :00
  const breakStartMin = endA % 60 === 55 ? endA + 5 : endA
  const breakEndMin = startB

  if (breakEndMin <= breakStartMin) return null

  const durationMin = breakEndMin - breakStartMin
  const timeRange = `${formatMinutesTo12Hour(breakStartMin)} - ${formatMinutesTo12Hour(breakEndMin)}`

  let durationText = ''
  if (durationMin >= 60) {
    const hrs = Math.floor(durationMin / 60)
    const mins = durationMin % 60
    if (mins === 0) {
      durationText = `${hrs} hr${hrs === 1 ? '' : 's'}`
    } else {
      durationText = `${hrs}h ${mins}m`
    }
  } else {
    durationText = `${durationMin} min`
  }

  return {
    timeRange,
    durationText,
    durationMin,
  }
}

/**
 * Merges consecutive periods in a schedule when:
 * - same day
 * - same batch (already filtered)
 * - same courseCode
 * - same type (L/T/P)
 * - same faculty
 * - same room
 * - consecutive time slots
 */
function mergeConsecutiveSchedule(schedule) {
  if (!schedule || schedule.length === 0) return []

  const byDay = {}
  for (const item of schedule) {
    if (!byDay[item.day]) byDay[item.day] = []
    byDay[item.day].push(item)
  }

  const result = []

  for (const dayItems of Object.values(byDay)) {
    const byKey = {}
    for (const item of dayItems) {
      const k = [
        (item.courseCode || '').trim().toUpperCase(),
        (item.type || '').trim().toUpperCase(),
        (item.faculty || '').trim().toUpperCase(),
        (item.room || '').trim().toUpperCase(),
      ].join('___')

      if (!byKey[k]) byKey[k] = []
      byKey[k].push(item)
    }

    const dayMerged = []

    for (const group of Object.values(byKey)) {
      group.sort((a, b) => getTimeSlotMinutes(a.time) - getTimeSlotMinutes(b.time))

      let current = null
      for (const item of group) {
        if (!current) {
          current = { ...item }
          continue
        }

        if (areConsecutivePeriods(current.time, item.time)) {
          current.time = mergeTimeStrings(current.time, item.time)
          if (item.batches && current.batches) {
            current.batches = Array.from(new Set([...current.batches, ...item.batches]))
          }
        } else {
          dayMerged.push(current)
          current = { ...item }
        }
      }

      if (current) {
        dayMerged.push(current)
      }
    }

    dayMerged.sort((a, b) => getTimeSlotMinutes(a.time) - getTimeSlotMinutes(b.time))
    result.push(...dayMerged)
  }

  return result
}

const ORDERED_WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

/**
 * Finds the chronologically next upcoming class across the timetable.
 */
function findNextUpcomingClass(batchSchedule, todayDayCode, currentMinutes) {
  if (!batchSchedule || batchSchedule.length === 0) return null

  const todayIdx = ORDERED_WEEKDAYS.indexOf(todayDayCode)

  if (todayIdx !== -1) {
    // 1. Check remaining classes TODAY
    const remainingToday = batchSchedule
      .filter((c) => c.day === todayDayCode && getTimeSlotMinutes(c.time) > currentMinutes)
      .sort((a, b) => getTimeSlotMinutes(a.time) - getTimeSlotMinutes(b.time))
    if (remainingToday.length > 0) return remainingToday[0]

    // 2. Check subsequent days of the week (tomorrow, day after, etc.)
    for (let offset = 1; offset < 7; offset++) {
      const nextDay = ORDERED_WEEKDAYS[(todayIdx + offset) % ORDERED_WEEKDAYS.length]
      const daySlots = batchSchedule
        .filter((c) => c.day === nextDay)
        .sort((a, b) => getTimeSlotMinutes(a.time) - getTimeSlotMinutes(b.time))
      if (daySlots.length > 0) return daySlots[0]
    }
  } else {
    // Sunday / Weekend: start checking from Monday
    for (const d of ORDERED_WEEKDAYS) {
      const daySlots = batchSchedule
        .filter((c) => c.day === d)
        .sort((a, b) => getTimeSlotMinutes(a.time) - getTimeSlotMinutes(b.time))
      if (daySlots.length > 0) return daySlots[0]
    }
  }

  return null
}

export default function Timetable({ onBack }) {
  // Batch persistence in localStorage
  const [selectedBatch, setSelectedBatch] = useState(() => {
    return localStorage.getItem('student_hub_batch') || ''
  })
  const [inputBatch, setInputBatch] = useState('')
  const [inputError, setInputError] = useState('')
  const [isChangingBatch, setIsChangingBatch] = useState(false)

  // Intelligent Autocomplete / Live Search state
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const inputContainerRef = useRef(null)
  const suggestionItemRefs = useRef([])

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (inputContainerRef.current && !inputContainerRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Auto-scroll highlighted suggestion into view
  useEffect(() => {
    if (highlightedIndex >= 0 && suggestionItemRefs.current[highlightedIndex]) {
      suggestionItemRefs.current[highlightedIndex].scrollIntoView({
        block: 'nearest',
      })
    }
  }, [highlightedIndex])

  // Reset highlighted index on input change
  useEffect(() => {
    setHighlightedIndex(-1)
  }, [inputBatch])

  // Extract unique batch codes across all timetable datasets (odd, even, summer) dynamically
  const allAvailableBatches = useMemo(() => {
    const set = new Set()
    const extract = (data) => {
      if (!Array.isArray(data)) return
      for (let i = 0; i < data.length; i++) {
        const bList = data[i]?.batches
        if (Array.isArray(bList)) {
          for (let j = 0; j < bList.length; j++) {
            const b = bList[j]
            if (typeof b === 'string' && b.trim()) {
              set.add(b.trim().toUpperCase())
            }
          }
        }
      }
    }
    extract(oddSemData)
    extract(evenSemData)
    extract(summerSemData)
    return Array.from(set).sort(batchCollator.compare)
  }, [])

  // Intelligent live matching: Exact match -> Prefix matches -> Substring/partial matches
  const batchSuggestions = useMemo(() => {
    const q = inputBatch.trim().toUpperCase()
    if (!q) return []

    const exact = []
    const prefix = []
    const partial = []

    for (const b of allAvailableBatches) {
      if (b === q) {
        exact.push(b)
      } else if (b.startsWith(q)) {
        prefix.push(b)
      } else if (b.includes(q)) {
        partial.push(b)
      }
    }

    exact.sort(batchCollator.compare)
    prefix.sort(batchCollator.compare)
    partial.sort(batchCollator.compare)

    return [...exact, ...prefix, ...partial]
  }, [inputBatch, allAvailableBatches])

  // Semester switcher: 'odd' | 'even' | 'summer'
  const [activeSemester, setActiveSemester] = useState('odd')

  // Real-time clock updated every 30 seconds
  const [currentTime, setCurrentTime] = useState(new Date())
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  // Today's day code
  const todayDayCode = useMemo(() => {
    const dayIdx = currentTime.getDay()
    return DAY_INDEX_MAP[dayIdx] || 'MON'
  }, [currentTime])

  const [activeDay, setActiveDay] = useState(todayDayCode)

  // Select dataset based on active semester
  const semesterData = useMemo(() => {
    if (activeSemester === 'even') return evenSemData
    if (activeSemester === 'summer') return summerSemData
    return oddSemData
  }, [activeSemester])

  // Filter dataset to ONLY include records containing the selected batch, and merge consecutive periods
  const batchSchedule = useMemo(() => {
    if (!selectedBatch) return []
    const q = selectedBatch.trim().toUpperCase()
    const filtered = semesterData.filter(
      (r) => r.batches && r.batches.some((b) => b.toUpperCase() === q)
    )
    return mergeConsecutiveSchedule(filtered)
  }, [semesterData, selectedBatch])

  // Classes for the active day, sorted chronologically
  const dayClasses = useMemo(() => {
    return batchSchedule
      .filter((r) => r.day === activeDay)
      .sort((a, b) => getTimeSlotMinutes(a.time) - getTimeSlotMinutes(b.time))
  }, [batchSchedule, activeDay])

  // Current active class RIGHT NOW
  const ongoingClass = useMemo(() => {
    if (!selectedBatch) return null
    const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes()
    return (
      batchSchedule.find(
        (c) =>
          c.day === todayDayCode &&
          currentMinutes >= getTimeSlotMinutes(c.time) &&
          currentMinutes < getTimeSlotEndMinutes(c.time)
      ) || null
    )
  }, [batchSchedule, selectedBatch, todayDayCode, currentTime])

  // Next upcoming class across the timetable
  const nextUpcomingClass = useMemo(() => {
    if (!selectedBatch) return null
    const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes()
    return findNextUpcomingClass(batchSchedule, todayDayCode, currentMinutes)
  }, [batchSchedule, selectedBatch, todayDayCode, currentTime])

  // Real-time calculation: Current active class or next upcoming class
  const heroStatus = useMemo(() => {
    if (!selectedBatch) return null
    const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes()

    // 1. Check if any class is active RIGHT NOW
    if (ongoingClass) {
      const endMin = getTimeSlotEndMinutes(ongoingClass.time)
      const remaining = Math.max(0, endMin - currentMinutes)
      const cfg = TYPE_CONFIG[ongoingClass.type] || TYPE_CONFIG.L
      return {
        status: 'in_session',
        statusBadge: 'In Session Now',
        statusSubtitle: `${remaining} min${remaining === 1 ? '' : 's'} remaining`,
        classData: ongoingClass,
        cfg,
        nextClass: nextUpcomingClass,
      }
    }

    // 2. Check for next upcoming class (today, tomorrow, or earliest next day)
    if (nextUpcomingClass) {
      const cfg = TYPE_CONFIG[nextUpcomingClass.type] || TYPE_CONFIG.L
      const isClassToday = nextUpcomingClass.day === todayDayCode
      const dayLabel = WEEKDAYS.find((d) => d.id === nextUpcomingClass.day)?.label || nextUpcomingClass.day
      const startMin = getTimeSlotMinutes(nextUpcomingClass.time)
      const minsUntil = startMin - currentMinutes
      const hoursUntil = Math.floor(minsUntil / 60)
      const minsRemainder = minsUntil % 60

      let subtitle = ''
      let badge = ''
      if (isClassToday) {
        badge = 'Next Up Today'
        subtitle =
          hoursUntil > 0
            ? `Starts in ${hoursUntil}h ${minsRemainder}m`
            : `Starts in ${minsUntil} min${minsUntil === 1 ? '' : 's'}`
      } else {
        badge = `Next Up (${nextUpcomingClass.day})`
        subtitle = `${dayLabel} at ${nextUpcomingClass.time.split('-')[0].trim()}`
      }

      return {
        status: 'upcoming',
        statusBadge: badge,
        statusSubtitle: subtitle,
        classData: nextUpcomingClass,
        cfg,
      }
    }

    // 3. No classes in timetable
    return {
      status: 'none_scheduled',
      statusBadge: 'No Schedule',
      statusSubtitle: 'No classes found for this batch',
      cfg: { color: '#9ca3af', badgeBorder: 'rgba(156, 163, 175, 0.35)', label: 'Free' },
    }
  }, [selectedBatch, ongoingClass, nextUpcomingClass, todayDayCode, currentTime])

  // Handler for batch submission
  const handleBatchSubmit = (e) => {
    if (e) e.preventDefault()
    if (showSuggestions && highlightedIndex >= 0 && highlightedIndex < batchSuggestions.length) {
      handleQuickSelect(batchSuggestions[highlightedIndex])
      return
    }
    const trimmed = inputBatch.trim().toUpperCase()
    if (!trimmed) {
      setInputError('Please enter your batch number (e.g. 26BT16).')
      return
    }
    localStorage.setItem('student_hub_batch', trimmed)
    setSelectedBatch(trimmed)
    setIsChangingBatch(false)
    setInputError('')
    setShowSuggestions(false)
  }

  const handleQuickSelect = (batchCode) => {
    const trimmed = batchCode.trim().toUpperCase()
    localStorage.setItem('student_hub_batch', trimmed)
    setSelectedBatch(trimmed)
    setInputBatch(trimmed)
    setIsChangingBatch(false)
    setInputError('')
    setShowSuggestions(false)
  }

  // ── FIRST VISIT / BATCH INPUT SCREEN ─────────────────────────────────────
  if (!selectedBatch || isChangingBatch) {
    return (
      <div className="mx-auto w-full max-w-xl space-y-7 pb-12 pt-2">
        {/* Top Navigation */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => {
              if (isChangingBatch && selectedBatch) {
                setIsChangingBatch(false)
              } else if (onBack) {
                onBack()
              }
            }}
            type="button"
            id="back-from-batch-select"
            className="group inline-flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#000000] px-4 py-2 text-sm font-medium text-white/80 transition-all duration-150 hover:-translate-y-px hover:border-white/[0.3] hover:text-white shadow-sm"
          >
            <ArrowLeft size={16} className="transition-transform duration-150 group-hover:-translate-x-0.5" />
            <span>{isChangingBatch && selectedBatch ? 'Cancel' : 'Back to Homepage'}</span>
          </button>
        </div>

        {/* Batch Input Card */}
        <div
          className="relative overflow-visible rounded-3xl p-7 sm:p-9 shadow-xl"
          style={{
            background: `linear-gradient(to right, ${hexToRgba('#3e83fa', 0.18)} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
          }}
        >
          <div
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-12 w-1.5 rounded-full"
            style={{ background: '#3e83fa' }}
          />

          <div className="relative space-y-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#3e83fa]/15 border border-[#3e83fa]/25 text-[#3e83fa]">
              <GraduationCap size={24} />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Your Timetable
              </h1>
              <p className="text-sm text-white/55 sm:text-[15px]">
                Enter your batch number to view your personalized class schedule, room venues, and live period countdowns.
              </p>
            </div>

            <form onSubmit={handleBatchSubmit} className="space-y-4 pt-2">
              <div className="space-y-1.5" ref={inputContainerRef}>
                <label htmlFor="batch-input" className="block text-xs font-semibold uppercase tracking-wider text-white/60">
                  Enter your batch number
                </label>
                <div className="relative">
                  <input
                    id="batch-input"
                    type="text"
                    value={inputBatch}
                    onChange={(e) => {
                      setInputBatch(e.target.value)
                      setShowSuggestions(true)
                      if (inputError) setInputError('')
                    }}
                    onFocus={() => {
                      if (inputBatch.trim()) setShowSuggestions(true)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault()
                        if (!showSuggestions) {
                          setShowSuggestions(true)
                        } else if (batchSuggestions.length > 0) {
                          setHighlightedIndex((prev) => (prev < batchSuggestions.length - 1 ? prev + 1 : 0))
                        }
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault()
                        if (!showSuggestions) {
                          setShowSuggestions(true)
                        } else if (batchSuggestions.length > 0) {
                          setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : batchSuggestions.length - 1))
                        }
                      } else if (e.key === 'Escape') {
                        setShowSuggestions(false)
                        setHighlightedIndex(-1)
                      } else if (e.key === 'Enter') {
                        if (showSuggestions && highlightedIndex >= 0 && highlightedIndex < batchSuggestions.length) {
                          e.preventDefault()
                          handleQuickSelect(batchSuggestions[highlightedIndex])
                        }
                      }
                    }}
                    placeholder="e.g. 26BT16"
                    autoFocus
                    autoComplete="off"
                    role="combobox"
                    aria-expanded={showSuggestions && batchSuggestions.length > 0}
                    aria-autocomplete="list"
                    aria-controls="batch-suggestions-list"
                    className={`w-full rounded-full border border-white/[0.15] bg-black/60 pl-5 ${inputBatch ? 'pr-20' : 'pr-14'} py-3.5 text-base font-semibold tracking-wider text-white placeholder-white/25 shadow-inner transition-all focus:border-[#3e83fa] focus:outline-none focus:ring-1 focus:ring-[#3e83fa]`}
                  />

                  {/* Clear button if input has text */}
                  {inputBatch && (
                    <button
                      type="button"
                      onClick={() => {
                        setInputBatch('')
                        setHighlightedIndex(-1)
                        setShowSuggestions(false)
                      }}
                      aria-label="Clear batch input"
                      className="absolute right-12 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <X size={15} />
                    </button>
                  )}

                  <button
                    type="submit"
                    aria-label="Continue"
                    className="group absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white text-black shadow-md transition-all hover:bg-white/90 hover:scale-105 active:scale-95"
                  >
                    <ArrowRight size={18} strokeWidth={2.5} className="text-black transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>

                  {/* Autocomplete Suggestions Floating Dropdown */}
                  {showSuggestions && inputBatch.trim() && (
                    <div
                      id="batch-suggestions-list"
                      role="listbox"
                      className="absolute left-0 right-0 top-full mt-2 z-50 overflow-hidden rounded-2xl border border-white/15 bg-[#0a0a0f]/95 shadow-2xl backdrop-blur-xl"
                    >
                      <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2 text-[11px] font-medium text-white/50 bg-white/[0.02]">
                        <span>
                          {batchSuggestions.length > 0
                            ? `Found ${batchSuggestions.length} matching batch${batchSuggestions.length === 1 ? '' : 'es'}`
                            : 'No matching batches'}
                        </span>
                        {batchSuggestions.length > 0 && (
                          <span className="text-[10px] text-white/35 hidden sm:inline">Use ↑↓ keys & Enter</span>
                        )}
                      </div>

                      {batchSuggestions.length > 0 ? (
                        <div className="max-h-60 overflow-y-auto divide-y divide-white/[0.04]">
                          {batchSuggestions.map((batchCode, idx) => {
                            const q = inputBatch.trim().toUpperCase()
                            const isExact = batchCode === q
                            const isPrefix = !isExact && batchCode.startsWith(q)
                            const isHighlighted = highlightedIndex === idx

                            return (
                              <div
                                key={batchCode}
                                id={`batch-opt-${idx}`}
                                role="option"
                                aria-selected={isHighlighted}
                                ref={(el) => {
                                  suggestionItemRefs.current[idx] = el
                                }}
                                onMouseDown={(e) => {
                                  e.preventDefault()
                                  handleQuickSelect(batchCode)
                                }}
                                onMouseEnter={() => setHighlightedIndex(idx)}
                                className={`group flex items-center justify-between px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                                  isHighlighted ? 'bg-[#3e83fa]/25 text-white' : 'text-white/80 hover:bg-white/[0.06] hover:text-white'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <span className="font-semibold tracking-wider font-mono text-[13px] sm:text-sm">
                                    {highlightMatch(batchCode, inputBatch)}
                                  </span>
                                  {isExact && (
                                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400 border border-emerald-500/30">
                                      Exact
                                    </span>
                                  )}
                                  {isPrefix && (
                                    <span className="rounded bg-[#3e83fa]/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#3e83fa] border border-[#3e83fa]/30">
                                      Prefix
                                    </span>
                                  )}
                                  {!isExact && !isPrefix && (
                                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/50 border border-white/10">
                                      Contains
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 text-xs text-white/40 group-hover:text-white transition-colors">
                                  <span className="hidden sm:inline text-[11px]">Select</span>
                                  <ChevronRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <div className="px-4 py-3 text-xs text-white/50">
                          No batches found starting with or containing <span className="font-semibold text-white">"{inputBatch.trim()}"</span>.
                          <p className="mt-1 text-[11px] text-white/35">
                            You can still press Enter or click the arrow button to search anyway.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {inputError && (
                  <p className="flex items-center gap-1 text-xs text-rose-400 pt-1">
                    <AlertCircle size={13} />
                    <span>{inputError}</span>
                  </p>
                )}
              </div>
            </form>

            {/* Quick Suggestion / Matching Pills */}
            <div className="space-y-2 pt-3 border-t border-white/[0.08]">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
                  {inputBatch.trim() && batchSuggestions.length > 0
                    ? `Matching Batches (${batchSuggestions.length}):`
                    : 'Quick Select Samples:'}
                </p>
                {inputBatch.trim() && batchSuggestions.length > 12 && (
                  <span className="text-[10px] text-white/30">Showing top 12</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {(inputBatch.trim() && batchSuggestions.length > 0
                  ? batchSuggestions.slice(0, 12)
                  : QUICK_SUGGESTION_BATCHES
                ).map((batchCode) => (
                  <button
                    key={batchCode}
                    type="button"
                    onClick={() => handleQuickSelect(batchCode)}
                    className="group inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#000000] px-3 py-1 text-xs font-semibold text-white/70 transition-all hover:-translate-y-px hover:border-[#3e83fa]/50 hover:text-white hover:bg-[#3e83fa]/10 active:scale-95"
                  >
                    <span>{highlightMatch(batchCode, inputBatch)}</span>
                    <ChevronRight size={11} className="opacity-40 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── PERSONALIZED TIMETABLE VIEW ──────────────────────────────────────────
  return (
    <div className="mx-auto w-full max-w-4xl space-y-7 pb-12">
      {/* ── Top Bar ────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          onClick={onBack}
          type="button"
          id="back-to-homepage"
          className="group inline-flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#000000] px-4 py-2 text-sm font-medium text-white/80 transition-all duration-150 hover:-translate-y-px hover:border-white/[0.3] hover:text-white shadow-sm"
        >
          <ArrowLeft size={16} className="transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>Back to Homepage</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Active Batch Badge & Change Action */}
          <div
            onClick={() => {
              setInputBatch(selectedBatch)
              setIsChangingBatch(true)
            }}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/[0.15] bg-[#000000] px-4 py-2 text-sm font-medium text-white/90 shadow-sm transition-all hover:border-white/30 sm:px-5 sm:py-2"
          >
            <span className="text-xs font-medium text-white/50 sm:text-sm">Batch:</span>
            <span className="text-sm font-bold tracking-wider text-white sm:text-base">{selectedBatch}</span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                setInputBatch(selectedBatch)
                setIsChangingBatch(true)
              }}
              type="button"
              className="ml-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1 text-xs font-semibold text-[#3e83fa] transition-all group-hover:bg-[#3e83fa]/20 group-hover:text-white hover:bg-[#3e83fa]/25"
            >
              <Pencil size={13} />
              <span>Change</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Header Title ─────────────────────────────────────────── */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Class Timetable
        </h1>
      </div>

      {/* ── Hero Highlight: In Session / Next Up Class ─────────── */}
      {heroStatus && (
        <div
          className="relative overflow-hidden rounded-3xl p-6 shadow-lg transition-all duration-150 sm:p-7"
          style={{
            background: `linear-gradient(to right, ${hexToRgba(
              heroStatus.cfg.color,
              heroStatus.status === 'in_session' ? 0.24 : 0.16
            )} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
          }}
        >
          {/* Accent stripe */}
          <div
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
            style={{ background: heroStatus.cfg.color }}
          />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="rounded-full bg-[#000000] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
                  style={{
                    color: heroStatus.cfg.color,
                    border: `1px solid ${heroStatus.cfg.badgeBorder}`,
                  }}
                >
                  {heroStatus.status === 'in_session' && (
                    <span className="relative flex h-2 w-2">
                      <span
                        className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                        style={{ background: heroStatus.cfg.color }}
                      />
                      <span
                        className="relative inline-flex rounded-full h-2 w-2"
                        style={{ background: heroStatus.cfg.color }}
                      />
                    </span>
                  )}
                  {heroStatus.statusBadge}
                </span>

                <span className="rounded-full border border-white/[0.12] bg-[#000000] px-3 py-0.5 text-xs font-medium text-white/70">
                  {heroStatus.statusSubtitle}
                </span>
              </div>

              {heroStatus.classData ? (
                <div className="space-y-1.5 pt-1">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-xl font-bold text-white sm:text-2xl tracking-tight">
                        {getSubjectName(heroStatus.classData.courseCode)}
                      </h2>
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          borderColor: heroStatus.cfg.badgeBorder,
                          color: heroStatus.cfg.color,
                          background: 'rgba(0,0,0,0.5)',
                        }}
                      >
                        {heroStatus.cfg.shortLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-white/70 pt-1">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-sm font-semibold tracking-wide text-white shadow-sm"
                      style={{
                        background: 'rgba(255, 255, 255, 0.08)',
                        borderColor: 'rgba(255, 255, 255, 0.15)',
                      }}
                    >
                      <Clock size={14} style={{ color: heroStatus.cfg.color }} />
                      <span>{heroStatus.classData.time}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-black/60 px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                      <MapPin size={13} style={{ color: heroStatus.cfg.color }} />
                      <span>Venue: {heroStatus.classData.room || 'TBA'}</span>
                      {heroStatus.classData.room && getRoomFloor(heroStatus.classData.room) && (
                        <>
                          <span className="text-white/30">•</span>
                          <span className="text-white/80 font-medium">{getRoomFloor(heroStatus.classData.room)}</span>
                        </>
                      )}
                    </span>
                    {heroStatus.classData.faculty && (
                      <span className="flex items-center gap-1.5 text-white/60">
                        <Users size={14} className="text-white/40" />
                        Faculty: {heroStatus.classData.faculty}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="pt-1">
                  <p className="text-lg font-semibold text-white">
                    {heroStatus.statusBadge === 'Weekend'
                      ? 'Enjoy your weekend!'
                      : 'All classes completed for today.'}
                  </p>
                  <p className="text-xs text-white/45 mt-0.5">
                    Review your coursework or check tomorrow's schedule below.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Weekday Switcher ────────────────────────────────────── */}
      <div className="space-y-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/45">
            Select Day:
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {WEEKDAYS.map((day) => {
            const isSelected = activeDay === day.id
            const isToday = todayDayCode === day.id
            const countForDay = batchSchedule.filter((r) => r.day === day.id).length

            // Pill styling with vivid green tint highlighting today
            let pillClass = ''
            if (isToday) {
              pillClass = isSelected
                ? 'border-[#40ff4d]/70 bg-[#40ff4d]/20 text-white shadow-lg shadow-[#40ff4d]/15 ring-1 ring-[#40ff4d]/40'
                : 'border-[#40ff4d]/40 bg-[#40ff4d]/10 text-white hover:border-[#40ff4d]/70 hover:bg-[#40ff4d]/15 hover:text-white'
            } else {
              pillClass = isSelected
                ? 'border-white/35 bg-white/15 text-white shadow-md'
                : 'border-white/[0.08] bg-[#000000] text-white/60 hover:border-white/20 hover:text-white'
            }

            return (
              <button
                key={day.id}
                type="button"
                onClick={() => setActiveDay(day.id)}
                className={`group relative flex flex-col items-center justify-center rounded-full border py-2.5 px-3 sm:px-4 text-center transition-all ${pillClass}`}
              >
                {/* Day name */}
                <span className="text-sm font-bold tracking-tight">{day.short}</span>

                {/* Class count pill */}
                <span className={`text-[11px] ${isToday ? 'text-[#40ff4d]/90 font-medium' : 'text-white/40 group-hover:text-white/60'}`}>
                  {countForDay === 0 ? 'No classes' : `${countForDay} class${countForDay === 1 ? '' : 'es'}`}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Day's Class Schedule List ──────────────────────────── */}
      <div className="space-y-3 pt-1">
        <div>
          <h2 className="text-lg font-bold text-white">
            {WEEKDAYS.find((d) => d.id === activeDay)?.label || activeDay} Schedule
          </h2>
        </div>

        {/* Classes list */}
        {dayClasses.length > 0 ? (
          <div className="space-y-2.5">
            {dayClasses.map((item, idx) => {
              const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.L
              const Icon = cfg.icon

              const breakInfo = idx > 0 ? getBreakBetween(dayClasses[idx - 1].time, item.time) : null

              // Identify if this period is active right now
              const isOngoing =
                Boolean(ongoingClass) &&
                item.day === ongoingClass.day &&
                item.time === ongoingClass.time &&
                item.courseCode === ongoingClass.courseCode

              // Identify if this period is the next upcoming class
              const isNextUpcoming =
                !isOngoing &&
                Boolean(nextUpcomingClass) &&
                item.day === nextUpcomingClass.day &&
                item.time === nextUpcomingClass.time &&
                item.courseCode === nextUpcomingClass.courseCode

              let cardHighlightClass = ''
              let cardBg = `linear-gradient(to right, ${hexToRgba(cfg.color, 0.08)} 0%, rgba(255, 255, 255, 0.02) 40%, rgba(0, 0, 0, 0) 100%), #000000`
              let stripeColor = cfg.color

              if (isOngoing) {
                cardHighlightClass = 'shadow-lg shadow-[#40ff4d]/20'
                cardBg = `linear-gradient(to right, ${hexToRgba('#40ff4d', 0.22)} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`
                stripeColor = '#40ff4d'
              } else if (isNextUpcoming) {
                cardHighlightClass = 'shadow-lg shadow-[#3e83fa]/20'
                cardBg = `linear-gradient(to right, ${hexToRgba('#3e83fa', 0.22)} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`
                stripeColor = '#3e83fa'
              }

              // Duration-based height scaling for classes longer than 1 hour
              const durationMin = getTimeSlotEndMinutes(item.time) - getTimeSlotMinutes(item.time)
              let cardHeightClass = 'p-4 sm:p-5'
              let stripeHeightClass = 'h-8'

              if (durationMin > 135) {
                // 3 or more periods (e.g. 3-hour workshop or practical)
                cardHeightClass = 'p-5 sm:p-7 min-h-[160px] sm:min-h-[175px] flex flex-col justify-center'
                stripeHeightClass = 'h-20 sm:h-24'
              } else if (durationMin > 60) {
                // More than 1 hour (e.g. 2-period lab/lecture or 1.5-hour class)
                cardHeightClass = 'p-5 sm:p-6 min-h-[120px] sm:min-h-[135px] flex flex-col justify-center'
                stripeHeightClass = 'h-14 sm:h-16'
              }

              return (
                <div key={idx} className="space-y-2.5">
                  {breakInfo && (
                    <div className="relative flex items-center justify-center py-1">
                      <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-[#40ff4d]/15" />
                      </div>
                      <div className="relative inline-flex items-center gap-2 rounded-full border border-[#40ff4d]/30 bg-[#07170a] px-3.5 py-1 text-xs font-semibold text-[#40ff4d] shadow-sm backdrop-blur-sm">
                        <Coffee size={13} className="text-[#40ff4d] shrink-0" />
                        <span className="tracking-wide uppercase font-bold text-[11px]">BREAK</span>
                        <span className="text-[#40ff4d]/40">·</span>
                        <span className="font-medium text-[#e4fbe6]">{breakInfo.timeRange}</span>
                        {breakInfo.durationText && (
                          <span className="text-[#40ff4d]/70 text-[11px] font-normal">
                            ({breakInfo.durationText})
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    className={`group relative overflow-hidden rounded-2xl ${cardHeightClass} transition-all duration-150 ${cardHighlightClass}`}
                    style={{ background: cardBg }}
                  >
                  {/* Accent stripe on the right */}
                  <div
                    className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${stripeHeightClass} w-1.5 rounded-full transition-all`}
                    style={{ background: stripeColor }}
                  />

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between w-full">
                    {/* Left: Time & Type & Course Code */}
                    <div className="flex items-start sm:items-center gap-3.5">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                        style={{
                          background: `${cfg.color}1c`,
                          border: `1px solid ${cfg.badgeBorder}`,
                          color: cfg.color,
                        }}
                      >
                        <Icon size={20} />
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-white tracking-tight">
                            {getSubjectName(item.courseCode)}
                          </span>
                          <span
                            className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                            style={{
                              borderColor: cfg.badgeBorder,
                              color: cfg.color,
                              background: 'rgba(0,0,0,0.5)',
                            }}
                          >
                            {cfg.shortLabel}
                          </span>
                          {isOngoing && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#40ff4d] px-2.5 py-0.5 text-[10px] font-bold text-black uppercase tracking-wider shadow-sm shadow-[#40ff4d]/30">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75" />
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-black" />
                              </span>
                              <span>Ongoing</span>
                            </span>
                          )}
                          {isNextUpcoming && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#3e83fa] px-2.5 py-0.5 text-[10px] font-bold text-black uppercase tracking-wider shadow-sm shadow-[#3e83fa]/30">
                              <span>Next Up</span>
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-0.5">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-sm font-semibold tracking-wide text-white shadow-sm"
                            style={{
                              background: isOngoing
                                ? 'rgba(64, 255, 77, 0.15)'
                                : isNextUpcoming
                                ? 'rgba(62, 131, 250, 0.15)'
                                : 'rgba(255, 255, 255, 0.08)',
                              borderColor: isOngoing
                                ? 'rgba(64, 255, 77, 0.5)'
                                : isNextUpcoming
                                ? 'rgba(62, 131, 250, 0.5)'
                                : 'rgba(255, 255, 255, 0.15)',
                            }}
                          >
                            <Clock size={14} style={{ color: isOngoing ? '#40ff4d' : isNextUpcoming ? '#3e83fa' : cfg.color }} />
                            <span>{item.time}</span>
                          </span>
                          {item.faculty && (
                            <span className="flex items-center gap-1 text-xs text-white/60">
                              <Users size={12} className="text-white/40" />
                              {item.faculty}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Room Venue Pill */}
                    <div className="flex items-center gap-2 pl-14 sm:pl-0">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-black/60 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm">
                        <MapPin size={13} style={{ color: cfg.color }} />
                        <span>Venue: {item.room || 'TBA'}</span>
                        {item.room && getRoomFloor(item.room) && (
                          <>
                            <span className="text-white/30">•</span>
                            <span className="text-white/80 font-medium">{getRoomFloor(item.room)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Multi-batch attendance note if applicable */}
                  {item.batches && item.batches.length > 1 && (
                    <div className="mt-2.5 pt-2 border-t border-white/[0.05] text-[11px] text-white/40 flex items-center gap-1.5">
                      <span>Co-attending:</span>
                      <span className="text-white/60 font-mono">
                        {item.batches.filter((b) => b.toUpperCase() !== selectedBatch.toUpperCase()).slice(0, 6).join(', ')}
                        {item.batches.length - 1 > 6 && ` +${item.batches.length - 7} more`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
          </div>
        ) : batchSchedule.length === 0 ? (
          /* Entire batch has 0 classes in this semester */
          <div className="rounded-3xl bg-[#000000] p-8 text-center space-y-4 shadow-lg">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <AlertCircle size={22} />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-white">
                No classes found for Batch "{selectedBatch}"
              </h3>
              <p className="text-xs text-white/50 leading-relaxed">
                We couldn't find any scheduled periods for batch <span className="text-white font-mono">{selectedBatch}</span>. Please check or change your batch number.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setInputBatch(selectedBatch)
                  setIsChangingBatch(true)
                }}
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-white/90 transition-all shadow-md"
              >
                Change Batch
              </button>
            </div>
          </div>
        ) : (
          /* Batch has classes in semester, but none on this activeDay */
          <div className="rounded-3xl bg-[#000000] p-8 text-center space-y-3 shadow-lg">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-white/40">
              <Coffee size={22} />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h3 className="text-base font-semibold text-white">
                No classes scheduled for {WEEKDAYS.find((d) => d.id === activeDay)?.label || activeDay}
              </h3>
              <p className="text-xs text-white/45">
                Batch {selectedBatch} has no lecture, lab, or tutorial slots on this day.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
