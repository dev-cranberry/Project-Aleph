/**
 * BentoGrid.jsx
 *
 * Four compact launcher cards arranged in the Animata bento layout.
 * Visual reference: the Animata Three() component screenshot.
 *
 * Layout (desktop):
 *   ┌──────────────────┬──────────────┐
 *   │                  │  Campus Lynx │
 *   │   Timetable      ├──────────────┤
 *   │  (row-span-2)    │  Mess        │
 *   ├──────────────────┴──────────────┤
 *   │         Moodle  (horizontal)    │
 *   └─────────────────────────────────┘
 *
 * Mobile: single-column stack.
 *
 * Each card is a plain clickable link.
 * Replace href="#" with the real platform URL when available.
 */

import { ArrowUpRight, UserSearch } from 'lucide-react'
import { cn } from '../lib/utils'

// ── Shared primitives ──────────────────────────────────────────────────────

/**
 * Converts hex color code to rgba string with specified opacity.
 */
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

/**
 * Common outer container for every Bento card.
 * Accepts accent color to project the left-to-right opacity gradient.
 */
function Card({ href, id, className, children, onClick, accent = '#ffffff' }) {
  const isExternal = href && href !== '#' && !href.startsWith('#')
  const Component = href ? 'a' : 'div'
  return (
    <Component
      href={href}
      id={id}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      onClick={(e) => {
        if (onClick) {
          onClick(e)
        } else if (!isExternal && href) {
          e.preventDefault()
        }
      }}
      className={cn(
        'group relative overflow-hidden rounded-3xl',
        'transition-all duration-150 ease-out',
        href || onClick ? 'cursor-pointer hover:-translate-y-px hover:shadow-lg hover:shadow-black/50' : 'cursor-default',
        className,
      )}
      style={{
        background: `linear-gradient(to right, ${hexToRgba(accent, 0.20)} 0%, rgba(255, 255, 255, 0.05) 40%, rgba(0, 0, 0, 0) 100%), #000000`,
      }}
    >
      {children}
    </Component>
  )
}

/** Pill-shaped accent element on the right side of every card. */
function Stripe({ color }) {
  return (
    <div
      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-10 w-1.5 rounded-full"
      style={{
        background: color,
      }}
    />
  )
}

/** Tinted circle holding a small icon with a matching thin accent border. */
function IconBadge({ src, alt, accent }) {
  return (
    <div
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-150"
      style={{
        background: `${accent}1c`,
        border: `1px solid ${hexToRgba(accent, 0.5)}`,
      }}
    >
      <img src={src} alt={alt} className="h-8 w-8 object-contain" />
    </div>
  )
}

/** Small arrow in the top-right corner indicating this is a link. */
function CornerArrow({ accent }) {
  return (
    <ArrowUpRight
      size={17}
      className="absolute right-4 top-4 opacity-20 transition-opacity duration-150 group-hover:opacity-55"
      style={{ color: accent }}
    />
  )
}

// ── Individual cards ───────────────────────────────────────────────────────

/**
 * Timetable — the dominant left card.
 * Spans two grid rows on desktop.
 * Icon sits at the top; platform name anchors at the bottom.
 * This gives it weight without forcing a fixed pixel height.
 */
function TimetableCard({ onOpenTimetable }) {
  const accent = '#9ca3af'
  return (
    <Card
      href="#timetable"
      id="card-timetable"
      className="sm:col-span-2 cursor-pointer"
      accent={accent}
      onClick={onOpenTimetable}
    >
      <Stripe color={accent} />
      <div className="flex items-center gap-4 px-5 py-6 sm:px-6 sm:py-7">
        <IconBadge src="/icons/timetable.png" alt="Timetable" accent={accent} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-white/90">Timetable</p>
          <p className="mt-1 text-[13px] text-white/30">View your class schedule</p>
        </div>
        <ArrowUpRight
          size={17}
          className="ml-auto shrink-0 opacity-25 transition-all duration-200 group-hover:opacity-100 group-hover:drop-shadow-[0_0_8px_rgba(156,163,175,0.85)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          style={{ color: accent }}
        />
      </div>
    </Card>
  )
}

/**
 * Faculty — faculty availability and free-slot lookup card.
 * Horizontal layout matching Timetable, Mess, and Academic Calendar.
 */
function FacultyCard({ onOpenFaculty }) {
  const accent = '#a855f7'
  return (
    <Card
      href="#faculty"
      id="card-faculty"
      className="sm:col-span-2 cursor-pointer"
      accent={accent}
      onClick={(e) => {
        e.preventDefault()
        if (onOpenFaculty) onOpenFaculty()
      }}
    >
      <Stripe color={accent} />
      <div className="flex items-center gap-4 px-5 py-6 sm:px-6 sm:py-7">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-150"
          style={{
            background: `${accent}1c`,
            border: `1px solid ${hexToRgba(accent, 0.5)}`,
          }}
        >
          <UserSearch size={24} style={{ color: accent }} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-white/90">Faculty</p>
          <p className="mt-1 text-[13px] text-white/30">
            See which faculty is free and when
          </p>
        </div>
        <ArrowUpRight
          size={17}
          className="ml-auto shrink-0 opacity-20 transition-opacity duration-150 group-hover:opacity-55"
          style={{ color: accent }}
        />
      </div>
    </Card>
  )
}

/**
 * Campus Lynx — student portal card.
 * Horizontal layout matching Moodle and LRC.
 */
