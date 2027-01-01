# Mizan

A private life tracker for prayer, fitness, study, planning and reading that installs on an iPhone and works offline.
Personal details such as city, subjects and logs are entered in the app and are never part of this code.
Plain HTML, CSS and JavaScript: no build step, no accounts, no server. Data stays in the phone's browser storage.

- **Files:** `app.js` (storage, scoring, dashboard, habits), `life.js` (the five sections), `more.js` (calendar, streaks, report, settings, start-up), `prayer-data.js` (prayer texts, generated from sources)
- **Run locally:** `python3 -m http.server` in this folder, then open http://localhost:8000
- **After changing any file:** raise the number in `VERSION` in `sw.js`, or phones keep the old copy
- **Data and libraries by others:** see `THIRD-PARTY.md`
