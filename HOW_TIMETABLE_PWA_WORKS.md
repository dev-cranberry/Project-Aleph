# How the Timetable Works in JUIT Student Hub
The JUIT Timetable in JUIT Student Hub is built around a fully automated data pipeline that syncs directly with the official JUIT timetable spreadsheets published by the university's academic office. Here is exactly how it works, from raw data to your screen:

   1. Automated Sync: An automated workflow runs periodically to fetch the latest official ODDSEMTT schedule from the university.
   2. Extraction: The raw spreadsheet is parsed to extract all lecture, tutorial, and practical slots across all active batches and every day of the week.
   3. Data Processing: Each batch schedule is processed and split into lightweight chunks to ensure fast, parallel delivery.
   4. Verification: Every generated file is validated against the source before being deployed. If a single batch fails, the entire update is rolled back.
   5. PWA Delivery: The verified, encrypted batch files are deployed to Vercel's edge network (100+ global PoPs) and cached in the browser's Service Worker cache for fully offline access — even inside buildings with no signal.
   6. Live Status: On your device, the app reads the current local time to highlight which class is active right now, how many minutes remain, which room it's in, and who the faculty is.
