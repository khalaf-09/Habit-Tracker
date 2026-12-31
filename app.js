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
  now: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>'), week: svg('<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>'),
  year: svg('<path d="M4 5h16v15H4zM4 10h16M9 3v4M15 3v4"/>'), plan: svg('<path d="M4 7h16M4 12h11M4 17h6"/>'),
  gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'),
  left: svg('<path d="M15 5l-7 7 7 7"/>'), right: svg('<path d="M9 5l7 7-7 7"/>'), close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  up: svg('<path d="M6 14l6-6 6 6"/>'), down: svg('<path d="M6 10l6 6 6-6"/>')
};
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l5 5L19.5 7"/></svg>';
const PLUS = '<svg class="plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
const PLAY = '<svg class="plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l7 6-7 6"/></svg>';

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
  { id: 'pray', kind: 'pray', name: 'Prayers', area: 'faith', level: 1, slot: 'any', goal: 5, first: 1 },
  { id: 'zikr', kind: 'zikr', name: 'Zikr', area: 'faith', level: 2, slot: 'any', goal: 100 },
  { id: 'quran', kind: 'quran', name: 'Quran', area: 'faith', level: 2, slot: 'any', goal: 2, first: 1 },
  { id: 'athkar', kind: 'athkar', name: 'Athkar', area: 'faith', level: 2, slot: 'any', goal: 1 },
  { id: 'swim', kind: 'weekly', name: 'Swim training', area: 'body', level: 2, slot: 'day', goal: 4, first: 1 },
  { id: 'study', kind: 'study', name: 'Study', area: 'school', level: 2, slot: 'day', goal: 5, first: 1 },
  { id: 'qiyam', kind: 'daily', name: 'Qiyam, 2 rakaat', area: 'faith', level: 3, slot: 'night', goal: 1 },
  { id: 'read', kind: 'read', name: 'Read a chapter', area: 'mind', level: 3, slot: 'night', goal: 1 },
  { id: 'run', kind: 'weekly', name: 'Run 5 km', area: 'body', level: 3, slot: 'day', goal: 2 },
  { id: 'workout', kind: 'workout', name: 'Morning workout', area: 'body', level: 3, slot: 'morning', goal: 1 }
];
const KINDS = ['pray', 'zikr', 'quran', 'athkar', 'study', 'read', 'workout', 'daily', 'weekly', 'number'];
const isWeekly = it => it.kind === 'weekly' || it.kind === 'study';
const isTick = it => ['daily', 'weekly', 'workout'].includes(it.kind);

/* ---------- storage ---------- */
const KEY = 'tally-tracker-v1'; // kept from the first version so existing data is found
function blank() {
  const d = calendarDay(), start = d < '2027-01-01' ? '2027-01-01' : d;
  return { v: 2, created: d, backup: null, setup: false, place: null, adj: [0, 0, 0, 0, 0], week: 0, exam: null, subjects: [], english: true, snooze: null, timer: null, book: '',
    quran: { page: 0, rounds: 0 }, items: BUILTIN.map(({ first, goal, ...b }) => ({ ...b, goals: [[start, goal]], start: first ? start : null, until: null, hidden: false })), log: {}, mode: {}, goals: [], notes: {} };
}
// Rebuilds data field by field, so a damaged or edited backup can't break the app. Returns null if it isn't ours.
function clean(d) {
  if (!d || typeof d !== 'object' || ![1, 2].includes(d.v) || !Array.isArray(d.items)) return null;
  const out = blank(), str = (s, n) => String(s ?? '').slice(0, n), int = (n, lo, hi, or) => num(n) === null ? or : within(Math.round(num(n)), lo, hi);
  const ids = new Set(), key = k => isKey(k) ? k : null, pick = (v, o, or) => Object.hasOwn(o, v) ? v : or;
  const okId = x => typeof x === 'string' && /^[\w-]{1,40}$/.test(x) && !ids.has(x) && !(x in {});
  const id = x => { if (!okId(x)) x = uid(); ids.add(x); return x; };
  out.created = key(d.created) || out.created; out.backup = key(d.backup);
  const old = d.v === 1, items = [];
  if (old) BUILTIN.forEach(b => ids.add(b.id));
  for (const i of d.items) {
    if (!i) continue;
    const kind = old ? i.type : i.kind, base = BUILTIN.find(b => b.id === i.id);
    if (!KINDS.includes(kind) || (!old && base && (base.kind !== kind || ids.has(i.id))) || (!base && !['daily', 'weekly', 'number'].includes(kind))) continue;
    const it = { id: id(i.id), kind, name: str(i.name, 60) || 'Untitled', area: pick(i.area, AREAS, /exercise|gym|run|swim|sport|walk|weight|sleep/i.test(i.name) ? 'body' : 'mind'),
      level: int(i.level, 1, 3, 2), slot: pick(i.slot, SLOTS, 'any'), start: key(i.start), until: key(old ? i.archived : i.until), hidden: old ? !!i.archived : !!i.hidden };
    const g = (Array.isArray(i.goals) ? i.goals : []).filter(x => Array.isArray(x) && isKey(x[0]) && num(x[1]) > 0).map(x => [x[0], int(x[1], 1, 1000, 1)]).sort((a, b) => a[0] < b[0] ? -1 : 1);
    it.goals = g.length ? g : [[it.start || out.created, old ? int(i.per, 1, 7, 1) : base?.goal || 1]];
    if (kind === 'number') { it.unit = str(i.unit, 12); it.target = num(i.target); it.aim = i.aim === 'most' ? 'most' : 'least'; }
    items.push(it);
    const log = out.log[it.id] = {};
    for (const [k, v] of Object.entries((d.log && d.log[i.id]) || {})) {
      if (!isKey(k) || v === null || v === undefined) continue;
      const list = Array.isArray(v) ? v : [];
      if (kind === 'pray') log[k] = PRAYERS.map((_, n) => int(list[n], 0, 5, 0));
      else if (kind === 'zikr') log[k] = ZIKR.map((_, n) => int(list[n], 0, 99999, 0));
      else if (kind === 'quran') { const n = int(v, 0, 604, 0); if (n) log[k] = n; }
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
  if (old) return out;
  for (const [k, v] of Object.entries(d.mode || {})) if (isKey(k) && ['low', 'pause'].includes(v)) out.mode[k] = v;
  const p = d.place, la = num(p?.lat), lo = num(p?.lon);
  if (p && la !== null && lo !== null && Math.abs(la) <= 65 && Math.abs(lo) <= 180) out.place = { name: str(p.name, 40), lat: la, lon: lo };
  if (Array.isArray(d.adj)) out.adj = PRAYERS.map((_, n) => int(d.adj[n], -60, 60, 0));
  out.setup = !!d.setup; out.week = [0, 1, 6].includes(d.week) ? d.week : 0; out.exam = key(d.exam); out.english = d.english !== false; out.snooze = key(d.snooze); out.book = str(d.book, 80);
  out.quran = { page: int(d.quran?.page, 0, PAGES, 0), rounds: int(d.quran?.rounds, 0, 999, 0) };
  out.subjects = (Array.isArray(d.subjects) ? d.subjects : []).filter(s => s?.name).slice(0, 20).map(s => ({ id: id(s.id), name: str(s.name, 40) }));
  if (d.timer && num(d.timer.at) && isKey(d.timer.day)) out.timer = { at: num(d.timer.at), m: int(d.timer.m, 1, 240, 25), s: str(d.timer.s, 40), day: d.timer.day };
  return out;
}
const athkarSet = w => ATHKAR.filter(a => a.w === 0 || a.w === (w === 'm' ? 1 : 2));
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const p = JSON.parse(raw), d = clean(p);
    if (d) { if (p.v === 1) localStorage.setItem(KEY + '-before-v2', raw); return d; }
  } catch { /* handled below */ }
  if (raw) try { localStorage.setItem(KEY + '-unreadable', raw); } catch { /* storage full */ }
  return blank();
}
let db = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
  catch { toast('Could not save. Your phone may be out of storage.'); return false; }
}
const logOf = id => db.log[id] ||= {};
const item = id => db.items.find(i => i.id === id);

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
  if (it.start) for (let k = add(today, -1); k >= it.start; k = add(k, -1)) if (counted(it, k)) prayerLog(k).forEach((s, i) => { if (s === 0 || s === P_MISSED) out.push({ k, i, s }); });
  return out;
}

