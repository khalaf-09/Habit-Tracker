'use strict';
/* ---------- dates: plain "YYYY-MM-DD" strings, so time zones and clock changes can't shift a day ---------- */
const pad = n => String(n).padStart(2, '0');
const toDate = k => new Date(k + 'T12:00:00Z');
const toKey = d => d.toISOString().slice(0, 10);
const add = (k, n) => { const d = toDate(k); d.setUTCDate(d.getUTCDate() + n); return toKey(d); };
const calendarDay = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dow = k => (toDate(k).getUTCDay() - db.week + 7) % 7; // 0 = first day of the user's week
const weekOf = k => add(k, -dow(k));
const gap = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const fmt = (k, o = { day: 'numeric', month: 'short' }) => toDate(k).toLocaleDateString(undefined, { ...o, timeZone: 'UTC' });
const LONG = { weekday: 'long', day: 'numeric', month: 'long' }, SHORT = { weekday: 'short', day: 'numeric', month: 'short' };
const isKey = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && !isNaN(toDate(k)) && toKey(toDate(k)) === k;
const clock = ms => new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const wait = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`; };

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = s => { const t = String(s ?? '').trim().replace(',', '.'); const n = Number(t); return t !== '' && Number.isFinite(n) ? n : null; };
const nice = n => (Math.round(n * 100) / 100).toLocaleString();
const unit = (n, u) => nice(n) + (u ? ' ' + esc(u) : '');
const plural = (n, w) => `${nice(n)} ${n === 1 ? w : w.endsWith('y') && !/[aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's'}`;
const sum = a => a.reduce((x, y) => x + y, 0);
const within = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICON = {
  home: svg('<path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"/>'), habits: svg('<path d="M4 6.5l1.5 1.5L8 5M4 16.5l1.5 1.5L8 15M12 7h8M12 17h8"/>'), stats: svg('<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>'),
  sections: svg('<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>'), cal: svg('<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>'),
  gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), pen: svg('<path d="M4 20l1-4L16 5l3 3L8 19z"/>'),
  left: svg('<path d="M15 5l-7 7 7 7"/>'), right: svg('<path d="M9 5l7 7-7 7"/>'), close: svg('<path d="M6 6l12 12M18 6L6 18"/>'), down: svg('<path d="M6 9l6 6 6-6"/>'),
  grip: '<svg class="gr" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/></svg>'
};
const GLYPH = { // icons a habit can have
  mosque: '<path d="M4 20V12a8 8 0 0116 0v8M9 20v-4a3 3 0 016 0v4M12 2v2M2 20h20"/>', beads: '<circle cx="12" cy="9" r="6" stroke-dasharray=".1 3.67" stroke-width="3"/><path d="M12 15v6M10 21h4"/>', book: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6zM12 6v13"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>', moon: '<path d="M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z"/>', star: '<path d="M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z"/>',
  wave: '<path d="M3 9c2 0 2.500 2 4.500 2S10 9 12 9s2.500 2 4.500 2S19 9 21 9M3 15c2 0 2.500 2 4.500 2s2.500-2 4.500-2 2.500 2 4.500 2 2.500-2 4.500-2"/>', bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', gym: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>', flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .5 1.500 1 2 2 2 1-2-.5-5 1-8z"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5zM6 11.500V16c3 2.500 9 2.500 12 0v-4.500"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', bulb: '<path d="M9 18h6M10 21h4M9 18c0-1.500-.3-2.300-1-3a6 6 0 118 0c-.7.7-1 1.500-1 3"/>', drop: '<path d="M12 3c4 5 6 7.500 6 11a6 6 0 01-12 0c0-3.500 2-6 6-11z"/>', bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5"/>',
  phone: '<path d="M8 3h8v18H8zM11 18h2"/>', heart: '<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0112 7.500 4.200 4.200 0 0119.500 10C19.500 15.400 12 20 12 20z"/>', people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5.500a3 3 0 010 5M17.500 14.500c2 .8 3.500 2.700 3.500 5.500"/>', coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.500 12h5"/>',
  scale: '<path d="M4 4h16v16H4zM8.500 9a5 5 0 017 0l-3.500 3z"/>', leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 14-11 14-2 0-3-1-3-3M5 19c2-4 5-7 9-9"/>', food: '<path d="M7 3v7M4.500 3v4a2.500 2.500 0 005 0V3M7 10v11M17 3c-2 1-3 4-3 7h3M17 3v18"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', check: '<path d="M4 12.500l5 5L20 6.500"/>'
};
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l5 5L19.5 7"/></svg>';

/* ---------- what the app knows about ---------- */
const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const P_ON = 1, P_LATE = 2, P_MISSED = 3, P_MADEUP = 4, P_EXCUSED = 5; // 0 = not marked
const P_WORD = ['Not marked', 'On time', 'Late', 'Missed', 'Made up', 'Excused'];
const ZIKR = [['سبحان الله', 'SubhanAllah'], ['الحمد لله', 'Alhamdulillah'], ['الله أكبر', 'Allahu akbar'], ['لا إله إلا الله', 'La ilaha illa Allah'], ['أستغفر الله', 'Astaghfirullah']];
const PAGES = 604, LONG_COUNT = 100; // athkar said 100 times are shown last and not needed for the set to count
const AREAS = { faith: 'Faith', body: 'Body', mind: 'Mind', school: 'School' };
const LEVELS = { 1: ['Must', 'Comes first every day'], 2: ['Core', 'Counts towards your day'], 3: ['Extra', 'Only ever adds, never a miss'] };
const SLOTS = { any: 'Any time', morning: 'Morning', day: 'Afternoon', evening: 'Evening', night: 'Night' };
const CITIES = [['6th of October', 29.9385, 30.9138], ['Alexandria', 31.2001, 29.9187], ['Aswan', 24.0889, 32.8998], ['Cairo', 30.0444, 31.2357], ['Giza', 30.0131, 31.2089], ['Hurghada', 27.2579, 33.8116], ['Ismailia', 30.5965, 32.2715], ['Luxor', 25.6872, 32.6396], ['Mansoura', 31.0409, 31.3785], ['Port Said', 31.2653, 32.3019], ['Sharm El Sheikh', 27.9158, 34.33], ['Sheikh Zayed', 30.0415, 30.9763], ['Suez', 29.9668, 32.5498], ['Tanta', 30.7865, 31.0004]];
const MOVES = ['March on the spot', 'Arm circles, both ways', 'Squats', 'Push-ups, knees down is fine', 'Glute bridges', 'Plank', 'Reverse lunges', 'Lie face down, lift arms and chest', 'Dead bug, slow and controlled', 'Hip and shoulder stretch'];
const WORK = 45, MOVE = 60;
const BUILTIN = [ // in priority order
  { id: 'pray', icon: 'mosque', kind: 'pray', name: 'Prayers', area: 'faith', level: 1, slot: 'any', goal: 5, first: 1 },
  { id: 'zikr', icon: 'beads', kind: 'zikr', name: 'Zikr', area: 'faith', level: 2, slot: 'any', goal: 100 },
  { id: 'quran', icon: 'book', kind: 'quran', name: 'Quran', area: 'faith', level: 2, slot: 'any', goal: 2, first: 1 },
  { id: 'athkar', icon: 'sun', kind: 'athkar', name: 'Athkar', area: 'faith', level: 2, slot: 'any', goal: 1 },
  { id: 'swim', icon: 'wave', kind: 'weekly', name: 'Swim training', area: 'body', level: 2, slot: 'day', goal: 4, first: 1 },
  { id: 'study', icon: 'cap', kind: 'study', name: 'Study', area: 'school', level: 2, slot: 'day', goal: 5, first: 1 },
  { id: 'qiyam', icon: 'moon', kind: 'daily', name: 'Qiyam, 2 rakaat', area: 'faith', level: 3, slot: 'night', goal: 1 },
  { id: 'read', icon: 'bulb', kind: 'read', name: 'Read a chapter', area: 'mind', level: 3, slot: 'night', goal: 1 },
  { id: 'run', icon: 'bolt', kind: 'weekly', name: 'Run 5 km', area: 'body', level: 3, slot: 'day', goal: 2 },
  { id: 'workout', icon: 'gym', kind: 'workout', name: 'Workout', area: 'body', level: 3, slot: 'any', goal: 4 },
  { id: 'water', icon: 'drop', kind: 'water', name: 'Water', area: 'body', level: 2, slot: 'any', goal: 3000, first: 1 }
];
const IDEAS = [ // one-tap habits to add
  ['Sunnah prayers', 'faith', 'mosque'], ['Duha prayer', 'faith', 'sun'], ['Surah Al-Kahf', 'faith', 'book', 'weekly', 1], ['Fasting', 'faith', 'moon', 'weekly', 2], ['Sadaqah', 'faith', 'coin', 'weekly', 1], ['Dua', 'faith', 'heart'],
  ['Gym', 'body', 'gym', 'weekly', 3], ['Stretch', 'body', 'leaf'], ['Eat well', 'body', 'food'], ['Sleep before 12', 'body', 'bed'], ['Sleep hours', 'body', 'bed', 'number', 1, 'hours', 8], ['Weight', 'body', 'scale', 'number', 1, 'kg'],
  ['No phone in bed', 'mind', 'phone'], ['Journal', 'mind', 'pen'], ['Family time', 'mind', 'people'], ['Learn something new', 'mind', 'bulb'], ['Homework done', 'school', 'pen'], ['Flashcards', 'school', 'cap'], ['Past paper', 'school', 'clock', 'weekly', 1]
];
const DASH = () => ['prayers', 'score', 'water', 'list', 'agenda', 'balance', 'streaks', 'trend', 'quran', 'exam'].map(t => ({ t, w: t === 'trend' ? 1 : 0 }));
const KINDS = ['pray', 'zikr', 'quran', 'athkar', 'study', 'read', 'workout', 'water', 'daily', 'weekly', 'number'];
const isWeekly = it => ['weekly', 'study', 'workout'].includes(it.kind);
const isTick = it => ['daily', 'weekly', 'workout'].includes(it.kind);

/* ---------- storage ---------- */
const KEY = 'tally-tracker-v1'; // kept from the first version so existing data is found
function blank() {
  const d = calendarDay(), start = d < '2027-01-01' ? '2027-01-01' : d;
  return { v: 2, created: d, backup: null, setup: false, place: null, adj: [0, 0, 0, 0, 0], week: 0, exam: null, subjects: [], english: true, snooze: null, timer: null, book: '',
    quran: { page: 0, rounds: 0 }, items: BUILTIN.map(({ first, goal, ...b }) => ({ ...b, goals: [[start, goal]], start: first ? start : null, until: null, gaps: [], hidden: false })), widgets: DASH(), phrases: ZIKR.map(([ar, en]) => ({ ar, en })), moves: [...MOVES], log: {}, mode: {}, goals: [], notes: {}, ...lifeBlank() };
}
// Rebuilds data field by field, so a damaged or edited backup can't break the app. Returns null if it isn't ours.
function clean(d) {
  if (!d || typeof d !== 'object' || ![1, 2].includes(d.v) || !Array.isArray(d.items)) return null;
  const out = blank(), str = (s, n) => String(s ?? '').slice(0, n), int = (n, lo, hi, or) => num(n) === null ? or : within(Math.round(num(n)), lo, hi);
  const ids = new Set(), key = k => isKey(k) ? k : null, pick = (v, o, or) => Object.hasOwn(o, v) ? v : or;
  const okId = x => typeof x === 'string' && /^[\w-]{1,40}$/.test(x) && !ids.has(x) && !(x in {});
  const id = x => { if (!okId(x)) x = uid(); ids.add(x); return x; };
  out.created = key(d.created) || out.created; out.backup = key(d.backup);
  const text = (a, n, max) => (Array.isArray(a) ? a : []).map(x => str(x, n).trim()).filter(Boolean).slice(0, max);
  const ph = (Array.isArray(d.phrases) ? d.phrases : []).map(p => ({ ar: str(p?.ar, 200).trim(), en: str(p?.en, 80).trim() })).filter(p => p.ar || p.en).slice(0, 12), mv = text(d.moves, 60, 30);
  if (ph.length) out.phrases = ph; if (mv.length) out.moves = mv;
  const old = d.v === 1, fromV3 = d.v === 2 && !d.set, items = [];
  if (old) BUILTIN.forEach(b => ids.add(b.id));
  for (const i of d.items) {
    if (!i) continue;
    const kind = old ? i.type : i.kind, base = BUILTIN.find(b => b.id === i.id);
    if (!KINDS.includes(kind) || (!old && base && (base.kind !== kind || ids.has(i.id))) || (!base && !['daily', 'weekly', 'number'].includes(kind))) continue;
    const it = { id: id(i.id), kind, name: str(i.name, 60) || 'Untitled', area: pick(i.area, AREAS, /exercise|gym|run|swim|sport|walk|weight|sleep/i.test(i.name) ? 'body' : 'mind'),
      level: int(i.level, 1, 3, 2), slot: pick(i.slot, SLOTS, 'any'), start: key(i.start), until: key(old ? i.archived : i.until), hidden: old ? !!i.archived : !!i.hidden,
      icon: pick(i.icon, GLYPH, base?.icon || 'check'), gaps: (Array.isArray(i.gaps) ? i.gaps : []).filter(x => Array.isArray(x) && isKey(x[0]) && isKey(x[1])).map(x => [x[0], x[1]]) };
    const g = (Array.isArray(i.goals) ? i.goals : []).filter(x => Array.isArray(x) && isKey(x[0]) && num(x[1]) > 0).map(x => [x[0], int(x[1], 1, kind === 'water' ? 20000 : 1000, 1)]).sort((a, b) => a[0] < b[0] ? -1 : 1);
    it.goals = g.length ? g : [[it.start || out.created, old ? int(i.per, 1, 7, 1) : base?.goal || 1]];
    if (kind === 'number') { it.unit = str(i.unit, 12); it.target = num(i.target); it.aim = i.aim === 'most' ? 'most' : 'least'; }
    if (fromV3 && it.id === 'workout') { it.goals = [[it.start || out.created, 4]]; if (it.name === 'Morning workout') { it.name = 'Workout'; it.slot = 'any'; } } // now four times a week instead of daily
    items.push(it);
    const log = out.log[it.id] = {};
    for (const [k, v] of Object.entries((d.log && d.log[i.id]) || {})) {
      if (!isKey(k) || v === null || v === undefined) continue;
      const list = Array.isArray(v) ? v : [];
      if (kind === 'pray') log[k] = PRAYERS.map((_, n) => int(list[n], 0, 5, 0));
      else if (kind === 'zikr') log[k] = (list.length ? list.slice(0, 12) : out.phrases).map(n => int(n, 0, 99999, 0));
      else if (kind === 'quran') { const n = int(v, 0, 604, 0); if (n) log[k] = n; }
      else if (kind === 'water') { const n = int(v, 0, 20000, 0); if (n) log[k] = n; }
      else if (kind === 'athkar') { const o = {}; for (const w of ['m', 'e']) if (v[w] === 1) o[w] = 1; else if (Array.isArray(v[w])) o[w] = athkarSet(w).map((_, n) => int(v[w][n], 0, 100, 0)); log[k] = o; }
      else if (kind === 'study') { const a = list.filter(x => x && num(x.m) > 0).map(x => ({ s: str(x.s, 40), m: int(x.m, 1, 1440, 1) })); if (a.length) log[k] = a; }
      else if (kind === 'read') log[k] = { n: int(v.n, 0, 99, 1), t: str(v.t, 300), b: str(v.b, 80) };
      else if (kind === 'number') { if (num(v) !== null) log[k] = num(v); }
      else if (v) log[k] = 1;
    }
  }
  // Put back any built-in item the file lacks (always the case when coming from the first version).
  out.items = old ? [...out.items, ...items] : [...items, ...out.items.filter(b => !items.some(i => i.id === b.id))];
  for (const g of Array.isArray(d.goals) ? d.goals : []) if (g) out.goals.push({ id: id(g.id), name: str(g.name, 80) || 'Untitled', target: num(g.target) > 0 ? num(g.target) : null, unit: str(g.unit, 12), value: num(g.value) ?? 0 });
  for (const [k, v] of Object.entries(d.notes || {})) if (isKey(k) && typeof v === 'string' && v.trim()) out.notes[k] = v.slice(0, 10000);
  if (Array.isArray(d.widgets)) {
    const had = new Set(); out.widgets = [];
    for (const w of d.widgets) if (w && Object.hasOwn(W, w.t) && (w.t !== 'habit' || out.items.some(i => i.id === w.h))) { const o = { t: w.t, w: w.w ? 1 : 0 }; if (w.t === 'habit') o.h = w.h; if (!had.has(wKey(o))) { had.add(wKey(o)); out.widgets.push(o); } }
    if (fromV3) { // introduce the new widgets once, right after the habit list
      const at = out.widgets.findIndex(w => w.t === 'list') + 1 || out.widgets.length; out.widgets.splice(at, 0, ...['water', 'streaks', 'agenda'].map(t => ({ t, w: 0 }))); }
  }
  if (old) return out;
  for (const [k, v] of Object.entries(d.mode || {})) if (isKey(k) && ['low', 'pause'].includes(v)) out.mode[k] = v;
  const p = d.place, la = num(p?.lat), lo = num(p?.lon);
  if (p && la !== null && lo !== null && Math.abs(la) <= 65 && Math.abs(lo) <= 180) out.place = { name: str(p.name, 40), lat: la, lon: lo };
  if (Array.isArray(d.adj)) out.adj = PRAYERS.map((_, n) => int(d.adj[n], -60, 60, 0));
  out.setup = !!d.setup; out.week = [0, 1, 6].includes(d.week) ? d.week : 0; out.exam = key(d.exam); out.english = d.english !== false; out.snooze = key(d.snooze); out.book = str(d.book, 80);
  out.quran = { page: int(d.quran?.page, 0, PAGES, 0), rounds: int(d.quran?.rounds, 0, 999, 0) };
  out.subjects = (Array.isArray(d.subjects) ? d.subjects : []).filter(s => s?.name).slice(0, 20).map(s => ({ id: id(s.id), name: str(s.name, 40) }));
  if (d.timer && num(d.timer.at) && isKey(d.timer.day)) out.timer = { at: num(d.timer.at), m: int(d.timer.m, 1, 240, 25), s: str(d.timer.s, 40), day: d.timer.day, k: ['t', 'p', 'r'].includes(d.timer.k) ? d.timer.k : '', r: str(d.timer.r, 40), i: int(d.timer.i, 0, 50, 0), b: str(d.timer.b, 40) };
  return Object.assign(out, lifeClean(d, out, { str, int, id, key }));
}
const athkarSet = w => ATHKAR.filter(a => a.w === 0 || a.w === (w === 'm' ? 1 : 2));
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const p = JSON.parse(raw), d = clean(p);
    if (d) { if (p.v === 1) localStorage.setItem(KEY + '-before-v2', raw); else if (!p.set) try { localStorage.setItem(KEY + '-before-mizan', raw); } catch { /* storage full */ } return d; }
  } catch { /* handled below */ }
  if (raw) try { localStorage.setItem(KEY + '-unreadable', raw); } catch { /* storage full */ }
  return blank();
}
let db, before = null; // before: what Undo goes back to
function save() {
  if (before) { before = null; toastEl.classList.remove('show'); } // undoing now would also wipe this newer change
  const write = () => localStorage.setItem(KEY, JSON.stringify(db)); soon();
  try { write(); return true; }
  catch { try { copies().forEach(k => localStorage.removeItem(k)); write(); return true; } catch { /* still full */ } toast('Could not save. Your phone may be out of storage.'); return false; }
}
const logOf = id => db.log[id] ||= {};
const item = id => db.items.find(i => i.id === id);
const zlog = k => { const l = db.log.zikr?.[k] || []; return db.phrases.map((_, i) => l[i] || 0); };

/* ---------- prayer times ---------- */
const timeCache = new Map();
// Start times in ms: Fajr, Dhuhr, Asr, Maghrib, Isha, plus sunrise and the next Fajr. Null until a city is chosen.
function times(k) {
  if (!db.place) return null;
  if (timeCache.has(k)) return timeCache.get(k);
  const at = key => {
    const [y, m, d] = key.split('-').map(Number);
    const t = new adhan.PrayerTimes(new adhan.Coordinates(db.place.lat, db.place.lon), new Date(y, m - 1, d, 12), adhan.CalculationMethod.Egyptian());
    return { p: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map((n, i) => +t[n] + db.adj[i] * 6e4), sunrise: +t.sunrise };
  };
  const a = at(k), next = at(add(k, 1)).p[0], r = { p: a.p, sunrise: a.sunrise, next, ends: [a.sunrise, a.p[2], a.p[3], a.p[4], next], third: next - (next - a.p[3]) / 3 };
  timeCache.set(k, r); return r;
}
// A day runs from Fajr to Fajr, so Isha or qiyam after midnight belongs to the evening before.
function appDay() {
  const k = calendarDay(), t = times(k);
  return (t ? Date.now() < t.p[0] : new Date().getHours() < 4) ? add(k, -1) : k;
}
function period() {
  const t = times(today), n = Date.now(), h = new Date().getHours();
  if (!t) return h < 4 || h >= 19 ? 'night' : h < 12 ? 'morning' : h < 15 ? 'day' : 'evening';
  return n < t.p[1] ? 'morning' : n < t.p[2] ? 'day' : n < t.p[4] ? 'evening' : 'night';
}
const prayerName = (i, k) => i === 1 && toDate(k).getUTCDay() === 5 ? 'Jumuah' : PRAYERS[i];
const prayerLog = k => db.log.pray?.[k] || [0, 0, 0, 0, 0];
const prayed = s => s === P_ON || s === P_LATE || s === P_MADEUP;
function owed() {
  const it = item('pray'), out = [];
  if (it.start && !it.hidden) for (let k = add(today, -1); k >= it.start; k = add(k, -1)) if (counted(it, k)) prayerLog(k).forEach((s, i) => { if (s === 0 || s === P_MISSED) out.push({ k, i, s }); });
  return out;
}

/* ---------- scoring ---------- */
const counted = (it, k) => !!it.start && it.start <= k && (!it.until || k < it.until) && !it.gaps.some(g => g[0] <= k && k < g[1]);
const goalAt = (it, k) => (it.goals.findLast(g => g[0] <= k) || it.goals[0])[1]; // changing a target never rewrites the past
const low = k => db.mode[k] === 'low';
const sessions = k => sum((db.log.study?.[k] || []).map(x => Math.max(Math.floor(x.m / 25), low(k) && x.m >= 10 ? 1 : 0)));
const athkarDone = (v, w) => v === 1 || (Array.isArray(v) && athkarSet(w).every((a, i) => a.n >= LONG_COUNT || v[i] >= a.n));
function done(it, k) {
  const l = db.log[it.id]?.[k], g = goalAt(it, k); if (l === undefined) return false;
  switch (it.kind) {
    case 'pray': return l.every(s => prayed(s) || s === P_EXCUSED);
    case 'zikr': return low(k) ? sum(l) >= g : (k === today ? zlog(k) : l).every(n => n >= g);
    case 'quran': return l >= (low(k) ? 1 : g);
    case 'athkar': { const m = athkarDone(l.m, 'm'), e = athkarDone(l.e, 'e'); return low(k) ? m || e : m && e; }
    case 'study': return sessions(k) > 0;
    case 'water': return l >= (low(k) ? g / 2 : g);
    case 'read': return l.n >= (low(k) ? 1 : g);
    default: return true;
  }
}
const weekDays = k => Array.from({ length: 7 }, (_, i) => add(weekOf(k), i));
const weekCount = (it, k) => sum(weekDays(k).map(d => it.kind === 'study' ? sessions(d) : done(it, d) ? 1 : 0));
const weekGoal = (it, k) => { const e = add(weekOf(k), 6); return goalAt(it, e < today ? e : today); };
// Whole-day score: each prayer and each Must or Core daily habit is one point. Extras and early starts only ever add.
function dayScore(k) {
  let need = 0, got = 0, extra = 0;
  for (const it of db.items) {
    const on = counted(it, k);
    if (it.kind === 'pray') prayerLog(k).forEach(s => { if (on && s !== P_EXCUSED) { need++; if (prayed(s)) got++; } });
    else if (on && !isWeekly(it) && it.level < 3) { if (db.mode[k] !== 'pause') { need++; if (done(it, k)) got++; } }
    else if (!it.hidden && done(it, k)) extra++;
  }
  return { need, got, extra, part: need ? got / need : null };
}
// Daily: one score per day. Weekly: one per week, with partial credit. Today, this week and a partial first week only count once they succeed.
function score(it) {
  const s = [], weekly = isWeekly(it), end = it.until ? add(it.until, -1) : today;
  if (it.start && it.start <= end) {
    if (weekly) for (let m = weekOf(it.start); m <= end; m = add(m, 7)) {
      const last = add(m, 6), v = Math.min(1, weekCount(it, m) / weekGoal(it, m)), off = weekDays(m).filter(d => db.mode[d] === 'pause' || !counted(it, d)).length > 2;
      if (v === 1 || (!off && m >= it.start && last < today && last <= end)) s.push(v);
    } else for (let k = it.start; k <= end; k = add(k, 1)) {
      if (done(it, k)) s.push(1); else if (k !== today && counted(it, k) && (it.kind === 'pray' || db.mode[k] !== 'pause')) s.push(0);
    }
  }
  let run = 0, best = 0;
  for (const v of s) { run = v === 1 ? run + 1 : 0; best = Math.max(best, run); }
  const N = weekly ? 4 : 30, w = s.slice(-N), word = weekly ? 'week' : 'day';
  return { pct: w.length ? Math.round(sum(w) / w.length * 100) : null, span: s.length >= N ? `last ${N} ${word}s` : 'so far', run, best, word };
}
const hit = (it, v) => it.target === null || (it.aim === 'most' ? v <= it.target : v >= it.target);
const ranked = () => [1, 2, 3].flatMap(l => db.items.filter(i => i.level === l && !i.hidden));
// Suggests one new habit every two weeks, and only if the current ones are going well.
function nextUp() {
  const it = ranked().find(i => !i.start); if (!it) return null;
  const last = db.items.map(i => i.start).filter(Boolean).sort().pop() || today, days = [];
  for (let k = add(today, -14); k < today; k = add(k, 1)) { const p = dayScore(k).part; if (p !== null) days.push(p); }
  const pct = days.length ? Math.round(sum(days) / days.length * 100) : null, due = add(last, 14);
  return { it, pct, due, ready: today >= due && pct >= 70 && !(db.snooze && today < db.snooze) };
}
const surah = p => SURAHS.findLast(s => s[0] <= Math.max(1, p))[1];
function studyNext() {
  const w = db.subjects.map(s => {
    let m = 0; for (let i = 0; i < 14; i++) for (const x of db.log.study?.[add(today, -i)] || []) if (x.s === s.id) m += x.m;
    return { s, m, need: m / (/\bHL\b/i.test(s.name) ? 2 : 1) };
  });
  return w.sort((a, b) => a.need - b.need);
}

/* ---------- motion ---------- */
const still = matchMedia('(prefers-reduced-motion: reduce)'), calm = { get matches() { return still.matches || db?.set.motion === false; } };
const move = (el, frames, ms = 260, easing = 'cubic-bezier(.2,.8,.25,1)', o = {}) => calm.matches || !el.animate ? null : el.animate(frames, { duration: ms, easing, ...o });
const R = 15.9155; // a ring of this radius has a circumference of 100, so a percentage is a length
const seen = new Map(); // last drawn value of each ring, bar and number, so the next drawing can move from there
const ring = (v, key, color = 'var(--accent)', w = 4) => `<svg class="ring" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="${R}" stroke-width="${w}"/><circle class="v" data-k="r:${key}" data-v="${within(v, 0, 1) * 100}" cx="19" cy="19" r="${R}" stroke-width="${w}" stroke-dasharray="${within(v, 0, 1) * 100} 100" style="stroke:${color}${v > 0 ? '' : ';opacity:0'}"/></svg>`;
const bar = (v, key, color = 'var(--accent)') => `<span class="bar"><b data-k="b:${key}" data-v="${within(v, 0, 1) * 100}" style="width:${within(v, 0, 1) * 100}%;background:${color}"></b></span>`;
const roll = (n, key, end = '') => `<span data-k="n:${key}" data-v="${n}" data-end="${end}">${nice(n)}${end}</span>`;
function settle(root) {
  for (const el of root.querySelectorAll('[data-k]')) {
    const k = el.dataset.k, to = +el.dataset.v, from = seen.get(k) ?? 0; seen.set(k, to);
    if (from === to || calm.matches) continue;
    if (k[0] === 'r') move(el, [{ strokeDasharray: `${from} 100`, opacity: 1 }, { strokeDasharray: `${to} 100`, opacity: to ? 1 : 0 }], 600);
    else if (k[0] === 'b') move(el, [{ width: from + '%' }, { width: to + '%' }], 600);
    else { const t0 = performance.now(), step = t => { const p = Math.min(1, (t - t0) / 500); el.textContent = nice(Math.round(from + (to - from) * (1 - (1 - p) ** 3))) + el.dataset.end; if (p < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  }
}
const spots = root => new Map([...root.querySelectorAll('[data-flip]')].map(e => [e.dataset.flip, e.getBoundingClientRect()]));
function glide(root, old) { // slide everything that changed place, and pop in what is new
  if (calm.matches) return;
  for (const e of root.querySelectorAll('[data-flip]')) {
    const a = old.get(e.dataset.flip), b = e.getBoundingClientRect();
    if (!a) move(e, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], 240);
    else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) move(e, [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], 340);
  }
}
function burst(r, n = 10, color = 'var(--accent)') {
  if (calm.matches || !r) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'), a = i / n * 6.283, d = 20 + (i % 3) * 9 + n; s.className = 'spark';
    s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${i % 3 ? color : 'var(--mark)'}`;
    document.body.append(s);
    s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(0)`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => s.remove();
  }
}
// Drag to reorder inside a container whose children can move. Arrow keys on the handle do the same.
let dragging = false;
function sortable(box, onDrop) {
  // Moves the neighbours around the item, never the item itself: taking it out of the page would end the touch.
  const step = (el, to, before) => {
    const old = spots(box), a = []; for (let c = before ? to : el.nextElementSibling; c && c !== el; c = c.nextElementSibling) { a.push(c); if (!before && c === to) break; }
    before ? el.after(...a) : el.before(...a); return old;
  };
  box.addEventListener('keydown', e => {
    const h = e.target.closest('[data-grip]'); if (!h) return;
    const dir = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]; if (!dir) return;
    e.preventDefault(); const el = [...box.children].find(c => c.contains(h)), to = dir < 0 ? el.previousElementSibling : el.nextElementSibling;
    if (!to || (dir < 0 && !to.previousElementSibling && to.dataset.fixed)) return;
    const old = step(el, to, dir < 0); glide(box, old); h.focus(); onDrop();
  });
  box.addEventListener('pointerdown', e => {
    const h = e.target.closest('[data-grip]'); if (!h || dragging) return;
    e.preventDefault(); const el = [...box.children].find(c => c.contains(h)), r = el.getBoundingClientRect(), gx = e.clientX - r.left, gy = e.clientY - r.top; let last = null, x = e.clientX, y = e.clientY, raf = 0;
    dragging = true; el.classList.add('drag'); try { h.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const place = () => {
      const b = box.getBoundingClientRect(); el.style.transform = `translate(${x - gx - b.left - el.offsetLeft}px,${y - gy - b.top - el.offsetTop}px) scale(1.03)`;
      const px = x - b.left, py = y - b.top, hit = [...box.children].find(c => c !== el && px >= c.offsetLeft && px <= c.offsetLeft + c.offsetWidth && py >= c.offsetTop && py <= c.offsetTop + c.offsetHeight);
      if (!hit) last = null;
      else if (hit !== last) {
        last = hit; const before = [...box.children].indexOf(hit) < [...box.children].indexOf(el); if (before && hit.dataset.fixed && !hit.previousElementSibling) return;
        const old = step(el, hit, before); old.delete(el.dataset.flip); for (const c of box.children) if (c !== el && c.dataset.flip) { const a = old.get(c.dataset.flip), n = c.getBoundingClientRect(); if (a && (a.left !== n.left || a.top !== n.top)) move(c, [{ transform: `translate(${a.left - n.left}px,${a.top - n.top}px)` }, { transform: 'none' }], 220); }
        el.style.transform = `translate(${x - gx - b.left - el.offsetLeft}px,${y - gy - b.top - el.offsetTop}px) scale(1.03)`;
      }
    };
    const edge = () => { const v = y < 90 ? -8 : y > innerHeight - 110 ? 8 : 0; if (v) { scrollBy(0, v); place(); } raf = requestAnimationFrame(edge); };
    const go = ev => { x = ev.clientX; y = ev.clientY; place(); };
    const end = () => {
      cancelAnimationFrame(raf); h.removeEventListener('pointermove', go); h.removeEventListener('pointerup', end); h.removeEventListener('pointercancel', end);
      const from = el.style.transform; el.style.transform = ''; el.classList.remove('drag'); move(el, [{ transform: from }, { transform: 'none' }], 220); dragging = false; onDrop();
    };
    h.addEventListener('pointermove', go); h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end); raf = requestAnimationFrame(edge);
  });
}

/* ---------- screens ---------- */
let today, sel, wk, tab = 'home', cell = null, sheet = null, editing = false, showDone = false, view = 'week';
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const tint = it => `var(--${it.area})`;
const chip = (icon, area) => `<span class="ic" style="--c:var(--${area})">${svg(GLYPH[icon] || GLYPH.check)}</span>`;
const isOn = it => !!it.start && !it.until;
const shown = () => ranked().filter(i => i.kind !== 'pray');

// How far along an item is on a day, from 0 to 1, and one short line about it.
function progress(it, k) {
  const l = db.log[it.id]?.[k], g = goalAt(it, k), small = low(k), ok = done(it, k); let p = ok ? 1 : 0, sub = '';
  if (it.kind === 'zikr') { const n = sum(l || [0]), all = small ? g : g * db.phrases.length; p = ok ? 1 : Math.min(.99, n / all); sub = `${nice(n)} of ${nice(all)}`; }
  else if (it.kind === 'quran') { const t = small ? 1 : g; p = (l || 0) / t; sub = `${l || 0} of ${plural(t, 'page')}${db.quran.page ? ` · p. ${db.quran.page}` : ''}`; }
  else if (it.kind === 'athkar') { const m = athkarDone(l?.m, 'm'), e = athkarDone(l?.e, 'e'); p = ok ? 1 : (m + e) / 2; sub = m && e ? 'Morning and evening' : m ? 'Evening left' : e ? 'Morning left' : 'Morning and evening'; }
  else if (it.kind === 'study') { const nx = studyNext()[0]; sub = `${weekCount(it, k)} of ${weekGoal(it, k)} this week${nx && !ok ? ` · ${esc(nx.s.name)}` : ''}`; }
  else if (it.kind === 'water') { p = (l || 0) / g; sub = `${litres(l || 0)} of ${litres(g)}`; }
  else if (it.kind === 'read') sub = db.book ? esc(db.book) : plural(g, 'chapter');
  else if (it.kind === 'number') sub = l !== undefined ? unit(l, it.unit) : it.target !== null ? `Aim: ${it.aim === 'most' ? 'up to' : 'at least'} ${unit(it.target, it.unit)}` : 'Tap to log';
  else if (isWeekly(it)) sub = `${weekCount(it, k)} of ${weekGoal(it, k)} this week`;
  else if (it.id === 'qiyam' && times(k)) sub = `Last third from ${clock(times(k).third)}`;
  else { const s = score(it); sub = s.run > 1 ? `${s.run}-day streak` : SLOTS[it.slot]; }
  return { p: Math.min(1, p), sub, ok };
}
const fits = (i, p) => {
  if (i.kind === 'athkar') { const l = db.log.athkar?.[sel]; return (p === 'morning' && !athkarDone(l?.m, 'm')) || (['evening', 'night'].includes(p) && !athkarDone(l?.e, 'e')); }
  return !(isWeekly(i) && weekCount(i, sel) >= weekGoal(i, sel)) && (i.slot === 'any' || i.slot === p);
};
const tickBtn = (it, s) => `<button class="tick" data-act="tick" data-id="${it.id}" aria-pressed="${s.ok}" aria-label="${s.ok ? 'Clear' : 'Complete'} ${esc(it.name)}" style="--c:${tint(it)}">${ring(s.p, `${sel}:${it.id}`, tint(it), 3.5)}${s.ok ? TICK : ''}</button>`;
const row = it => { const s = progress(it, sel); return `<div class="row ${s.ok ? 'ok' : ''}" data-flip="row:${it.id}"><button class="main" data-act="use" data-id="${it.id}">${chip(it.icon, it.area)}<span class="tx"><b>${esc(it.name)}</b><small>${s.sub}</small></span></button>${tickBtn(it, s)}</div>`; };

/* widgets: each has a name, a description, the sizes it comes in (s = half width, w = full width) and a drawing function */
const head = (t, right = '') => `<div class="wh"><h3>${t}</h3>${right}</div>`;
const W = {
  prayers: { n: 'Prayers', d: 'All five, with times and a countdown', z: 'w', f: () => {
    const t = times(sel), log = prayerLog(sel), n = Date.now(), live = sel === today; let title = `${log.filter(prayed).length} of 5 prayed`, line = '', cur = -1;
    if (!t) line = 'Choose your city to see times';
    else if (live) {
      cur = t.p.findLastIndex(x => x <= n); const next = cur + 1, openNow = cur >= 0 && n < t.ends[cur];
      if (openNow && !log[cur]) { title = `Time for ${prayerName(cur, sel)}`; line = `${wait(t.ends[cur] - n)} left`; }
      else { title = next < 5 ? `${prayerName(next, sel)} in ${wait(t.p[next] - n)}` : `Fajr in ${wait(t.next - n)}`; line = `${log.filter(prayed).length} of 5 prayed`; }
      if (!openNow) cur = -1;
    }
    const o = live ? owed().length : 0, last = live && t ? log.findLastIndex(prayed) : -1, count = last >= 0 && n - t.p[last] < 108e5 && !db.after[today]?.[last];
    return `<div class="pr ${live && t ? period() : 'plain'}"><div class="prh"><b>${title}</b><span>${line}</span></div><div class="five">${PRAYERS.map((_, i) => {
      const s = log[i], nm = prayerName(i, sel);
      return `<button data-act="pray" data-id="${i}" class="s${s} ${i === cur && !s ? 'cur' : ''}" aria-label="${nm}${t ? ', ' + clock(t.p[i]) : ''}: ${P_WORD[s]}"><span>${prayed(s) ? TICK : s === P_MISSED ? svg('<path d="M7 7l10 10M17 7L7 17"/>') : s === P_EXCUSED ? svg('<path d="M6 12h12"/>') : ''}</span><b>${nm}</b><small>${s > 1 ? P_WORD[s] : t ? clock(t.p[i]).replace(/\s?[^\d\s:.]+$/, '') : ''}</small></button>`;
    }).join('')}</div>${count ? `<button class="prf go" data-act="after" data-id="${last}">After ${prayerName(last, sel)}: start counting</button>` : ''}${o ? `<button class="prf" data-act="owed">${plural(o, 'past prayer')} to check</button>` : ''}</div>`; } },
  list: { n: 'Habits', d: 'Today\'s checklist', z: 'w', f: () => {
    const all = shown(), live = sel === today, p = period(), mode = db.mode[sel]; let mine = all.filter(i => isOn(i) || counted(i, sel));
    if (mode === 'low') mine = mine.filter(i => done(i, sel) || (i.level < 3 && ['zikr', 'quran', 'athkar', 'study'].includes(i.kind)));
    const extra = all.filter(i => !mine.includes(i) && done(i, sel)), due = mine.filter(i => !done(i, sel)), fin = [...mine.filter(i => done(i, sel)), ...extra];
    const order = live ? [...due.filter(i => fits(i, p)), ...due.filter(i => !fits(i, p))] : due;
    const m = `<button class="pill" data-act="kind">${{ low: 'Low energy', pause: 'Paused' }[mode] || 'Normal day'}</button>`;
    return head('Habits', m) + (order.length ? order.map(row).join('') : `<p class="none">${fin.length ? 'All done. Anything more is a bonus.' : 'No habits yet.'}</p>`)
      + (fin.length ? `<button class="fold" data-act="fold" aria-expanded="${showDone}">${fin.length} done ${ICON.down}</button>${showDone ? fin.map(row).join('') : ''}` : '')
      + `<button class="fold add" data-act="gallery">${ICON.plus} Add a habit</button>`; } },
  score: { n: 'Today', d: 'How much of the day is done', z: 's', f: () => { const s = dayScore(sel), v = s.part ?? 0; return `<button class="fill mid" data-act="kind" aria-label="${s.got} of ${s.need} done"><span class="big">${ring(v, `score`)}<b>${roll(Math.round(v * 100), 'score', '%')}</b></span><span class="cap">${s.need ? `${s.got} of ${s.need} done` : 'Not counted yet'}${s.extra ? ` · ${s.extra} bonus` : ''}</span></button>`; } },
  balance: { n: 'Balance', d: 'This week across faith, body, mind and school', z: 'sw', f: () => `<button class="fill" data-act="tab" data-id="stats">${head('This week')}<span class="bal">${areas(today).map(a => `<span>${a.n}</span>${bar(a.v || 0, 'bal:' + a.k, `var(--${a.k})`)}<em>${a.v === null ? '–' : Math.round(a.v * 100)}</em>`).join('')}</span></button>` },
  next: { n: 'Next prayer', d: 'Countdown to the next one', z: 's', f: () => { const t = times(today), n = Date.now(); if (!t) return none('Choose your city', 'setup'); const i = t.p.findIndex(x => x > n), at = i < 0 ? t.next : t.p[i], from = i < 0 ? t.p[4] : i ? t.p[i - 1] : t.p[0] - 6e7; return `<div class="fill mid"><span class="big">${ring((n - from) / (at - from), 'next', 'var(--faith)')}<b class="sm">${wait(at - n)}</b></span><span class="cap">${prayerName(i < 0 ? 0 : i, i < 0 ? add(today, 1) : today)} at ${clock(at)}</span></div>`; } },
  zikr: { n: 'Zikr counter', d: 'Count straight from the dashboard', z: 's', needs: 'zikr', f: () => { const it = item('zikr'), l = zlog(sel), g = goalAt(it, sel), i = Math.max(0, l.findIndex(n => n < g)); return `<button class="fill mid" data-act="ztile" aria-label="Count ${esc(db.phrases[i].en || db.phrases[i].ar)}"><span class="big">${ring(l[i] / g, 'ztile' + i, 'var(--faith)')}<b>${l[i]}</b></span><span class="cap" lang="ar" dir="auto">${esc(db.phrases[i].ar || db.phrases[i].en)}</span></button>`; } },
  quran: { n: 'Quran', d: 'Your page and how far you are', z: 'sw', needs: 'quran', f: () => { const q = db.quran, l = db.log.quran?.[sel] || 0, g = low(sel) ? 1 : goalAt(item('quran'), sel); return `<button class="fill" data-act="quran">${head('Quran')}<span class="num">${q.page}<small> / ${PAGES}</small></span>${bar(q.page / PAGES, 'q', 'var(--faith)')}<span class="cap">${esc(surah(q.page + 1))}</span></button><button class="mini" data-act="addpage" aria-label="Read one page">${l}/${g} ${ICON.plus}</button>`; } },
  athkar: { n: 'Athkar', d: 'Open morning or evening athkar', z: 's', needs: 'athkar', f: () => { const l = db.log.athkar?.[sel] || {}; return head('Athkar') + [['m', 'Morning', 'sun'], ['e', 'Evening', 'moon']].map(([k, n, ic]) => `<button class="line" data-act="athopen" data-id="${k}">${svg(GLYPH[ic])}<span>${n}</span>${athkarDone(l[k], k) ? `<i class="yes">${TICK}</i>` : ICON.right}</button>`).join(''); } },
  study: { n: 'Study timer', d: 'Start 25 minutes on the subject that needs it', z: 's', needs: 'study', f: () => { const nx = studyNext()[0], it = item('study'), n = weekCount(it, sel), g = weekGoal(it, sel); return `<button class="fill" data-act="study">${head('Study')}<span class="num">${n}<small> / ${g}</small></span>${bar(n / g, 'st', 'var(--school)')}<span class="cap">${nx ? esc(nx.s.name) : 'Sessions this week'}</span></button><button class="mini" data-act="quick" aria-label="Start 25 minutes">${db.timer ? 'Timer' : '25m'} ${svg('<path d="M8 5l11 7-11 7z"/>')}</button>`; } },
  trend: { n: 'Last days', d: 'Bars for your last days. Tap one to open it', z: 'sw', f: w => { const n = w ? 14 : 7, ds = Array.from({ length: n }, (_, i) => add(today, i - n + 1)), v = ds.map(d => dayScore(d).part), c = v.filter(x => x !== null); return head(`Last ${n} days`, `<em>${c.length ? Math.round(sum(c) / c.length * 100) + '%' : ''}</em>`) + `<div class="bars">${ds.map((d, i) => `<button data-act="open" data-id="${d}" class="${d === sel ? 'now' : ''}" aria-label="${fmt(d, LONG)}: ${v[i] === null ? 'not counted' : Math.round(v[i] * 100) + '%'}"><span><i style="height:${Math.max(4, (v[i] || 0) * 100)}%;animation-delay:${i * 18}ms" class="${v[i] ? '' : 'nil'}"></i></span><small>${+d.slice(8)}</small></button>`).join('')}</div>`; } },
  week: { n: 'Week grid', d: 'Every habit, day by day', z: 'w', f: () => head('This week') + weekGrid(today) },
  year: { n: 'Year', d: 'The whole year filling in', z: 'w', f: () => yearGrid(false) },
  streak: { n: 'Best streak', d: 'Your longest streak right now', z: 's', f: () => { const b = ranked().filter(isOn).map(i => ({ i, s: score(i) })).sort((a, b) => b.s.run - a.s.run)[0]; return b?.s.run ? `<button class="fill" data-act="detail" data-id="${b.i.id}">${head('Streak')}<span class="num">${roll(b.s.run, 'streak')}<small> ${b.s.word}${b.s.run === 1 ? '' : 's'}</small></span><span class="cap">${esc(b.i.name)}</span></button>` : head('Streak') + '<p class="cap">Starts with your first full day</p>'; } },
  exam: { n: 'Exam countdown', d: 'Days until your first exam', z: 's', f: () => { const d = db.exam ? gap(today, db.exam) : -1; return d < 0 ? none('Set your exam date', 'setup') : `<button class="fill" data-act="setup">${head('Exams')}<span class="num">${roll(d, 'exam')}<small> ${d === 1 ? 'day' : 'days'}</small></span><span class="cap">${fmt(db.exam, SHORT)}</span></button>`; } },
  goals: { n: 'Goals', d: 'One-off goals and their progress', z: 'w', f: () => head('Goals', '<button class="pill" data-act="goal">Add</button>') + goalRows() },
  note: { n: 'Note', d: 'A line about the day', z: 'w', f: () => `${head('<label for="note">Note</label>')}<textarea id="note" rows="2" maxlength="10000" placeholder="Anything worth remembering">${esc(db.notes[sel])}</textarea>` },
  habit: { n: 'Habit', z: 'sw', f: (w, it) => {
    const s = progress(it, sel), n = w ? 14 : 7, ds = Array.from({ length: n }, (_, i) => add(today, i - n + 1));
    return `<button class="fill" data-act="use" data-id="${it.id}"><span class="hn">${chip(it.icon, it.area)}<b>${esc(it.name)}</b></span><span class="cap">${s.sub}</span><span class="dots" style="--c:${tint(it)}">${ds.map(d => `<i class="${done(it, d) ? 'y' : ''}"></i>`).join('')}</span></button><span class="corner">${tickBtn(it, s)}</span>`; } }
};
const none = (t, act) => `<button class="fill mid" data-act="${act}"><span class="cap">${t}</span></button>`;
const wKey = w => w.t + (w.h ? ':' + w.h : '');
const usable = w => { const need = w.t === 'habit' ? w.h : W[w.t].needs; return w.t === 'prayers' ? !item('pray').hidden : !need || (item(need) && !item(need).hidden); };
function tile(w) {
  const d = W[w.t], wide = d.z === 'w' || (w.w && d.z !== 's'), it = w.h && item(w.h), name = it ? esc(it.name) : d.n, k = wKey(w);
  return `<section class="w ${wide ? 'wide' : ''} t-${w.t}" data-flip="w:${k}" data-key="${k}" aria-label="${name}"><div class="in" ${editing ? 'inert' : ''}>${d.f(wide, it)}</div>${editing ? `<button class="wx" data-act="wdel" data-id="${k}" aria-label="Remove ${name}">${svg('<path d="M6 12h12"/>')}</button><button class="wg" data-grip aria-label="Move ${name}. Drag, or use the arrow keys">${ICON.grip}</button>${d.z === 'sw' ? `<button class="wz" data-act="wsize" data-id="${k}" aria-label="Make ${name} ${wide ? 'smaller' : 'wider'}">${svg(wide ? '<path d="M4 12h6M7 9l3 3-3 3M20 12h-6M17 9l-3 3 3 3"/>' : '<path d="M10 12H4M7 9l-3 3 3 3M14 12h6M17 9l3 3-3 3"/>')}</button>` : ''}` : ''}</section>`;
}
function notice() { // one message at a time, the most useful first
  const n = (t, b, act, id = '', act2 = '', b2 = '') => `<div class="notice" data-flip="notice:${act}"><span>${t}</span>${b2 ? `<button data-act="${act2}">${b2}</button>` : ''}${b ? `<button data-act="${act}" data-id="${id}"><strong>${b}</strong></button>` : ''}</div>`;
  if (!standalone) return n('Add Mizan to your Home Screen first: Safari, Share, Add to Home Screen. The installed app keeps its own data.', '', 'install');
  if (!db.setup) return n('Add your city and subjects', 'Set up', 'setup');
  if (db.runT) return n(`Run in progress: ${dur(runMs())}`, 'Open', 'run');
  if (db.timer) return n(`Timer: ${Date.now() < db.timer.at + db.timer.m * 6e4 ? wait(db.timer.at + db.timer.m * 6e4 - Date.now()) + ' left' : 'finished'}`, 'Open', 'study');
  const nx = nextUp(); if (nx?.ready) return n(`${nx.pct}% over two weeks. Turn on ${esc(nx.it.name)}?`, 'Turn on', 'begin', nx.it.id, 'snooze', 'Later');
  if (gap(db.backup || db.created, today) >= 14 && Object.values(db.log).some(l => Object.keys(l).length)) return n(db.backup ? `Last backup: ${fmt(db.backup)}` : 'No backup yet', 'Back up', 'backup');
  return '';
}
function strip() {
  return `<div class="strip" id="strip">${Array.from({ length: 28 }, (_, i) => add(today, i - 27)).map(d => { const s = dayScore(d); return `<button data-act="day" data-id="${d}" aria-pressed="${d === sel}" aria-label="${fmt(d, LONG)}"><small>${fmt(d, { weekday: 'narrow' })}</small><span>${ring(s.part || 0, 'd:' + d, 'var(--accent)', 3.5)}<b>${+d.slice(8)}</b></span></button>`; }).join('')}</div>`;
}
function viewHome() {
  const live = sel === today;
  return `<header class="top home"><h1>${live ? 'Today' : fmt(sel, { weekday: 'long' })}<small>${fmt(sel, { weekday: live ? 'short' : undefined, day: 'numeric', month: 'long' })} · ${hijri(sel).text}</small></h1>${live ? '' : '<button class="pill" data-act="today">Today</button>'}<button class="pill ${editing ? 'on' : ''}" data-act="editdash">${editing ? 'Done' : 'Edit'}</button>${editing ? '' : `<button class="icon" data-act="add" aria-label="Add something">${ICON.plus}</button>`}<button class="icon" data-act="settings" aria-label="Settings and backup">${ICON.gear}</button></header>
  ${editing ? `<p class="hint">Drag ${ICON.grip} to move. Tap the minus to remove.</p><button class="btn slim" data-act="widgets">Add widgets</button>` : strip() + notice()}
  <div class="grid ${editing ? 'edit' : ''}" id="grid">${db.widgets.filter(usable).map(tile).join('')}</div>
  ${editing ? '<button class="btn quiet slim" data-act="wreset" data-confirm="Tap again to go back to the original layout">Reset layout</button>' : db.widgets.some(usable) ? '' : '<button class="btn" data-act="widgets">Add widgets</button>'}`;
}
const target = it => ({ pray: 'Five a day', zikr: `${goalAt(it, today)} of each phrase`, quran: `${plural(goalAt(it, today), 'page')} a day`, athkar: 'Morning and evening', study: `${plural(goalAt(it, today), 'session')} a week`, workout: `${goalAt(it, today)} times a week`, water: `${litres(goalAt(it, today))} a day`, weekly: `${goalAt(it, today)} times a week`, read: `${plural(goalAt(it, today), 'chapter')} a day`, number: it.unit ? `Number, in ${esc(it.unit)}` : 'Number' }[it.kind] || 'Every day');
function viewHabits() {
  const all = ranked();
  return `<header class="top"><h1>Habits<small>${all.filter(isOn).length} on</small></h1><button class="pill on" data-act="gallery">${ICON.plus} Add</button></header>
  <p class="hint">Tap to edit or delete. Drag ${ICON.grip} to change priority. Off means it stays off your dashboard list.</p>
  <div class="card sort" id="habits">${[1, 2, 3].map(l => `<div class="lv" data-fixed="1" data-level="${l}" data-flip="lv:${l}"><b>${LEVELS[l][0]}</b> ${LEVELS[l][1]}</div>${all.filter(i => i.level === l).map(it => `<div class="hrow ${isOn(it) ? '' : 'off'}" data-flip="h:${it.id}" data-item="${it.id}"><button class="grip" data-grip aria-label="Move ${esc(it.name)}. Drag, or use the arrow keys">${ICON.grip}</button><button class="main" data-act="edit" data-id="${it.id}">${chip(it.icon, it.area)}<span class="tx"><b>${esc(it.name)}</b><small>${target(it)}${it.start > today && isOn(it) ? ` · from ${fmt(it.start)}` : ''}</small></span></button><button class="sw" role="switch" data-act="power" data-id="${it.id}" aria-checked="${isOn(it)}" aria-label="${esc(it.name)}"><i></i></button></div>`).join('')}`).join('')}</div>`;
}
function areas(k) { // progress towards the full week's targets in each part of life
  const ds = weekDays(k), items = ranked().filter(i => ds.some(d => counted(i, d)));
  const part = it => { if (isWeekly(it)) return Math.min(1, weekCount(it, k) / weekGoal(it, k)); const on = ds.filter(d => counted(it, d)); return it.kind === 'pray' ? sum(on.map(d => prayerLog(d).filter(s => prayed(s) || s === P_EXCUSED).length)) / on.length / 5 : on.filter(d => done(it, d)).length / on.length; };
  return Object.entries(AREAS).map(([a, n]) => { const g = items.filter(i => i.area === a); return { k: a, n, v: g.length ? sum(g.map(part)) / g.length : null }; });
}
function weekGrid(k) {
  const ds = weekDays(k), items = ranked().filter(i => ds.some(d => counted(i, d) || done(i, d)));
  const cells = it => ds.map(d => { const v = it.kind === 'pray' ? prayerLog(d).filter(prayed).length / 5 : done(it, d) ? 1 : 0; return `<i style="--c:${tint(it)};--o:${d > today ? 0 : v}" class="${d > today ? 'f' : ''}"></i>`; }).join('');
  return `<div class="wk"><div class="wkr"><span></span>${ds.map(d => `<button data-act="open" data-id="${d}" ${d > today ? 'disabled' : ''} class="${d === today ? 'now' : ''}" aria-label="Open ${fmt(d, LONG)}"><small>${fmt(d, { weekday: 'narrow' })}</small>${+d.slice(8)}</button>`).join('')}</div>${items.map(it => `<div class="wkr"><button data-act="detail" data-id="${it.id}">${esc(it.name)}<small>${it.kind === 'pray' ? `${ds.flatMap(prayerLog).filter(s => s === P_ON).length} on time` : isWeekly(it) ? `${weekCount(it, k)} of ${weekGoal(it, k)}` : plural(ds.filter(d => done(it, d)).length, 'day')}</small></button>${cells(it)}</div>`).join('')}</div>`;
}
function yearGrid(pick) {
  const y = Math.max(2027, +today.slice(0, 4)); let g = '';
  for (let m = 1; m <= 12; m++) {
    g += `<span>${fmt(`${y}-${pad(m)}-01`, { month: 'short' })}</span>`;
    for (let d = 1; d <= 31; d++) {
      const k = `${y}-${pad(m)}-${pad(d)}`; if (!isKey(k)) { g += '<i></i>'; continue; } if (k > today) { g += '<i class="f"></i>'; continue; }
      const p = dayScore(k).part, c = `c${!p ? 0 : p < .5 ? 1 : p < 1 ? 2 : 3}`;
      g += pick ? `<button class="${c} ${k === cell ? 'sel' : ''}" data-act="cell" data-id="${k}" tabindex="-1" aria-label="${fmt(k)}"></button>` : `<i class="${c}"></i>`;
    }
  }
  return `${head(y, `<em>${today < `${y}-01-01` ? 'starts soon' : plural(gap(today, `${y}-12-31`), 'day') + ' left'}</em>`)}<div class="year" role="group" aria-label="Every day of ${y}">${g}</div><div class="key">None <i class="c0"></i><i class="c1"></i><i class="c2"></i><i class="c3"></i> All done</div>`;
}
const goalRows = () => db.goals.map(g => { const ok = g.value >= (g.target ?? 1); return `<div class="row" data-flip="goal:${g.id}"><button class="main" data-act="goal" data-id="${g.id}"><span class="tx"><b>${esc(g.name)}</b>${g.target === null ? '' : `<small>${nice(g.value)} of ${unit(g.target, g.unit)}${ok ? ' · reached' : ''}</small>${bar(g.value / g.target, 'g:' + g.id)}`}</span></button>${g.target === null ? `<button class="tick" data-act="goaltoggle" data-id="${g.id}" aria-pressed="${ok}" aria-label="${esc(g.name)}">${ring(ok ? 1 : 0, 'gt:' + g.id, 'var(--accent)', 3.5)}${ok ? TICK : ''}</button>` : `<button class="icon" data-act="goaladd" data-id="${g.id}" aria-label="Add progress to ${esc(g.name)}">${ICON.plus}</button>`}</div>`; }).join('') || '<p class="none">Things to reach once, such as “Read 12 books”.</p>';
function viewStats() {
  const seg = `<div class="seg">${[['week', 'Week'], ['year', 'Year'], ['streaks', 'Streaks'], ['habits', 'By habit']].map(([k, n]) => `<button data-act="view" data-id="${k}" aria-pressed="${view === k}">${n}</button>`).join('')}</div>`; let h;
  if (view === 'week') {
    const live = weekOf(wk) === weekOf(today), ds = weekDays(wk);
    h = `<div class="between"><button class="icon" data-act="wk" data-id="-7" aria-label="Previous week">${ICON.left}</button><b>${fmt(ds[0])} to ${fmt(ds[6])}</b><button class="icon" data-act="wk" data-id="7" aria-label="Next week" ${live ? 'disabled' : ''}>${ICON.right}</button></div>
    <div class="card pad" data-flip="s1">${head('Balance', '<em>% of the week\'s targets</em>')}<div class="bal">${areas(wk).map(a => `<span>${a.n}</span>${bar(a.v || 0, 'sb:' + a.k, `var(--${a.k})`)}<em>${a.v === null ? '–' : Math.round(a.v * 100)}</em>`).join('')}</div></div>
    <div class="card pad" data-flip="s2">${head('Day by day')}${weekGrid(wk)}</div>`;
  } else if (view === 'streaks') h = streakPage();
  else if (view === 'year') {
    const s = cell && dayScore(cell), q = db.quran, qi = item('quran'), ks = Object.keys(db.notes).sort().reverse();
    h = `<div class="card pad" data-flip="s3">${yearGrid(true)}<div class="readout" aria-live="polite">${cell ? `<span><b>${fmt(cell, SHORT)}</b>: ${s.need ? `${s.got} of ${s.need} done` : 'not counted'}</span><button data-act="open" data-id="${cell}">Open day</button>` : '<span>Tap a day to see it</span>'}</div></div>
    ${qi.hidden ? '' : `<button class="card pad block" data-act="quran" data-flip="s4">${head('Quran', `<em>page ${q.page} of ${PAGES}${q.rounds ? ` · finished ${q.rounds}×` : ''}</em>`)}${bar(q.page / PAGES, 'yq', 'var(--faith)')}<span class="cap">At this pace you finish around ${fmt(add(today, Math.ceil((PAGES - q.page) / goalAt(qi, today))), { day: 'numeric', month: 'long', year: 'numeric' })}</span></button>`}
    <div class="card pad" data-flip="s5">${W.goals.f()}</div>
    <div class="card pad" data-flip="s6">${head('Notes')}${ks.length ? ks.map(k => `<button class="nt" data-act="open" data-id="${k}"><small>${fmt(k, SHORT)}</small><span class="pre">${esc(db.notes[k])}</span></button>`).join('') : '<p class="none">Add the Note widget to your dashboard to write one.</p>'}</div>`;
  } else h = `<div class="card pad" data-flip="s7">${ranked().filter(i => i.start).map(it => { if (it.kind === 'number') { const l = db.log[it.id] || {}, k = Object.keys(l).sort().pop(); return `<button class="cons" data-act="detail" data-id="${it.id}">${chip(it.icon, it.area)}<span class="tx"><b>${esc(it.name)}</b><small>${k ? `Latest: ${unit(l[k], it.unit)}` : 'No entries yet'}</small></span>${ICON.right}</button>`; } const s = score(it); return `<button class="cons" data-act="detail" data-id="${it.id}">${chip(it.icon, it.area)}<span class="tx"><b>${esc(it.name)}</b>${bar((s.pct || 0) / 100, 'c:' + it.id, tint(it))}<small>${s.pct === null ? 'No results yet' : `${s.span[0].toUpperCase() + s.span.slice(1)} · best streak ${plural(s.best, s.word)}`}</small></span><em>${s.pct === null ? '–' : s.pct + '%'}</em></button>`; }).join('') || '<p class="none">Turn on a habit to see its results.</p>'}</div>`;
  return `<header class="top"><h1>Stats</h1><button class="pill on" data-act="report">Report</button></header>${seg}${h}`;
}
const TABS = [['home', 'Home'], ['sections', 'Sections'], ['cal', 'Calendar'], ['habits', 'Habits'], ['stats', 'Stats']];
function render(slide = 0) {
  if (dragging) return;
  const v = $('#view'), f = document.activeElement?.dataset || {}, inView = v.contains(document.activeElement), old = spots(v), sx = $('#strip')?.scrollLeft;
  v.innerHTML = { home: viewHome, sections: viewSections, cal: viewCal, habits: viewHabits, stats: viewStats }[tab]();
  const bar = $('#tabs'); if (!bar.children.length) bar.innerHTML = '<i class="ind"></i>' + TABS.map(([k, l]) => `<button class="tab" data-act="tab" data-id="${k}">${ICON[k]}${l}</button>`).join('');
  TABS.forEach(([k], i) => { const b = bar.children[i + 1]; if (k === tab) { b.setAttribute('aria-current', 'page'); bar.style.setProperty('--i', i); } else b.removeAttribute('aria-current'); });
  const s = $('#strip'); if (s) s.scrollLeft = sx ?? s.scrollWidth;
  settle(v);
  if (slide) move(v, [{ opacity: 0, transform: `translateX(${slide * 28}px)` }, { opacity: 1, transform: 'none' }], 240); else glide(v, old);
  if ($('#grid') && editing) sortable($('#grid'), () => { const ks = [...$('#grid').children].map(c => c.dataset.key), a = db.widgets; db.widgets = [...ks.map(k => a.find(w => wKey(w) === k)), ...a.filter(w => !ks.includes(wKey(w)))]; save(); });
  if ($('#habits')) sortable($('#habits'), () => {
    let l = 1; const o = []; for (const c of $('#habits').children) if (c.dataset.level) l = +c.dataset.level; else { const it = item(c.dataset.item); it.level = l; o.push(it); }
    db.items = [...o, ...db.items.filter(i => !o.includes(i))]; save();
  });
  if (f.act && inView) [...v.querySelectorAll(`[data-act="${f.act}"]`)].find(e => e.dataset.id === f.id)?.focus({ preventScroll: true });
}

/* ---------- pop-up sheets ---------- */
const dlg = $('#sheet'), toastEl = $('#toast'); // the message box moves into an open pop-up so it isn't hidden behind it
let ticker = null, wake = null;
function open(title, body, state = {}, full = false, edit = '') {
  clearInterval(ticker); const old = dlg.open ? spots(dlg) : null; sheet = state; dlg.className = full ? 'full' : '';
  dlg.innerHTML = `<div class="sheet"><header><h2 id="sheet-title" tabindex="-1">${title}</h2>${edit ? `<button class="pill" type="button" data-act="edit" data-id="${edit}">${ICON.pen} Edit</button>` : ''}<button class="icon" type="button" data-act="close" aria-label="Close">${ICON.close}</button></header>${body}</div>`;
  dlg.append(toastEl);
  if (!dlg.open) { toastEl.classList.remove('show'); dlg.showModal(); $('#sheet-title').focus(); move(dlg, [{ transform: 'translateY(60%)', opacity: .4 }, { transform: 'none', opacity: 1 }], 320); }
  settle(dlg); if (old) glide(dlg, old);
}
function close() {
  if (!dlg.open) return;
  if (!calm.matches) { // leave a picture of the pop-up behind to slide away
    const r = dlg.getBoundingClientRect(), g = document.createElement('div'); g.className = 'ghost'; g.inert = true; g.innerHTML = dlg.innerHTML; g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); g.querySelectorAll('.toast').forEach(e => e.remove());
    g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; const y = dlg.scrollTop; document.body.append(g); g.scrollTop = y;
    g.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(70%)', opacity: 0 }], { duration: 220, easing: 'ease-in' }).onfinish = () => g.remove();
  }
  dlg.close();
}
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
dlg.addEventListener('pointerdown', e => { // pull the top of a pop-up down to close it
  const h = e.target.closest('header'); if (!h || e.target.closest('button')) return;
  const y0 = e.clientY; let d = 0; h.setPointerCapture(e.pointerId);
  const go = ev => { d = Math.max(0, ev.clientY - y0); dlg.style.transform = `translateY(${d}px)`; };
  const end = () => { h.removeEventListener('pointermove', go); h.removeEventListener('pointerup', end); h.removeEventListener('pointercancel', end); if (d > 80) close(); else if (d) move(dlg, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], 200); dlg.style.transform = ''; };
  h.addEventListener('pointermove', go); h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
});
dlg.addEventListener('close', () => { if (dlg.open) return; clearInterval(ticker); awake(false); sheet = null; document.body.append(toastEl); dlg.innerHTML = ''; render(); });
dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
async function awake(on) { try { if (on && !wake) wake = await navigator.wakeLock?.request('screen'); else if (!on && wake) { wake.release(); wake = null; } } catch { wake = null; } }
const field = (label, attrs) => `<label class="field"><span>${label}</span><input autocomplete="off" ${attrs}></label>`;
const pickOne = (label, name, opts, cur) => `<label class="field"><span>${label}</span><select name="${name}">${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const val = n => n === null || n === undefined ? '' : esc(n);
const focusInput = () => { const i = dlg.querySelector('input'); i.focus(); i.select(); };

/* prayers */
function praySheet(i) {
  const s = prayerLog(sel)[i], t = times(sel);
  open(`${prayerName(i, sel)}`, `<p class="soft">${fmt(sel, LONG)}${t ? `, ${clock(t.p[i])} to ${clock(t.ends[i])}` : ''}</p><div class="btns">${[P_ON, P_LATE, P_MADEUP, P_MISSED, P_EXCUSED].map(n => `<button class="btn ${s === n ? '' : 'quiet'}" data-act="setpray" data-id="${n}">${P_WORD[n]}</button>`).join('')}${s ? '<button class="btn bad" data-act="setpray" data-id="0">Clear</button>' : ''}</div><p class="soft" style="margin-top:14px">Missed prayers stay on your list until you make them up. Excused means it doesn't count either way.</p>`, { i });
}
function owedSheet() {
  const o = owed(); if (!o.length) return close();
  const un = o.filter(x => !x.s);
  open('To check or make up', `<p class="soft">Prayers from past days that aren't marked, or that you marked as missed.</p>
  ${un.length > 1 ? `<div class="btns" style="margin:14px 0"><button class="btn quiet" data-act="allprayed" data-confirm="Tap again to mark all ${un.length} as on time">I prayed the ${un.length} unmarked ones on time</button></div>` : ''}
  <div class="card">${o.slice(0, 40).map(x => `<div class="owe"><span><strong>${prayerName(x.i, x.k)}</strong> <span class="soft">${fmt(x.k, SHORT)}${x.s ? ', missed' : ''}</span></span><div>${(x.s ? [P_MADEUP] : [P_ON, P_LATE, P_MADEUP]).map(n => `<button class="chip" data-act="settle" data-id="${x.k}|${x.i}|${n}">${P_WORD[n]}</button>`).join('')}</div></div>`).join('')}</div>${o.length > 40 ? `<p class="soft" style="margin-top:10px">And ${o.length - 40} older ones.</p>` : ''}`);
}
function setPrayer(k, i, s) { const l = [...prayerLog(k)]; l[i] = s; logOf('pray')[k] = l; save(); }

/* zikr */
const phrase = i => db.phrases[i].en || db.phrases[i].ar;
function zikrSheet(i) {
  const l = zlog(sel), g = goalAt(item('zikr'), sel), n = db.phrases.length;
  i = within(i ?? Math.max(0, l.findIndex(x => x < g)), 0, n - 1); const p = db.phrases[i];
  open('Zikr', `<div class="pips" style="--n:${n}">${db.phrases.map((_, x) => `<button data-act="zpick" data-id="${x}" aria-label="${esc(phrase(x))}, ${l[x]} of ${g}" aria-pressed="${x === i}">${bar(l[x] / g, 'zp' + x, 'var(--faith)')}</button>`).join('')}</div>
  <button class="tapper" data-act="ztap"><span class="ar" lang="ar" dir="auto">${esc(p.ar || p.en)}</span>${p.ar && p.en ? `<span class="soft">${esc(p.en)}</span>` : ''}<span class="big">${ring(l[i] / g, 'zr' + i, 'var(--faith)', 2.5)}<b>${l[i]}</b></span><span class="soft">${sum(l)} today · tap anywhere to count</span></button>
  <div class="two"><button class="btn quiet" data-act="zback" ${l[i] ? '' : 'disabled'}>Undo one</button><button class="btn quiet" data-act="zfull" ${l[i] >= g ? 'disabled' : ''}>Finish this ${g}</button></div>`, { i }, true, 'zikr'); awake(true);
}
// Adds to one phrase and returns the phrase to show next.
function zikrAdd(i, n) {
  const g = goalAt(item('zikr'), sel), l = zlog(sel), was = l[i]; l[i] = Math.max(0, was + n);
  logOf('zikr')[sel] = l; if (!sum(l)) delete db.log.zikr[sel]; save();
  if (was < g && l[i] >= g) { const f = l.findIndex(x => x < g); f < 0 ? play.chime() : play.ding(); toast(f < 0 ? 'All your zikr is done' : `${phrase(i)} done`); return f < 0 ? i : f; }
  if (n > 0) play.tick(); return i;
}
function zikrTap(n) { const i = zikrAdd(sheet.i, n); zikrSheet(i); const t = dlg.querySelector('.tapper'); t.focus(); move(t.querySelector('.big b'), [{ transform: 'scale(1.18)' }, { transform: 'none' }], 160); }

/* quran */
function addPages(n) {
  const log = logOf('quran'), had = log[sel] || 0; n = Math.max(-had, n); if (!n) return;
  log[sel] = had + n; if (!log[sel]) delete log[sel];
  const q = db.quran; q.page += n;
  if (q.page >= PAGES) { q.page -= PAGES; q.rounds++; toast('You finished the whole Quran'); } else if (q.page < 0) { if (q.rounds) { q.page += PAGES; q.rounds--; } else q.page = 0; }
  save();
}
function quranSheet() {
  const q = db.quran, n = db.log.quran?.[sel] || 0;
  open('Quran', `<div class="stats"><div><b>${n}</b><span>pages ${sel === today ? 'today' : 'that day'}</span></div><div><b>${q.page}</b><span>last page read</span></div><div><b>${roll(Math.round(q.page / PAGES * 100), 'qp', '%')}</b><span>of the Quran</span></div></div>
  <p>${q.page >= PAGES - 1 ? 'Next' : 'Next page'}: <strong>${q.page + 1}, ${esc(surah(q.page + 1))}</strong></p>
  <div class="btns"><button class="btn" data-act="pages" data-id="1">Read a page</button><button class="btn quiet" data-act="pages" data-id="-1" ${n ? '' : 'disabled'}>Undo a page</button></div>
  <form data-form="bookmark">${field('Move my bookmark to page', `name="n" inputmode="numeric" required value="${q.page}"`)}<div class="btns"><button class="btn quiet">Move bookmark</button></div><p class="soft" style="margin-top:8px">Page numbers follow the standard 604-page Madinah mushaf. Moving the bookmark doesn't count as reading.</p></form>`, {}, false, 'quran');
}

/* athkar */
function athkarSheet(w, i) {
  const l = db.log.athkar?.[sel] || {}, p = period();
  if (!w) {
    if (sel === today && p === 'morning' && !athkarDone(l.m, 'm')) w = 'm'; else if (sel === today && ['evening', 'night'].includes(p) && !athkarDone(l.e, 'e')) w = 'e';
    else return open('Athkar', `<div class="btns">${[['m', 'Morning'], ['e', 'Evening']].map(([k, n]) => `<button class="btn quiet" data-act="athopen" data-id="${k}">${n}${athkarDone(l[k], k) ? ', done' : ''}</button>`).join('')}</div>`);
  }
  const set = athkarSet(w), c = Array.isArray(l[w]) ? l[w] : set.map(a => l[w] === 1 ? a.n : 0), all = athkarDone(l[w], w);
  i ??= Math.max(0, c.findIndex((n, x) => n < set[x].n));
  const a = set[i], extra = a.n >= LONG_COUNT;
  open(w === 'm' ? 'Morning athkar' : 'Evening athkar', `<p class="soft">${i + 1} of ${set.length}${extra ? ' · longer one, optional' : ''}${all ? ' · set done' : ''}</p><div class="bar" style="margin:8px 0 12px"><b style="width:${(c.filter((n, x) => n >= set[x].n).length) / set.length * 100}%"></b></div>
  <button class="tapper text" data-act="atap"><span class="ar" lang="ar" dir="rtl">${esc(a.ar)}</span>${db.english ? `<span class="en">${esc(a.en)}</span>` : ''}</button>
  <button class="btn countbtn" data-act="atap">${c[i] >= a.n ? 'Done, next' : a.n === 1 ? 'Say it once' : `${c[i]} of ${a.n}`}</button>
  <div class="two" style="margin-top:10px"><button class="btn quiet" data-act="amove" data-id="-1" ${i ? '' : 'disabled'}>Back</button><button class="btn quiet" data-act="amove" data-id="1" ${i < set.length - 1 ? '' : 'disabled'}>Skip</button></div>
  <details><summary>Source and options</summary><p class="soft">${esc(a.src)}</p><div class="btns"><button class="btn quiet" data-act="english">${db.english ? 'Hide' : 'Show'} English</button><button class="btn quiet" data-act="aall">${all ? 'Clear this set' : 'I already read these elsewhere'}</button></div></details>`, { w, i, set, c }, true, 'athkar');
}
function athkarTap() {
  const { w, i, set } = sheet, c = [...sheet.c], was = athkarDone(db.log.athkar?.[sel]?.[w], w);
  if (c[i] < set[i].n) { c[i]++; if (db.log.athkar?.[sel]?.[w] !== 1) { (logOf('athkar')[sel] ||= {})[w] = c; save(); } }
  const fin = c[i] >= set[i].n, now = athkarDone(db.log.athkar?.[sel]?.[w], w);
  if (!was && now) play.chime(); else if (fin && set[i].n > 1) play.ding(); else play.tick();
  if (!was && now) toast(`${w === 'm' ? 'Morning' : 'Evening'} athkar done`);
  if (fin && i === set.length - 1) return close();
  athkarSheet(w, fin ? i + 1 : i); if (fin) dlg.scrollTop = 0;
}

/* study */
function studySheet() {
  if (db.timer) return timerSheet();
  const it = item('study'), log = db.log.study?.[sel] || [], subs = studyNext(), pick = sheet?.subj && db.subjects.some(s => s.id === sheet.subj) ? sheet.subj : subs[0]?.s.id, ex = db.exam ? gap(today, db.exam) : -1;
  const name = id => esc(db.subjects.find(s => s.id === id)?.name || 'Study'), g = goalAt(it, today), w1 = add(weekOf(today), -7), w2 = add(w1, -7), up = it.start && it.start <= w2 && [w1, w2].every(w => weekCount(it, w) >= weekGoal(it, w)) && it.goals.at(-1)[0] <= w2;
  open('Study', `<p class="soft">${weekCount(it, sel)} of ${weekGoal(it, sel)} sessions this week. One session is 25 minutes.${ex > 0 ? ` ${plural(ex, 'day')} to exams.` : ''}</p>
  ${up ? `<div class="banner" style="margin:14px 0 0">You met your target two weeks running.<br><button data-act="raise">Raise it to ${g + 2} a week</button></div>` : ''}
  ${subs.length ? `<div class="chips">${subs.map(({ s, m }, n) => `<button class="chip" data-act="subj" data-id="${s.id}" aria-pressed="${s.id === pick}">${esc(s.name)}<small>${n ? `${m} min in 2 weeks` : 'Needs it most'}</small></button>`).join('')}</div>` : '<p style="margin-top:12px">Add your subjects in Settings and I\'ll suggest which one needs time next.</p>'}
  <h2>Start a timer</h2><div class="three"><button class="btn quiet" data-act="start" data-id="10">10 min</button><button class="btn" data-act="start" data-id="25">25 min</button><button class="btn quiet" data-act="start" data-id="50">50 min</button></div>
  <form data-form="study">${field('Or log minutes you already did', 'name="n" inputmode="numeric" required')}<div class="btns"><button class="btn quiet">Log minutes</button></div></form>
  ${log.length ? `<h2>${sel === today ? 'Today' : fmt(sel)}</h2><div class="card">${log.map((x, i) => `<div class="rowp"><span class="tx"><span class="nm">${name(x.s)}</span><span class="soft">${x.m} min</span></span><button class="btn bad small" data-act="unstudy" data-id="${i}">Remove</button></div>`).join('')}</div>` : ''}
  <div class="btns"><div class="two"><button class="btn quiet" data-act="detail" data-id="study">History</button><button class="btn quiet" data-act="setup">Edit subjects</button></div></div>`, { subj: pick }, false, 'study');
}
function logStudy(k, s, m) { const l = logOf('study'); (l[k] ||= []).push({ s: s || '', m }); save(); toast(`${m} min logged`); }
function timerSheet() {
  const t = db.timer, n = esc(timerName(t));
  open(n, `<p class="clock" id="clock" role="timer"></p><p class="soft center" id="tmsg"></p><div class="btns"><button class="btn" data-act="finish"></button><button class="btn bad" data-act="cancel" data-confirm="Tap again to discard this session">Discard</button></div>`, { timer: true }, true);
  awake(true);
  const tick = () => {
    const left = Math.ceil((t.at + t.m * 6e4 - Date.now()) / 1000), over = left <= 0, mins = Math.min(t.m, Math.floor((Date.now() - t.at) / 6e4));
    $('#clock').textContent = over ? '0:00' : `${Math.floor(left / 60)}:${pad(left % 60)}`;
    $('#tmsg').textContent = over ? 'Time is up. Log it if you studied the whole time.' : 'It keeps counting if you leave the app, but it can\'t ring while your phone is locked.';
    const b = dlg.querySelector('[data-act=finish]'); b.textContent = over ? `Log ${t.m} minutes` : mins ? `Stop and log ${mins} min` : 'Stop'; b.dataset.id = mins;
    if (over && !sheet.rang) { sheet.rang = true; if (left > -3) play.chime(); }
  };
  tick(); ticker = setInterval(tick, 500);
}
let audio = null;
const unlockAudio = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; } };

