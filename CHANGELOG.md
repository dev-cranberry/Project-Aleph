# Changelog

All notable changes to JUIT Student Hub will be documented here.

---

## [0.5.0] — 2026-09-22

### Added
- **Progressive Web App (PWA) Support**:
  - Integrated `vite-plugin-pwa` with automatic service worker registration and lifecycle updates.
  - Added Web App Manifest (`manifest.webmanifest`) configured with dark theme (`#000000`), standalone display mode, portrait orientation, and official JUIT Student Hub branding.
  - Generated standard PWA icon set (`/pwa-192x192.png`, `/pwa-512x512.png`, `/pwa-maskable-512x512.png`, and `/apple-touch-icon.png`).
  - Configured Workbox caching strategy: precached static assets, `StaleWhileRevalidate` for scripts/styles, and non-aggressive `NetworkFirst` caching for timetable, mess, and calendar JSON data so students always see fresh schedules.
- **Personalized Batch Timetable Engine**:
  - Rebuilt Timetable around student batch personalization with persistent `localStorage` storage (`student_hub_batch`).
  - First-visit batch selection card with circular logo, pill-shaped input, circular white arrow action button, and quick suggestion pills.
  - Integrated official course-code-to-subject-name mapping (`src/timetable/course_mappings.json`), displaying clean subject titles (e.g. `SDF`, `English`, `Mathematics`) rather than cryptic codes.
  - Real-time detection and visual highlighting for both currently ongoing classes (`#40ff4d` green glowing ring/badge) and the next upcoming period (`#3e83fa` blue glowing ring/badge).
- **Academic Calendar Live Upcoming Milestones**:
  - Dynamic filtering in All Events, Exams & Results, Classes & Registration, and Fests & Activities to automatically hide past concluded events.
  - Automatically highlights the earliest upcoming milestone in each category with elevated ambient glow, highlighted date pill, and "Next Up" / "Happening Now" status badges.
- **Mess Schedule Real-time Meal Indicators**:
  - Real-time meal detection highlighting the currently serving meal with pulsing "Serving Now" status badge or the upcoming meal with "Next Up" badge.
  - Green-tinted pill styling for the current day switcher without redundant text badges.

### Changed
- **Homepage Bento Grid**:
  - Reordered launcher cards to: Time Table, Mess Schedule, Academic Calendar, Campus Lynx, Moodle, LRC.
  - Added matching thin colored borders around the icon badge of every card.
- **Timetable UI Refinements**:
  - Converted time highlights, room venues, and class type badges (`Lecture`, `Practical`, `Tutorial`) to `rounded-full` pill geometry.
  - Removed all card borders across the Timetable page for a consistent borderless card aesthetic.
  - Enlarged the batch change pill at the top with a dedicated pencil button and larger touch targets.
  - Removed course code subtitles from both the hero card and scheduled class cards.
- **Academic Calendar Search**:
  - Added a uniform thin white border across the search pill and removed the bottom highlight bar.
  - Removed the `"Showing xyz events in ..."` note from above the event list.

---

## [0.4.0] — 2026-09-22

### Added
- **Timetable Module** (`src/components/Timetable.jsx`):
  - Ingested and parsed university timetable data from `src/timetable/` (`odd_sem.json`, `even_sem.json`, `summer_sem.json`).
  - Implemented semester switching (Odd Semester, Even Semester, Summer Semester) matching Academic Calendar design.
  - Built real-time **In Session / Upcoming Class Period** featured highlight card based on live system clock.
  - Added dual view modes: **By Time Slot** (period-by-period breakdown across all teaching venues) and **By Room / Venue** (individual room schedules including Drawing Hall DRAWR1).
  - Added session type filtering for Lectures (L), Practicals (P), and Tutorials (T).
  - Added enlarged weekday pill switcher with a real-time "Today" indicator.
  - Added university L-T-P credit structure guide and "Back to Homepage" top pill navigation.