/* ---------- scoring ---------- */
const counted = (it, k) => !!it.start && it.start <= k && (!it.until || k < it.until);
const goalAt = (it, k) => (it.goals.findLast(g => g[0] <= k) || it.goals[0])[1]; // changing a target never rewrites the past
const low = k => db.mode[k] === 'low';
const sessions = k => sum((db.log.study?.[k] || []).map(x => Math.max(Math.floor(x.m / 25), low(k) && x.m >= 10 ? 1 : 0)));
const athkarDone = (v, w) => v === 1 || (Array.isArray(v) && athkarSet(w).every((a, i) => a.n >= LONG_COUNT || v[i] >= a.n));
function done(it, k) {
  const l = db.log[it.id]?.[k], g = goalAt(it, k); if (l === undefined) return false;
  switch (it.kind) {
    case 'pray': return l.every(s => prayed(s) || s === P_EXCUSED);
    case 'zikr': return low(k) ? sum(l) >= g : l.every(n => n >= g);
    case 'quran': return l >= (low(k) ? 1 : g);
    case 'athkar': { const m = athkarDone(l.m, 'm'), e = athkarDone(l.e, 'e'); return low(k) ? m || e : m && e; }
    case 'study': return sessions(k) > 0;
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
    else if (done(it, k)) extra++;
  }
  return { need, got, extra, part: need ? got / need : null };
}
// Daily: one score per day. Weekly: one per week, with partial credit. Today, this week and a partial first week only count once they succeed.
function score(it) {
  const s = [], weekly = isWeekly(it), end = it.until ? add(it.until, -1) : today;
  if (it.start && it.start <= end) {
    if (weekly) for (let m = weekOf(it.start); m <= end; m = add(m, 7)) {
      const last = add(m, 6), v = Math.min(1, weekCount(it, m) / weekGoal(it, m)), off = weekDays(m).filter(d => db.mode[d] === 'pause').length > 2;
      if (v === 1 || (!off && m >= it.start && last < today && last <= end)) s.push(v);
    } else for (let k = it.start; k <= end; k = add(k, 1)) {
      if (done(it, k)) s.push(1); else if (k !== today && (it.kind === 'pray' || db.mode[k] !== 'pause')) s.push(0);
    }
  }
  let run = 0, best = 0;
  for (const v of s) { run = v === 1 ? run + 1 : 0; best = Math.max(best, run); }
  const N = weekly ? 4 : 30, w = s.slice(-N), word = weekly ? 'week' : 'day';
  return { pct: w.length ? Math.round(sum(w) / w.length * 100) : null, span: s.length >= N ? `last ${N} ${word}s` : 'so far', run, best, word };
}
const hit = (it, v) => it.target === null || (it.aim === 'most' ? v <= it.target : v >= it.target);
const ranked = () => [1, 2, 3].flatMap(l => db.items.filter(i => i.level === l && !i.hidden)).sort((a, b) => (b.id === 'pray') - (a.id === 'pray'));
// Suggests one new habit every two weeks, and only if the current ones are going well.
function nextUp() {
  const it = ranked().find(i => !i.start || i.until); if (!it) return null;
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

/* ---------- screens ---------- */
let today = appDay(), tab = 'now', sel = today, cell = null, wk = today, sheet = null, showAll = false;
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

function tallyMarks(n, per) {
  const c = Math.min(10, Math.max(n, per)); let x = 4, h = '';
  for (let i = 0; i < c; i++) {
    const k = i < n ? 'on' : 'off';
    if (i % 5 === 4) { h += `<path class="${k}" d="M${x - 36} 23L${x - 2} 7"/>`; x += 6; } else { h += `<path class="${k}" d="M${x} 4V26"/>`; x += 8; }
  }
  return `<svg class="tally" viewBox="0 0 ${x} 30" width="${x}" aria-hidden="true">${h}</svg>`;
}
const check = (on, act, id, label, icon = TICK) => `<button class="check" data-act="${act}" data-id="${id}" aria-pressed="${on}" aria-label="${label}"><span>${on ? TICK : icon}</span></button>`;

function row(it) {
  const on = done(it, sel), l = db.log[it.id]?.[sel], g = goalAt(it, sel), small = low(sel), name = esc(it.name); let sub = '', right = '', act = 'toggle', icon = TICK, body = 'detail', bar = null;
  if (it.kind === 'zikr') { const n = sum(l || [0]), all = small ? g : g * 5; act = body = 'zikr'; icon = PLAY; sub = `${nice(n)} of ${nice(all)}`; bar = n / all; }
  else if (it.kind === 'quran') { const n = l || 0, t = small ? 1 : g; act = 'page'; body = 'quran'; icon = PLUS; sub = `${n} of ${plural(t, 'page')} · ${db.quran.page ? `at page ${db.quran.page}, ${esc(surah(db.quran.page))}` : 'from the beginning'}`; bar = n / t; }
  else if (it.kind === 'athkar') { const m = athkarDone(l?.m, 'm'), e = athkarDone(l?.e, 'e'); act = body = 'athkar'; icon = PLAY; sub = `Morning ${m ? 'done' : 'to read'} · Evening ${e ? 'done' : 'to read'}`; }
  else if (it.kind === 'study') { const n = weekCount(it, sel); act = body = 'study'; icon = PLAY; right = tallyMarks(n, weekGoal(it, sel)); const next = studyNext()[0]; sub = `${n} of ${weekGoal(it, sel)} sessions this week${next && !on ? ` · next: ${esc(next.s.name)}` : ''}`; }
  else if (it.kind === 'read') { act = body = 'read'; icon = PLUS; sub = db.book ? esc(db.book) : 'Plus one line on what you learned'; }
  else if (it.kind === 'workout') { body = 'workout'; sub = '10-minute routine, tap to start'; }
  else if (it.kind === 'number') { act = 'num'; icon = PLUS; if (l !== undefined) right = `<span class="value">${unit(l, it.unit)}</span>`; sub = it.target !== null ? `Target: at ${it.aim} ${unit(it.target, it.unit)}` : 'Tap + to log a number'; }
  else if (isWeekly(it)) { const n = weekCount(it, sel), t = weekGoal(it, sel); right = tallyMarks(n, t); sub = `${n} of ${t} this week${n >= t ? ' · target met' : ''}`; }
  else if (it.id === 'qiyam' && times(sel)) sub = `Last third of the night starts ${clock(times(sel).third)}`;
  else { const s = score(it); sub = s.pct === null ? SLOTS[it.slot] : `${s.pct}% ${s.span}`; if (s.run > 1) sub += ` · ${s.run}-day streak`; }
  return `<div class="row">${check(on, act, it.id, name, icon)}<button class="body" data-act="${body}" data-id="${it.id}"><span class="name">${name}</span><span class="soft">${sub}</span>${bar !== null && !on ? `<span class="bar"><b style="width:${Math.min(100, bar * 100)}%"></b></span>` : ''}</button>${right}</div>`;
}
const group = (title, items) => items.length ? `<h2>${title}</h2><div class="list">${items.map(row).join('')}</div>` : '';

function hero() {
  const t = times(sel), log = prayerLog(sel), n = Date.now(), live = sel === today; let title, line, cur = -1;
  if (!t) { title = 'Prayers'; line = 'Choose your city to see prayer times'; }
  else if (!live) { title = 'Prayers'; line = `${log.filter(prayed).length} of 5 prayed`; }
  else {
    cur = t.p.findLastIndex(x => x <= n);
    const open = cur >= 0 && n < t.ends[cur], next = cur + 1;
    if (open && !log[cur]) { title = `Time for ${prayerName(cur, sel)}`; line = `Ends in ${wait(t.ends[cur] - n)}, at ${clock(t.ends[cur])}`; }
    else if (next < 5) { title = `${prayerName(next, sel)} in ${wait(t.p[next] - n)}`; line = cur >= 0 && log[cur] ? `${prayerName(cur, sel)}: ${P_WORD[log[cur]].toLowerCase()}` : 'Next prayer'; }
    else { title = `Fajr in ${wait(t.next - n)}`; line = log.every(prayed) ? 'All five prayed today' : 'Next prayer'; }
    if (!open) cur = -1;
  }
  return `<section class="hero ${live ? period() : 'plain-hero'}"><p class="big">${title}</p><p class="line">${line}</p><div class="five">${PRAYERS.map((_, i) => {
    const s = log[i], name = prayerName(i, sel);
    return `<button data-act="pray" data-id="${i}" class="s${s} ${i === cur ? 'cur' : ''}" aria-label="${name}${t ? ', ' + clock(t.p[i]) : ''}: ${P_WORD[s]}"><span>${prayed(s) ? TICK : s === P_MISSED ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>' : s === P_EXCUSED ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>' : ''}</span><b>${name}</b><small>${s > 1 ? P_WORD[s] : t ? clock(t.p[i]).replace(/\s?[^\d\s:.]+$/, '') : ''}</small></button>`;
  }).join('')}</div></section>`;
}
function banners() {
  let h = '';
  if (!standalone) h += `<div class="banner"><strong>Install before you start.</strong> In Safari, tap Share, then Add to Home Screen. The installed app keeps its own data, so anything you enter here won't carry over.</div>`;
  if (!db.setup) h += `<div class="banner"><strong>Set up takes a minute.</strong> Your city for prayer times, your subjects and your exam date.<br><button data-act="setup">Set up now</button></div>`;
  if (db.timer) h += `<div class="banner"><strong>Study timer:</strong> ${Date.now() < db.timer.at + db.timer.m * 6e4 ? `${wait(db.timer.at + db.timer.m * 6e4 - Date.now())} left` : 'finished'}<br><button data-act="study">Open timer</button></div>`;
  const nx = nextUp();
  if (nx?.ready) h += `<div class="banner"><strong>You kept ${nx.pct}% over two weeks.</strong> Ready to start counting ${esc(nx.it.name)}?<br><button data-act="begin" data-id="${nx.it.id}">Start it</button> &emsp; <button data-act="snooze">Ask me in a week</button></div>`;
  const since = db.backup || db.created;
  if (gap(since, today) >= 14 && Object.values(db.log).some(l => Object.keys(l).length))
    h += `<div class="banner">${db.backup ? `Your last backup was ${fmt(since)}.` : 'You have no backup yet.'} Your data exists only on this phone.<br><button data-act="backup">Back up now</button></div>`;
  return h;
}
function viewNow() {
  const live = sel === today, s = dayScore(sel), mode = db.mode[sel], items = ranked().filter(i => i.kind !== 'pray'), mine = items.filter(i => i.start && !i.until), later = items.filter(i => !i.start || i.until);
  const due = mine.filter(i => !done(i, sel)), finished = items.filter(i => done(i, sel)), p = period(), l = db.log.athkar?.[sel];
  const fits = i => {
    if (i.kind === 'athkar') return (p === 'morning' && !athkarDone(l?.m, 'm')) || (['evening', 'night'].includes(p) && !athkarDone(l?.e, 'e'));
    if (isWeekly(i) && weekCount(i, sel) >= weekGoal(i, sel)) return false;
    return i.slot === 'any' || i.slot === p;
  };
  const optional = later.filter(i => !done(i, sel));
  let h = `<div class="top"><div><h1>${live ? 'Now' : fmt(sel, { weekday: 'long' })}</h1><p class="soft">${fmt(sel, LONG)}${s.need ? ` · ${s.got} of ${s.need} done` : ''}${s.extra ? `, ${s.extra} extra` : ''}</p></div><button class="icon" data-act="settings" aria-label="Settings and backup">${ICON.gear}</button></div>`;
  if (!live) h += `<button class="btn quiet" style="margin-bottom:14px" data-act="today">Back to today</button>`; else h += banners();
  h += hero();
  const o = live ? owed().length : 0;
  if (o) h += `<button class="btn quiet owed" data-act="owed">${plural(o, 'prayer')} to check or make up</button>`;
  if (mode === 'pause') h += `<div class="empty" style="margin-top:20px"><p><strong>This day is paused.</strong></p><p class="soft">Apart from prayers, nothing counts as missed. You can still tick things off below.</p></div>`;
  if (mode === 'low') h += `<p class="soft" style="margin-top:18px"><strong>Low-energy day.</strong> The small versions count in full. Everything else can wait.</p>`;
  if (!live || mode === 'pause') h += group('This day', due);
  else {
    let now = due.filter(fits); if (mode === 'low') now = due.filter(i => i.level < 3 && ['zikr', 'quran', 'athkar', 'study'].includes(i.kind));
    now = now.slice(0, 4); const rest = due.filter(i => !now.includes(i));
    h += now.length ? group(mode === 'low' ? 'Just these' : 'Good for now', now) : due.length ? '' : `<div class="empty" style="margin-top:20px"><p><strong>Everything is done for today.</strong></p><p class="soft">Anything more is extra.</p></div>`;
    if (mode !== 'low') h += group(now.length ? 'Later today' : 'Still open', rest);
  }
  h += group('Done', finished);
  if (optional.length) h += `<details ${showAll ? 'open' : ''} id="opt"><summary>Not started yet, tick if you like (${optional.length})</summary><p class="soft" style="margin:0 0 10px">These count as extra until you start them.</p><div class="list">${optional.map(row).join('')}</div></details>`;
  if (mine[0]?.start > sel) h += `<p class="soft" style="margin-top:14px">Counting starts ${fmt(mine[0].start, SHORT)}. Anything you do before then is extra.</p>`;
  return h + `<h2>Kind of day</h2><div class="seg">${[['', 'Normal'], ['low', 'Low energy'], ['pause', 'Paused']].map(([k, t]) => `<button data-act="mode" data-id="${k}" aria-pressed="${(mode || '') === k}">${t}</button>`).join('')}</div>
  <h2><label for="note">Note</label></h2><textarea class="note" id="note" maxlength="10000" placeholder="Anything worth remembering about this day">${esc(db.notes[sel])}</textarea>`;
}
function viewWeek() {
  const ds = weekDays(wk), live = weekOf(wk) === weekOf(today), items = ranked().filter(i => ds.some(d => counted(i, d)));
  // Progress towards the full week's target, so the bars fill as the week goes on.
  const prog = it => { if (isWeekly(it)) return Math.min(1, weekCount(it, wk) / weekGoal(it, wk)); const on = ds.filter(d => counted(it, d)); return it.kind === 'pray' ? sum(on.map(d => prayerLog(d).filter(s => prayed(s) || s === P_EXCUSED).length)) / on.length / 5 : on.filter(d => done(it, d)).length / on.length; };
  const p = ds.flatMap(d => counted(item('pray'), d) ? prayerLog(d) : []);
  const bars = Object.entries(AREAS).map(([a, n]) => { const g = items.filter(i => i.area === a), v = g.length ? Math.round(sum(g.map(prog)) / g.length * 100) : null; return `<div><span>${n}</span><span class="bar"><b style="width:${v || 0}%"></b></span><strong>${v === null ? '–' : v + '%'}</strong></div>`; }).join('');
  const cells = it => ds.map(d => { const on = d <= today, v = it.kind === 'pray' ? prayerLog(d).filter(prayed).length / 5 : done(it, d) ? 1 : 0; return `<i class="${!on ? 'f' : v === 1 ? 'c3' : v >= .5 ? 'c2' : v ? 'c1' : 'c0'}"></i>`; }).join('');
  return `<div class="top"><div><h1>${live ? 'This week' : 'Week'}</h1><p class="soft">${fmt(ds[0])} to ${fmt(ds[6])}</p></div><div style="display:flex"><button class="icon" data-act="wk" data-id="-7" aria-label="Previous week">${ICON.left}</button><button class="icon" data-act="wk" data-id="7" aria-label="Next week" ${live ? 'disabled' : ''}>${ICON.right}</button></div></div>
  <div class="balance">${bars}</div><p class="soft">Share of the full week's targets done${live ? ' so far' : ''}.</p>
  <h2>Day by day</h2><div class="list wk"><div class="wkrow head"><span></span>${ds.map(d => `<button data-act="open" data-id="${d}" ${d > today ? 'disabled' : ''} class="${d === today ? 'now' : ''}" aria-label="Open ${fmt(d, LONG)}"><small>${fmt(d, { weekday: 'narrow' })}</small>${+d.slice(8)}</button>`).join('')}</div>
  ${ranked().filter(i => items.includes(i) || ds.some(d => done(i, d))).map(it => `<div class="wkrow"><button data-act="detail" data-id="${it.id}"><span class="name">${esc(it.name)}</span><span class="soft">${it.kind === 'pray' ? `${p.filter(prayed).length} prayed, ${p.filter(s => s === P_ON).length} on time` : isWeekly(it) ? `${weekCount(it, wk)} of ${weekGoal(it, wk)}` : items.includes(it) ? plural(ds.filter(d => done(it, d)).length, 'day') : 'Extra'}</span></button>${cells(it)}</div>`).join('')}</div>
  <p class="soft" style="margin-top:10px">Tap a date to fill in that day, or a name to see its history.</p>`;
}
function viewYear() {
  const y = Math.max(2027, +today.slice(0, 4)); let g = '';
  for (let m = 1; m <= 12; m++) {
    g += `<span>${fmt(`${y}-${pad(m)}-01`, { month: 'short' })}</span>`;
    for (let d = 1; d <= 31; d++) {
      const k = `${y}-${pad(m)}-${pad(d)}`;
      if (!isKey(k)) { g += '<i></i>'; continue; }
      if (k > today) { g += '<i class="f"></i>'; continue; }
      const p = dayScore(k).part, c = !p ? 0 : p < .5 ? 1 : p < 1 ? 2 : 3;
      g += `<button class="c${c} ${k === cell ? 'sel' : ''}" data-act="cell" data-id="${k}" tabindex="-1" aria-label="${fmt(k)}"></button>`;
    }
  }
  const left = gap(today, `${y}-12-31`), q = db.quran, qg = goalAt(item('quran'), today), days = Math.ceil((PAGES - q.page) / qg), ks = Object.keys(db.notes).sort().reverse(), ex = db.exam ? gap(today, db.exam) : -1;
  let read = `<span class="soft">Tap a day to see it</span>`;
  if (cell) { const s = dayScore(cell); read = `<span><strong>${fmt(cell, SHORT)}</strong>: ${s.need ? `${s.got} of ${s.need} done` : 'not counted'}${s.extra ? `, ${s.extra} extra` : ''}</span><button data-act="open" data-id="${cell}">Open day</button>`; }
  const isDone = g => g.value >= (g.target ?? 1);
  return `<div class="top"><div><h1>${y}</h1><p class="soft">${today < `${y}-01-01` ? 'Your year starts soon' : left ? `${plural(left, 'day')} left` : 'Last day of the year'}${ex > 0 ? ` · ${plural(ex, 'day')} to exams` : ''}</p></div></div>
  <div class="year" role="group" aria-label="Every day of ${y}">${g}</div>
  <div class="key">None <i class="c0"></i><i class="c1"></i><i class="c2"></i><i class="c3"></i> All done</div><div class="readout" aria-live="polite">${read}</div>
  <h2>Quran</h2><div class="list"><button class="row plain" style="width:100%" data-act="quran"><span class="body"><span class="name">Page ${q.page} of ${PAGES}${q.rounds ? ` · finished ${q.rounds === 1 ? 'once' : q.rounds + ' times'}` : ''}</span><span class="soft">At ${plural(qg, 'page')} a day you finish around ${fmt(add(today, days), { day: 'numeric', month: 'long', year: 'numeric' })}</span><span class="bar"><b style="width:${q.page / PAGES * 100}%"></b></span></span></button></div>
  <h2>Goals</h2>${db.goals.length ? `<div class="list">${db.goals.map(g => g.target === null
    ? `<div class="row">${check(isDone(g), 'goaltoggle', g.id, esc(g.name))}<button class="body" data-act="goal" data-id="${g.id}"><span class="name">${esc(g.name)}</span></button></div>`
    : `<div class="row plain"><button class="body" data-act="goal" data-id="${g.id}"><span class="name">${esc(g.name)}</span><span class="soft">${nice(g.value)} of ${unit(g.target, g.unit)}${isDone(g) ? ' · reached' : ''}</span><span class="bar"><b style="width:${within(g.value / g.target * 100, 0, 100)}%"></b></span></button><button class="btn quiet small" style="margin-left:12px" data-act="goaladd" data-id="${g.id}" aria-label="Add progress to ${esc(g.name)}">Add</button></div>`).join('')}</div>` : '<p class="soft">Things to reach once, such as “Swim 100 m under a minute”.</p>'}
  <div class="btns" style="margin-top:12px"><button class="btn quiet" data-act="goal">Add a goal</button></div>
  <h2>Notes</h2>${ks.length ? `<div class="list">${ks.map(k => `<button class="row plain" style="width:100%" data-act="open" data-id="${k}"><span class="body"><span class="soft">${fmt(k, { ...SHORT, year: 'numeric' })}</span><span class="pre">${esc(db.notes[k])}</span></span></button>`).join('')}</div>` : '<p class="soft">Notes you write at the bottom of the Now tab collect here.</p>'}`;
}
function viewPlan() {
  const nx = nextUp(), all = ranked(), gone = db.items.filter(i => i.hidden);
  const state = it => !it.start || it.until ? 'Not started, counts as extra' : it.start > today ? `Starts ${fmt(it.start, SHORT)}` : { zikr: `${goalAt(it, today)} of each phrase`, quran: `${plural(goalAt(it, today), 'page')} a day`, athkar: 'Morning and evening', study: `${plural(goalAt(it, today), 'session')} a week`, weekly: `${goalAt(it, today)} a week`, read: `${plural(goalAt(it, today), 'chapter')} a day`, pray: 'All five, every day' }[it.kind] || 'Every day';
  return `<div class="top"><div><h1>Priorities</h1><p class="soft">Use the arrows to reorder or move between levels</p></div></div>
  ${nx ? `<div class="empty"><p><strong>Next to add: ${esc(nx.it.name)}</strong></p><p class="soft">${today < nx.due ? `I'll suggest it from ${fmt(nx.due)}` : 'I\'ll suggest it'} once your last two weeks are at 70% or more${nx.pct === null ? '' : `. You're at ${nx.pct}%`}. You can also start it now.</p><button class="btn quiet small" style="margin-top:12px" data-act="begin" data-id="${nx.it.id}">Start it now</button></div>` : ''}
  ${[1, 2, 3].map(l => { const g = all.filter(i => i.level === l); return `<h2>${LEVELS[l][0]} <span class="soft">${LEVELS[l][1]}</span></h2><div class="list">${g.map(it => `<div class="row plain"><button class="body" data-act="edit" data-id="${it.id}"><span class="name">${esc(it.name)}</span><span class="soft">${state(it)}</span></button>${it.id === 'pray' ? '' : `<button class="icon" data-act="up" data-id="${it.id}" aria-label="Move ${esc(it.name)} up" ${l === 1 && all.indexOf(it) === 1 ? 'disabled' : ''}>${ICON.up}</button><button class="icon" data-act="down" data-id="${it.id}" aria-label="Move ${esc(it.name)} down" ${l === 3 && it === g.at(-1) ? 'disabled' : ''}>${ICON.down}</button>`}</div>`).join('') || '<p class="soft" style="padding:16px">Nothing here. Move something in with the arrows.</p>'}</div>`; }).join('')}
  <div class="btns"><button class="btn quiet" data-act="new">Add your own</button></div>
  ${gone.length ? `<h2>Hidden</h2><div class="list">${gone.map(i => `<div class="row plain"><span class="body"><span class="name">${esc(i.name)}</span></span><button class="btn quiet small" data-act="unhide" data-id="${i.id}">Bring back</button></div>`).join('')}</div>` : ''}`;
}
function render() {
  const f = document.activeElement?.dataset || {}, inView = $('#view').contains(document.activeElement);
  $('#view').innerHTML = { now: viewNow, week: viewWeek, year: viewYear, plan: viewPlan }[tab]();
  $('#tabs').innerHTML = [['now', 'Now'], ['week', 'Week'], ['year', 'Year'], ['plan', 'Priorities']]
    .map(([k, l]) => `<button class="tab" data-act="tab" data-id="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ICON[k]}${l}</button>`).join('');
  $('#opt')?.addEventListener('toggle', e => { showAll = e.target.open; });
  if (f.act && inView) [...$('#view').querySelectorAll(`[data-act="${f.act}"]`)].find(e => e.dataset.id === f.id)?.focus({ preventScroll: true });
}

/* ---------- pop-up sheets ---------- */
const dlg = $('#sheet'), toastEl = $('#toast'); // the message box moves into an open pop-up so it isn't hidden behind it
let ticker = null, wake = null;
function open(title, body, state = {}, full = false) {
  clearInterval(ticker); sheet = state; dlg.className = full ? 'full' : '';
  dlg.innerHTML = `<div class="sheet"><header><h2 id="sheet-title" tabindex="-1">${title}</h2><button class="icon" type="button" data-act="close" aria-label="Close">${ICON.close}</button></header>${body}</div>`;
  dlg.append(toastEl);
  if (!dlg.open) { dlg.showModal(); $('#sheet-title').focus(); }
}
const close = () => dlg.open && dlg.close();
dlg.addEventListener('close', () => { clearInterval(ticker); awake(false); sheet = null; document.body.append(toastEl); dlg.innerHTML = ''; render(); });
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
  <div class="list">${o.slice(0, 40).map(x => `<div class="owe"><span><strong>${prayerName(x.i, x.k)}</strong> <span class="soft">${fmt(x.k, SHORT)}${x.s ? ', missed' : ''}</span></span><div>${(x.s ? [P_MADEUP] : [P_ON, P_LATE, P_MADEUP]).map(n => `<button class="chip" data-act="settle" data-id="${x.k}|${x.i}|${n}">${P_WORD[n]}</button>`).join('')}</div></div>`).join('')}</div>${o.length > 40 ? `<p class="soft" style="margin-top:10px">And ${o.length - 40} older ones.</p>` : ''}`);
}
function setPrayer(k, i, s) { const l = [...prayerLog(k)]; l[i] = s; logOf('pray')[k] = l; save(); }

/* zikr */
function zikrSheet(i) {
  const it = item('zikr'), l = db.log.zikr?.[sel] || [0, 0, 0, 0, 0], g = goalAt(it, sel);
  i ??= Math.max(0, l.findIndex(n => n < g));
  open('Zikr', `<div class="pips">${ZIKR.map((z, n) => `<button data-act="zpick" data-id="${n}" aria-label="${z[1]}, ${l[n]} of ${g}" aria-pressed="${n === i}"><span class="bar"><b style="width:${Math.min(100, l[n] / g * 100)}%"></b></span></button>`).join('')}</div>
  <button class="tapper" data-act="ztap"><span class="ar" lang="ar" dir="rtl">${ZIKR[i][0]}</span><span class="soft">${ZIKR[i][1]}</span><span class="count">${l[i]}</span><span class="soft">of ${g} · ${sum(l)} today</span><span class="soft hint">Tap anywhere here to count</span></button>
  <div class="two"><button class="btn quiet" data-act="zback" ${l[i] ? '' : 'disabled'}>Undo one</button><button class="btn quiet" data-act="zfull" ${l[i] >= g ? 'disabled' : ''}>Finished ${g}</button></div>`, { i }, true);
}
function zikrAdd(n) {
  const i = sheet.i, g = goalAt(item('zikr'), sel), l = [...(db.log.zikr?.[sel] || [0, 0, 0, 0, 0])], was = l[i];
  l[i] = Math.max(0, was + n); logOf('zikr')[sel] = l; if (!sum(l)) delete db.log.zikr[sel]; save();
  let next = i;
  if (was < g && l[i] >= g) { const f = l.findIndex(x => x < g); if (f >= 0) { next = f; toast(`${ZIKR[i][1]} done`); } else toast(`All ${g * 5} done`); }
  zikrSheet(next); dlg.querySelector('.tapper').focus();
}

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
  open('Quran', `<div class="stats"><div><b>${n}</b><span>pages ${sel === today ? 'today' : 'that day'}</span></div><div><b>${q.page}</b><span>last page read</span></div><div><b>${Math.round(q.page / PAGES * 100)}%</b><span>of the Quran</span></div></div>
  <p>${q.page >= PAGES - 1 ? 'Next' : 'Next page'}: <strong>${q.page + 1}, ${esc(surah(q.page + 1))}</strong></p>
  <div class="btns"><button class="btn" data-act="pages" data-id="1">Read a page</button><button class="btn quiet" data-act="pages" data-id="-1" ${n ? '' : 'disabled'}>Undo a page</button></div>
  <form data-form="bookmark">${field('Move my bookmark to page', `name="n" inputmode="numeric" required value="${q.page}"`)}<div class="btns"><button class="btn quiet">Move bookmark</button></div><p class="soft" style="margin-top:8px">Page numbers follow the standard 604-page Madinah mushaf. Moving the bookmark doesn't count as reading.</p></form>`);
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
  <details><summary>Source and options</summary><p class="soft">${esc(a.src)}</p><div class="btns"><button class="btn quiet" data-act="english">${db.english ? 'Hide' : 'Show'} English</button><button class="btn quiet" data-act="aall">${all ? 'Clear this set' : 'I already read these elsewhere'}</button></div></details>`, { w, i, set, c }, true);
}
function athkarTap() {
  const { w, i, set } = sheet, c = [...sheet.c], was = athkarDone(db.log.athkar?.[sel]?.[w], w);
  if (c[i] < set[i].n) { c[i]++; if (db.log.athkar?.[sel]?.[w] !== 1) { (logOf('athkar')[sel] ||= {})[w] = c; save(); } }
  const fin = c[i] >= set[i].n, now = athkarDone(db.log.athkar?.[sel]?.[w], w);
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
  ${subs.length ? `<h2>Subject</h2><div class="chips" style="margin:0">${subs.map(({ s, m }, n) => `<button class="chip" data-act="subj" data-id="${s.id}" aria-pressed="${s.id === pick}">${esc(s.name)}<small>${n ? `${m} min in 2 weeks` : 'Needs it most'}</small></button>`).join('')}</div>` : '<p style="margin-top:12px">Add your subjects in Settings and I\'ll suggest which one needs time next.</p>'}
  <h2>Start a timer</h2><div class="three"><button class="btn quiet" data-act="start" data-id="10">10 min</button><button class="btn" data-act="start" data-id="25">25 min</button><button class="btn quiet" data-act="start" data-id="50">50 min</button></div>
  <form data-form="study">${field('Or log minutes you already did', 'name="n" inputmode="numeric" required')}<div class="btns"><button class="btn quiet">Log minutes</button></div></form>
  ${log.length ? `<h2>${sel === today ? 'Today' : fmt(sel)}</h2><div class="list">${log.map((x, i) => `<div class="row plain"><span class="body"><span class="name">${name(x.s)}</span><span class="soft">${x.m} min</span></span><button class="btn bad small" data-act="unstudy" data-id="${i}">Remove</button></div>`).join('')}</div>` : ''}
  <div class="btns"><button class="btn quiet" data-act="detail" data-id="study">History</button></div>`, { subj: pick });
}
function logStudy(k, s, m) { const l = logOf('study'); (l[k] ||= []).push({ s: s || '', m }); save(); toast(`${m} min logged`); }
function timerSheet() {
  const t = db.timer, n = esc(db.subjects.find(s => s.id === t.s)?.name || 'Study');
  open(n, `<p class="clock" id="clock" role="timer"></p><p class="soft center" id="tmsg"></p><div class="btns"><button class="btn" data-act="finish"></button><button class="btn bad" data-act="cancel" data-confirm="Tap again to discard this session">Discard</button></div>`, { timer: true }, true);
  awake(true);
  const tick = () => {
    const left = Math.ceil((t.at + t.m * 6e4 - Date.now()) / 1000), over = left <= 0, mins = Math.min(t.m, Math.floor((Date.now() - t.at) / 6e4));
    $('#clock').textContent = over ? '0:00' : `${Math.floor(left / 60)}:${pad(left % 60)}`;
    $('#tmsg').textContent = over ? 'Time is up. Log it if you studied the whole time.' : 'It keeps counting if you leave the app, but it can\'t ring while your phone is locked.';
    const b = dlg.querySelector('[data-act=finish]'); b.textContent = over ? `Log ${t.m} minutes` : mins ? `Stop and log ${mins} min` : 'Stop'; b.dataset.id = mins;
    if (over && !sheet.rang) { sheet.rang = true; if (left > -3) beep(); }
  };
  tick(); ticker = setInterval(tick, 500);
}
let audio = null;
const unlockAudio = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; } };
function beep(f = 660) { if (!audio) return; try { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .4); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .4); } catch { /* sound is optional */ } }