/* workout */
function workoutSheet(run) {
  if (!run) return open('Guided circuit', `<p class="soft">${plural(db.moves.length, 'move')}, 45 seconds each with 15 seconds to change over. No equipment. Ease off if anything hurts.</p><ol class="moves">${db.moves.map(m => `<li>${esc(m)}</li>`).join('')}</ol><div class="btns"><button class="btn" data-act="wstart">Start, ${db.moves.length} min</button><button class="btn quiet" data-act="toggle" data-id="workout">${done(item('workout'), sel) ? 'Mark as not done' : 'I already did it'}</button><button class="btn quiet" data-act="detail" data-id="workout">History</button></div>`, {}, false, 'workout');
  open('Guided circuit', `<p class="soft center" id="wn"></p><p class="move" id="wm" aria-live="polite"></p><p class="clock" id="clock"></p><p class="soft center" id="wx"></p><div class="btns two"><button class="btn" data-act="wpause">Pause</button><button class="btn quiet" data-act="wskip">Next move</button></div>`, { t: 0, last: Date.now(), on: true, phase: '' }, true);
  awake(true);
  const tick = () => {
    const s = sheet, n = Date.now(); if (s.on) s.t += (n - s.last) / 1000; s.last = n;
    const i = Math.floor(s.t / MOVE), sec = s.t % MOVE, rest = sec >= WORK;
    if (i >= db.moves.length) { logOf('workout')[sel] = 1; save(); close(); play.chime(); return toast('Workout done'); }
    if (s.phase !== i + '' + rest) { s.phase = i + '' + rest; if (db.set.ding) note(rest ? 440 : 880, 0, .6, .25); }
    $('#wn').textContent = `Move ${i + 1} of ${db.moves.length}`; const m = rest ? (db.moves[i + 1] ? 'Change over' : 'Last few seconds') : db.moves[i]; if ($('#wm').textContent !== m) $('#wm').textContent = m;
    $('#clock').textContent = Math.ceil((rest ? MOVE : WORK) - sec); $('#wx').textContent = db.moves[i + 1] ? `Next: ${db.moves[i + 1]}` : 'Almost there';
  };
  tick(); ticker = setInterval(tick, 200);
}

