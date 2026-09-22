# TODO

Tasks and features planned for JUIT Student Hub.

---

## 🏗️ In Progress

- [ ] Further enhancements:
  - [ ] Push notifications / alerts for upcoming classes and meal times
  - [ ] Live schedule sync with university calendar feeds

---

## 📋 Upcoming Features

### Campus Lynx & Academic Tools
- [x] Add Campus Lynx launcher card directing students to the portal
- [ ] Explore direct attendance/result quick-view widgets (if APIs/scraping permitted)

### Mess Schedule
- [x] Design weekly meal schedule data schema (`src/mess_schedule/mess_data.json`)
- [x] Extract and transcribe Annapurna Dining Hall September 2026 menu
- [x] Build responsive Mess Schedule page matching JUIT Student Hub aesthetic
- [x] Add real-time "Upcoming Meal" highlight card
- [x] Add real-time current ("Serving Now") and upcoming ("Next Up") meal highlighting in schedule list
- [x] Add hostel milk distribution timings & venue guide
- [x] Add enlarged day switcher with green tinted "Today" pill
- [ ] Automate monthly mess menu updates / image ingestion

### Academic Calendar
- [x] Structure university academic calendar data (`src/academic_calendar/calendar_data.json`)
- [x] Build Academic Calendar viewer with semester tabs, upcoming milestones, and search
- [x] Add holiday and student vacation breakdowns
- [x] Filter out past events across category tabs and highlight the immediate upcoming milestone
- [x] Uniform thin white border on search pill and removed bottom highlight bar

### Feedback & Community
- [x] Add feedback pill linking to Google Form on the main dashboard
- [ ] In-app feedback modal / reaction system

---

## 🔮 Future / Nice-to-Have

- [ ] Push notifications / alerts for upcoming classes and meal times
- [ ] Light/dark mode toggle (currently locked to tailored OLED black dark mode)
- [ ] Bus / transport schedule quick-checker

---

## ✅ Completed

- [x] Initial project scaffold (Vanilla Vite) — v0.1.0
- [x] Migrated to React + Vite + Tailwind CSS v4 — v0.2.0
- [x] Standardized JUIT Student Hub visual design tokens (OLED black `#000000`, left-to-right gradient cards, right-side accent pills, Geist typography)
- [x] Built scaled Bento Grid launcher on homepage (`src/components/BentoGrid.jsx`)
- [x] Built full Academic Calendar page (`src/components/AcademicCalendar.jsx`)
- [x] Built full Mess Schedule page (`src/components/MessSchedule.jsx`)
- [x] Linked and activated Mess Schedule card from homepage
- [x] Built full Timetable page (`src/components/Timetable.jsx`) with semester switching, active period highlight, and venue/slot views
- [x] Rebuilt Timetable around student batch selection (e.g. `26BT16`) with persistent `localStorage` storage
- [x] Added official course code to subject name mapping (`25B11CI112` → `SDF`, etc.) as primary card titles
- [x] Live period countdown and highlighting for currently ongoing and next upcoming classes
- [x] Converted time highlights, venues, class types (`Lecture`, `Practical`, `Tutorial`), and day selectors to pill shapes
- [x] Removed all card borders on Timetable page for borderless card design
- [x] Reordered homepage cards to: Time Table, Mess Schedule, Academic Calendar, Campus Lynx, Moodle, LRC
- [x] Added matching thin colored borders around homepage card icons
- [x] Added Progressive Web App (PWA) support via `vite-plugin-pwa` with web app manifest, standard icons (192x192, 512x512, maskable, apple-touch), and Workbox offline service worker
- [x] Added white/black Feedback pill below the Academic Calendar card
- [x] Updated footer branding to `© 2026 JUIT Student Hub · Built by Dev`