/* workout */
function workoutSheet(run) {
  if (!run) return open('Morning workout', `<p class="soft">Ten moves, 45 seconds each with 15 seconds to change over. No equipment. Ease off if anything hurts.</p><ol class="moves">${MOVES.map(m => `<li>${m}</li>`).join('')}</ol><div class="btns"><button class="btn" data-act="wstart">Start, 10 minutes</button><button class="btn quiet" data-act="toggle" data-id="workout">${done(item('workout'), sel) ? 'Mark as not done' : 'I already did it'}</button><button class="btn quiet" data-act="detail" data-id="workout">History</button></div>`);
  open('Morning workout', `<p class="soft center" id="wn"></p><p class="move" id="wm" aria-live="polite"></p><p class="clock" id="clock"></p><p class="soft center" id="wx"></p><div class="btns two"><button class="btn" data-act="wpause">Pause</button><button class="btn quiet" data-act="wskip">Next move</button></div>`, { t: 0, last: Date.now(), on: true, phase: '' }, true);
  awake(true);
  const tick = () => {
    const s = sheet, n = Date.now(); if (s.on) s.t += (n - s.last) / 1000; s.last = n;
    const i = Math.floor(s.t / MOVE), sec = s.t % MOVE, rest = sec >= WORK;
    if (i >= MOVES.length) { logOf('workout')[sel] = 1; save(); beep(880); close(); return toast('Workout done'); }
    if (s.phase !== i + '' + rest) { s.phase = i + '' + rest; beep(rest ? 440 : 660); }
    $('#wn').textContent = `Move ${i + 1} of ${MOVES.length}`; const m = rest ? (MOVES[i + 1] ? 'Change over' : 'Last few seconds') : MOVES[i]; if ($('#wm').textContent !== m) $('#wm').textContent = m;
    $('#clock').textContent = Math.ceil((rest ? MOVE : WORK) - sec); $('#wx').textContent = MOVES[i + 1] ? `Next: ${MOVES[i + 1]}` : 'Almost there';
  };
  tick(); ticker = setInterval(tick, 200);
}