/* reading */
function readSheet() {
  const l = db.log.read?.[sel], past = Object.entries(db.log.read || {}).filter(([k, v]) => v.t && k !== sel).sort((a, b) => a[0] < b[0] ? 1 : -1);
  open('Reading', `<form data-form="read">${field('Book', `name="book" maxlength="80" value="${esc(l?.b || db.book)}"`)}${field(`Chapters ${sel === today ? 'today' : 'that day'}`, `name="n" inputmode="numeric" required value="${l?.n ?? 1}"`)}${field('One thing you learned (optional)', `name="t" maxlength="300" value="${esc(l?.t)}"`)}<div class="btns"><button class="btn">Save</button>${l ? '<button type="button" class="btn bad" data-act="unread">Remove</button>' : ''}</div></form>
  ${past.length ? `<h2>What you've learned</h2><div class="card">${past.slice(0, 50).map(([k, v]) => `<div class="rowp"><span class="tx"><span class="pre">${esc(v.t)}</span><span class="soft">${fmt(k)}${v.b ? ', ' + esc(v.b) : ''}</span></span></div>`).join('')}</div>` : ''}`, {}, false, 'read');
}

/* editing */
function itemForm(it, isNew) {
  const k = it.kind, own = !BUILTIN.some(b => b.id === it.id), g = goalAt(it, today), swap = k === 'daily' || k === 'weekly';
  const goal = { zikr: 'Times for each phrase', quran: 'Pages a day', study: '25-minute sessions a week', water: 'Millilitres a day', read: 'Chapters a day' }[k];
  open(isNew ? 'New habit' : 'Edit habit', `<form data-form="item">
    ${field('Name', `name="name" required maxlength="60" value="${esc(it.name)}"`)}
    <div class="glyphs" role="group" aria-label="Icon">${Object.keys(GLYPH).map(n => `<label style="--c:${tint(it)}"><input type="radio" name="icon" value="${n}" aria-label="${n}" ${n === it.icon ? 'checked' : ''}>${svg(GLYPH[n])}</label>`).join('')}</div>
    ${isNew || (own && swap) ? `<div class="seg">${[['daily', 'Every day'], ['weekly', 'Times a week'], ...(isNew ? [['number', 'Number']] : [])].map(([v, l]) => `<button type="button" data-act="type" data-id="${v}" aria-pressed="${k === v}">${l}</button>`).join('')}</div>` : ''}
    ${goal ? field(goal, `name="goal" inputmode="numeric" required value="${g}"`) : ''}
    ${k === 'weekly' || k === 'workout' ? `<fieldset><legend>Times a week</legend><div class="seg">${[1, 2, 3, 4, 5, 6, 7].map(n => `<label><input type="radio" name="goal" value="${n}" ${n === within(g, 1, 7) ? 'checked' : ''}>${n}</label>`).join('')}</div></fieldset>` : ''}
    ${k === 'number' ? `<div class="three">${field('Unit', `name="unit" maxlength="12" autocapitalize="off" placeholder="kg" value="${esc(it.unit)}"`)}${pickOne('Aim', 'aim', [['least', 'At least'], ['most', 'At most']], it.aim)}${field('Target', `name="target" inputmode="decimal" placeholder="None" value="${val(it.target)}"`)}</div>` : ''}
    ${k === 'zikr' ? `<fieldset><legend>Phrases</legend><div id="phrases">${db.phrases.map(phraseRow).join('')}</div><button type="button" class="fold add" data-act="addphrase">${ICON.plus} Add a phrase</button></fieldset>` : ''}
    ${k === 'water' ? field('Quick buttons, in ml, with commas between', `name="cups" value="${db.set.cups.join(', ')}"`) : ''}
    ${k === 'workout' ? `<label class="field"><span>Guided circuit moves, one per line</span><textarea name="moves" rows="7">${esc(db.moves.join('\n'))}</textarea></label>` : ''}
    <div class="three">${pickOne('Priority', 'level', [1, 2, 3].map(l => [l, LEVELS[l][0]]), it.level)}${pickOne('Best time', 'slot', Object.entries(SLOTS), it.slot)}${pickOne('Area', 'area', Object.entries(AREAS), it.area)}</div>
    ${it.start && !it.until ? field('Counts from', `name="start" type="date" required value="${it.start}"`) : ''}
    <div class="btns"><button class="btn">${isNew ? 'Add habit' : 'Save'}</button>${isNew ? '' : `<div class="two"><button type="button" class="btn quiet" data-act="detail" data-id="${it.id}">History</button><button type="button" class="btn bad" data-act="remove">Delete</button></div>`}</div></form>`, { it, isNew });
}
const phraseRow = p => `<div class="ph"><input name="ar" maxlength="200" dir="auto" lang="ar" aria-label="Phrase" value="${esc(p.ar)}"><input name="en" maxlength="80" aria-label="Name" value="${esc(p.en)}"><button type="button" class="icon" data-act="delphrase" aria-label="Remove phrase">${ICON.close}</button></div>`;
const fresh = () => ({ id: '', kind: 'daily', icon: 'check', name: '', area: 'mind', level: 2, slot: 'any', goals: [[today, 3]], unit: '', target: null, aim: 'least', start: today, until: null, gaps: [], hidden: false });
function gallery() {
  const back = db.items.filter(i => i.hidden), names = new Set(ranked().map(i => i.name.toLowerCase()));
  open('Add a habit', `<button class="btn" data-act="new">Make your own</button>
  ${back.length ? `<h2>Bring back</h2><div class="chips">${back.map(i => `<button class="chip" data-act="unhide" data-id="${i.id}" data-flip="g:${i.id}">${chip(i.icon, i.area)}${esc(i.name)}</button>`).join('')}</div>` : ''}
  ${Object.entries(AREAS).map(([a, n]) => { const l = IDEAS.map((x, i) => [x, i]).filter(([x]) => x[1] === a && !names.has(x[0].toLowerCase())); return l.length ? `<h2>${n}</h2><div class="chips">${l.map(([x, i]) => `<button class="chip" data-act="idea" data-id="${i}" data-flip="i:${i}">${chip(x[2], a)}${x[0]}</button>`).join('')}</div>` : ''; }).join('')}
  <p class="soft" style="margin-top:16px">Tap one to add it. You can change anything about it afterwards.</p>`);
}
function widgetSheet() {
  const on = k => db.widgets.some(w => wKey(w) === k), line = (k, n, d, ic) => `<button class="wrow" data-act="wtoggle" data-id="${k}" aria-pressed="${on(k)}">${ic}<span class="tx"><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span><i>${on(k) ? TICK : ICON.plus}</i></button>`;
  const y = dlg.open ? dlg.scrollTop : 0;
  open('Widgets', `<p class="soft">Tap to add or remove.</p><div class="card">${Object.entries(W).filter(([t]) => t !== 'habit' && usable({ t })).map(([t, w]) => line(t, w.n, w.d, '')).join('')}</div><h2>One habit each</h2><div class="card">${ranked().filter(i => i.kind !== 'pray').map(i => line('habit:' + i.id, esc(i.name), '', chip(i.icon, i.area))).join('')}</div>`, { widgets: true });
  dlg.scrollTop = y;
}
function kindSheet() {
  open('What kind of day is it?', `<div class="card">${[['', 'Normal day', 'Your full targets'], ['low', 'Low energy', `Prayers plus small versions: ${goalAt(item('zikr'), today)} zikr, 1 page, one set of athkar`], ['pause', 'Paused', 'Ill or travelling. Only prayers count']].map(([k, n, d]) => `<button class="wrow" data-act="mode" data-id="${k}" aria-pressed="${(db.mode[sel] || '') === k}"><span class="tx"><b>${n}</b><small>${d}</small></span><i>${(db.mode[sel] || '') === k ? TICK : ''}</i></button>`).join('')}</div>`);
}
function setGoal(it, v) { const l = it.goals.at(-1); if (l[1] === v) return; if (l[0] >= today) l[1] = v; else it.goals.push([today, v]); }
function numForm(it, k, back) {
  const v = db.log[it.id]?.[k];
  open(esc(it.name), `<form data-form="num"><label class="field big"><span>${fmt(k, LONG)}${it.unit ? `, in ${esc(it.unit)}` : ''}</span><input name="n" inputmode="decimal" autocomplete="off" required value="${val(v)}"></label><div class="btns"><button class="btn">Save</button>${v !== undefined ? '<button type="button" class="btn bad" data-act="clearnum">Remove this entry</button>' : ''}</div></form>`, { it, k, back });
  focusInput();
}
function goalForm(g) {
  open(g ? 'Edit goal' : 'New goal', `<form data-form="goal">${field('Goal', `name="name" required maxlength="80" value="${esc(g?.name)}"`)}
    <div class="two">${field('Target number', `name="target" inputmode="decimal" value="${val(g?.target)}"`)}${field('Unit', `name="unit" maxlength="12" autocapitalize="off" value="${esc(g?.unit)}"`)}</div><p class="soft" style="margin-top:6px">Leave the number empty for a goal you simply tick off.</p>
    ${g && g.target !== null ? field('Progress so far', `name="value" inputmode="decimal" value="${val(g.value)}"`) : ''}
    <div class="btns"><button class="btn">${g ? 'Save' : 'Add'}</button>${g ? '<button type="button" class="btn bad" data-act="delgoal" data-confirm="Tap again to delete">Delete</button>' : ''}</div></form>`, { g });
}
function goalAdd(g) {
  open(esc(g.name), `<form data-form="goaladd"><label class="field big"><span>Add to ${unit(g.value, g.unit)}</span><input name="n" inputmode="decimal" autocomplete="off" required value="1"></label><div class="btns"><button class="btn">Add</button></div></form>`, { g }); focusInput();
}
function detail(it, month, range) {
  month ||= today.slice(0, 7); range ||= '30'; let h;
  if (it.kind === 'number') h = numberDetail(it, range);
  else {
    const s = score(it), first = month + '-01'; let c = '';
    for (const d of weekDays(first)) c += `<small>${fmt(d, { weekday: 'short' })}</small>`;
    c += '<span></span>'.repeat(dow(first));
    for (let k = first; k.slice(0, 7) === month; k = add(k, 1)) c += `<button data-act="${isTick(it) ? 'calday' : 'open'}" data-id="${k}" class="${k === today ? 'now' : ''}" aria-pressed="${done(it, k)}" aria-label="${fmt(k)}" ${k > today ? 'disabled' : ''}>${+k.slice(8)}</button>`;
    h = `<div class="stats"><div><b>${s.pct === null ? '–' : s.pct + '%'}</b><span>${s.pct === null ? 'consistency' : s.span}</span></div><div><b>${s.run}</b><span>${s.word} streak now</span></div><div><b>${s.best}</b><span>best streak</span></div></div>
    <div class="weeknav"><button class="icon" data-act="month" data-id="-1" aria-label="Previous month">${ICON.left}</button><strong>${fmt(first, { month: 'long', year: 'numeric' })}</strong><button class="icon" data-act="month" data-id="1" aria-label="Next month" ${month >= today.slice(0, 7) ? 'disabled' : ''}>${ICON.right}</button></div>
    <div class="cal">${c}</div><p class="soft" style="margin-top:10px">${isTick(it) ? 'Tap a day to change it.' : 'Tap a day to open it.'}</p>`;
  }
  const top = dlg.open ? dlg.scrollTop : 0, f = dlg.contains(document.activeElement) ? { ...document.activeElement.dataset } : {};
  open(esc(it.name), h, { it, month, range }, false, it.id);
  dlg.scrollTop = top;
  if (f.act) [...dlg.querySelectorAll(`[data-act="${f.act}"]`)].find(e => e.dataset.id === f.id)?.focus({ preventScroll: true });
}
let plot = null;
function numberDetail(it, range) {
  const log = db.log[it.id] || {}, all = Object.keys(log).sort();
  if (!all.length) return '<div class="empty"><p class="soft">No entries yet. Log one from the dashboard and the graph starts here.</p></div>';
  const ks = range === 'all' ? all : all.filter(k => k > add(today, -range)), month = all.filter(k => k > add(today, -30)), last = log[all.at(-1)], diff = last - log[all[0]];
  let h = `<div class="stats"><div><b>${nice(last)}</b><span>latest${it.unit ? ', ' + esc(it.unit) : ''}</span></div><div><b>${month.length ? nice(sum(month.map(k => log[k])) / month.length) : '–'}</b><span>average, last 30 days</span></div><div><b>${diff > 0 ? '+' : ''}${nice(diff)}</b><span>since first entry</span></div></div>`;
  if (it.target !== null) h += `<p class="soft" style="margin-bottom:12px">Target of at ${it.aim} ${unit(it.target, it.unit)} met in ${all.filter(k => hit(it, log[k])).length} of ${plural(all.length, 'entry')}.</p>`;
  h += `<div class="seg">${[['30', '30 days'], ['90', '90 days'], ['all', 'All']].map(([k, l]) => `<button data-act="range" data-id="${k}" aria-pressed="${range === k}">${l}</button>`).join('')}</div>`;
  if (ks.length > 1) {
    const vs = ks.map(k => log[k]).concat(it.target ?? []); let lo = Math.min(...vs), hi = Math.max(...vs);
    if (lo === hi) { lo -= 1; hi += 1; }
    const rough = (hi - lo) / 3, p = 10 ** Math.floor(Math.log10(rough)), step = [1, 2, 5, 10].find(m => m * p >= rough) * p;
    lo = Math.floor(lo / step + 1e-9) * step; hi = Math.ceil(hi / step - 1e-9) * step;
    const L = 44, R = 330, T = 14, B = 150, span = gap(ks[0], ks.at(-1)), X = k => L + gap(ks[0], k) / span * (R - L), Y = v => B - (v - lo) / (hi - lo) * (B - T);
    let g = ''; for (let i = 0; i <= Math.round((hi - lo) / step); i++) { const v = lo + i * step; g += `<line class="grid" x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 7}" y="${Y(v) + 4}" text-anchor="end">${v >= 1e4 ? v.toLocaleString(undefined, { notation: 'compact' }) : nice(v)}</text>`; }
    if (it.target !== null) g += `<line class="t" x1="${L}" x2="${R}" y1="${Y(it.target)}" y2="${Y(it.target)}"/><text x="${L + 3}" y="${Y(it.target) - 5}">Target</text>`;
    const pts = ks.map(k => ({ k, v: log[k], x: X(k), y: Y(log[k]) })), z = pts.at(-1);
    plot = { pts, unit: it.unit };
    h += `<p class="readout" id="read" style="margin-bottom:0">Latest: ${unit(z.v, it.unit)}, ${fmt(z.k)}</p><svg class="chart" viewBox="0 0 340 174" role="img" aria-label="Line graph of ${esc(it.name)}. The entries are listed below.">${g}<path class="l" d="M${pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}"/><line class="x" id="cross" y1="${T}" y2="${B}" visibility="hidden"/><circle class="p" id="dot" r="5" cx="${z.x}" cy="${z.y}"/><text x="${L}" y="169">${fmt(ks[0])}</text><text x="${R}" y="169" text-anchor="end">${fmt(z.k)}</text></svg>`;
  } else h += `<p class="soft" style="margin:16px 0">The graph needs at least two entries in this period.</p>`;
  return h + `<h2>Entries</h2><div class="card">${ks.slice().reverse().map(k => `<button class="rowp" style="width:100%;min-height:50px" data-act="editnum" data-id="${k}"><span style="flex:1">${fmt(k, SHORT)}</span><span class="value">${unit(log[k], it.unit)}</span></button>`).join('')}</div>`;
}
dlg.addEventListener('pointermove', scrub); dlg.addEventListener('pointerdown', scrub);
function scrub(e) {
  const c = e.target.closest?.('.chart'); if (!c || !plot) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 340, p = plot.pts.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a), l = $('#cross');
  l.setAttribute('x1', p.x); l.setAttribute('x2', p.x); l.setAttribute('visibility', 'visible'); $('#dot').setAttribute('cx', p.x); $('#dot').setAttribute('cy', p.y);
  $('#read').innerHTML = `<strong>${unit(p.v, plot.unit)}</strong><span class="soft">${fmt(p.k, SHORT)}</span>`;
}

