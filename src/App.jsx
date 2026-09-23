import { useState, useEffect } from 'react'
import { Analytics } from '@vercel/analytics/react'
import BentoGrid from './components/BentoGrid.jsx'
import AcademicCalendar from './components/AcademicCalendar.jsx'
import MessSchedule from './components/MessSchedule.jsx'
import Timetable from './components/Timetable.jsx'

// ── Helpers ────────────────────────────────────────────────────────────────

/**
 * Formats a Date into "8:45 AM" style.
 * @param {Date} date
 * @returns {string}
 */
function formatTime(date) {
  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

/**
 * Formats a Date into "Saturday, 20 September 2026" style.
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// ── Root App Component ─────────────────────────────────────────────────────

export default function App() {
  const [now, setNow] = useState(new Date())
  const [currentView, setCurrentView] = useState('hub') // 'hub' | 'academic-calendar' | 'mess-schedule' | 'timetable'

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer) // cleanup on unmount
  }, [])

  // Listen to hash changes and clicks on #card-mess and #card-timetable
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash
      if (hash === '#academic-calendar') setCurrentView('academic-calendar')
      else if (hash === '#mess-schedule' || hash === '#card-mess' || hash === '#mess') setCurrentView('mess-schedule')
      else if (hash === '#timetable' || hash === '#card-timetable') setCurrentView('timetable')
      else if (hash === '' || hash === '#hub') setCurrentView('hub')
    }

    handleHash()
    window.addEventListener('hashchange', handleHash)

    // Listen to click on #card-mess and #card-timetable so that clicking homepage cards
    // smoothly opens the respective pages without modifying the BentoGrid components!
    const handleGlobalClick = (e) => {
      const messCard = e.target.closest('#card-mess')
      if (messCard) {
        e.preventDefault()
        setCurrentView('mess-schedule')
        return
      }

      const timetableCard = e.target.closest('#card-timetable')
      if (timetableCard) {
        e.preventDefault()
        setCurrentView('timetable')
        return
      }
    }

    document.addEventListener('click', handleGlobalClick)

    return () => {
      window.removeEventListener('hashchange', handleHash)
      document.removeEventListener('click', handleGlobalClick)
    }
  }, [])

  const handleBackToHub = () => {
    if (window.location.hash) {
      history.pushState(null, '', window.location.pathname)
    }
    setCurrentView('hub')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div id="app">

      {/* ── Header ─────────────────────────────────────── */}
      <header className="hub-header">
        <div className="header-inner">
          <div
            className="header-logo cursor-pointer select-none"
            onClick={handleBackToHub}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleBackToHub()
            }}
          >
            <img
              src="/icons/Student Hub.png"
              alt="JUIT Student Hub"
              className="logo-icon"
            />
            <div>
              <h1 className="header-title">JUIT Student Hub</h1>
              <p className="header-subtitle">All of JUIT</p>
            </div>
          </div>
          <div className="header-meta" id="header-meta">
            <span>{formatTime(now)}</span>
            <br />
            <span>{formatDate(now)}</span>
          </div>
        </div>
      </header>

      {/* ── Main Content Area ───────────────────────────── */}
      <main className="hub-main">
        {currentView === 'hub' ? (
          <>
            <section className="welcome-section">
              <p className="welcome-text font-bold">Welcome</p>
            </section>

            <section aria-label="University platforms">
              <BentoGrid
                onOpenCalendar={() => setCurrentView('academic-calendar')}
                onOpenMess={() => setCurrentView('mess-schedule')}
                onOpenTimetable={() => setCurrentView('timetable')}
              />
            </section>
          </>
        ) : currentView === 'academic-calendar' ? (
          <AcademicCalendar onBack={handleBackToHub} />
        ) : currentView === 'mess-schedule' ? (
          <MessSchedule onBack={handleBackToHub} />
        ) : (
          <Timetable onBack={handleBackToHub} />
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="hub-footer">
        <p>© 2026 JUIT Student Hub ~ Project Aleph · Built by Dev.B</p>
      </footer>

      {/* ── Vercel Web Analytics ───────────────────────── */}
      <Analytics />

    </div>
  )
}