/* reading */
function readSheet() {
  const l = db.log.read?.[sel], past = Object.entries(db.log.read || {}).filter(([k, v]) => v.t && k !== sel).sort((a, b) => a[0] < b[0] ? 1 : -1);
  open('Reading', `<form data-form="read">${field('Book', `name="book" maxlength="80" value="${esc(l?.b || db.book)}"`)}${field(`Chapters ${sel === today ? 'today' : 'that day'}`, `name="n" inputmode="numeric" required value="${l?.n ?? 1}"`)}${field('One thing you learned (optional)', `name="t" maxlength="300" value="${esc(l?.t)}"`)}<div class="btns"><button class="btn">Save</button>${l ? '<button type="button" class="btn bad" data-act="unread">Remove</button>' : ''}</div></form>
  ${past.length ? `<h2>What you've learned</h2><div class="list">${past.slice(0, 50).map(([k, v]) => `<div class="row plain"><span class="body"><span class="pre">${esc(v.t)}</span><span class="soft">${fmt(k)}${v.b ? ', ' + esc(v.b) : ''}</span></span></div>`).join('')}</div>` : ''}`);
}

/* editing */
function itemForm(it, isNew) {
  const k = it.kind, own = !BUILTIN.some(b => b.id === it.id), g = goalAt(it, today), on = it.start && !it.until;
  const goal = { zikr: 'Times for each phrase', quran: 'Pages a day', study: '25-minute sessions a week', read: 'Chapters a day' }[k];
  open(isNew ? 'Add your own' : esc(it.name), `<form data-form="item">
    ${isNew ? `<div class="seg">${[['daily', 'Every day'], ['weekly', 'Per week'], ['number', 'Number']].map(([v, l]) => `<button type="button" data-act="type" data-id="${v}" aria-pressed="${k === v}">${l}</button>`).join('')}</div>` : ''}
    ${own || isTick(it) ? field('Name', `name="name" required maxlength="60" value="${esc(it.name)}"`) : ''}
    ${goal ? field(goal, `name="goal" inputmode="numeric" required value="${g}"`) : ''}
    ${k === 'weekly' ? `<fieldset><legend>Times a week</legend><div class="seg">${[1, 2, 3, 4, 5, 6, 7].map(n => `<label><input type="radio" name="goal" value="${n}" ${n === g ? 'checked' : ''}>${n}</label>`).join('')}</div></fieldset>` : ''}
    ${k === 'number' ? `${field('Unit, such as kg or hours (optional)', `name="unit" maxlength="12" autocapitalize="off" value="${esc(it.unit)}"`)}<div class="two">${pickOne('Aim for', 'aim', [['least', 'At least'], ['most', 'At most']], it.aim)}${field('Target (optional)', `name="target" inputmode="decimal" value="${val(it.target)}"`)}</div>` : ''}
    ${k === 'pray' ? '<p class="soft">Prayers stay at the top. Choose your city and adjust times in Settings.</p>' : `<div class="two">${pickOne('Priority', 'level', [1, 2, 3].map(l => [l, LEVELS[l][0]]), it.level)}${pickOne('Best time', 'slot', Object.entries(SLOTS), it.slot)}</div>`}
    ${own ? pickOne('Part of life', 'area', Object.entries(AREAS), it.area) : ''}
    ${on || isNew ? field('Count from', `name="start" type="date" required value="${it.start}"`) : ''}
    <div class="btns"><button class="btn">${isNew ? 'Add' : 'Save'}</button>${isNew ? '' : `${on ? (k === 'pray' ? '' : '<button type="button" class="btn quiet" data-act="stop">Stop counting it for now</button>') : `<button type="button" class="btn quiet" data-act="begin" data-id="${it.id}">Start counting it today</button>`}${k === 'pray' ? '' : '<button type="button" class="btn quiet" data-act="hide">Hide it, keep history</button>'}${own ? '<button type="button" class="btn bad" data-act="delitem" data-confirm="Tap again to delete it and its history">Delete</button>' : ''}`}</div></form>`, { it, isNew });
}
const fresh = () => ({ id: '', kind: 'daily', name: '', area: 'mind', level: 3, slot: 'any', goals: [[today, 3]], unit: '', target: null, aim: 'least', start: today, until: null, hidden: false });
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
  open(esc(it.name), h + `<div class="btns"><button class="btn quiet" data-act="edit" data-id="${it.id}">Edit</button></div>`, { it, month, range });
  dlg.scrollTop = top;
  if (f.act) [...dlg.querySelectorAll(`[data-act="${f.act}"]`)].find(e => e.dataset.id === f.id)?.focus({ preventScroll: true });
}
let plot = null;
function numberDetail(it, range) {
  const log = db.log[it.id] || {}, all = Object.keys(log).sort();
  if (!all.length) return '<div class="empty"><p class="soft">No entries yet. Log one on the Now tab and the graph starts here.</p></div>';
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
  return h + `<h2>Entries</h2><div class="list">${ks.slice().reverse().map(k => `<button class="row plain" style="width:100%;min-height:50px" data-act="editnum" data-id="${k}"><span style="flex:1">${fmt(k, SHORT)}</span><span class="value">${unit(log[k], it.unit)}</span></button>`).join('')}</div>`;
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
function settings() {
  const t = times(today);
  open('Settings', `<div class="btns" style="margin-top:0"><button class="btn quiet" data-act="setup">City, subjects and exam date</button></div>
    ${t ? `<h2>Prayer times today</h2><p class="soft">Egyptian General Authority of Survey method for ${esc(db.place.name)}. Usually within 2 minutes. If your mosque or athkar app differs, adjust it here.</p><div class="list" style="margin-top:10px">${PRAYERS.map((p, i) => `<div class="row plain" style="min-height:56px"><span style="flex:1"><strong>${p}</strong> <span class="soft">${clock(t.p[i])}</span></span><button class="icon" data-act="adj" data-id="${i}|-1" aria-label="${p} one minute earlier">${svg('<path d="M6 12h12"/>')}</button><span class="value" style="min-width:3.4em;text-align:center">${db.adj[i] > 0 ? '+' : ''}${db.adj[i]} min</span><button class="icon" data-act="adj" data-id="${i}|1" aria-label="${p} one minute later">${svg('<path d="M12 6v12M6 12h12"/>')}</button></div>`).join('')}</div>` : ''}
    <h2>Your data</h2><p>Everything you enter is stored only on this phone. Deleting the app deletes it too, so save a backup now and then.</p>
    <p class="soft" style="margin-top:8px">Last backup: ${db.backup ? fmt(db.backup, { day: 'numeric', month: 'long', year: 'numeric' }) : 'never'}. Offline: <span id="off">checking</span>.</p>
    <div class="btns"><button class="btn" data-act="backup">Save a backup file</button><button class="btn quiet" data-act="restore">Restore from a backup</button></div><input type="file" id="file" accept=".json,application/json" hidden>
    <p class="soft" style="margin-top:18px">A day runs from Fajr to Fajr, so Isha or qiyam after midnight counts for the evening before. Version 2.</p>`);
  const say = t => { const o = $('#off'); if (o) o.textContent = t; };
  if (!('serviceWorker' in navigator)) say('not supported in this browser');
  else navigator.serviceWorker.getRegistration().then(r => say(r?.active ? 'ready' : 'not ready yet, stay online for a moment'));
}
async function backup() {
  const name = `tally-backup-${today}.json`, file = new File([JSON.stringify({ ...db, backup: today }, null, 1)], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); }
  } catch (e) { if (e.name !== 'AbortError') toast('The backup could not be saved. Try again.'); return; }
  db.backup = today; if (save()) toast('Backup saved'); if (dlg.open) settings(); else render();
}
dlg.addEventListener('change', async e => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  let d = null; try { d = clean(JSON.parse(await e.target.files[0].text())); } catch { /* reported below */ }
  if (!d) return toast('That file is not a Tally backup.');
  open('Restore backup?', `<p>This replaces everything in the app now with the backup file.</p><div class="btns"><button class="btn" data-act="dorestore">Replace with backup</button><button class="btn quiet" data-act="close">Cancel</button></div>`, { d });
});
let toastT;
function toast(t) { (dlg.open ? dlg : document.body).append(toastEl); toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2600); }