/* settings and backup */
function setupSheet() {
  const custom = db.place && !CITIES.some(c => c[0] === db.place.name);
  open(db.setup ? 'Edit setup' : 'Set up', `<form data-form="setup">
  ${pickOne('City, for prayer times', 'city', [['', 'Choose a city'], ...(custom ? [['keep', db.place.name]] : []), ...CITIES.map(c => [c[0], c[0]]), ['gps', 'Somewhere else, use my location']], custom ? 'keep' : db.place?.name || '')}
  <label class="field"><span>Subjects, one per line. Add HL to give one double weight.</span><textarea class="note" name="subjects" rows="6">${esc(db.subjects.map(s => s.name).join('\n'))}</textarea></label>
  ${field('First exam', `name="exam" type="date" value="${db.exam || ''}"`)}
  ${pickOne('Week starts on', 'week', [[0, 'Sunday'], [1, 'Monday'], [6, 'Saturday']], db.week)}
  <div class="btns"><button class="btn">Save</button></div></form>`);
}
async function backup() {
  if (!await share(new File([JSON.stringify({ ...db, backup: today }, null, 1)], `mizan-backup-${today}.json`, { type: 'application/json' }))) return;
  db.backup = today; if (save()) toast('Backup saved'); if (dlg.open) settings(); else render();
}
dlg.addEventListener('change', async e => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  let d = null; try { d = clean(JSON.parse(await e.target.files[0].text())); } catch { /* reported below */ }
  if (!d) return toast('That file is not a Mizan or Tally backup.');
  open('Restore backup?', `<p>This replaces everything in the app now with the backup file.</p><div class="btns"><button class="btn" data-act="dorestore">Replace with backup</button><button class="btn quiet" data-act="close">Cancel</button></div>`, { d });
});
let toastT;
function toast(t, undo = null) {
  (dlg.open ? dlg : document.body).append(toastEl); before = undo; toastEl.innerHTML = `<span>${esc(t)}</span>${undo ? '<button data-act="undo">Undo</button>' : ''}`;
  toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => { toastEl.classList.remove('show'); before = null; }, undo ? 5000 : 2200);
}
// Runs a change and offers to take it back.
function undoable(text, fn) { const snap = JSON.stringify(db); fn(); if (save()) toast(text, snap); }