- **Mess Schedule Module** (`src/components/MessSchedule.jsx`):
  - Extracted and decoded official Annapurna Dining Hall weekly menu from `src/mess_schedule/Mess Schedule.json` into structured `src/mess_schedule/mess_data.json`.
  - Full daily menus for Monday through Sunday covering Breakfast, Lunch, Dinner, sweet dishes, and hot/cold milk extras.
  - Featured real-time **Upcoming Meal** highlight card that dynamically detects the next meal based on current system time.
  - Dedicated **Milk & Guidelines** section displaying hostel-specific milk distribution timings/venues (Girls, Boys, First-Year Boys) and dining hall rules.
  - Enlarged day-selection pill tabs with live "Today" status indicator.
  - Top "Back to Homepage" pill navigation with smooth transition and URL hash cleanup.
- **Feedback Form Integration** (`src/components/BentoGrid.jsx`):
  - Added a high-contrast white pill with black text and arrow linking directly to the student feedback Google Form.

### Changed
- Connected homepage **Timetable** card to open the new interactive Timetable page via event delegation without modifying `BentoGrid.jsx`.
- Activated the **Mess Schedule** card on the homepage bento grid (removed the "Coming Soon" badge).
- Cleaned up homepage footer to `© 2026 JUIT Student Hub · Built by Dev`.
- Refined mess schedule layout by removing redundant search and sub-filter pills in favor of immediate, full-day meal displays.
- Updated guideline copy under Milk & Guidelines to: *"Do not waste food, take only what you can finish."*

---

## [0.3.0] — 2026-09-21

### Added
- **Academic Calendar Module** (`src/components/AcademicCalendar.jsx`):
  - Structured university calendar data into `src/academic_calendar/calendar_data.json` covering Odd Semester 2026, Even Semester 2027, vacations, supplementary exams, and gazetted holidays.
  - Upcoming milestone banner, pill-shaped semester tabs, category filters, and live search bar.
- **Bento Grid Dashboard** (`src/components/BentoGrid.jsx`):
  - Scaled launcher grid featuring Timetable, Campus Lynx, Mess Schedule, Moodle, LRC, and Academic Calendar.
- **JUIT Student Hub Visual Design System**:
  - Borderless cards with solid black (`#000000`) base.
  - Left-to-right gradient shift with lowered opacity.
  - Signature `h-10 w-1.5 rounded-full` accent pills on the right side of every card.
  - Pill-shaped borders on interactive buttons, badges, and filters.

---

## [0.2.0] — 2026-09-20

### Changed
- Migrated project from Vanilla HTML/CSS/JavaScript to **React + Vite + Tailwind CSS**
- Replaced `src/main.js` with `src/main.jsx` (React entry point)
- Replaced `src/style.css` with `src/index.css` (Tailwind CSS v4 + design tokens)
- Updated `vite.config.js` to use `@vitejs/plugin-react` and `@tailwindcss/vite` plugins

### Added
- `src/App.jsx` — root React component containing the full dashboard layout
- `src/components/` — folder ready for future React components
- `vite.config.js` — Vite configuration with React and Tailwind v4 plugins
- `docs-backup/` — backup copies of all documentation files

### Removed
- `src/style.css` — replaced by `src/index.css`
- `src/assets/vite.svg`, `src/assets/hero.png` — unused Vite boilerplate assets

---

## [0.1.0] — 2026-09-20

### Added
- Initial project scaffold using **Vite + Vanilla HTML/CSS/JavaScript**
- `index.html` — dashboard shell with header, four platform cards (Timetable, Campus Lynx, Mess, Moodle), and footer
- `src/main.js` — live clock and time-aware greeting (vanilla JS)
- `src/style.css` — dark mode design system with CSS custom properties, glassmorphism header, and card hover effects
- `public/favicon.svg` — browser tab icon
- Renamed documentation files from `.md.txt` to `.md` (`README.md`, `CHANGELOG.md`, `TODO.md`, `HOW_TIMETABLE_PWA_WORKS.md`)
