# JUIT Student Hub

> All of JUIT in one place — a fast, modern, and installable Progressive Web App (PWA) consolidating academic timetables, mess menus, academic calendars, and university portals for students of Jaypee University of Information Technology (JUIT).

---

## 🌟 Overview

Students at JUIT frequently need to navigate disparate systems for day-to-day campus life — from checking batch-specific lecture timetables and mess menus to tracking academic deadlines and logging into Campus Lynx or Moodle. 

**JUIT Student Hub** brings all these resources into a unified, responsive dashboard built with tailored OLED dark mode aesthetics, real-time status indicators, and offline-first capabilities.

---

## 🚀 Key Features

### 📅 1. Personalized Class Timetable
- **Batch Personalization**: Select your batch once (e.g. `26BT16`), saved locally via `localStorage` for instant loads on subsequent visits.
- **Human-Readable Subject Names**: Automatically translates official university course codes (`25B11CI112`, etc.) into clean titles (e.g. `SDF`, `English`, `Mathematics`).
- **Live Class Highlights**: Real-time detection of ongoing periods with pulsing green indicators and next upcoming classes with glowing blue badges.
- **Multi-Semester Support**: Toggle between Odd Semester, Even Semester, and Summer Semester schedules.
- **Flexible Views**: View schedules chronologically by weekday, time slot, or specific room/venue (including DRAWR1).
- **L-T-P Pill Tags**: Clear distinction between Lectures, Tutorials, and Practicals.

### 🍽️ 2. Annapurna Dining Hall Mess Schedule
- **Full Weekly Menus**: Complete breakfast, lunch, and dinner food item listings for Monday through Sunday.
- **Real-Time Meal Tracker**: Dynamic status detection that highlights the currently active meal ("Serving Now") or the next upcoming meal ("Next Up").
- **Sweet Dish & Extras Highlights**: Dedicated callouts for daily desserts and special items.
- **Hostel Milk Distribution & Guidelines**: Timings and venues for hostel milk distribution (Girls, Boys, First-Year Boys) along with dining hall guidelines.
- **Smart Day Switcher**: Clean day selector pills with dedicated styling for the current day.

### 📆 3. Academic Calendar & Milestones
- **Semester Milestones**: Ingests official notification dates for Odd Semester 2026, Even Semester 2027, supplementary exams, and registration schedules.
- **Next Milestone Hero Card**: Prominently highlights the immediate next milestone with responsible authority badges.
- **Automatic Past-Event Filtering**: Hides already-concluded events in category tabs (All Events, Exams & Results, Classes & Registration, Fests & Activities) so students focus solely on upcoming deadlines.
- **Holidays & Vacations**: Comprehensive gazetted holiday schedules and student vacation breakdowns.
- **Instant Search**: Unified search pill to quickly query exams, registration deadlines, and holidays.

### 🏛️ 4. University Portal Launchers
- **Campus Lynx**: One-tap access to the student portal for attendance, results, and fee status.
- **Moodle**: Direct access to course materials, lecture notes, and assignment submissions.
- **LRC (Learning Resource Centre)**: Quick access to the university library catalogue and academic resources.
- **Student Feedback**: Integrated Google Form feedback pill for community suggestions and issue reporting.

### 📱 5. Progressive Web App (PWA)
- **Installable**: Add directly to home screens on Android and iOS or install as a desktop app on Windows and macOS.
- **Offline Reliability**: Powered by `vite-plugin-pwa` and Workbox service workers to precache static assets.
- **Non-Aggressive Caching**: Uses `NetworkFirst` strategies for academic and mess data JSON files, ensuring students always see up-to-date schedules without stale caches.

---

## 🎨 Design System

JUIT Student Hub follows a bespoke, high-contrast aesthetic:
- **OLED Dark Mode**: Solid `#000000` background base for battery efficiency and high readability.
- **Ambient Gradients**: Directional left-to-right subtle color gradients keyed to feature categories.
- **Right-Side Accent Pills**: Signature `h-10 w-1.5 rounded-full` vertical pills providing distinctive card accents.
- **Pill-Shaped Geometry**: Uniform `rounded-full` borders for buttons, badges, tabs, and search inputs.
- **Typography**: Clean, contemporary sans-serif typography powered by [Geist](https://vercel.com/font).

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | [React 19](https://react.dev/) + [Vite 8](https://vite.dev/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) |
| **PWA & Service Worker** | [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) (Workbox) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Data Format** | Local structured JSON (`src/timetable/`, `src/mess_schedule/`, `src/academic_calendar/`) |

---

## 📂 Project Structure

```text
├── public/                     # Static PWA assets, icons, manifest assets
│   ├── favicon/                # Official JUIT Student Hub icon
│   ├── icons/                  # Bento card icon badges
│   └── pwa-*.png               # PWA maskable & standard app icons
├── src/
│   ├── academic_calendar/      # Academic calendar dataset (JSON)
│   ├── mess_schedule/          # Annapurna dining hall weekly menu dataset (JSON)
│   ├── timetable/              # Odd, even, summer schedules & course mappings (JSON)
│   ├── components/
│   │   ├── AcademicCalendar.jsx# Academic Calendar viewer & search
│   │   ├── BentoGrid.jsx       # Homepage bento launcher grid
│   │   ├── MessSchedule.jsx    # Mess schedule & milk timings viewer
│   │   └── Timetable.jsx       # Batch-personalized timetable viewer
│   ├── lib/
│   │   └── utils.js            # Tailwind class merging utilities
│   ├── App.jsx                 # Root layout & view coordinator
│   ├── index.css               # Tailwind CSS v4 tokens & global styles
│   └── main.jsx                # React DOM entrypoint
├── index.html                  # Shell HTML with PWA meta tags & title
├── vite.config.js              # Vite configuration & PWA Workbox rules
├── package.json                # Project dependencies and npm scripts
├── CHANGELOG.md                # Detailed release notes and version history
└── TODO.md                     # Roadmap and completed task checklist
```

---

## 💻 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18 or higher recommended)
- [npm](https://www.npmjs.com/)

### Installation
1. Clone or download the repository:
   ```bash
   git clone https://github.com/your-username/juit-student-hub.git
   cd juit-student-hub
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build
To create an optimized production build and generate service worker bundles:
```bash
npm run build
```

To preview the production build locally:
```bash
npm run preview
```

---

## 📄 License & Credits

- **Maintained by**: Dev.B
- **Branding**: © 2026 JUIT Student Hub
- Built specifically for the students and campus community of Jaypee University of Information Technology (JUIT).