/* ---------- actions ---------- */
const goal = id => db.goals.find(g => g.id === id);
const flip = (it, k) => { const l = logOf(it.id); if (l[k]) delete l[k]; else l[k] = 1; save(); };
const go = (t, k, slide = 0) => { tab = t; editing = false; if (k) sel = k; else if (t !== 'home') sel = today; if (dlg.open) close(); else render(slide); scrollTo(0, 0); };
const redraw = () => dlg.open ? close() : render();
// The round button on every habit: finishes it for the day in one tap, or clears it.
function complete(it, k) {
  const l = logOf(it.id), g = goalAt(it, k);
  if (it.kind === 'zikr') { const z = zlog(k); if (low(k)) z[0] += Math.max(0, g - sum(z)); l[k] = low(k) ? z : z.map(n => Math.max(n, g)); return 'Zikr done'; }
  if (it.kind === 'quran') { addPages((low(k) ? 1 : g) - (l[k] || 0)); return 'Pages added'; }
  if (it.kind === 'athkar') { const o = l[k] ||= {}, late = k === today && ['evening', 'night'].includes(period()), w = athkarDone(o.m, 'm') ? 'e' : athkarDone(o.e, 'e') ? 'm' : late ? 'e' : 'm'; o[w] = 1; return `${w === 'm' ? 'Morning' : 'Evening'} athkar done`; }
  if (it.kind === 'study') { const nx = studyNext()[0], m = low(k) ? 10 : 25; (l[k] ||= []).push({ s: nx?.s.id || '', m }); return `${m} min${nx ? ` of ${nx.s.name}` : ''} logged`; }
  if (it.kind === 'water') { l[k] = low(k) ? Math.ceil(g / 2) : g; return 'Water goal reached'; }
  if (it.kind === 'read') { l[k] = { n: g, t: '', b: db.book }; return 'Reading done'; }
  l[k] = 1; return `${it.name} done`;
}
function clearDay(it, k) { if (it.kind === 'quran') addPages(-(db.log.quran?.[k] || 0)); else delete logOf(it.id)[k]; return `${it.name} cleared`; }
function power(it, on) {
  if (on) { if (!it.start) it.start = today; else if (it.until) { if (it.until < today) it.gaps.push([it.until, today]); it.until = null; } }
  else if (it.start >= today) it.start = null; else it.until = today;
}
let from = null; // where the last tap happened, for the sparks
const ACT = {
  undo: () => { if (!before) return; const d = clean(JSON.parse(before)); before = null; if (d) db = d; look(); save(); toastEl.classList.remove('show'); redraw(); },
  tab: id => { const a = TABS.findIndex(t => t[0] === tab), b = TABS.findIndex(t => t[0] === id); sel = today; wk = today; sec = null; go(id, null, Math.sign(b - a)); },
  today: () => go('home', today), open: k => go('home', k), day: k => { sel = k; render(); }, view: v => { view = v; render(); }, fold: () => { showDone = !showDone; render(); },
  wk: n => { wk = add(wk, +n); if (wk > today) wk = today; render(); }, cell: k => { cell = k; render(); }, kind: kindSheet,
  mode: m => { if (m) db.mode[sel] = m; else delete db.mode[sel]; save(); close(); },
  tick: id => {
    const it = item(id), was = done(it, sel), full = dayScore(sel).part;
    if (it.kind === 'number' && !was) return numForm(it, sel);
    const snap = JSON.stringify(db), text = was ? clearDay(it, sel) : complete(it, sel); if (!save()) return; render();
    const all = dayScore(sel).part === 1 && full < 1; toast(all ? 'Everything is done for the day' : text, snap);
    if (!was) burst(from, all ? 28 : 10, tint(it));
  },
  use: id => { const it = item(id), f = { zikr: () => zikrSheet(), quran: quranSheet, athkar: () => athkarSheet(), study: () => studySheet(), read: readSheet, workout: () => workoutPick(), water: waterSheet }[it.kind] || (id === 'run' ? runSheet : null); if (f) f(); else if (it.kind === 'number') numForm(it, sel); else detail(it); },
  editdash: () => { editing = !editing; render(); scrollTo(0, 0); }, widgets: widgetSheet, wreset: () => undoable('Layout reset', () => { db.widgets = DASH(); render(); }),
  wtoggle: k => { const i = db.widgets.findIndex(w => wKey(w) === k); if (i >= 0) db.widgets.splice(i, 1); else { const [t, h] = k.split(':'); db.widgets.push(h ? { t, h, w: 0 } : { t, w: 0 }); } save(); widgetSheet(); },
  wdel: k => undoable('Widget removed', () => { db.widgets = db.widgets.filter(w => wKey(w) !== k); render(); }), wsize: k => { const w = db.widgets.find(w => wKey(w) === k); w.w = w.w ? 0 : 1; save(); render(); },
  gallery, idea: i => { const [name, area, icon, kind = 'daily', g = 1, u = '', t = null] = IDEAS[i]; undoable(`${name} added`, () => { const it = { ...fresh(), id: uid(), name, area, icon, kind, goals: [[today, g]] }; if (kind === 'number') { it.unit = u; it.target = t; } db.items.push(it); gallery(); }); },
  power: id => { const it = item(id); power(it, !isOn(it)); save(); render(); }, begin: id => { const it = item(id); power(it, true); db.snooze = null; save(); toast(`${it.name} is on`); redraw(); },
  pray: i => { i = +i; const t = times(sel), n = Date.now(); if (sel === today && !prayerLog(sel)[i] && t && n >= t.p[i] && n < t.ends[i]) { const r = from; undoable(`${prayerName(i, sel)} on time`, () => { setPrayer(sel, i, P_ON); render(); }); burst(r, 14, 'var(--mark)'); } else praySheet(i); },
  setpray: s => { setPrayer(sel, sheet.i, +s); close(); }, owed: owedSheet,
  settle: x => { const [k, i, s] = x.split('|'); setPrayer(k, +i, +s); owedSheet(); },
  allprayed: () => { owed().filter(x => !x.s).forEach(x => setPrayer(x.k, x.i, P_ON)); owedSheet(); },
  zpick: i => zikrSheet(+i), ztap: () => zikrTap(1), zback: () => zikrTap(-1), zfull: () => zikrTap(goalAt(item('zikr'), sel) - zlog(sel)[sheet.i]),
  ztile: () => { const l = zlog(sel), g = goalAt(item('zikr'), sel), i = l.findIndex(n => n < g); if (i < 0) return zikrSheet(0); zikrAdd(i, 1); render(); const b = $('.t-zikr .big b'); if (b) move(b, [{ transform: 'scale(1.25)' }, { transform: 'none' }], 160); },
  addphrase: () => { $('#phrases').insertAdjacentHTML('beforeend', phraseRow({ ar: '', en: '' })); $('#phrases').lastElementChild.querySelector('input').focus(); }, delphrase: (_, b) => { if ($('#phrases').children.length > 1) b.closest('.ph').remove(); else toast('Keep at least one phrase'); },
  addpage: () => { addPages(1); render(); }, quran: quranSheet, pages: n => { addPages(+n); quranSheet(); },
  athkar: () => athkarSheet(), athopen: w => athkarSheet(w), atap: athkarTap, amove: n => { athkarSheet(sheet.w, sheet.i + +n); dlg.scrollTop = 0; }, english: () => { db.english = !db.english; save(); athkarSheet(sheet.w, sheet.i); },
  aall: () => { const { w } = sheet, l = logOf('athkar')[sel] ||= {}; if (athkarDone(l[w], w)) { delete l[w]; if (!Object.keys(l).length) delete db.log.athkar[sel]; save(); athkarSheet(w, 0); } else { l[w] = 1; save(); close(); } },
  study: () => studySheet(), subj: id => { sheet.subj = id; const s = dlg.scrollTop; studySheet(); dlg.scrollTop = s; }, start: m => { ready(); db.timer = { at: Date.now(), m: +m, s: sheet.subj || '', day: sel }; save(); timerSheet(); },
  quick: () => { if (!db.timer) { ready(); db.timer = { at: Date.now(), m: 25, s: studyNext()[0]?.s.id || '', day: sel }; save(); } timerSheet(); },
  finish: m => { const t = db.timer; db.timer = null; if (+m > 0) timerLog(t, +m); else save(); close(); }, cancel: () => { db.timer = null; save(); close(); },
  unstudy: i => undoable('Session removed', () => { const l = db.log.study[sel]; l.splice(+i, 1); if (!l.length) delete db.log.study[sel]; studySheet(); }), raise: () => { const it = item('study'); setGoal(it, goalAt(it, today) + 2); save(); studySheet(); },
  toggle: id => { flip(item(id), sel); redraw(); },
  workout: () => workoutSheet(), wstart: () => { ready(); workoutSheet(true); }, wpause: () => { sheet.on = !sheet.on; dlg.querySelector('[data-act=wpause]').textContent = sheet.on ? 'Pause' : 'Continue'; }, wskip: () => { sheet.t = (Math.floor(sheet.t / MOVE) + 1) * MOVE; },
  unread: () => { delete db.log.read[sel]; save(); close(); },
  detail: id => detail(item(id)), calday: k => { flip(sheet.it, k); detail(sheet.it, sheet.month); },
  month: n => { const d = toDate(sheet.month + '-01'); d.setUTCMonth(d.getUTCMonth() + +n); detail(sheet.it, toKey(d).slice(0, 7)); },
  range: r => detail(sheet.it, null, r), editnum: k => numForm(sheet.it, k, sheet.range), clearnum: () => { delete db.log[sheet.it.id][sheet.k]; save(); after(); },
  edit: id => itemForm(item(id)), new: () => itemForm(fresh(), true),
  type: t => { const f = dlg.querySelector('form').elements, it = sheet.it; itemForm({ ...it, name: f.name.value, icon: f.icon.value, area: f.area.value, level: +f.level.value, slot: f.slot.value, start: f.start?.value || it.start, kind: t }, sheet.isNew); dlg.querySelector(`.seg [data-id="${t}"]`).focus(); },
  remove: () => { const id = sheet.it.id, it = item(id); undoable(`${it.name} deleted`, () => {
    if (BUILTIN.some(b => b.id === id)) { it.hidden = true; if (isOn(it)) power(it, false); } else { db.items = db.items.filter(i => i !== it); delete db.log[id]; db.widgets = db.widgets.filter(w => w.h !== id); }
    close(); }); },
  unhide: id => undoable(`${item(id).name} is back`, () => { const it = item(id); it.hidden = false; power(it, true); gallery(); }), snooze: () => { db.snooze = add(today, 7); save(); render(); },
  goal: id => goalForm(goal(id)), goaladd: id => goalAdd(goal(id)), goaltoggle: id => { const g = goal(id); g.value = g.value >= 1 ? 0 : 1; save(); render(); if (g.value) burst(from, 14); },
  delgoal: () => { const { g } = sheet; undoable('Goal deleted', () => { db.goals = db.goals.filter(x => x !== g); close(); }); },
  setup: setupSheet, adj: x => { const [i, n] = x.split('|').map(Number); db.adj[i] = within(db.adj[i] + n, -60, 60); timeCache.clear(); save(); again(adjSheet); },
  settings: () => settings(), backup, close, restore: () => $('#file').click(),
  dorestore: () => { db = sheet.d; timeCache.clear(); look(); if (save()) toast('Backup restored'); today = sel = wk = appDay(); close(); }
};
function after() { const { it, back } = sheet; if (back) detail(it, null, back); else close(); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.confirm && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = b.dataset.confirm; return; }
  from = b.getBoundingClientRect(); ACT[b.dataset.act](b.dataset.id, b);
});
document.addEventListener('input', e => {
  if (e.target.id !== 'note') return;
  if (e.target.value.trim()) db.notes[sel] = e.target.value; else delete db.notes[sel];
  save();
});
const bad = (el, t) => { toast(t); el.focus(); };
const whole = (el, lo, hi) => { const n = num(el.value); if (n === null || n % 1 || n < lo || n > hi) { bad(el, `Enter a whole number from ${lo} to ${hi}`); return null; } return n; };
const optional = el => el.value.trim() === '' ? null : num(el.value) ?? undefined; // undefined = not a number
const locate = () => new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok(p.coords), no, { timeout: 15000 }) : no());
const FORM = {
  num(f) { const n = num(f.n.value); if (n === null) return bad(f.n, 'Enter a number, such as 7.5'); logOf(sheet.it.id)[sheet.k] = n; save(); after(); },
  goaladd(f) { const n = num(f.n.value); if (n === null) return bad(f.n, 'Enter a number'); sheet.g.value = Math.round((sheet.g.value + n) * 1e6) / 1e6; save(); close(); },
  bookmark(f) { const n = whole(f.n, 0, PAGES - 1); if (n === null) return; db.quran.page = n; save(); quranSheet(); toast('Bookmark moved'); },
  study(f) { const n = whole(f.n, 1, 600); if (n === null) return; logStudy(sel, sheet.subj, n); studySheet(); },
  read(f) { const n = whole(f.n, 1, 99); if (n === null) return; db.book = f.book.value.trim(); logOf('read')[sel] = { n, t: f.t.value.trim(), b: db.book }; save(); close(); },
  goal(f) {
    const name = f.name.value.trim(), target = optional(f.target), value = f.value ? optional(f.value) : sheet.g?.value ?? 0;
    if (!name) return bad(f.name, 'Give it a name');
    if (target === undefined || (target !== null && target <= 0)) return bad(f.target, 'The target must be a number above 0');
    if (value === undefined) return bad(f.value, 'Progress must be a number');
    const o = { name, target, unit: f.unit.value.trim(), value: value ?? 0 };
    if (sheet.g) Object.assign(sheet.g, o); else db.goals.push({ id: uid(), ...o });
    save(); close();
  },
  item(f) {
    const { isNew } = sheet, it = isNew ? sheet.it : item(sheet.it.id), k = sheet.it.kind, o = { kind: k, name: f.name.value.trim(), icon: f.icon.value, level: +f.level.value, slot: f.slot.value, area: f.area.value };
    if (!o.name) return bad(f.name, 'Give it a name');
    if (f.start) { o.start = f.start.value; if (!isKey(o.start)) return bad(f.start, 'Choose a date'); }
    if (k === 'number') { o.unit = f.unit.value.trim(); o.aim = f.aim.value; o.target = optional(f.target); if (o.target === undefined) return bad(f.target, 'The target must be a number'); }
    let g = null; if (f.goal) { g = k === 'weekly' || k === 'workout' ? +f.goal.value : k === 'water' ? whole(f.goal, 250, 20000) : whole(f.goal, 1, k === 'zikr' ? 1000 : 60); if (g === null) return; }
    if (k === 'zikr') {
      const ph = [...$('#phrases').children].map(r => ({ ar: r.children[0].value.trim(), en: r.children[1].value.trim() })).filter(p => p.ar || p.en).slice(0, 12); if (!ph.length) return toast('Keep at least one phrase');
      if (db.log.zikr?.[today]) { const l = zlog(today); db.log.zikr[today] = ph.map(p => l[db.phrases.findIndex(q => q.ar === p.ar && q.en === p.en)] || 0); } db.phrases = ph; // today's counts stay with their phrase
    }
    if (k === 'water') { const c = f.cups.value.split(/[ ,]+/).map(Number).filter(n => n >= 10 && n <= 3000).map(Math.round).slice(0, 4); if (!c.length) return bad(f.cups, 'Enter amounts such as 250, 500'); db.set.cups = c; }
    if (k === 'workout') { const m = f.moves.value.split('\n').map(x => x.trim().slice(0, 60)).filter(Boolean).slice(0, 30); if (!m.length) return bad(f.moves, 'Keep at least one move'); db.moves = m; }
    if (isNew) db.items.push({ ...it, ...o, id: uid(), goals: [[o.start, g || 1]] }); else { Object.assign(it, o); if (g) setGoal(it, g); }
    const ok = save(); close(); if (ok) toast(isNew ? `${o.name} added` : 'Saved');
  },
  async setup(f) {
    const city = f.city.value, names = f.subjects.value.split('\n').map(s => s.trim().slice(0, 40)).filter(Boolean).slice(0, 20), exam = f.exam.value, week = +f.week.value;
    if (!city) return bad(f.city, 'Choose a city');
    let place = db.place;
    if (city === 'gps') { try { toast('Finding your location'); const c = await locate(); if (Math.abs(c.latitude) > 65) return toast('Prayer times this far north or south aren\'t supported.'); place = { name: 'your location', lat: c.latitude, lon: c.longitude }; } catch { return toast('Could not get your location. Allow it in iPhone Settings or choose a city.'); } }
    else if (city !== 'keep') { const c = CITIES.find(c => c[0] === city); place = { name: c[0], lat: c[1], lon: c[2] }; }
    db.place = place; db.week = week; db.exam = isKey(exam) ? exam : null; db.setup = true;
    db.subjects = [...new Set(names)].map((n, i, a) => db.subjects.find(s => s.name === n) || (a.length === db.subjects.length && !a.includes(db.subjects[i].name) ? { ...db.subjects[i], name: n } : { id: uid(), name: n })); // same number of lines means a rename, so its topics and history stay
    timeCache.clear(); today = sel = wk = appDay(); const ok = save(); close(); if (ok) toast('Saved');
  }
};
document.addEventListener('submit', e => { e.preventDefault(); FORM[e.target.dataset.form](e.target.elements); });

/* ---------- app lifecycle ---------- */
// Keeps the clock current, and moves to the new day at Fajr if the app stayed open.
function refresh() {
  const t = appDay(); if (t !== today) { if (sel === today) sel = t; if (wk === today) wk = t; today = t; keepCopy(); }
  if (!dlg.open && !dragging && !editing && !document.hidden && !$('#view').contains(document.activeElement?.closest('input,textarea,select'))) render();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake = null; if (sheet && ['timer', 'phase', 'run', 'after', 'w'].some(k => sheet[k] !== undefined)) awake(true); refresh(); } });
setInterval(refresh, 30000);
addEventListener('storage', e => { if (e.key === KEY) { db = load(); timeCache.clear(); look(); if (dlg.open) close(); else render(); } });
// Keep pop-ups above the iPhone keyboard, which covers the page instead of resizing it.
const vv = window.visualViewport;
if (vv) { const fit = () => document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
