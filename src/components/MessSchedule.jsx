import { useState, useMemo } from 'react'
import {
  ArrowLeft,
  Utensils,
  Coffee,
  Sun,
  Moon,
  Clock,
  Sparkles,
  Milk,
  Info,
  MapPin,
  Calendar as CalendarIcon
} from 'lucide-react'
import messData from '../mess_schedule/mess_data.json'

// Meal slot configuration matching JUIT Student Hub design tokens
const MEAL_CONFIG = {
  breakfast: {
    label: 'Breakfast',
    timing: messData.timings.breakfast,
    color: '#fabb3e',
    badgeBorder: 'rgba(250, 187, 62, 0.35)',
    icon: Coffee,
  },
  lunch: {
    label: 'Lunch',
    timing: messData.timings.lunch,
    color: '#3e83fa',
    badgeBorder: 'rgba(62, 131, 250, 0.35)',
    icon: Sun,
  },
  dinner: {
    label: 'Dinner',
    timing: messData.timings.dinner,
    color: '#40ff4d',
    badgeBorder: 'rgba(64, 255, 77, 0.35)',
    icon: Moon,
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

// Map JavaScript Date.getDay() (0=Sun, 1=Mon, ..., 6=Sat) to day ID
const DAY_MAP = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

export default function MessSchedule({ onBack }) {
  // Current real-time day selection
  const todayId = useMemo(() => {
    const dayIdx = new Date().getDay()
    return DAY_MAP[dayIdx] || 'tue'
  }, [])

  const [activeDay, setActiveDay] = useState(todayId) // 'mon' | 'tue' | ... | 'sun' | 'all' | 'milk'

  // Determine current or next upcoming meal for the featured highlight card and schedule highlighting
  const upcomingMeal = useMemo(() => {
    const now = new Date()
    const currentHours = now.getHours()
    const currentMinutes = now.getMinutes()
    const timeValue = currentHours * 60 + currentMinutes

    let mealKey = 'breakfast'
    let statusLabel = 'Upcoming Meal'
    let isServingNow = false
    let isTomorrow = false

    // Breakfast: 07:30 to 09:30 (450 to 570 mins)
    // Lunch: 12:15 to 14:15 (735 to 855 mins)
    // Dinner: 19:30 to 21:30 (1170 to 1290 mins)
    if (timeValue <= 570) {
      mealKey = 'breakfast'
      isServingNow = timeValue >= 450
      statusLabel = isServingNow ? 'Serving Now • Breakfast' : 'Upcoming Breakfast'
    } else if (timeValue <= 855) {
      mealKey = 'lunch'
      isServingNow = timeValue >= 735
      statusLabel = isServingNow ? 'Serving Now • Lunch' : 'Upcoming Lunch'
    } else if (timeValue <= 1290) {
      mealKey = 'dinner'
      isServingNow = timeValue >= 1170
      statusLabel = isServingNow ? 'Serving Now • Dinner' : 'Upcoming Dinner'
    } else {
      mealKey = 'breakfast'
      isServingNow = false
      isTomorrow = true
      statusLabel = "Tomorrow's Breakfast"
    }

    const dayIdx = now.getDay()
    const targetDayId = isTomorrow ? DAY_MAP[(dayIdx + 1) % 7] : todayId
    const targetDayData = messData.schedule.find((d) => d.id === targetDayId) || messData.schedule[0]

    const mealData = targetDayData.meals[mealKey]
    const cfg = MEAL_CONFIG[mealKey]

    return {
      dayName: targetDayData.day,
      targetDayId,
      mealKey,
      isServingNow,
      statusLabel,
      cfg,
      items: mealData.items,
      sweetDish: mealData.sweetDish,
      extras: mealData.extras,
    }
  }, [todayId])

  // Current day's meals
  const displayedDays = useMemo(() => {
    if (activeDay === 'all') return messData.schedule
    return messData.schedule.filter((d) => d.id === activeDay)
  }, [activeDay])

  return (
    <div className="mx-auto w-full max-w-4xl space-y-7 pb-12">
      {/* ── Top Navigation & Back Action ────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          onClick={onBack}
          type="button"
          id="back-to-homepage"
          className="group inline-flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#000000] px-4 py-2 text-sm font-medium text-white/80 transition-all duration-150 hover:-translate-y-px hover:border-white/[0.3] hover:text-white shadow-sm"
        >
          <ArrowLeft size={16} className="transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>Back to Homepage</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#40ff4d]/30 bg-[#000000] px-3.5 py-1.5 text-xs font-medium text-[#40ff4d]">
            <Utensils size={13} />
            {messData.diningHall}
          </span>
          <span className="hidden text-xs text-white/30 sm:inline">
            {messData.month}
          </span>
        </div>
      </div>

      {/* ── Header Title & Subtitle ─────────────────────────────── */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Mess Schedule
        </h1>
      </div>

      {/* ── Featured Next Meal ─────────────────────────────────── */}
      {upcomingMeal && (
        <div
          className="relative overflow-hidden rounded-3xl p-6 shadow-lg transition-all duration-150 sm:p-7"
          style={{
            background: `linear-gradient(to right, ${hexToRgba(upcomingMeal.cfg.color, 0.22)} 0%, rgba(255, 255, 255, 0.06) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
          }}
        >
          {/* Accent pill element on right side */}
          <div
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
            style={{ background: upcomingMeal.cfg.color }}
          />
          <div className="relative space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="rounded-full bg-[#000000] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
                style={{
                  color: upcomingMeal.isServingNow ? '#40ff4d' : upcomingMeal.cfg.color,
                  border: `1px solid ${upcomingMeal.isServingNow ? 'rgba(64, 255, 77, 0.4)' : upcomingMeal.cfg.badgeBorder}`,
                }}
              >
                {upcomingMeal.isServingNow && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#40ff4d] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#40ff4d]" />
                  </span>
                )}
                <span>{upcomingMeal.statusLabel}</span>
              </span>
              <span className="rounded-full border border-white/[0.12] bg-[#000000] px-3 py-0.5 text-xs font-medium text-white/70">
                {upcomingMeal.dayName} • {upcomingMeal.cfg.timing}
              </span>
            </div>

            <h2 className="text-xl font-bold text-white sm:text-2xl flex items-center gap-2">
              <span>{upcomingMeal.cfg.label}</span>
            </h2>

            {/* Items tags preview */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {upcomingMeal.items.slice(0, 6).map((item, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-white/[0.08] bg-[#000000] px-2.5 py-1 text-xs text-white/80"
                >
                  {item}
                </span>
              ))}
              {upcomingMeal.items.length > 6 && (
                <span className="rounded-full border border-white/[0.08] bg-[#000000] px-2.5 py-1 text-xs text-white/45">
                  +{upcomingMeal.items.length - 6} more
                </span>
              )}
              {upcomingMeal.sweetDish && (
                <span className="rounded-full border border-[#ff63c3]/30 bg-[#000000] px-2.5 py-1 text-xs font-medium text-[#ff63c3] flex items-center gap-1">
                  <Sparkles size={11} />
                  {upcomingMeal.sweetDish}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Day Selection Tabs (Enlarged Pill Shaped Borders) ─── */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 border-b border-white/[0.08] pb-4">
        {messData.schedule.map((day) => {
          const isToday = day.id === todayId
          const isSelected = activeDay === day.id

          let pillClass = ''
          if (isToday) {
            pillClass = isSelected
              ? 'border-[#40ff4d]/70 bg-[#40ff4d]/20 text-white shadow-md shadow-[#40ff4d]/10'
              : 'border-[#40ff4d]/40 bg-[#40ff4d]/10 text-white hover:border-[#40ff4d]/70 hover:bg-[#40ff4d]/15'
          } else {
            pillClass = isSelected
              ? 'border-white/35 bg-white/10 text-white shadow-md'
              : 'border-white/[0.08] bg-[#000000] text-white/50 hover:border-white/[0.2] hover:text-white/80'
          }

          return (
            <button
              key={day.id}
              onClick={() => setActiveDay(day.id)}
              type="button"
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold sm:px-6 sm:py-3.5 sm:text-base transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${pillClass}`}
            >
              <span>{day.day}</span>
            </button>
          )
        })}

        <button
          onClick={() => setActiveDay('all')}
          type="button"
          className={`rounded-full border px-5 py-2.5 text-sm font-semibold sm:px-6 sm:py-3.5 sm:text-base transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
            activeDay === 'all'
              ? 'border-white/35 bg-[#000000] text-white shadow-md'
              : 'border-white/[0.08] bg-[#000000] text-white/50 hover:border-white/[0.2] hover:text-white/80'
          }`}
        >
          All Days
        </button>

        <button
          onClick={() => setActiveDay('milk')}
          type="button"
          className={`rounded-full border px-5 py-2.5 text-sm font-semibold sm:px-6 sm:py-3.5 sm:text-base transition-all duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] ${
            activeDay === 'milk'
              ? 'border-cyan-400/40 bg-[#000000] text-cyan-300 shadow-md'
              : 'border-white/[0.08] bg-[#000000] text-white/50 hover:border-white/[0.2] hover:text-white/80'
          }`}
        >
          Milk &amp; Guidelines
        </button>
      </div>

      {/* ── Content View ──────────────────────────────────────── */}
      <div key={activeDay} className="animate-tab-pane">
        {activeDay === 'milk' ? (
          /* ── Milk Distribution & Guidelines View ─────────────── */
          <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Milk Distribution Timings</h2>
            <p className="text-xs text-white/45 sm:text-sm">
              Daily night milk distribution schedule per hostel / dining hall.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {messData.milkDistribution.map((item, idx) => (
              <div
                key={idx}
                className="group relative overflow-hidden rounded-3xl p-5 shadow-sm transition-all duration-150 hover:-translate-y-px"
                style={{
                  background:
                    'linear-gradient(to right, rgba(6, 182, 212, 0.20) 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000',
                }}
              >
                {/* Accent pill on right */}
                <div
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
                  style={{ background: '#06b6d4' }}
                />

                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#000000] border border-cyan-400/30 text-cyan-400">
                  <Milk size={19} />
                </div>

                <div className="mt-4 space-y-1.5">
                  <span className="rounded-full bg-[#000000] border border-cyan-400/30 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                    {item.group}
                  </span>
                  <h3 className="text-base font-semibold text-white">{item.timing}</h3>
                  <div className="flex items-start gap-1.5 text-xs text-white/55 pt-1">
                    <MapPin size={13} className="shrink-0 mt-0.5 text-cyan-400/70" />
                    <span>{item.place}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dining Hall Guidelines Card */}
          <div
            className="group relative overflow-hidden rounded-3xl p-6 shadow-sm transition-all duration-150"
            style={{
              background:
                'linear-gradient(to right, rgba(250, 187, 62, 0.16) 0%, rgba(255, 255, 255, 0.04) 40%, rgba(0, 0, 0, 0) 100%), #000000',
            }}
          >
            <div
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
              style={{ background: '#fabb3e' }}
            />
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#000000] border border-amber-400/30 text-amber-400">
                <Info size={18} />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-white">Dining Hall Guidelines</h3>
                <ul className="space-y-1.5 text-xs text-white/60 sm:text-[13px]">
                  {messData.guidelines.map((guide, gIdx) => (
                    <li key={gIdx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400/70" />
                      <span>{guide}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ── Standard Day Menu View ──────────────────────────── */
        <div className="space-y-8">
          {/* Days Loop */}
          {displayedDays.map((dayData) => {
            const mealsToRender = Object.entries(dayData.meals)

            return (
              <div key={dayData.id} className="space-y-3.5">
                {/* Day Header (shown in All Days view) */}
                {activeDay === 'all' && (
                  <div className="flex items-center gap-2.5 pt-2">
                    <h2 className="text-lg font-bold text-white sm:text-xl">
                      {dayData.day}
                    </h2>
                    {dayData.id === todayId && (
                      <span className="rounded-full border border-[#40ff4d]/40 bg-[#40ff4d]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#40ff4d]">
                        Today
                      </span>
                    )}
                  </div>
                )}

                {/* Meal Cards */}
                <div className="grid grid-cols-1 gap-3.5">
                  {mealsToRender.map(([mealKey, mealDetails]) => {
                    const cfg = MEAL_CONFIG[mealKey]
                    const IconComponent = cfg.icon

                    const isHighlighted =
                      upcomingMeal &&
                      dayData.id === upcomingMeal.targetDayId &&
                      mealKey === upcomingMeal.mealKey

                    const isServingNow = isHighlighted && upcomingMeal.isServingNow

                    let cardBg = `linear-gradient(to right, ${hexToRgba(cfg.color, 0.18)} 0%, rgba(255, 255, 255, 0.04) 40%, rgba(0, 0, 0, 0) 100%), #000000`
                    let cardHighlightClass = 'hover:shadow-lg hover:shadow-black/60'
                    let stripeColor = cfg.color

                    if (isServingNow) {
                      cardHighlightClass = 'shadow-xl shadow-[#40ff4d]/20'
                      cardBg = `linear-gradient(to right, ${hexToRgba('#40ff4d', 0.26)} 0%, rgba(255, 255, 255, 0.06) 40%, rgba(0, 0, 0, 0) 100%), #000000`
                      stripeColor = '#40ff4d'
                    } else if (isHighlighted) {
                      cardHighlightClass = 'shadow-xl'
                      cardBg = `linear-gradient(to right, ${hexToRgba(cfg.color, 0.26)} 0%, rgba(255, 255, 255, 0.06) 40%, rgba(0, 0, 0, 0) 100%), #000000`
                    }

                    return (
                      <div
                        key={mealKey}
                        className={`group relative overflow-hidden rounded-3xl p-5 transition-all duration-150 sm:p-6 ${cardHighlightClass}`}
                        style={{
                          background: cardBg,
                          ...(isHighlighted && !isServingNow
                            ? {
                                boxShadow: `0 10px 25px -5px ${hexToRgba(cfg.color, 0.25)}`,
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
                          <div className="flex items-start gap-4">
                            {/* Icon Badge */}
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#000000]"
                              style={{ border: `1px solid ${cfg.badgeBorder}` }}
                            >
                              <IconComponent size={20} style={{ color: isServingNow ? '#40ff4d' : cfg.color }} />
                            </div>

                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h3 className="text-base font-semibold text-white/95 sm:text-lg">
                                  {cfg.label}
                                </h3>

                                {isServingNow && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#40ff4d] px-2.5 py-0.5 text-[10px] font-bold text-black uppercase tracking-wider shadow-sm shadow-[#40ff4d]/30">
                                    <span className="relative flex h-1.5 w-1.5">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75" />
                                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-black" />
                                    </span>
                                    <span>Serving Now</span>
                                  </span>
                                )}

                                {isHighlighted && !isServingNow && (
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
                                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide"
                                  style={{
                                    background: isHighlighted
                                      ? isServingNow
                                        ? 'rgba(64, 255, 77, 0.15)'
                                        : hexToRgba(cfg.color, 0.15)
                                      : 'rgba(0, 0, 0, 0.6)',
                                    color: isServingNow ? '#40ff4d' : isHighlighted ? '#ffffff' : cfg.color,
                                    border: `1px solid ${
                                      isHighlighted
                                        ? isServingNow
                                          ? 'rgba(64, 255, 77, 0.5)'
                                          : hexToRgba(cfg.color, 0.5)
                                        : cfg.badgeBorder
                                    }`,
                                  }}
                                >
                                  <Clock size={12} style={{ color: isServingNow ? '#40ff4d' : cfg.color }} />
                                  <span>{cfg.timing}</span>
                                </span>
                              </div>

                              {/* Food items pills */}
                              <div className="flex flex-wrap gap-1.5">
                                {mealDetails.items.map((item, idx) => (
                                  <span
                                    key={idx}
                                    className="rounded-full border border-white/[0.08] bg-[#000000] px-3 py-1 text-xs text-white/80 transition-colors hover:border-white/[0.2] hover:text-white"
                                  >
                                    {item}
                                  </span>
                                ))}
                              </div>

                              {/* Sweet Dish & Extras Highlights */}
                              {(mealDetails.sweetDish || mealDetails.extras) && (
                                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                                  {mealDetails.sweetDish && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff63c3]/35 bg-[#000000] px-3 py-1 font-medium text-[#ff63c3]">
                                      <Sparkles size={13} />
                                      <span>Sweet: <strong>{mealDetails.sweetDish}</strong></span>
                                    </span>
                                  )}
                                  {mealDetails.extras?.map((extra, eIdx) => (
                                    <span
                                      key={eIdx}
                                      className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-[#000000] px-3 py-1 font-medium text-cyan-300"
                                    >
                                      <Milk size={13} />
                                      <span>{extra}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Right side meal info badge */}
                          <div className="flex shrink-0 items-center sm:self-start">
                            <span className="rounded-full bg-[#000000] px-3.5 py-1 text-xs font-medium text-white/50 border border-white/[0.08]">
                              {dayData.day}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
      </div>
    </div>
  )
}