function CampusLynxCard() {
  const accent = '#ff4050'
  return (
    <Card
      href="https://webportal.juit.ac.in:6011/studentportal/#/"
      id="card-campus-lynx"
      className="sm:col-span-2"
      accent={accent}
    >
      <Stripe color={accent} />
      <div className="flex items-center gap-4 px-5 py-6 sm:px-6 sm:py-7">
        <IconBadge src="/icons/campus-lynx.png" alt="Campus Lynx" accent={accent} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-white/90">Campus Lynx</p>
          <p className="mt-1 text-[13px] text-white/30">Student portal</p>
        </div>
        <ArrowUpRight
          size={17}
          className="ml-auto shrink-0 opacity-20 transition-opacity duration-150 group-hover:opacity-55"
          style={{ color: accent }}
        />
      </div>
    </Card>
  )
}

/**
 * Mess Schedule — daily meal schedule card.
 * Horizontal layout matching Moodle and LRC.
 */
function MessCard({ onOpenMess }) {
  const accent = '#40ff4d'
  return (
    <Card href="#" id="card-mess" className="sm:col-span-2" accent={accent} onClick={onOpenMess}>
      <Stripe color={accent} />
      <div className="flex items-center gap-4 px-5 py-6 sm:px-6 sm:py-7">
        <IconBadge src="/icons/mess.png" alt="Mess Schedule" accent={accent} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-white/90">Mess Schedule</p>
          <p className="mt-1 text-[13px] text-white/30">Daily meal schedule</p>
        </div>
        <ArrowUpRight
          size={17}
          className="ml-auto opacity-20 transition-opacity duration-150 group-hover:opacity-55"
          style={{ color: accent }}
        />
      </div>
    </Card>
  )
}

/**
 * Moodle — compact full-width bottom card.
 * Horizontal layout: icon → text → arrow.
 * sm:col-span-2 places it across both columns.
 */
function MoodleCard() {
  const accent = '#fabb3e'
  return (
    <Card
      href="https://lms.juit.ac.in/login/index.php"
      id="card-moodle"
      className="sm:col-span-2"
      accent={accent}
    >
      <Stripe color={accent} />
      <div className="flex items-center gap-4 px-5 py-6 sm:px-6 sm:py-7">
        <IconBadge src="/icons/moodle.png" alt="Moodle" accent={accent} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-white/90">Moodle</p>
          <p className="mt-1 text-[13px] text-white/30">Coursework &amp; resources</p>
        </div>
        <ArrowUpRight
          size={17}
          className="ml-auto shrink-0 opacity-20 transition-opacity duration-150 group-hover:opacity-55"
          style={{ color: accent }}
        />
      </div>
    </Card>
  )
}

/**
 * LRC — Learning Resource Centre / Library collections card.
 * Horizontal layout matching Moodle, sm:col-span-2 across both columns.
 */
function LRCCard() {
  const accent = '#ff63c3'
  return (
    <Card
      href="http://14.139.240.62/"
      id="card-lrc"
      className="sm:col-span-2"
      accent={accent}
    >
      <Stripe color={accent} />
      <div className="flex items-center gap-4 px-5 py-6 sm:px-6 sm:py-7">
        <IconBadge src="/icons/lrc.png" alt="LRC" accent={accent} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-white/90">LRC</p>
          <p className="mt-1 text-[13px] text-white/30 leading-snug">
            Catalogue of the library collections
          </p>
        </div>
        <ArrowUpRight
          size={17}
          className="ml-auto shrink-0 opacity-20 transition-opacity duration-150 group-hover:opacity-55"
          style={{ color: accent }}
        />
      </div>
    </Card>
  )
}

/**
 * Academic Calendar — semester dates, holidays, and schedule.
 * Horizontal layout matching LRC and Moodle, sm:col-span-2 across both columns.
 */
function AcademicCalendarCard({ onOpenCalendar }) {
  const accent = '#3e83fa'
  return (
    <Card
      href="#academic-calendar"
      id="card-academic-calendar"
      className="sm:col-span-2 cursor-pointer"
      accent={accent}
      onClick={(e) => {
        e.preventDefault()
        if (onOpenCalendar) onOpenCalendar()
      }}
    >
      <Stripe color={accent} />
      <div className="flex items-center gap-4 px-5 py-6 sm:px-6 sm:py-7">
        <IconBadge src="/icons/academic-calendar.png" alt="Academic Calendar" accent={accent} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-white/90">Academic Calendar</p>
          <p className="mt-1 text-[13px] text-white/30 leading-snug">
            Semester schedule, holidays &amp; examination dates
          </p>
        </div>
        <ArrowUpRight
          size={17}
          className="ml-auto shrink-0 opacity-20 transition-opacity duration-150 group-hover:opacity-55"
          style={{ color: accent }}
        />
      </div>
    </Card>
  )
}

// ── Root export ────────────────────────────────────────────────────────────

/**
 * The bento grid is scaled up proportionally to max-w-4xl.
 */
export default function BentoGrid({ onOpenCalendar, onOpenMess, onOpenTimetable, onOpenFaculty }) {
  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2">
      <TimetableCard onOpenTimetable={onOpenTimetable} />
      <FacultyCard onOpenFaculty={onOpenFaculty} />
      <MessCard onOpenMess={onOpenMess} />
      <AcademicCalendarCard onOpenCalendar={onOpenCalendar} />
      <CampusLynxCard />
      <MoodleCard />
      <LRCCard />

      {/* ── Feedback Pill ───────────────────────────────── */}
      <div className="sm:col-span-2 mt-2 flex justify-center">
        <a
          href="https://docs.google.com/forms/d/e/1FAIpQLSej1AsYtD-wQWIhZCYVPoReFdG__WTWlJxsx7uAnIktgbM8aA/viewform?usp=publish-editor"
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-black shadow-md transition-all duration-150 hover:-translate-y-px hover:bg-white/90"
        >
          <span>Feedback</span>
          <ArrowUpRight
            size={13}
            className="text-black transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </a>
      </div>
    </div>
  )
}