/* ---------- actions ---------- */
const goal = id => db.goals.find(g => g.id === id);
const flip = (it, k) => { const l = logOf(it.id); if (l[k]) delete l[k]; else l[k] = 1; save(); };
const go = (t, k) => { tab = t; if (k) sel = k; if (dlg.open) close(); else render(); scrollTo(0, 0); };
function move(id, dir) {
  const a = db.items, it = item(id), g = a.filter(i => i.level === it.level && !i.hidden && i.id !== 'pray'), n = g[g.indexOf(it) + dir];
  if (n) { const i = a.indexOf(it), j = a.indexOf(n); [a[i], a[j]] = [a[j], a[i]]; }
  else { const l = it.level + dir; if (l < 1 || l > 3) return; it.level = l; a.splice(a.indexOf(it), 1); if (dir < 0) a.push(it); else a.unshift(it); }
  save(); render();
}
const ACT = {
  tab: id => { sel = today; wk = today; go(id); }, today: () => go('now', today), open: k => go('now', k),
  wk: n => { wk = add(wk, +n); if (wk > today) wk = today; render(); }, cell: k => { cell = k; render(); },
  mode: m => { if (m) db.mode[sel] = m; else delete db.mode[sel]; save(); render(); if (m === 'low') scrollTo(0, 0); },
  toggle: id => { flip(item(id), sel); if (dlg.open) close(); else render(); },
  pray: i => { i = +i; const t = times(sel), n = Date.now(); if (sel === today && !prayerLog(sel)[i] && t && n >= t.p[i] && n < t.ends[i]) { setPrayer(sel, i, P_ON); render(); toast(`${prayerName(i, sel)} on time`); } else praySheet(i); },
  setpray: s => { setPrayer(sel, sheet.i, +s); close(); }, owed: owedSheet,
  settle: x => { const [k, i, s] = x.split('|'); setPrayer(k, +i, +s); owedSheet(); },
  allprayed: () => { owed().filter(x => !x.s).forEach(x => setPrayer(x.k, x.i, P_ON)); owedSheet(); },
  zikr: () => zikrSheet(), zpick: i => zikrSheet(+i), ztap: () => zikrAdd(1), zback: () => zikrAdd(-1), zfull: () => zikrAdd(goalAt(item('zikr'), sel) - (db.log.zikr?.[sel]?.[sheet.i] || 0)),
  page: () => { if (done(item('quran'), sel)) return quranSheet(); addPages(1); render(); }, quran: quranSheet, pages: n => { addPages(+n); quranSheet(); },
  athkar: () => athkarSheet(), athopen: w => athkarSheet(w), atap: athkarTap, amove: n => { athkarSheet(sheet.w, sheet.i + +n); dlg.scrollTop = 0; }, english: () => { db.english = !db.english; save(); athkarSheet(sheet.w, sheet.i); },
  aall: () => { const { w } = sheet, l = logOf('athkar')[sel] ||= {}; if (athkarDone(l[w], w)) { delete l[w]; if (!Object.keys(l).length) delete db.log.athkar[sel]; save(); athkarSheet(w, 0); } else { l[w] = 1; save(); close(); } },
  study: () => studySheet(), subj: id => { sheet.subj = id; const s = dlg.scrollTop; studySheet(); dlg.scrollTop = s; }, start: m => { unlockAudio(); db.timer = { at: Date.now(), m: +m, s: sheet.subj || '', day: sel }; save(); timerSheet(); },
  finish: m => { const t = db.timer; db.timer = null; if (+m > 0) logStudy(t.day, t.s, +m); else save(); close(); }, cancel: () => { db.timer = null; save(); close(); },
  unstudy: i => { const l = db.log.study[sel]; l.splice(+i, 1); if (!l.length) delete db.log.study[sel]; save(); studySheet(); }, raise: () => { const it = item('study'); setGoal(it, goalAt(it, today) + 2); save(); studySheet(); },
  workout: () => workoutSheet(), wstart: () => { unlockAudio(); workoutSheet(true); }, wpause: () => { sheet.on = !sheet.on; dlg.querySelector('[data-act=wpause]').textContent = sheet.on ? 'Pause' : 'Continue'; }, wskip: () => { sheet.t = (Math.floor(sheet.t / MOVE) + 1) * MOVE; },
  read: () => readSheet(), unread: () => { delete db.log.read[sel]; save(); close(); },
  num: id => numForm(item(id), sel), detail: id => detail(item(id)), calday: k => { flip(sheet.it, k); detail(sheet.it, sheet.month); },
  month: n => { const d = toDate(sheet.month + '-01'); d.setUTCMonth(d.getUTCMonth() + +n); detail(sheet.it, toKey(d).slice(0, 7)); },
  range: r => detail(sheet.it, null, r), editnum: k => numForm(sheet.it, k, sheet.range), clearnum: () => { delete db.log[sheet.it.id][sheet.k]; save(); after(); },
  edit: id => itemForm(item(id)), new: () => itemForm(fresh(), true), up: id => move(id, -1), down: id => move(id, 1),
  type: t => { const f = dlg.querySelector('form').elements; itemForm({ ...sheet.it, name: f.name.value, area: f.area.value, level: +f.level.value, slot: f.slot.value, start: f.start.value || today, kind: t }, true); dlg.querySelector(`[data-id="${t}"]`).focus(); },
  begin: id => { const it = item(id); it.start = today; it.until = null; db.snooze = null; save(); toast(`${it.name} counts from today`); if (dlg.open) close(); else render(); },
  stop: () => { sheet.it.until = today; save(); close(); }, snooze: () => { db.snooze = add(today, 7); save(); render(); },
  hide: () => { sheet.it.hidden = true; sheet.it.until ||= today; save(); close(); toast('Hidden. Bring it back from Priorities.'); }, unhide: id => { item(id).hidden = false; save(); render(); },
  delitem: () => { const { it } = sheet; db.items = db.items.filter(i => i !== it); delete db.log[it.id]; save(); close(); toast('Deleted'); },
  goal: id => goalForm(goal(id)), goaladd: id => goalAdd(goal(id)), goaltoggle: id => { const g = goal(id); g.value = g.value >= 1 ? 0 : 1; save(); render(); },
  delgoal: () => { const { g } = sheet; db.goals = db.goals.filter(x => x !== g); save(); close(); toast('Deleted'); },
  setup: setupSheet, adj: x => { const [i, n] = x.split('|').map(Number); db.adj[i] = within(db.adj[i] + n, -60, 60); timeCache.clear(); save(); const s = dlg.scrollTop; settings(); dlg.scrollTop = s; },
  settings, backup, close, restore: () => $('#file').click(),
  dorestore: () => { db = sheet.d; timeCache.clear(); if (save()) toast('Backup restored'); today = sel = wk = appDay(); close(); }
};
function after() { const { it, back } = sheet; if (back) detail(it, null, back); else close(); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.confirm && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = b.dataset.confirm; return; }
  ACT[b.dataset.act](b.dataset.id);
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
    const { it, isNew } = sheet, o = {};
    if (f.name) { o.name = f.name.value.trim(); if (!o.name) return bad(f.name, 'Give it a name'); }
    if (f.start) { o.start = f.start.value; if (!isKey(o.start)) return bad(f.start, 'Choose a date'); }
    if (f.level) { o.level = +f.level.value; o.slot = f.slot.value; }
    if (f.area) o.area = f.area.value;
    if (it.kind === 'number') { o.unit = f.unit.value.trim(); o.aim = f.aim.value; o.target = optional(f.target); if (o.target === undefined) return bad(f.target, 'The target must be a number'); }
    let g = null; if (f.goal) { g = it.kind === 'weekly' ? +f.goal.value : whole(f.goal, 1, it.kind === 'zikr' ? 1000 : 60); if (g === null) return; }
    if (isNew) db.items.push({ ...it, ...o, id: uid(), goals: [[o.start, g || 1]] }); else { Object.assign(it, o); if (g) setGoal(it, g); }
    save(); close();
  },
  async setup(f) {
    const city = f.city.value, names = f.subjects.value.split('\n').map(s => s.trim().slice(0, 40)).filter(Boolean).slice(0, 20), exam = f.exam.value, week = +f.week.value;
    if (!city) return bad(f.city, 'Choose a city');
    let place = db.place;
    if (city === 'gps') { try { toast('Finding your location'); const c = await locate(); if (Math.abs(c.latitude) > 65) return toast('Prayer times this far north or south aren\'t supported.'); place = { name: 'your location', lat: c.latitude, lon: c.longitude }; } catch { return toast('Could not get your location. Allow it in iPhone Settings or choose a city.'); } }
    else if (city !== 'keep') { const c = CITIES.find(c => c[0] === city); place = { name: c[0], lat: c[1], lon: c[2] }; }
    db.place = place; db.week = week; db.exam = isKey(exam) ? exam : null; db.setup = true;
    db.subjects = [...new Set(names)].map(n => db.subjects.find(s => s.name === n) || { id: uid(), name: n });
    timeCache.clear(); today = sel = wk = appDay(); const ok = save(); close(); if (ok) toast('Saved');
  }
};
document.addEventListener('submit', e => { e.preventDefault(); FORM[e.target.dataset.form](e.target.elements); });

/* ---------- app lifecycle ---------- */
// Keeps the clock current, and moves to the new day at Fajr if the app stayed open.
function refresh() {
  const t = appDay(); if (t !== today) { if (sel === today) sel = t; if (wk === today) wk = t; today = t; }
  if (!dlg.open && !document.hidden && document.activeElement?.id !== 'note') render();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake = null; if (sheet?.timer || sheet?.phase) awake(true); refresh(); } });
setInterval(refresh, 30000);
addEventListener('storage', e => { if (e.key === KEY) { db = load(); timeCache.clear(); if (dlg.open) close(); else render(); } });
// Keep pop-ups above the iPhone keyboard, which covers the page instead of resizing it.
const vv = window.visualViewport;
if (vv) { const fit = () => document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
render();
