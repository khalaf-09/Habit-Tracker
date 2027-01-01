'use strict';
/* Sections (Prayer, Body, Study, Plan, Mind) and everything inside them. Loaded after app.js, which it builds on. */

/* ---------- extra data ---------- */
const ACCENTS = { navy: 'Navy', teal: 'Teal', green: 'Green', plum: 'Plum', clay: 'Clay' };
const SECTIONS = { prayer: ['Prayer', 'mosque', 'faith'], body: ['Body', 'gym', 'body'], study: ['Study', 'cap', 'school'], plan: ['Plan', 'clock', 'accent'], mind: ['Mind', 'bulb', 'mind'] };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const STAGES = { // minutes are starting guesses, all editable
  IA: [['Topic and question', 60], ['Research or data', 180], ['Introduction', 60], ['Analysis', 180], ['Conclusion and evaluation', 120], ['Apply feedback', 90], ['Final check', 45]],
  Commentary: [['Article', 30], ['Diagrams', 45], ['Analysis', 90], ['Evaluation', 60], ['Final check', 30]],
  EE: [['Question', 60], ['Research', 300], ['Outline', 90], ['First draft', 480], ['Apply feedback', 180], ['Citations and final check', 90]],
  Essay: [['Plan', 45], ['First half', 120], ['Second half', 120], ['Conclusion', 45], ['Apply feedback', 90], ['Final check', 45]],
  Exhibition: [['Objects', 45], ['Commentary', 120], ['Apply feedback', 60], ['Final check', 30]],
  Other: [['Plan', 45], ['Do it', 120], ['Final check', 30]]
};
const TOPICS = [ // IB topic names. HL marks higher-level-only ones
  [/econ/i, ['1.1 What is economics?', '1.2 How economists approach the world', '2.1 Demand', '2.2 Supply', '2.3 Market equilibrium', '2.4 Critique of maximising behaviour HL', '2.5 Elasticities of demand', '2.6 Elasticity of supply', '2.7 Government in microeconomics', '2.8 Externalities and common pool resources', '2.9 Public goods', '2.10 Asymmetric information HL', '2.11 Market power HL', '2.12 Market and equity HL', '3.1 Measuring economic activity', '3.2 Aggregate demand and supply', '3.3 Macroeconomic objectives', '3.4 Inequality and poverty', '3.5 Monetary policy', '3.6 Fiscal policy', '3.7 Supply-side policies', '4.1 Benefits of trade', '4.2 Trade protection', '4.3 Arguments on trade control', '4.4 Economic integration', '4.5 Exchange rates', '4.6 Balance of payments', '4.7 Sustainable development', '4.8 Measuring development', '4.9 Barriers to development', '4.10 Growth and development strategies']],
  [/business/i, ['1.1 What is a business?', '1.2 Types of business', '1.3 Objectives', '1.4 Stakeholders', '1.5 Growth and evolution', '1.6 Multinationals', '2.1 Human resource management', '2.2 Organisational structure', '2.3 Leadership and management', '2.4 Motivation', '2.5 Organisational culture HL', '2.6 Communication', '2.7 Employee relations HL', '3.1 Introduction to finance', '3.2 Sources of finance', '3.3 Costs and revenues', '3.4 Final accounts', '3.5 Profitability and liquidity ratios', '3.6 Efficiency ratios HL', '3.7 Cash flow', '3.8 Investment appraisal', '3.9 Budgets HL', '4.1 Introduction to marketing', '4.2 Marketing planning', '4.3 Sales forecasting HL', '4.4 Market research', '4.5 The seven Ps', '4.6 International marketing HL', '5.1 Introduction to operations', '5.2 Operations methods', '5.3 Lean production and quality HL', '5.4 Location', '5.5 Break-even', '5.6 Production planning HL', '5.7 Crisis management HL', '5.8 Research and development HL', '5.9 Management information systems HL']],
  [/math/i, ['Sequences and series', 'Exponents and logarithms', 'Binomial theorem', 'Proof', 'Counting principles HL', 'Complex numbers HL', 'Systems of equations HL', 'Functions', 'Quadratics', 'Rational functions', 'Transformations', 'Polynomials HL', 'Trigonometric ratios and circles', 'Trigonometric functions', 'Trigonometric identities and equations', 'Vectors HL', 'Statistics', 'Correlation and regression', 'Probability', 'Binomial and normal distributions', 'Continuous random variables HL', 'Limits and derivatives', 'Uses of differentiation', 'Integration', 'Kinematics', 'Further calculus HL', 'Differential equations HL', 'Maclaurin series HL']],
  [/chem/i, ['S1.1 Particulate nature of matter', 'S1.2 The nuclear atom', 'S1.3 Electron configurations', 'S1.4 The mole', 'S1.5 Ideal gases', 'S2.1 The ionic model', 'S2.2 The covalent model', 'S2.3 The metallic model', 'S2.4 From models to materials', 'S3.1 The periodic table', 'S3.2 Functional groups', 'R1.1 Enthalpy changes', 'R1.2 Energy cycles', 'R1.3 Energy from fuels', 'R1.4 Entropy and spontaneity HL', 'R2.1 Amount of chemical change', 'R2.2 Rate of change', 'R2.3 Extent of change', 'R3.1 Proton transfer', 'R3.2 Electron transfer', 'R3.3 Electron sharing', 'R3.4 Electron-pair sharing']],
  [/english|l&l|lang.*lit/i, ['Paper 1: unseen analysis', 'Paper 2: comparing works', 'Individual oral', 'Text types and conventions', 'Literary techniques', 'Global issues']],
  [/arabic|b sl|b hl/i, ['Identities', 'Experiences', 'Human ingenuity', 'Social organisation', 'Sharing the planet', 'Writing: text types', 'Listening and reading', 'Individual oral']]
];
const LEARN = ['Not started', 'Learning', 'Confident'];
const ex = (n, s, r, u = 'reps', tip = '') => ({ n, s, r, u, tip });
const PLANS = () => [
  { id: 'A', name: 'Day A', ex: [ex('Push-ups', 2, 12), ex('Backpack rows', 2, 15, 'reps', 'Lean forward, flat back, pull to your waist'), ex('Squats', 2, 15), ex('Plank', 2, 35, 'sec'), ex('Calf raises', 2, 15)] },
  { id: 'B', name: 'Day B', ex: [ex('Close-grip push-ups', 2, 12, 'reps', 'Hands under your chest, elbows in'), ex('Backpack rows', 2, 15, 'reps', 'Lean forward, flat back, pull to your waist'), ex('Bulgarian squats', 2, 10, 'reps', 'Each leg, back foot on a chair'), ex('Plank', 2, 35, 'sec'), ex('Calf raises', 2, 15)] }
];
const SUNNAHS = ['Pray towards a sutrah', 'Say the opening dua', 'Stand still after ruku', 'Take your time in sujood', 'Sit calmly between sujoods', 'Make dua before the salam'];
const PROMPTS = ['What are you grateful for today?', 'What went better than expected?', 'What would you do differently?', 'What did you do today for your future self?', 'Who helped you today?', 'What drained you, and what gave you energy?', 'What are you putting off, and why?', 'When did you feel closest to Allah today?', 'What did you learn about yourself?', 'What is one thing to let go of?'];
const MOODS = ['Rough', 'Low', 'Okay', 'Good', 'Great'];

function lifeBlank() {
  return { set: { theme: 'auto', accent: 'navy', size: 1, motion: true, tick: true, ding: true, chime: true, loud: true, cups: [250, 500], rest: 45, sess: 50, brk: 10, after: false, hijri: 0, hide: [], week: false, early: false },
    busy: [], wake: 360, bed: 1380, limit: [150, 120, 120, 120, 120, 180, 180], tasks: [], projects: [], topics: {}, blocks: [], events: [],
    wplans: PLANS(), wlog: {}, runs: [], runT: null, sleep: {}, mood: {}, books: [], after: {}, focus: { on: 0, log: {} }, badges: null };
}
function lifeClean(d, out, { str, int, id, key }) {
  const o = lifeBlank(), arr = (a, n = 2000) => (Array.isArray(a) ? a : []).filter(x => x && typeof x === 'object').slice(0, n), map = (m, f) => { const r = {}; for (const [k, v] of Object.entries(m && typeof m === 'object' ? m : {})) if (isKey(k)) { const x = f(v); if (x !== null && x !== undefined) r[k] = x; } return r; };
  const s = d.set && typeof d.set === 'object' ? d.set : {}, q = o.set, flag = k => { if (typeof s[k] === 'boolean') q[k] = s[k]; };
  if (['auto', 'light', 'dark'].includes(s.theme)) q.theme = s.theme; if (Object.hasOwn(ACCENTS, s.accent)) q.accent = s.accent;
  ['motion', 'tick', 'ding', 'chime', 'loud', 'after', 'week', 'early'].forEach(flag); q.size = int(s.size, 0, 2, 1); q.rest = int(s.rest, 10, 300, 45); q.sess = int(s.sess, 15, 120, 50); q.brk = int(s.brk, 0, 60, 10); q.hijri = int(s.hijri, -2, 2, 0);
  if (Array.isArray(s.cups)) { const c = s.cups.map(x => int(x, 10, 3000, 0)).filter(Boolean).slice(0, 4); if (c.length) q.cups = c; }
  q.hide = (Array.isArray(s.hide) ? s.hide : []).filter(x => Object.hasOwn(SECTIONS, x));
  const t = (x, or) => int(x, 0, 1439, or), opt = x => num(x) === null ? null : int(x, 0, 1439, null), subj = x => str(x, 40);
  o.busy = arr(d.busy, 30).map(b => ({ id: id(b.id), name: str(b.name, 40) || 'Busy', days: [...new Set((Array.isArray(b.days) ? b.days : []).map(n => int(n, 0, 6, 0)))], from: t(b.from, 480), to: t(b.to, 900) }));
  o.wake = t(d.wake, 360); o.bed = t(d.bed, 1380); if (Array.isArray(d.limit)) o.limit = o.limit.map((x, i) => int(d.limit[i], 0, 720, x));
  o.tasks = arr(d.tasks).map(x => ({ id: id(x.id), n: str(x.n, 100) || 'Task', s: subj(x.s), m: int(x.m, 5, 6000, 30), sp: int(x.sp, 0, 60000, 0), due: key(x.due), p: int(x.p, 1, 3, 2), done: key(x.done), at: key(x.at) || today || calendarDay() }));
  o.projects = arr(d.projects, 60).map(x => ({ id: id(x.id), n: str(x.n, 80) || 'Project', s: subj(x.s), due: key(x.due), note: str(x.note, 1000), st: arr(x.st, 20).map(y => ({ n: str(y.n, 60) || 'Step', m: int(y.m, 5, 6000, 60), sp: int(y.sp, 0, 60000, 0), done: key(y.done) })) }));
  for (const u of out.subjects) { const a = arr(d.topics?.[u.id], 120).map(x => ({ id: id(x.id), n: str(x.n, 80) || 'Topic', l: int(x.l, 0, 2, 0), at: key(x.at) })); if (a.length) o.topics[u.id] = a; }
  o.blocks = arr(d.blocks, 3000).filter(b => isKey(b.d)).map(b => ({ id: id(b.id), d: b.d, a: t(b.a, 0), z: int(b.z, 1, 1440, 60), k: ['t', 'p', 'r'].includes(b.k) ? b.k : 't', r: str(b.r, 40), i: int(b.i, 0, 50, 0), done: !!b.done, pin: !!b.pin, n: str(b.n, 120) }));
  o.events = arr(d.events, 2000).filter(e => isKey(e.d)).map(e => ({ id: id(e.id), n: str(e.n, 80) || 'Event', d: e.d, a: opt(e.a), z: opt(e.z), rep: ['week', 'month', 'year'].includes(e.rep) ? e.rep : '', area: Object.hasOwn(AREAS, e.area) ? e.area : 'mind', note: str(e.note, 1000) }));
  const wp = arr(d.wplans, 8).map(p => ({ id: id(p.id), name: str(p.name, 40) || 'Workout', ex: arr(p.ex, 20).map(e => ({ n: str(e.n, 60) || 'Exercise', s: int(e.s, 1, 10, 2), r: int(e.r, 1, 600, 10), u: e.u === 'sec' ? 'sec' : 'reps', tip: str(e.tip, 120) })) })).filter(p => p.ex.length); if (wp.length) o.wplans = wp;
  o.wlog = map(d.wlog, v => ({ p: str(v?.p, 40), name: str(v?.name, 40), ex: arr(v?.ex, 20).map(e => ({ n: str(e.n, 60), u: e.u === 'sec' ? 'sec' : 'reps', r: int(e.r, 1, 600, 10), sets: (Array.isArray(e.sets) ? e.sets : []).slice(0, 10).map(n => int(n, 0, 600, 0)) })), at: num(v?.at) || 0, end: num(v?.end) || 0 }));
  const laps = l => (Array.isArray(l) ? l : []).map(n => int(n, 0, 864e5, 0)).slice(0, 200);
  o.runs = arr(d.runs).filter(r => isKey(r.d) && num(r.ms) > 0).map(r => ({ id: id(r.id), d: r.d, ms: int(r.ms, 1, 864e5, 1), km: within(num(r.km) || 5, .1, 500), laps: laps(r.laps), feel: int(r.feel, 0, 5, 0), note: str(r.note, 300) }));
  if (d.runT && num(d.runT.acc) !== null) o.runT = { at: num(d.runT.at) || 0, acc: int(d.runT.acc, 0, 864e5, 0), laps: laps(d.runT.laps) };
  o.sleep = map(d.sleep, v => v && num(v.b) !== null && num(v.w) !== null ? { b: t(v.b, 0), w: t(v.w, 0), q: int(v.q, 0, 5, 0) } : null); o.mood = map(d.mood, v => num(v) ? int(v, 1, 5, 3) : null);
  o.books = arr(d.books, 300).map(b => ({ id: id(b.id), n: str(b.n, 80) || 'Book', by: str(b.by, 60), ch: int(b.ch, 0, 2000, 0), base: int(b.base, 0, 2000, 0), end: key(b.end), at: key(b.at) }));
  o.after = map(d.after, v => PRAYERS.map((_, i) => v?.[i] ? 1 : 0)); o.focus = { on: int(d.focus?.on, 0, 6, 0), log: map(d.focus?.log, v => PRAYERS.map((_, i) => v?.[i] ? 1 : 0)) };
  if (d.badges && typeof d.badges === 'object') { o.badges = {}; for (const [k, v] of Object.entries(d.badges)) if (/^[a-z]{1,12}$/.test(k)) o.badges[k] = int(v, 0, 9, 0); }
  return o;
}

/* ---------- sound ---------- */
function ready() { // sound may only start from a tap
  try { if (navigator.audioSession) navigator.audioSession.type = db.set.loud ? 'playback' : 'ambient'; } catch { /* older iPhone */ }
  unlockAudio(); return true;
}
function note(f, at = 0, len = .5, vol = .22, type = 'sine') {
  if (!audio) return; try { const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + .05); } catch { /* sound is optional */ }
}
const play = {
  tick: () => db.set.tick && ready() && note(1500, 0, .05, .07, 'triangle'),
  ding: () => { if (db.set.ding && ready()) { note(1047, 0, .9, .26); note(2094, 0, .5, .09); } },
  chime: () => { if (db.set.chime && ready()) [[784, 0], [988, .14], [1175, .28], [1568, .42]].forEach(([f, t]) => { note(f, t, 1.1, .2); note(f * 2, t, .5, .05); }); }
};

/* ---------- time ---------- */
const hm = s => { const m = /^(\d\d?):(\d\d)$/.exec(s || ''); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const mh = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const tt = m => new Date(2027, 0, 1, Math.floor(m / 60) % 24, m % 60).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const mins = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}`;
const wd = k => toDate(k).getUTCDay();
const minuteOf = ms => { const d = new Date(ms); return d.getHours() * 60 + d.getMinutes(); };
const nowMin = () => minuteOf(Date.now());
const dur = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return (h ? h + ':' + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + pad(s % 60); };
const timeField = (label, name, m, more = '') => field(label, `name="${name}" type="time" value="${m === null || m === undefined ? '' : mh(m)}" ${more}`);

/* ---------- plan: tasks, projects, schedule ---------- */
const subjName = id => db.subjects.find(s => s.id === id)?.name || '';
const subjOpts = () => [['', 'No subject'], ...db.subjects.map(s => [s.id, s.name])];
const stageAt = p => p.st.findIndex(s => !s.done);
const projPart = p => { const all = sum(p.st.map(s => s.m)); return all ? sum(p.st.filter(s => s.done).map(s => s.m)) / all : 0; };
// How much longer work takes than planned, learned from finished tasks that were timed.
function factor() { const a = db.tasks.filter(t => t.done && t.sp >= 10).slice(-12).map(t => t.sp / t.m); return a.length < 3 ? 1.25 : within(sum(a) / a.length, .7, 2.5); }
function dueWord(k) { if (!k) return ''; const n = gap(today, k); return n < -1 ? `${-n} days late` : n === -1 ? '1 day late' : n === 0 ? 'Due today' : n === 1 ? 'Due tomorrow' : n < 15 ? `Due in ${n} days` : `Due ${fmt(k)}`; }
const urgent = k => k && gap(today, k) <= 2;
function work() { // everything still to do, as pieces the schedule can place
  const f = factor(), out = [];
  for (const t of db.tasks) if (!t.done) out.push({ k: 't', r: t.id, i: 0, n: t.n, s: t.s, due: t.due, p: t.p, left: Math.max(10, Math.round(t.m * f - t.sp)) });
  for (const p of db.projects) {
    const open = p.st.map((s, i) => ({ s, i })).filter(x => !x.s.done), all = sum(open.map(x => x.s.m)); let run = 0;
    for (const { s, i } of open) { run += s.m; const days = p.due ? gap(today, p.due) : 30; // spread the steps between now and the deadline
      out.push({ k: 'p', r: p.id, i, n: `${p.n}: ${s.n}`, s: p.s, due: p.due || days > 0 ? add(today, Math.max(0, Math.floor(days * run / all))) : p.due, hard: p.due, p: p.due ? 1 : 2, left: Math.max(10, Math.round(s.m * f - s.sp)) }); }
  }
  return out;
}
function taken(k) { // what already fills a day, in minutes
  const a = []; for (const b of db.busy) if (b.days.includes(wd(k))) b.to > b.from ? a.push([b.from, Math.min(1440, b.to + 30)]) : a.push([b.from, 1440], [0, b.to]);
  for (const e of db.events) if (e.a !== null && happens(e, k)) a.push([e.a, e.z > e.a ? e.z : Math.min(1440, e.a + 60)]);
  const t = times(k); if (t) t.p.forEach((ms, i) => { const m = minuteOf(ms); a.push([m, Math.min(1440, m + (i === 1 && wd(k) === 5 ? 60 : 25))]); });
  return a;
}
function gapsIn(k) { // free time: nothing before the first commitment of a school morning unless you want that, and half an hour to breathe after each one
  const end = db.bed <= db.wake ? 1440 : db.bed; let at = Math.max(db.wake, k === calendarDay() ? Math.ceil((nowMin() + 4) / 5) * 5 : 0); const first = Math.min(1440, ...db.busy.filter(b => b.days.includes(wd(k))).map(b => b.from)); if (!db.set.early && first < 720) at = Math.max(at, first);
  const a = [...taken(k), ...db.blocks.filter(b => b.d === k && (b.done || b.pin)).map(b => [b.a, b.z])].sort((x, y) => x[0] - y[0]), out = [];
  for (const [f, t] of a) { if (f - at >= 20) out.push([at, Math.min(f, end)]); at = Math.max(at, t); if (at >= end) break; }
  if (end - at >= 20) out.push([at, end]); return out.filter(g => g[1] - g[0] >= 20);
}
function replan() {
  const d0 = calendarDay(), keep = db.blocks.filter(b => b.d < d0 ? b.done : b.done || b.pin), items = work();
  db.blocks = keep; for (const b of keep) if (b.pin && !b.done) { const x = items.find(x => x.k === b.k && x.r === b.r && x.i === b.i); if (x) x.left -= b.z - b.a; }
  const weak = db.subjects.flatMap(s => (db.topics[s.id] || []).filter(t => t.l < 2).map(t => ({ k: 'r', r: t.id, i: 0, n: `${s.name}: ${t.n}`, s: s.id, due: null, left: 50, w: t.l + (/\bHL\b/i.test(s.name) ? 0 : .5) + (t.at ? .3 : 0) }))).sort((a, b) => a.w - b.w);
  for (let n = 0; n < 14; n++) {
    const k = add(d0, n), used = new Map(); const seenSubj = new Set(); let cap = db.limit[wd(k)] - sum(keep.filter(b => b.d === k).map(b => b.z - b.a)), last = '';
    for (const [f, t] of gapsIn(k)) {
      let at = f;
      while (cap >= 15 && t - at >= 15) {
        const key = x => x.k + x.r + x.i, can = items.filter(x => x.left > 0 && ((used.get(key(x)) || 0) < 100 || (x.due && gap(k, x.due) <= 1)) && !(x.k === 'p' && items.some(y => y.k === 'p' && y.r === x.r && y.i < x.i && y.left > 0)));
        let x = can.sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a.p - b.p || (key(a) === last) - (key(b) === last))[0];
        if (!x) { x = weak.find(w => w.left > 0 && !seenSubj.has(w.s)) || null; if (!x) break; seenSubj.add(x.s); }
        let m = Math.min(db.set.sess, x.left, t - at, cap); if (x.left - m > 0 && x.left - m < 15 && t - at >= x.left) m = x.left; if (m < 10) break;
        db.blocks.push({ id: uid(), d: k, a: at, z: at + m, k: x.k, r: x.r, i: x.i, done: false, pin: false, n: x.n });
        x.left -= m; cap -= m; used.set(key(x), (used.get(key(x)) || 0) + m); last = key(x); x.placed = k; at += m + db.set.brk;
      }
    }
  }
}
const blockSubj = b => b.k === 't' ? db.tasks.find(t => t.id === b.r)?.s : b.k === 'p' ? db.projects.find(p => p.id === b.r)?.s : Object.keys(db.topics).find(s => db.topics[s].some(t => t.id === b.r));
// Work that will not be finished by its deadline with the time available.
function tight() {
  const out = []; for (const x of work()) { const due = x.hard || (x.k === 't' ? x.due : null); if (!due || gap(calendarDay(), due) > 13) continue; const got = sum(db.blocks.filter(b => !b.done && b.k === x.k && b.r === x.r && b.i === x.i && b.d <= due && b.d >= calendarDay()).map(b => b.z - b.a)); if (x.left - got > 14) out.push({ ...x, short: x.left - got }); }
  const by = new Map(); for (const x of out) { const n = x.k === 'p' ? db.projects.find(p => p.id === x.r).n : x.n; by.set(n, (by.get(n) || 0) + x.short); } return [...by];
}
const stale = () => db.blocks.some(b => !b.done && (b.d < calendarDay() || (b.d === calendarDay() && b.z < nowMin() - 5)));
function credit(k, r, i, m) { // add time spent to whatever it was spent on
  if (k === 't') { const t = db.tasks.find(t => t.id === r); if (t) t.sp += m; } else if (k === 'p') { const s = db.projects.find(p => p.id === r)?.st[i]; if (s) s.sp += m; }
  else for (const a of Object.values(db.topics)) { const t = a.find(t => t.id === r); if (t) { t.at = today; t.l = Math.max(1, t.l); } }
}
function blockDone(b, m = b.z - b.a) { b.done = true; credit(b.k, b.r, b.i, m); const s = blockSubj(b); if (s) (logOf('study')[today] ||= []).push({ s, m }); }
const blockColor = b => blockSubj(b) ? 'school' : 'accent';
function blockRow(b) {
  const late = !b.done && (b.d < calendarDay() || (b.d === calendarDay() && b.z < nowMin())), live = b.d === calendarDay() && b.a <= nowMin() && nowMin() < b.z;
  return `<div class="tl ${b.done ? 'ok' : ''} ${live ? 'live' : ''}" data-flip="b:${b.id}" style="--c:var(--${blockColor(b)})"><button class="main" data-act="block" data-id="${b.id}"><time>${tt(b.a)}</time><span class="tx"><b>${esc(b.n)}</b><small>${mins(b.z - b.a)}${late ? ' · missed' : b.pin ? ' · fixed' : ''}</small></span></button><button class="tick" data-act="btick" data-id="${b.id}" aria-pressed="${b.done}" aria-label="${b.done ? 'Reopen' : 'Finish'} ${esc(b.n)}">${ring(b.done ? 1 : 0, 'b:' + b.id, `var(--${blockColor(b)})`, 3.5)}${b.done ? TICK : ''}</button></div>`;
}
function timeline(k) { // the day in order: your plan, fixed commitments, events and prayers
  const t = times(k), a = [...db.blocks.filter(b => b.d === k).map(b => [b.a, blockRow(b)]), ...db.busy.filter(b => b.days.includes(wd(k))).map(b => [b.from, `<div class="tl fix"><div class="main"><time>${tt(b.from)}</time><span class="tx"><b>${esc(b.name)}</b><small>until ${tt(b.to)}</small></span></div></div>`]),
    ...db.events.filter(e => happens(e, k)).map(e => [e.a ?? -1, `<div class="tl" style="--c:var(--${e.area})"><button class="main" data-act="event" data-id="${e.id}"><time>${e.a === null ? 'All day' : tt(e.a)}</time><span class="tx"><b>${esc(e.n)}</b>${e.z ? `<small>until ${tt(e.z)}</small>` : ''}</span></button></div>`])];
  if (t && a.length) t.p.forEach((ms, i) => a.push([minuteOf(ms) - .5, `<div class="tl pry"><div class="main"><time>${clock(ms)}</time><span class="tx">${prayerName(i, k)}</span></div></div>`]));
  return a.sort((x, y) => x[0] - y[0]).map(x => x[1]).join('');
}
const taskRow = t => `<div class="row ${t.done ? 'ok' : ''}" data-flip="t:${t.id}"><button class="main" data-act="task" data-id="${t.id}"><span class="tx"><b>${esc(t.n)}</b><small>${[t.due && !t.done ? `<span class="${urgent(t.due) ? 'hot' : ''}">${dueWord(t.due)}</span>` : '', mins(t.m), t.sp ? `${mins(t.sp)} spent` : '', esc(subjName(t.s)), t.p === 1 ? 'High priority' : ''].filter(Boolean).join(' · ')}</small></span></button><button class="tick" data-act="ttick" data-id="${t.id}" aria-pressed="${!!t.done}" aria-label="${t.done ? 'Reopen' : 'Finish'} ${esc(t.n)}">${ring(t.done ? 1 : Math.min(.95, t.sp / t.m), 't:' + t.id, 'var(--accent)', 3.5)}${t.done ? TICK : ''}</button></div>`;
const openTasks = () => db.tasks.filter(t => !t.done).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a.p - b.p);
const projRow = p => { const i = stageAt(p), v = projPart(p); return `<button class="cons" data-act="project" data-id="${p.id}"><span class="tx"><b>${esc(p.n)}</b>${bar(v, 'p:' + p.id, 'var(--school)')}<small>${i < 0 ? 'Finished' : `Next: ${esc(p.st[i].n)}`}${p.due && i >= 0 ? ` · <span class="${urgent(p.due) ? 'hot' : ''}">${dueWord(p.due)}</span>` : i >= 0 ? ' · no due date' : ''}</small></span><em>${Math.round(v * 100)}%</em></button>`; };
let planView = 'day';
function planPage() {
  const seg = `<div class="seg">${[['day', 'Schedule'], ['tasks', 'To-do'], ['goals', 'Goals']].map(([k, n]) => `<button data-act="planview" data-id="${k}" aria-pressed="${planView === k}">${n}</button>`).join('')}</div>`;
  if (planView === 'goals') return seg + `<div class="card pad">${W.goals.f()}</div>`;
  if (planView === 'tasks') { const fin = db.tasks.filter(t => t.done).sort((a, b) => b.done.localeCompare(a.done)).slice(0, 15), open = openTasks(); return seg + `<form class="quickadd" data-form="quicktask"><input name="n" maxlength="100" placeholder="Add a to-do" aria-label="Add a to-do" autocomplete="off"><button class="icon" aria-label="Add">${ICON.plus}</button></form><div class="card pad">${open.map(taskRow).join('') || '<p class="none">Nothing to do. Add something above.</p>'}</div>${fin.length ? `<div class="card pad">${head('Done')}${fin.map(taskRow).join('')}</div>` : ''}<div class="btns"><button class="btn quiet" data-act="task">Add with time and due date</button></div>`; }
  if (!db.busy.length && !db.set.week) return seg + `<div class="card pad mid2"><p><b>First, your normal week</b></p><p class="soft">School hours, swimming, when you sleep and how much you can study. The schedule works around them and your prayers.</p><div class="btns"><button class="btn" data-act="week">Set up my week</button></div></div>` + weekPlan();
  return seg + weekPlan();
}
function weekPlan() {
  const d0 = calendarDay(), t = tight(), has = db.blocks.some(b => b.d >= d0 && !b.done), todo = work().length;
  return `${stale() ? `<div class="notice"><span>Some of your plan was missed.</span><button data-act="replan"><strong>Replan</strong></button></div>` : ''}${t.length ? `<div class="card pad warn"><b>Not enough time before the deadline</b>${t.slice(0, 4).map(([n, m]) => `<p>${esc(n)}: ${mins(m)} short</p>`).join('')}<p class="soft">Raise your daily limit, free up time, or move the deadline.</p></div>` : ''}
  <div class="btns two"><button class="btn" data-act="replan">${has ? 'Replan' : 'Make my schedule'}</button><button class="btn quiet" data-act="week">My week</button></div>
  ${!todo && !has ? '<p class="soft" style="margin-top:10px">Add to-dos or projects with due dates and they appear here. Free time goes to your weakest study topics.</p>' : ''}
  ${Array.from({ length: 7 }, (_, i) => add(d0, i)).map((k, i) => { const h = timeline(k), m = sum(db.blocks.filter(b => b.d === k).map(b => b.z - b.a)); return h ? `<div class="card pad" data-flip="day:${k}">${head(i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : fmt(k, LONG), `<em>${m ? mins(m) + ' planned' : 'nothing planned'}</em>`)}${h}</div>` : ''; }).join('')}`;
}
function weekSheet() {
  open('My week', `<form data-form="week"><p class="soft">Fixed things the schedule should work around. Prayers are already included, and you get 30 free minutes after each one.</p><div id="busy">${(db.busy.length ? db.busy : [{ name: 'School', days: [0, 1, 2, 3, 4], from: 480, to: 900 }, { name: 'Swimming', days: [], from: 1020, to: 1140 }]).map(busyRow).join('')}</div><button type="button" class="fold add" data-act="addbusy">${ICON.plus} Add another</button>
  <div class="two">${timeField('I can start work at', 'wake', db.wake, 'required')}${timeField('I stop by', 'bed', db.bed, 'required')}</div>
  <fieldset><legend>Most I want to study, in minutes</legend><div class="lim">${DAYS.map((d, i) => `<label><span>${d}</span><input name="l${i}" inputmode="numeric" value="${db.limit[i]}" aria-label="${d}"></label>`).join('')}</div></fieldset>
  <div class="two">${field('Session length, min', `name="sess" inputmode="numeric" value="${db.set.sess}"`)}${field('Break after, min', `name="brk" inputmode="numeric" value="${db.set.brk}"`)}</div><label class="srow card" style="margin-top:12px"><span class="tx"><b>Study before school</b><small>Use free time before your first commitment too</small></span><input type="checkbox" name="early" ${db.set.early ? 'checked' : ''} style="width:24px;height:24px"></label><div class="btns"><button class="btn">Save and plan</button></div></form>`);
}
const busyRow = b => `<div class="busy"><div class="between"><input name="bn" maxlength="40" aria-label="Name" value="${esc(b.name)}"><button type="button" class="icon" data-act="delbusy" aria-label="Remove">${ICON.close}</button></div><div class="dayp">${DAYS.map((d, i) => `<button type="button" data-act="bday" data-id="${i}" aria-pressed="${b.days.includes(i)}">${d}</button>`).join('')}</div><div class="two"><input name="bf" type="time" aria-label="From" value="${mh(b.from)}"><input name="bt" type="time" aria-label="To" value="${mh(b.to)}"></div></div>`;
function taskSheet(t) {
  open(t ? 'Edit to-do' : 'New to-do', `<form data-form="task">${field('What', `name="n" required maxlength="100" value="${esc(t?.n)}"`)}<div class="two">${field('How long, in minutes', `name="m" inputmode="numeric" required value="${t?.m || 30}"`)}${field('Due', `name="due" type="date" value="${t?.due || ''}"`)}</div><div class="two">${pickOne('Subject', 's', subjOpts(), t?.s || '')}${pickOne('Priority', 'p', [[1, 'High'], [2, 'Normal'], [3, 'Low']], t?.p || 2)}</div><p class="soft" style="margin-top:8px">The schedule adds ${Math.round((factor() - 1) * 100)}% to your guess${db.tasks.filter(t => t.done && t.sp >= 10).length < 3 ? ', then adjusts once it sees how long things really take you' : ', based on how long your past tasks took'}.</p><div class="btns"><button class="btn">${t ? 'Save' : 'Add'}</button>${t ? `<div class="two"><button type="button" class="btn quiet" data-act="tasktimer" data-id="${t.id}">Start timer</button><button type="button" class="btn bad" data-act="taskdel" data-id="${t.id}">Delete</button></div>` : ''}</div></form>`, { t: t?.id });
}
function blockSheet(b) {
  open(esc(b.n), `<p class="soft">${fmt(b.d, LONG)}, ${tt(b.a)} to ${tt(b.z)}</p><div class="btns">${b.done ? '' : `<button class="btn" data-act="blocktimer" data-id="${b.id}">Start timer, ${mins(b.z - b.a)}</button>`}<button class="btn quiet" data-act="btick" data-id="${b.id}">${b.done ? 'Mark as not done' : 'I already did it'}</button></div>
  <form data-form="block"><div class="three">${field('Day', `name="d" type="date" required value="${b.d}"`)}${timeField('From', 'a', b.a, 'required')}${timeField('To', 'z', Math.min(1439, b.z), 'required')}</div><div class="btns two"><button class="btn quiet">Move it here</button><button type="button" class="btn bad" data-act="blockdel" data-id="${b.id}">Remove</button></div><p class="soft" style="margin-top:8px">Replan leaves anything you moved where you put it.</p></form>`, { b: b.id });
}

const timerName = t => (t.k === 't' ? db.tasks.find(x => x.id === t.r)?.n : t.k === 'p' ? db.projects.find(p => p.id === t.r)?.n : Object.values(db.topics).flat().find(x => x.id === t.r)?.n) || subjName(t.s) || 'Study';
function timerLog(t, m) { // a finished timer counts for the study log and for whatever it was started from
  const b = t.b && db.blocks.find(b => b.id === t.b);
  if (b && !b.done) blockDone(b, m); else { if (t.k) credit(t.k, t.r, t.i, m); if (t.s || !t.k) (logOf('study')[t.day] ||= []).push({ s: t.s, m }); }
  save(); toast(`${m} min logged`);
}

/* ---------- study ---------- */
function studyPage() {
  const nx = studyNext(), it = item('study'), wkm = m => sum(weekDays(today).flatMap(d => (db.log.study?.[d] || []).filter(x => !m || x.s === m).map(x => x.m))), exd = db.exam ? gap(today, db.exam) : -1;
  const pr = [...db.projects].sort((a, b) => (stageAt(a) < 0) - (stageAt(b) < 0) || (a.due || '9999').localeCompare(b.due || '9999'));
  return `<div class="stats"><div><b>${weekCount(it, today)}/${weekGoal(it, today)}</b><span>sessions this week</span></div><div><b>${mins(wkm())}</b><span>studied this week</span></div><div><b>${exd >= 0 ? exd : '–'}</b><span>${exd >= 0 ? 'days to exams' : 'exam date not set'}</span></div></div>
  <div class="btns two" style="margin-top:0"><button class="btn" data-act="study">${db.timer ? 'Open timer' : 'Start studying'}</button><button class="btn quiet" data-act="planday">My schedule</button></div>
  <div class="card pad">${head('IAs and projects', '<button class="pill" data-act="project">Add</button>')}${pr.map(projRow).join('') || '<p class="none">Add your IAs, EE and TOK with their due dates. Each is split into steps the schedule can place.</p>'}</div>
  <div class="card pad">${head('Subjects', '<button class="pill" data-act="setup">Edit</button>')}${db.subjects.map(s => { const a = db.topics[s.id] || [], v = a.length ? sum(a.map(t => t.l / 2)) / a.length : 0; return `<button class="cons" data-act="subject" data-id="${s.id}"><span class="tx"><b>${esc(s.name)}</b>${bar(v, 'sj:' + s.id, 'var(--school)')}<small>${a.length ? `${a.filter(t => t.l === 2).length} of ${a.length} topics confident` : 'No topics yet'} · ${mins(wkm(s.id))} this week${nx[0]?.s.id === s.id ? ' · needs it most' : ''}</small></span>${ICON.right}</button>`; }).join('') || '<p class="none">Add your subjects to get started.</p>'}</div>
  <div class="btns"><button class="btn quiet" data-act="paste">Add a lot at once by pasting</button></div>`;
}
function subjectSheet(s) {
  const a = db.topics[s.id] || [], preset = TOPICS.find(t => t[0].test(s.name)), y = sheet?.subject === s.id ? dlg.scrollTop : 0;
  open(esc(s.name), `${a.length ? `<p class="soft">Tap a topic to change how well you know it. The schedule fills spare time with the weakest.</p><div class="card">${a.map(t => `<div class="rowp" data-flip="tp:${t.id}"><button class="main" data-act="topic" data-id="${t.id}"><span class="lvl l${t.l}"></span><span class="tx"><b>${esc(t.n)}</b><small>${LEARN[t.l]}${t.at ? `, studied ${fmt(t.at)}` : ''}</small></span></button><button class="icon" data-act="topicdel" data-id="${t.id}" aria-label="Remove ${esc(t.n)}">${ICON.close}</button></div>`).join('')}</div>` : ''}
  ${!a.length && preset ? `<div class="btns"><button class="btn" data-act="preset" data-id="${s.id}">Load the IB topics</button></div><p class="soft" style="margin-top:8px">Check them against your syllabus. You can remove any you don't need.</p>` : ''}
  <form data-form="topics"><label class="field"><span>Add topics, one per line</span><textarea name="n" rows="3"></textarea></label><div class="btns"><button class="btn quiet">Add</button></div></form>`, { subject: s.id });
  dlg.scrollTop = y;
}
function projectSheet(p) {
  const y = p && sheet?.p === p.id ? dlg.scrollTop : 0;
  if (!p) return open('New project', `<form data-form="project">${field('Name', 'name="n" required maxlength="80" placeholder="Math IA"')}<div class="two">${pickOne('Type', 'type', Object.keys(STAGES).map(k => [k, k]), 'IA')}${pickOne('Subject', 's', subjOpts(), '')}</div>${field('Due date, if you know it', 'name="due" type="date"')}<p class="soft" style="margin-top:8px">It starts with the usual steps for that type. You can change them next.</p><div class="btns"><button class="btn">Add</button></div></form>`);
  open(esc(p.n), `<p class="soft">${[esc(subjName(p.s)), p.due ? dueWord(p.due) : 'No due date', `${mins(sum(p.st.filter(s => !s.done).map(s => s.m)))} of work left`].filter(Boolean).join(' · ')}</p>${bar(projPart(p), 'ps:' + p.id, 'var(--school)')}<div class="card" style="margin-top:12px">${p.st.map((s, i) => `<div class="rowp" data-flip="st:${p.id}${i}"><button class="tick" style="--c:var(--school)" data-act="stage" data-id="${i}" aria-pressed="${!!s.done}" aria-label="${esc(s.n)}">${ring(s.done ? 1 : Math.min(.95, s.sp / s.m), `st:${p.id}${i}`, 'var(--school)', 3.5)}${s.done ? TICK : ''}</button><span class="tx"><b>${esc(s.n)}</b><small>${mins(s.m)}${s.sp ? ` · ${mins(s.sp)} spent` : ''}</small></span>${s.done ? '' : `<button class="btn quiet small" data-act="stagetimer" data-id="${i}">Start</button>`}</div>`).join('')}</div>
  <details><summary>Edit project</summary><form data-form="project">${field('Name', `name="n" required maxlength="80" value="${esc(p.n)}"`)}<div class="two">${pickOne('Subject', 's', subjOpts(), p.s)}${field('Due date', `name="due" type="date" value="${p.due || ''}"`)}</div><fieldset><legend>Steps and minutes</legend><div id="stages">${p.st.map(stageRow).join('')}</div><button type="button" class="fold add" data-act="addstage">${ICON.plus} Add a step</button></fieldset><label class="field"><span>Notes</span><textarea name="note" rows="3">${esc(p.note)}</textarea></label><div class="btns"><button class="btn">Save</button><button type="button" class="btn bad" data-act="projectdel">Delete project</button></div></form></details>`, { p: p.id });
  dlg.scrollTop = y;
}
const stageRow = (s, i) => `<div class="ph st" data-i="${i ?? ''}"><input aria-label="Step" maxlength="60" value="${esc(s.n)}"><input aria-label="Minutes" inputmode="numeric" value="${s.m}"><button type="button" class="icon" data-act="delrow" aria-label="Remove step">${ICON.close}</button></div>`;
function pasteSheet() {
  open('Paste a list', `<form data-form="paste"><p class="soft">One thing per line. Parts after the name can be in any order.</p><pre class="eg">subject: Economics HL\nproject: Math IA | Math AA HL | IA | due 2027-02-01 | done: 3\ntask: Finish essay | 90 min | due 2027-01-05\nbusy: School | Sun-Thu | 08:00-15:00</pre><label class="field"><span>Your list</span><textarea name="t" rows="9" required></textarea></label><div class="btns"><button class="btn">Add all</button></div></form>`);
}
function pasteIn(text) {
  let n = 0; const skipped = [], find = x => db.subjects.find(s => s.name.toLowerCase() === x.toLowerCase());
  for (const line of text.split('\n').map(l => l.trim()).filter(Boolean)) {
    const m = /^(subject|project|task|busy)\s*:\s*(.+)$/i.exec(line); if (!m) { skipped.push(line); continue; }
    const kind = m[1].toLowerCase(), [name, ...p] = m[2].split('|').map(x => x.trim()); if (!name) { skipped.push(line); continue; }
    if (kind === 'subject') { if (!find(name)) { db.subjects.push({ id: uid(), name: name.slice(0, 40) }); n++; } continue; }
    const o = { s: '', due: null, m: 30, type: 'Other', done: 0, days: [], from: null, to: null }; let bad = false;
    for (const x of p) { let q; if (find(x)) o.s = find(x).id; else if ((q = /^due\s+(\S+)$/i.exec(x)) && isKey(q[1])) o.due = q[1]; else if (q = /^(\d+)\s*min$/i.exec(x)) o.m = within(+q[1], 5, 6000); else if (q = /^done:\s*(\d+)$/i.exec(x)) o.done = +q[1]; else if (Object.keys(STAGES).some(k => k.toLowerCase() === x.toLowerCase())) o.type = Object.keys(STAGES).find(k => k.toLowerCase() === x.toLowerCase());
      else if (q = /^(\d\d?:\d\d)\s*-\s*(\d\d?:\d\d)$/.exec(x)) { o.from = hm(q[1]); o.to = hm(q[2]); } else if (/^(sun|mon|tue|wed|thu|fri|sat)/i.test(x)) for (const r of x.split(/[ ,]+/)) { const [a, b] = r.split('-').map(d => DAYS.findIndex(y => y.toLowerCase() === d.slice(0, 3).toLowerCase())); if (a < 0) continue; for (let i = a, c = 0; c < 7; i = (i + 1) % 7, c++) { o.days.push(i); if (b === undefined || b < 0 || i === b) break; } } else bad = true; }
    if (bad || (kind === 'busy' && (o.from === null || o.to === null || !o.days.length))) { skipped.push(line); continue; }
    if (kind === 'task') db.tasks.push({ id: uid(), n: name.slice(0, 100), s: o.s, m: o.m, sp: 0, due: o.due, p: 2, done: null, at: today });
    else if (kind === 'project') { if (db.projects.some(x => x.n.toLowerCase() === name.toLowerCase())) { skipped.push(line); continue; } db.projects.push({ id: uid(), n: name.slice(0, 80), s: o.s, due: o.due, note: '', st: STAGES[o.type].map(([a, b], i) => ({ n: a, m: b, sp: 0, done: i < o.done ? today : null })) }); }
    else db.busy.push({ id: uid(), name: name.slice(0, 40), days: [...new Set(o.days)], from: o.from, to: o.to });
    n++;
  }
  return [n, skipped];
}

/* ---------- prayer ---------- */
const link = (act, icon, area, name, sub, id = '') => `<button class="cons" data-act="${act}" data-id="${id}">${chip(icon, area)}<span class="tx"><b>${name}</b><small>${sub}</small></span>${ICON.right}</button>`;
function prayerPage() {
  const f = db.focus, l = f.log[today] || [], days = Array.from({ length: 30 }, (_, i) => add(today, -i)).filter(k => counted(item('pray'), k)), all = days.flatMap(prayerLog).filter(s => s !== P_EXCUSED), on = all.filter(s => s === P_ON).length, q = db.quran, z = sum(zlog(today)), a = db.after[today] || [], has = id => !item(id).hidden;
  return `<section class="w wide t-prayers"><div class="in">${W.prayers.f()}</div></section>
  <div class="card pad">${link('guide', 'book', 'faith', 'Prayer guide', 'Every step, with what to say')}${link('after', 'beads', 'faith', 'After prayer', `${sum(a)} of 5 today`)}${has('zikr') ? link('zikr', 'beads', 'faith', 'Zikr', `${z} today`) : ''}${has('athkar') ? link('athkar', 'sun', 'faith', 'Morning and evening athkar', progress(item('athkar'), today).sub) : ''}${has('quran') ? link('quran', 'book', 'faith', 'Quran', `Page ${q.page} of ${PAGES}`) : ''}${link('qibla', 'mosque', 'faith', 'Qibla', 'Which way to face')}</div>
  <div class="card pad">${head('One sunnah at a time', `<button class="pill" data-act="focus">${f.on ? 'Change' : 'Choose'}</button>`)}${f.on ? `<p style="margin:6px 0 8px"><b>${SUNNAHS[f.on - 1]}</b></p><div class="foc">${PRAYERS.map((p, i) => `<button data-act="focused" data-id="${i}" aria-pressed="${!!l[i]}">${p}</button>`).join('')}</div><p class="soft" style="margin-top:8px">Tap the prayers you did it in. ${sum(Object.values(f.log).map(sum))} times so far.</p>` : '<p class="soft" style="margin-top:6px">Six parts of the prayer people often forget. Pick one, get used to it, then move to the next.</p>'}</div>
  ${all.length ? `<div class="card pad">${head('Last 30 days')}<div class="stats" style="margin:8px 0 0"><div><b>${Math.round(all.filter(prayed).length / all.length * 100)}%</b><span>prayed</span></div><div><b>${Math.round(on / all.length * 100)}%</b><span>on time</span></div><div><b>${score(item('pray')).run}</b><span>day streak</span></div></div></div>` : ''}`;
}
function guideSheet(i = 0) {
  const g = GUIDE[i];
  open('Prayer guide', `<p class="soft">Step ${i + 1} of ${GUIDE.length}. For learning before you pray, not during.</p><div class="steps">${GUIDE.map((x, n) => `<button data-act="gstep" data-id="${n}" aria-label="${esc(x.n)}" aria-pressed="${n === i}" class="${x.s ? 'gold' : ''}"></button>`).join('')}</div>
  <div class="gcard" id="gcard"><h3>${g.n}</h3>${g.s ? `<span class="tag">Often forgotten ${g.s} of 6</span>` : ''}<p>${g.do}</p>${g.t.map((t, n) => `<div class="say">${n && i === 2 ? '<p class="soft">Or this one:</p>' : ''}<p class="ar" lang="ar" dir="rtl">${esc(t.ar)}</p>${t.tr ? `<p class="trl">${esc(t.tr)}</p>` : ''}<p class="soft">${esc(t.en)}${t.n ? ` (${t.n} times)` : ''}</p></div>`).join('')}${g.src ? `<p class="soft src">${g.src}</p>` : ''}</div>
  <div class="two stick"><button class="btn quiet" data-act="gstep" data-id="${i - 1}" ${i ? '' : 'disabled'}>Back</button><button class="btn" data-act="gstep" data-id="${i + 1}">${i < GUIDE.length - 1 ? 'Next' : 'Finish'}</button></div>
  <p class="soft center" style="margin-top:10px">Rakahs: Fajr 2, Dhuhr 4, Asr 4, Maghrib 3, Isha 4. If this differs from what you were taught, ask someone you trust.</p>`, { g: i }, true);
}
const afterSet = p => AFTER.filter(a => (!a.x || db.set.after) && (!a.p || a.p.includes(p)));
function afterSheet(p, i = 0, c = 0) {
  if (p === undefined) { const l = prayerLog(today), t = times(today), n = Date.now(); p = t ? Math.max(0, t.p.findLastIndex(x => x <= n)) : Math.max(0, l.findLastIndex(prayed)); }
  const set = afterSet(p), a = set[i];
  if (!a) return;
  open(`After ${prayerName(p, today)}`, `<div class="pips" style="--n:${set.length}">${set.map((x, n) => `<button data-act="apick" data-id="${n}" aria-label="${esc(x.tr.slice(0, 40))}" aria-pressed="${n === i}">${bar(n < i ? 1 : n === i ? c / a.n : 0, 'af' + n, 'var(--faith)')}</button>`).join('')}</div>
  <button class="tapper ${a.ar.length > 60 ? 'text' : ''}" data-act="aftertap"><span class="ar" lang="ar" dir="rtl">${esc(a.ar)}</span><span class="trl">${esc(a.tr)}</span>${db.english && a.n < 30 ? `<span class="en">${esc(a.en)}</span>` : ''}${a.n > 1 ? `<span class="big">${ring(c / a.n, 'ar' + i, 'var(--faith)', 2.5)}<b>${c}</b></span><span class="soft">of ${a.n} · tap anywhere</span>` : '<span class="soft">Tap when you have said it</span>'}</button>
  <div class="two"><button class="btn quiet" data-act="afterextra">${db.set.after ? 'Short version' : 'Longer version'}</button><button class="btn quiet" data-act="afterdone">Already done</button></div><p class="soft center" style="margin-top:8px">${a.src}. Separate from your daily zikr.</p>`, { after: p, i, c }, true);
  awake(true);
}
function afterTap() {
  const { after: p, i } = sheet, set = afterSet(p), c = sheet.c + 1;
  if (c < set[i].n) { play.tick(); afterSheet(p, i, c); const t = dlg.querySelector('.tapper'); t.focus(); return move(t.querySelector('.big b'), [{ transform: 'scale(1.18)' }, { transform: 'none' }], 160); }
  if (i < set.length - 1) { play.ding(); afterSheet(p, i + 1); dlg.scrollTop = 0; dlg.querySelector('.tapper').focus(); return; }
  play.chime(); afterSave(p);
}
function afterSave(p) { const l = db.after[today] ||= [0, 0, 0, 0, 0]; l[p] = 1; save(); close(); toast(`After ${prayerName(p, today)} done`); }
let compass = null;
function qiblaSheet() {
  if (!db.place) return setupSheet();
  const q = adhan.Qibla(new adhan.Coordinates(db.place.lat, db.place.lon)), dir = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(q / 45) % 8];
  open('Qibla', `<div class="qib"><div id="dial"><span>N</span><i style="transform:rotate(${q}deg)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l6 9h-4v9h-4v-9H6z" fill="currentColor"/></svg></i></div></div><p class="center"><b>${Math.round(q)}° from north, towards the ${dir}</b></p><p class="soft center" id="qmsg">From ${esc(db.place.name)}. Turn on the compass and the arrow points to the qibla.</p><div class="btns"><button class="btn" data-act="compass">Use the compass</button></div><p class="soft center" style="margin-top:8px">Phone compasses drift near metal. Check it against a mosque or a known direction once.</p>`);
}
async function startCompass() {
  try { if (typeof DeviceOrientationEvent === 'undefined') throw 0; if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') throw 0; } catch { const m = $('#qmsg'); if (m) m.textContent = 'The compass isn\'t available here. Use the angle above with your phone\'s Compass app.'; return; }
  if (compass) removeEventListener('deviceorientation', compass);
  compass = e => { const d = $('#dial'); if (!d) { removeEventListener('deviceorientation', compass); compass = null; return; } const h = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null); if (h === null || h === undefined) return; d.style.transform = `rotate(${-h}deg)`; const q = adhan.Qibla(new adhan.Coordinates(db.place.lat, db.place.lon)), off = Math.abs(((q - h + 540) % 360) - 180); $('#qmsg').textContent = off < 5 ? 'You are facing the qibla' : `Turn ${Math.round(off)}° more`; };
  addEventListener('deviceorientation', compass);
}

/* ---------- body ---------- */
const water = k => db.log.water?.[k] || 0;
const litres = ml => (ml / 1000).toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' L';
function miniBars(ks, v, max, color, label, goalV = 0) { return `<div class="bars tall ${goalV ? 'hasgoal' : ''}" ${goalV ? `style="--goal:${goalV / max}"` : ''}>${ks.map((k, i) => `<button data-act="peek" data-id="${esc(`${fmt(k, SHORT)}: ${v[i] === null ? 'not logged' : label(v[i])}`)}" aria-label="${fmt(k, SHORT)}: ${v[i] === null ? 'not logged' : label(v[i])}"><span><i style="height:${v[i] ? Math.max(4, v[i] / max * 100) : 4}%;${v[i] ? `background:${color}` : ''};animation-delay:${i * 18}ms" class="${v[i] ? '' : 'nil'}"></i></span><small>${+k.slice(8)}</small></button>`).join('')}</div>`; }
const lastDays = n => Array.from({ length: n }, (_, i) => add(today, i - n + 1));
const slept = k => { const s = db.sleep[k]; return s ? (s.w - s.b + 1440) % 1440 || 1440 : null; };
function nextPlan() { const k = Object.keys(db.wlog).filter(k => k < sel && db.wlog[k].end).sort().pop(), i = k ? db.wplans.findIndex(p => p.id === db.wlog[k].p) : -1; return db.wplans[(i + 1) % db.wplans.length]; }
const pace = r => r.ms / r.km;
const bestRun = km => db.runs.filter(r => Math.abs(r.km - km) < .26).sort((a, b) => a.ms - b.ms)[0];
function bodyPage() {
  const ds = lastDays(14), sl = ds.map(slept), got = sl.filter(x => x !== null), wt = item('water'), wg = goalAt(wt, today), wo = item('workout'), np = nextPlan(), rs = [...db.runs].sort((a, b) => b.d.localeCompare(a.d) || b.ms - a.ms), w7 = ds.slice(7).map(water);
  return `<div class="grid">${wt.hidden ? '' : tileOf('water')}<section class="w"><div class="in"><button class="fill" data-act="workout">${head('Workout')}<span class="num">${weekCount(wo, today)}<small> / ${weekGoal(wo, today)}</small></span>${bar(weekCount(wo, today) / weekGoal(wo, today), 'wob', 'var(--body)')}<span class="cap">${db.wlog[today]?.end ? 'Done today' : `Next: ${esc(np.name)}`}</span></button></div></section></div>
  <div class="card pad">${head('Run', rs.length ? `<em>${plural(rs.length, 'run')}</em>` : '')}<div class="btns" style="margin:8px 0"><button class="btn" data-act="run">${db.runT ? 'Back to your run' : 'Start a run'}</button></div>${rs.length > 1 ? lineChart([...rs].reverse().slice(-20).map(r => ({ x: r.d, y: pace(r) / 1000, t: `${r.km} km, ${dur(pace(r))} per km` })), y => dur(y * 1000), 'Pace per km. Lower is faster.') : ''}${rs.slice(0, 5).map(r => `<button class="rowp" data-act="runview" data-id="${r.id}" style="width:100%;padding-inline:0"><span class="tx"><b>${nice(r.km)} km in ${dur(r.ms)}</b><small>${fmt(r.d, SHORT)}</small></span><em>${dur(pace(r))} /km</em></button>`).join('')}</div>
  <div class="card pad">${head('Sleep', `<button class="pill" data-act="sleep">${db.sleep[today] ? 'Edit' : 'Log last night'}</button>`)}${got.length ? `${miniBars(ds, sl, Math.max(600, ...got), 'var(--mind)', mins)}<p class="soft" id="peek" aria-live="polite">Average ${mins(Math.round(sum(got) / got.length))} over ${plural(got.length, 'night')}${sleepTip()}</p>` : '<p class="none">Optional. Nights you skip never count against you.</p>'}</div>
  ${wt.hidden ? '' : `<div class="card pad">${head('Water this week', `<em>goal ${litres(wg)}</em>`)}${miniBars(ds.slice(7), w7.map(x => x || null), Math.max(wg, ...w7), 'var(--accent)', litres, wg)}</div>`}`;
}
function sleepTip() { // only says something once there are enough nights on both sides
  const a = [], b = []; for (const k of Object.keys(db.sleep)) { const p = dayScore(k).part; if (p !== null && k < today) (slept(k) >= 420 ? a : b).push(p); }
  if (a.length < 5 || b.length < 5) return ''; const x = Math.round(sum(a) / a.length * 100), y = Math.round(sum(b) / b.length * 100); if (Math.abs(x - y) < 5) return ''; return `. You finish ${x}% of your day after 7 hours or more, and ${y}% after less`;
}
function sleepSheet() { const s = db.sleep[sel]; open('Sleep', `<form data-form="sleep"><p class="soft">The night before ${fmt(sel, LONG)}</p><div class="two">${timeField('Fell asleep', 'b', s?.b ?? 1380, 'required')}${timeField('Woke up', 'w', s?.w ?? 360, 'required')}</div><fieldset><legend>How was it? (optional)</legend><div class="seg">${MOODS.map((m, i) => `<label><input type="radio" name="q" value="${i + 1}" ${s?.q === i + 1 ? 'checked' : ''}>${m}</label>`).join('')}</div></fieldset><div class="btns"><button class="btn">Save</button>${s ? '<button type="button" class="btn bad" data-act="sleepdel">Remove</button>' : ''}</div></form>`); }
function waterSheet() {
  const n = water(sel), g = goalAt(item('water'), sel);
  open('Water', `<div class="mid2"><span class="big huge">${ring(n / g, 'wbig', 'var(--accent)', 3)}<b><span>${litres(n)}</span><small>of ${litres(g)}</small></b></span><p class="soft">${n >= g ? 'Goal reached' : `${litres(g - n)} to go`}</p></div><div class="two" style="margin-top:12px">${db.set.cups.map(c => `<button class="btn" data-act="sip" data-id="${c}">+ ${c} ml</button>`).join('')}</div>
  <form data-form="water"><div class="two">${field('Other amount, ml', 'name="n" inputmode="numeric" placeholder="330"')}${field('Or set the total, ml', `name="t" inputmode="numeric" placeholder="${n}"`)}</div><div class="btns two"><button class="btn quiet">Save</button><button type="button" class="btn quiet" data-act="sip" data-id="${-db.set.cups[0]}" ${n ? '' : 'disabled'}>Take off ${db.set.cups[0]} ml</button></div></form>`, {}, false, 'water');
}
function addWater(ml) {
  const l = logOf('water'), was = water(sel), g = goalAt(item('water'), sel), n = within(was + ml, 0, 20000); if (n) l[sel] = n; else delete l[sel];
  if (ml > 0) was < g && n >= g ? play.chime() : play.tick(); return was < g && n >= g;
}
/* workout */
function workoutPick() {
  const np = nextPlan(), cur = db.wlog[sel];
  open('Workout', `<div class="seg">${db.wplans.map(p => `<button data-act="wshow" data-id="${p.id}" aria-pressed="${(sheet?.plan || cur?.p || np.id) === p.id}">${esc(p.name)}</button>`).join('')}</div>${planBody(db.wplans.find(p => p.id === (sheet?.plan || cur?.p)) || np)}`, { plan: sheet?.plan || cur?.p || np.id, w: true }, true, 'workout'); awake(true);
}
function planBody(p) {
  const cur = db.wlog[sel]?.p === p.id ? db.wlog[sel] : null, prev = Object.keys(db.wlog).filter(k => k < sel && db.wlog[k].p === p.id).sort().pop(), all = sum(p.ex.map(e => e.s)), got = cur ? sum(cur.ex.map(e => e.sets.filter(Boolean).length)) : 0;
  return `<div class="between" style="margin:10px 0 4px"><b>${got} of ${all} sets</b><button class="pill" data-act="wedit" data-id="${p.id}">${ICON.pen} Change exercises</button></div>${bar(got / all, 'wsets', 'var(--body)')}
  ${p.ex.map((e, i) => { const c = cur?.ex[i], r = c?.r ?? e.r, old = prev && db.wlog[prev].ex.find(x => x.n === e.n), sets = c?.sets || []; return `<div class="card pad exr"><div class="between"><span class="tx"><b>${esc(e.n)}</b><small>${esc(e.tip) || (old ? `Last time: ${old.sets.filter(Boolean).join(', ') || 'skipped'}` : `${e.s} sets`)}</small></span><span class="stepper"><button data-act="wrep" data-id="${i}|-1" aria-label="Less">${svg('<path d="M6 12h12"/>')}</button><b>${r}${e.u === 'sec' ? 's' : ''}</b><button data-act="wrep" data-id="${i}|1" aria-label="More">${ICON.plus}</button></span></div><div class="sets">${Array.from({ length: Math.max(e.s, sets.length) }, (_, n) => `<button data-act="wset" data-id="${i}|${n}" aria-pressed="${!!sets[n]}" aria-label="${esc(e.n)}, set ${n + 1}">${sets[n] ? TICK + sets[n] : e.u === 'sec' ? `Hold ${r}s` : `Set ${n + 1}`}</button>`).join('')}<button class="more" data-act="wmore" data-id="${i}" aria-label="Add a set">${ICON.plus}</button></div></div>`; }).join('')}
  <div class="btns"><button class="btn" data-act="wdone" ${got ? '' : 'disabled'}>${db.wlog[sel]?.end ? 'Save changes' : 'Finish workout'}</button><button class="btn quiet" data-act="circuit">Or a ${db.moves.length}-minute guided circuit</button></div><div id="rest" hidden></div>`;
}
function wlogNow() { const p = db.wplans.find(p => p.id === sheet.plan); if (db.wlog[sel]?.p !== p.id) db.wlog[sel] = { p: p.id, name: p.name, ex: p.ex.map(e => ({ n: e.n, u: e.u, r: e.r, sets: Array(e.s).fill(0) })), at: Date.now(), end: 0 }; const w = db.wlog[sel]; p.ex.forEach((e, i) => { w.ex[i] ||= { n: e.n, u: e.u, r: e.r, sets: Array(e.s).fill(0) }; }); return w; }
function countdown(sec, label, then) {
  const end = Date.now() + sec * 1000, el = $('#rest'); clearInterval(ticker); if (!el) return; el.hidden = false;
  const tick = () => { const r = $('#rest'); if (!r) return clearInterval(ticker); const left = Math.ceil((end - Date.now()) / 1000); if (left <= 0) { clearInterval(ticker); r.hidden = true; play.ding(); return then?.(); } r.innerHTML = `<span>${label}</span><b>${left}</b><button data-act="skiprest">Skip</button>`; };
  tick(); ticker = setInterval(tick, 200); sheet.then = then;
}
function wplanSheet(p) { open(`Edit ${esc(p.name)}`, `<form data-form="wplan">${field('Name', `name="n" required maxlength="40" value="${esc(p.name)}"`)}<fieldset><legend>Exercise, sets, amount, unit</legend><div id="exs">${p.ex.map(exRow).join('')}</div><button type="button" class="fold add" data-act="addex">${ICON.plus} Add an exercise</button></fieldset>${field('Rest between sets, in seconds', `name="rest" inputmode="numeric" value="${db.set.rest}"`)}<div class="btns"><button class="btn">Save</button><div class="two"><button type="button" class="btn quiet" data-act="wcopy">Copy as new day</button>${db.wplans.length > 1 ? '<button type="button" class="btn bad" data-act="wplandel" data-confirm="Tap again to delete">Delete this day</button>' : ''}</div></div></form>`, { wp: p.id }); }
const exRow = e => `<div class="ph exs" data-tip="${esc(e.tip)}"><input aria-label="Exercise" maxlength="60" value="${esc(e.n)}"><input aria-label="Sets" inputmode="numeric" value="${e.s}"><input aria-label="Amount" inputmode="numeric" value="${e.r}"><select aria-label="Unit"><option value="reps">reps</option><option value="sec" ${e.u === 'sec' ? 'selected' : ''}>sec</option></select><button type="button" class="icon" data-act="delrow" aria-label="Remove">${ICON.close}</button></div>`;
/* run */
const runMs = () => db.runT ? db.runT.acc + (db.runT.at ? Date.now() - db.runT.at : 0) : 0;
function runSheet() {
  const r = db.runT, on = !!r?.at, laps = r?.laps || [];
  open('Run', `<p class="clock" id="clock" role="timer">${dur(runMs())}</p><p class="soft center" id="lapt"></p><div class="laps">${laps.map((l, i) => `<span><small>Lap ${i + 1}</small><b>${dur(l - (laps[i - 1] || 0))}</b></span>`).reverse().join('')}</div><div class="btns">${!r ? '<button class="btn" data-act="rstart">Start</button>' : `<div class="two"><button class="btn" data-act="${on ? 'rpause' : 'rstart'}">${on ? 'Pause' : 'Resume'}</button><button class="btn quiet" data-act="rlap" ${on ? '' : 'disabled'}>Lap</button></div>${on ? '' : '<button class="btn quiet" data-act="rfinish">Finish and see report</button><button class="btn bad" data-act="rdrop" data-confirm="Tap again to discard this run">Discard</button>'}`}</div><p class="soft center" style="margin-top:10px">${r ? 'It keeps the right time even if you lock your phone or close the app.' : 'Tap Lap at each kilometre to get splits.'}</p>`, { run: true }, true, 'run');
  if (on) { awake(true); ticker = setInterval(() => { const c = $('#clock'); if (!c) return; c.textContent = dur(runMs()); const l = db.runT?.laps.at(-1) || 0; $('#lapt').textContent = db.runT?.laps.length ? `This lap ${dur(runMs() - l)}` : ''; }, 250); }
}
function runSave() { open('How far did you go?', `<form data-form="run"><p class="clock" style="margin:6px 0">${dur(runMs())}</p>${field('Distance, in km', 'name="km" inputmode="decimal" required value="5"')}<fieldset><legend>How did it feel?</legend><div class="seg">${MOODS.map((m, i) => `<label><input type="radio" name="feel" value="${i + 1}">${m}</label>`).join('')}</div></fieldset>${field('Note (optional)', 'name="note" maxlength="300"')}<div class="btns"><button class="btn">Save run</button></div></form>`); }
function runView(r) {
  const b = bestRun(r.km), others = db.runs.filter(x => x.id !== r.id && Math.abs(x.km - r.km) < .26 && x.d <= r.d), avg = others.length ? sum(others.map(pace)) / others.length : null, diff = avg === null ? 0 : Math.round((avg - pace(r)) / 1000), sp = r.laps.map((l, i) => l - (r.laps[i - 1] || 0)), mx = Math.max(...sp, 1);
  open('Run report', `<p class="soft">${fmt(r.d, LONG)}</p><div class="stats"><div><b>${nice(r.km)} km</b><span>distance</span></div><div><b>${dur(r.ms)}</b><span>time</span></div><div><b>${dur(pace(r))}</b><span>per km</span></div></div>
  <div class="card pad"><p><b>${b?.id === r.id && others.length ? `Your fastest ${nice(r.km)} km` : avg === null ? 'Your first run at this distance' : Math.abs(diff) < 2 ? 'Right on your average pace' : `${Math.abs(diff)} seconds per km ${diff > 0 ? 'faster' : 'slower'} than your average`}</b></p>${b && b.id !== r.id ? `<p class="soft">Best: ${dur(b.ms)} on ${fmt(b.d)}</p>` : ''}${r.feel ? `<p class="soft">Felt: ${MOODS[r.feel - 1].toLowerCase()}</p>` : ''}${r.note ? `<p class="pre">${esc(r.note)}</p>` : ''}<p class="soft">Speed: ${nice(r.km / (r.ms / 36e5))} km/h</p></div>
  ${sp.length ? `<div class="card pad">${head('Laps')}${sp.map((m, i) => `<div class="split"><span>${i + 1}</span>${bar(m / mx, 'lap' + i, m === Math.min(...sp) ? 'var(--body)' : 'var(--g2)')}<em>${dur(m)}</em></div>`).join('')}</div>` : ''}<div class="btns"><button class="btn bad" data-act="rundel" data-id="${r.id}">Delete this run</button></div>`, { r: r.id });
}
function lineChart(p, show, cap) {
  const L = 44, R2 = 330, T = 10, B = 104, ys = p.map(x => x.y), pad2 = (Math.max(...ys) - Math.min(...ys)) * .15 || 10, lo = Math.min(...ys) - pad2, hi = Math.max(...ys) + pad2, X = i => p.length > 1 ? L + i / (p.length - 1) * (R2 - L) : R2, Y = v => B - (v - lo) / (hi - lo) * (B - T), z = p.length - 1;
  return `<svg class="chart" viewBox="0 0 340 126" role="img" aria-label="${cap} The values are listed below.">${[lo + pad2, hi - pad2].map(v => `<line class="grid" x1="${L}" x2="${R2}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${show(v)}</text>`).join('')}<path class="l" d="M${p.map((x, i) => `${X(i).toFixed(1)} ${Y(x.y).toFixed(1)}`).join('L')}"/>${p.map((x, i) => `<circle class="p" r="${i === z ? 5 : 3.5}" cx="${X(i)}" cy="${Y(x.y)}"><title>${esc(fmt(x.x))}: ${esc(x.t)}</title></circle>`).join('')}<text x="${L}" y="122">${fmt(p[0].x)}</text><text x="${R2}" y="122" text-anchor="end">${fmt(p[z].x)}</text></svg><p class="soft">${cap}</p>`;
}

/* ---------- mind ---------- */
const readIn = b => b.base + sum(Object.values(db.log.read || {}).filter(v => v.b && v.b.toLowerCase() === b.n.toLowerCase()).map(v => v.n));
const face = (i, on) => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.500 ${[16.5, 15.8, 15, 14, 13.5][i]}q3.500 ${[-3.5, -1.8, 0, 2.5, 5][i]} 7 0"/></svg>`;
const moodRow = k => `<div class="moods">${MOODS.map((m, i) => `<button data-act="mood" data-id="${i + 1}" aria-pressed="${db.mood[k] === i + 1}" aria-label="${m}">${face(i)}<small>${m}</small></button>`).join('')}</div>`;
function mindPage() {
  const rd = db.books.filter(b => !b.end), fin = db.books.filter(b => b.end), L = Object.entries(db.log.read || {}).filter(([, v]) => v.t).sort((a, b) => b[0].localeCompare(a[0])), js = [...new Set([...Object.keys(db.notes), ...Object.keys(db.mood)])].sort().reverse(), md = lastDays(14).map(k => db.mood[k] || null), rs = score(item('read'));
  return `<div class="card pad">${head('How are you today?')}${moodRow(sel)}${md.filter(Boolean).length > 2 ? miniBars(lastDays(14), md, 5, 'var(--mind)', v => MOODS[v - 1]) : ''}</div>
  <div class="card pad">${head('Journal', `<button class="pill" data-act="journal">${db.notes[today] ? 'Edit today' : 'Write'}</button>`)}<p class="soft" style="margin:4px 0">${PROMPTS[gap('2027-01-01', today) % PROMPTS.length] || PROMPTS[0]}</p>${js.slice(0, 6).map(k => `<button class="nt" data-act="journal" data-id="${k}"><small>${fmt(k, SHORT)}</small><span class="pre">${esc(db.notes[k] || MOODS[db.mood[k] - 1])}</span></button>`).join('')}${js.length > 6 ? `<button class="fold" data-act="alljournal">All ${js.length} entries</button>` : ''}</div>
  <div class="card pad">${head('Books', '<button class="pill" data-act="book">Add</button>')}${rd.map(b => { const n = readIn(b); return `<div class="row"><button class="main" data-act="book" data-id="${b.id}"><span class="tx"><b>${esc(b.n)}</b><small>${b.ch ? `${Math.min(n, b.ch)} of ${b.ch} chapters` : plural(n, 'chapter')}${b.by ? ` · ${esc(b.by)}` : ''}</small>${b.ch ? bar(n / b.ch, 'bk:' + b.id, 'var(--mind)') : ''}</span></button><button class="btn quiet small" data-act="readbook" data-id="${b.id}">Log</button></div>`; }).join('') || '<p class="none">Add the book you are reading.</p>'}${fin.length ? `<p class="soft" style="margin-top:8px">Finished: ${fin.map(b => `<button class="lnk" data-act="book" data-id="${b.id}">${esc(b.n)}</button>`).join(', ')}</p>` : ''}<p class="soft">${rs.run > 1 ? `${rs.run}-day reading streak` : ''}</p></div>
  ${L.length ? `<div class="card pad">${head('What you learned')}${L.slice(0, 12).map(([k, v]) => `<div class="nt"><small>${fmt(k)}</small><span class="pre">${esc(v.t)}</span></div>`).join('')}</div>` : ''}`;
}
function bookSheet(b) { open(b ? 'Book' : 'New book', `<form data-form="book">${field('Title', `name="n" required maxlength="80" value="${esc(b?.n)}"`)}<div class="two">${field('Author (optional)', `name="by" maxlength="60" value="${esc(b?.by)}"`)}${field('Chapters in total', `name="ch" inputmode="numeric" value="${b?.ch || ''}"`)}</div>${field('Chapters read before you started logging', `name="base" inputmode="numeric" value="${b?.base || 0}"`)}<div class="btns"><button class="btn">Save</button>${b ? `<div class="two"><button type="button" class="btn quiet" data-act="bookend" data-id="${b.id}">${b.end ? 'Reading it again' : 'I finished it'}</button><button type="button" class="btn bad" data-act="bookdel" data-id="${b.id}">Delete</button></div>` : ''}</div></form>`, { bk: b?.id }); }
function journalSheet(k = today) { open(k === today ? 'Today' : fmt(k, LONG), `<form data-form="journal"><p class="soft">${PROMPTS[Math.max(0, gap('2027-01-01', k)) % PROMPTS.length]}</p><label class="field"><span>Journal</span><textarea name="t" rows="9" maxlength="10000">${esc(db.notes[k])}</textarea></label><div class="btns"><button class="btn">Save</button></div></form>`, { k }); }

/* ---------- sections ---------- */
let sec = null;
const PAGE = { prayer: prayerPage, body: bodyPage, study: studyPage, plan: planPage, mind: mindPage };
function secLine(s) {
  if (s === 'prayer') return `${prayerLog(today).filter(prayed).length} of 5 prayed today`;
  if (s === 'body') return item('water').hidden ? `${weekCount(item('workout'), today)} workouts this week` : `${litres(water(today))} of water, ${plural(weekCount(item('workout'), today), 'workout')} this week`;
  if (s === 'study') { const p = db.projects.filter(p => stageAt(p) >= 0 && p.due).sort((a, b) => a.due.localeCompare(b.due))[0]; return p ? `${esc(p.n)}: ${dueWord(p.due).toLowerCase()}` : `${weekCount(item('study'), today)} of ${weekGoal(item('study'), today)} sessions this week`; }
  if (s === 'plan') { const n = db.tasks.filter(t => !t.done).length, b = db.blocks.find(b => b.d === calendarDay() && !b.done && b.z > nowMin()); return b ? `${tt(b.a)}: ${esc(b.n)}` : n ? `${plural(n, 'to-do')} open` : 'Nothing waiting'; }
  const b = db.books.find(b => !b.end); return b ? `Reading ${esc(b.n)}` : 'Books, journal and mood';
}
function viewSections() {
  const list = Object.keys(SECTIONS).filter(s => !db.set.hide.includes(s)); if (sec && !list.includes(sec)) sec = null;
  if (sec) return `<header class="top"><button class="icon" data-act="sec" aria-label="All sections">${ICON.left}</button><h1>${SECTIONS[sec][0]}</h1></header><div class="page">${PAGE[sec]()}</div>`;
  return `<header class="top"><h1>Sections</h1><button class="icon" data-act="settings" aria-label="Settings">${ICON.gear}</button></header><div class="secs">${list.map(s => `<button class="sec" data-act="sec" data-id="${s}" data-flip="sec:${s}" style="--c:var(--${SECTIONS[s][2]})">${svg(GLYPH[SECTIONS[s][1]])}<span class="tx"><b>${SECTIONS[s][0]}</b><small>${secLine(s)}</small></span>${ICON.right}</button>`).join('')}</div>${list.length < 5 ? '<p class="soft">Some sections are hidden. Turn them on in Settings.</p>' : ''}`;
}
const tileOf = t => `<section class="w t-${t}"><div class="in">${W[t].f(false)}</div></section>`;
function quickSheet() {
  open('Add', `<div class="quick">${[['task', 'check', 'To-do', 'accent'], ['event', 'clock', 'Event', 'mind'], ['water', 'drop', 'Water', 'accent'], ['study', 'cap', 'Study', 'school'], ['run', 'bolt', 'Run', 'body'], ['workout', 'gym', 'Workout', 'body'], ['after', 'beads', 'After prayer', 'faith'], ['sleep', 'bed', 'Sleep', 'mind'], ['journal', 'pen', 'Journal', 'mind'], ['project', 'star', 'Project', 'school'], ['goal', 'flame', 'Goal', 'faith'], ['gallery', 'leaf', 'Habit', 'faith']].map(([a, i, n, c]) => `<button data-act="${a}">${chip(i, c)}<b>${n}</b></button>`).join('')}</div>`);
}

/* ---------- widgets ---------- */
Object.assign(W, {
  water: { n: 'Water', d: 'Ring towards your daily goal', z: 's', needs: 'water', f: () => { const n = water(sel), g = goalAt(item('water'), sel); return `<button class="fill mid" data-act="water"><span class="big">${ring(n / g, 'wt')}<b class="sm">${litres(n)}</b></span><span class="cap">of ${litres(g)} water</span></button><button class="mini" data-act="sip" data-id="${db.set.cups[0]}" aria-label="Add ${db.set.cups[0]} ml">${ICON.plus}</button>`; } },
  agenda: { n: 'Schedule', d: 'Your day in order, with prayers', z: 'w', f: () => { const h = timeline(sel), due = openTasks().filter(t => t.due && t.due <= sel).slice(0, 4); return head(sel === today ? 'Today\'s schedule' : 'Schedule', `<button class="pill" data-act="${stale() ? 'replan' : 'planday'}">${stale() ? 'Replan' : 'Open'}</button>`) + (h || '<p class="none">Nothing planned. Add to-dos and make a schedule.</p>') + (due.length ? `<div class="sep"></div>${due.map(taskRow).join('')}` : ''); } },
  todo: { n: 'To-do', d: 'Your next to-dos', z: 'w', f: () => head('To-do', '<button class="pill" data-act="task">Add</button>') + (openTasks().slice(0, 5).map(taskRow).join('') || '<p class="none">Nothing to do.</p>') },
  deadlines: { n: 'Deadlines', d: 'IAs, essays and projects', z: 'w', f: () => head('Deadlines', '<button class="pill" data-act="sec" data-id="study">Open</button>') + (db.projects.filter(p => stageAt(p) >= 0).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999')).slice(0, 4).map(projRow).join('') || '<p class="none">No projects yet.</p>') },
  streaks: { n: 'Streaks', d: 'Your three longest streaks right now', z: 'sw', f: () => { const a = streakList().slice(0, 3); return `<button class="fill" data-act="streakview">${head('Streaks')}<span class="stk">${a.map(x => `<span style="--c:${tint(x.i)}"><i>${svg(GLYPH.flame)}</i><b>${x.s.run}</b><small>${esc(x.i.name)}</small></span>`).join('') || '<small class="cap">Starts with your first full day</small>'}</span></button>`; } },
  month: { n: 'Month', d: 'A small calendar of this month', z: 'sw', f: () => `<button class="fill" data-act="tab" data-id="cal">${head(fmt(today, { month: 'long' }), `<em>${hijri(today).d} ${hijri(today).name}</em>`)}${miniMonth(today.slice(0, 7), true)}</button>` },
  soon: { n: 'Coming up', d: 'Events, deadlines and Islamic dates', z: 'sw', f: w => head('Coming up') + (upcoming(w ? 5 : 3).map(x => `<button class="soonr" data-act="calday2" data-id="${x.d}"><small>${gap(today, x.d) === 0 ? 'Today' : gap(today, x.d) === 1 ? 'Tomorrow' : fmt(x.d)}</small><span>${esc(x.n)}</span></button>`).join('') || '<p class="none">Nothing yet.</p>') },
  workout: { n: 'Workout', d: 'Start the next one', z: 's', needs: 'workout', f: () => { const it = item('workout'), n = weekCount(it, sel), g = weekGoal(it, sel); return `<button class="fill" data-act="workout">${head('Workout')}<span class="num">${n}<small> / ${g}</small></span>${bar(n / g, 'ww', 'var(--body)')}<span class="cap">${db.wlog[sel]?.end ? 'Done today' : 'Next: ' + esc(nextPlan().name)}</span></button>`; } },
  run: { n: 'Run', d: 'Stopwatch and your last run', z: 's', f: () => { const r = [...db.runs].sort((a, b) => b.d.localeCompare(a.d))[0]; return `<button class="fill" data-act="run">${head('Run')}<span class="num">${db.runT ? dur(runMs()) : r ? dur(r.ms) : 'Go'}</span><span class="cap">${db.runT ? 'In progress' : r ? `${nice(r.km)} km on ${fmt(r.d)}` : 'Start your first'}</span></button>`; } },
  sleep: { n: 'Sleep', d: 'Last night and your average', z: 's', f: () => { const s = slept(sel), a = lastDays(14).map(slept).filter(x => x !== null); return `<button class="fill" data-act="sleep">${head('Sleep')}<span class="num">${s === null ? '–' : mins(s)}</span><span class="cap">${s === null ? 'Tap to log, if you like' : a.length > 1 ? `Average ${mins(Math.round(sum(a) / a.length))}` : 'Last night'}</span></button>`; } },
  after: { n: 'After prayer', d: 'Start the after-prayer counter', z: 's', f: () => { const a = db.after[today] || [0, 0, 0, 0, 0]; return `<button class="fill" data-act="after">${head('After prayer')}<span class="dots" style="--c:var(--faith)">${a.map(x => `<i class="${x ? 'y' : ''}"></i>`).join('')}</span><span class="cap">${sum(a)} of 5 today</span></button>`; } },
  mood: { n: 'Mood', d: 'How the day feels', z: 'w', f: () => head('Mood') + moodRow(sel) },
  book: { n: 'Book', d: 'What you are reading', z: 's', f: () => { const b = db.books.find(b => !b.end); if (!b) return none('Add a book', 'book'); const n = readIn(b); return `<button class="fill" data-act="readbook" data-id="${b.id}">${head('Reading')}<span class="num">${n}<small>${b.ch ? ` / ${b.ch}` : ' ch'}</small></span>${b.ch ? bar(n / b.ch, 'wbk', 'var(--mind)') : ''}<span class="cap">${esc(b.n)}</span></button>`; } },
  focus: { n: 'Sunnah focus', d: 'The one you are working on', z: 's', f: () => { const f = db.focus; return f.on ? `<button class="fill" data-act="sec" data-id="prayer">${head('Sunnah focus')}<span class="dots" style="--c:var(--faith)">${PRAYERS.map((_, i) => `<i class="${f.log[today]?.[i] ? 'y' : ''}"></i>`).join('')}</span><span class="cap">${SUNNAHS[f.on - 1]}</span></button>` : none('Choose a sunnah to focus on', 'focus'); } }
});

/* ---------- actions ---------- */
const again = f => { const y = dlg.scrollTop; f(); dlg.scrollTop = y; };
const openTimer = (m, s, k, r, i, b = '') => { if (db.timer) return timerSheet(); ready(); db.timer = { at: Date.now(), m, s: s || '', day: today, k, r, i, b }; save(); timerSheet(); };
const proj = () => db.projects.find(p => p.id === sheet.p);
Object.assign(ACT, {
  sec: id => { sec = id || null; go('sections', null, sec ? 1 : -1); }, add: () => quickSheet(), peek: t => { const p = $('#peek'); if (p && !p.closest('dialog')) p.textContent = t; toast(t); },
  planview: v => { planView = v; render(); }, planday: () => { planView = 'day'; sec = 'plan'; go('sections', null, 1); }, replan: () => undoable('Schedule updated', () => { replan(); render(); }), week: weekSheet,
  addbusy: () => $('#busy').insertAdjacentHTML('beforeend', busyRow({ name: '', days: [], from: 960, to: 1020 })), delbusy: (_, b) => b.closest('.busy').remove(), bday: (_, b) => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'), delrow: (_, b) => b.parentElement.remove(),
  task: id => taskSheet(db.tasks.find(t => t.id === id)), taskdel: id => undoable('To-do deleted', () => { db.tasks = db.tasks.filter(t => t.id !== id); db.blocks = db.blocks.filter(b => b.r !== id || b.done); close(); }), tasktimer: id => { const t = db.tasks.find(t => t.id === id); openTimer(Math.min(db.set.sess, Math.max(10, t.m - t.sp)), t.s, 't', t.id, 0); },
  ttick: id => { const t = db.tasks.find(t => t.id === id), r = from; undoable(t.done ? 'To-do reopened' : 'To-do done', () => { t.done = t.done ? null : today; db.blocks = db.blocks.filter(b => b.r !== id || b.done); render(); }); if (t.done) burst(r, 10); },
  block: id => blockSheet(db.blocks.find(b => b.id === id)), blocktimer: id => { const b = db.blocks.find(b => b.id === id); openTimer(b.z - b.a, blockSubj(b), b.k, b.r, b.i, b.id); }, blockdel: id => undoable('Removed from your schedule', () => { db.blocks = db.blocks.filter(b => b.id !== id); close(); }),
  btick: id => { const b = db.blocks.find(b => b.id === id), r = from; undoable(b.done ? 'Marked as not done' : `${mins(b.z - b.a)} done`, () => { if (b.done) { b.done = false; credit(b.k, b.r, b.i, -(b.z - b.a)); const s = blockSubj(b), l = db.log.study?.[today], i = l ? l.findLastIndex(x => x.s === s && x.m === b.z - b.a) : -1; if (i >= 0) { l.splice(i, 1); if (!l.length) delete db.log.study[today]; } } else blockDone(b); redraw(); }); if (b.done) burst(r, 10, `var(--${blockColor(b)})`); },
  project: id => projectSheet(db.projects.find(p => p.id === id)), projectdel: () => { const id = sheet.p; undoable('Project deleted', () => { db.projects = db.projects.filter(p => p.id !== id); db.blocks = db.blocks.filter(b => b.r !== id || b.done); close(); }); }, addstage: () => $('#stages').insertAdjacentHTML('beforeend', stageRow({ n: '', m: 60 })),
  stage: i => { const p = proj(), s = p.st[i], r = from; undoable(s.done ? 'Step reopened' : 'Step done', () => { s.done = s.done ? null : today; db.blocks = db.blocks.filter(b => b.r !== p.id || b.i !== +i || b.done); again(() => projectSheet(p)); }); if (s.done) { burst(r, 10, 'var(--school)'); if (stageAt(p) < 0) play.chime(); } }, stagetimer: i => { const p = proj(); openTimer(db.set.sess, p.s, 'p', p.id, +i); },
  subject: id => subjectSheet(db.subjects.find(s => s.id === id)), topic: id => { const s = db.subjects.find(s => s.id === sheet.subject), t = db.topics[s.id].find(t => t.id === id); t.l = (t.l + 1) % 3; save(); again(() => subjectSheet(s)); }, topicdel: id => { const s = db.subjects.find(s => s.id === sheet.subject); undoable('Topic removed', () => { db.topics[s.id] = db.topics[s.id].filter(t => t.id !== id); again(() => subjectSheet(s)); }); },
  preset: id => { const s = db.subjects.find(s => s.id === id), hl = /\bHL\b/i.test(s.name); db.topics[id] = TOPICS.find(t => t[0].test(s.name))[1].filter(n => hl || !/ HL$/.test(n)).map(n => ({ id: uid(), n: n.replace(/ HL$/, ''), l: 0, at: null })); save(); subjectSheet(s); }, paste: pasteSheet,
  guide: () => guideSheet(), gstep: i => { i = +i; if (i >= GUIDE.length) return close(); const d = Math.sign(i - sheet.g); guideSheet(i); dlg.scrollTop = 0; move($('#gcard'), [{ opacity: 0, transform: `translateX(${d * 40}px)` }, { opacity: 1, transform: 'none' }], 240); },
  after: id => { ready(); afterSheet(id ? +id : undefined); }, aftertap: afterTap, apick: i => afterSheet(sheet.after, +i), afterdone: () => afterSave(sheet.after), afterextra: () => { db.set.after = !db.set.after; save(); afterSheet(sheet.after); },
  focus: () => open('Choose one to focus on', `<div class="card">${SUNNAHS.map((s, i) => `<button class="wrow" data-act="setfocus" data-id="${i + 1}" aria-pressed="${db.focus.on === i + 1}"><span class="tx"><b>${s}</b><small>${esc(GUIDE.find(g => g.s === i + 1).src)}</small></span><i>${db.focus.on === i + 1 ? TICK : ''}</i></button>`).join('')}</div><p class="soft" style="margin-top:10px">Each one is explained in the prayer guide, marked in gold.</p>`),
  setfocus: i => { if (db.focus.on !== +i) db.focus = { on: +i, log: {} }; save(); close(); }, focused: (i, b) => { const l = db.focus.log[today] ||= [0, 0, 0, 0, 0]; l[i] = l[i] ? 0 : 1; save(); render(); if (l[i]) burst(from, 10, 'var(--mark)'); }, qibla: qiblaSheet, compass: startCompass,
  water: waterSheet, sip: ml => { ready(); const r = from; let hitg; undoable(`${ml > 0 ? 'Added' : 'Took off'} ${Math.abs(ml)} ml`, () => { hitg = addWater(+ml); dlg.open ? waterSheet() : render(); }); if (hitg) burst(r, 22); }, sleep: sleepSheet, sleepdel: () => { delete db.sleep[sel]; save(); close(); },
  workout: () => workoutPick(), wshow: id => { sheet.plan = id; again(workoutPick); }, wedit: id => wplanSheet(db.wplans.find(p => p.id === id)), circuit: () => workoutSheet(),
  wset: x => { ready(); const [i, n] = x.split('|').map(Number), w = wlogNow(), e = w.ex[i], mark = () => { e.sets[n] = e.r; save(); again(workoutPick); play.tick(); const left = w.ex.some(e => e.sets.some(s => !s)); if (left) countdown(db.set.rest, 'Rest'); else { play.ding(); toast('All sets done'); } }; while (e.sets.length <= n) e.sets.push(0); if (e.sets[n]) { e.sets[n] = 0; save(); return again(workoutPick); } if (e.u === 'sec') countdown(e.r, `Hold: ${esc(e.n)}`, mark); else mark(); },
  skiprest: () => { const t = sheet.then; clearInterval(ticker); $('#rest').hidden = true; t?.(); }, wrep: x => { const [i, d] = x.split('|').map(Number), e = wlogNow().ex[i]; e.r = within(e.r + d * (e.u === 'sec' ? 5 : 1), 1, 600); save(); again(workoutPick); }, wmore: i => { wlogNow().ex[i].sets.push(0); save(); again(workoutPick); },
  wdone: () => { const w = wlogNow(), r = from; w.end = Date.now(); logOf('workout')[sel] = 1; save(); close(); play.chime(); burst(r, 24, 'var(--body)'); toast(`Workout done, ${sum(w.ex.map(e => e.sets.filter(Boolean).length))} sets${w.end - w.at < 72e5 ? ` in ${Math.max(1, Math.round((w.end - w.at) / 6e4))} min` : ''}`); },
  addex: () => $('#exs').insertAdjacentHTML('beforeend', exRow(ex('', 2, 10))), wcopy: () => { const p = db.wplans.find(p => p.id === sheet.wp), c = { ...structuredClone(p), id: uid(), name: `Day ${String.fromCharCode(65 + db.wplans.length)}` }; db.wplans.push(c); save(); wplanSheet(c); toast('Copied. Change what you like.'); }, wplandel: () => { db.wplans = db.wplans.filter(p => p.id !== sheet.wp); save(); close(); },
  run: () => runSheet(), rstart: () => { ready(); db.runT ||= { at: 0, acc: 0, laps: [] }; db.runT.at = Date.now(); save(); play.ding(); runSheet(); }, rpause: () => { db.runT.acc = runMs(); db.runT.at = 0; save(); runSheet(); }, rlap: () => { db.runT.laps.push(runMs()); save(); play.ding(); runSheet(); }, rfinish: runSave, rdrop: () => { db.runT = null; save(); close(); }, runview: id => runView(db.runs.find(r => r.id === id)), rundel: id => undoable('Run deleted', () => { db.runs = db.runs.filter(r => r.id !== id); close(); }),
  mood: i => { if (db.mood[sel] === +i) delete db.mood[sel]; else db.mood[sel] = +i; save(); render(); }, journal: k => journalSheet(k || today), alljournal: () => open('Journal', `<div class="card pad">${[...new Set([...Object.keys(db.notes), ...Object.keys(db.mood)])].sort().reverse().map(k => `<button class="nt" data-act="journal" data-id="${k}"><small>${fmt(k, SHORT)}</small><span class="pre">${esc(db.notes[k] || MOODS[db.mood[k] - 1])}</span></button>`).join('')}</div>`),
  book: id => bookSheet(db.books.find(b => b.id === id)), readbook: id => { db.book = db.books.find(b => b.id === id).n; readSheet(); }, bookend: id => { const b = db.books.find(b => b.id === id); b.end = b.end ? null : today; save(); close(); if (b.end) play.chime(); }, bookdel: id => undoable('Book deleted', () => { db.books = db.books.filter(b => b.id !== id); close(); }),
  streakview: () => { view = 'streaks'; go('stats'); }
});
Object.assign(FORM, {
  quicktask(f) { const n = f.n.value.trim(); if (!n) return; db.tasks.push({ id: uid(), n, s: '', m: 30, sp: 0, due: null, p: 2, done: null, at: today }); save(); render(); $('.quickadd input').focus(); },
  task(f) { const n = f.n.value.trim(), m = whole(f.m, 5, 6000); if (!n) return bad(f.n, 'Say what it is'); if (m === null) return; const o = { n, m, s: f.s.value, p: +f.p.value, due: isKey(f.due.value) ? f.due.value : null }, t = db.tasks.find(t => t.id === sheet.t); if (t) Object.assign(t, o); else db.tasks.push({ id: uid(), sp: 0, done: null, at: today, ...o }); if (db.blocks.some(b => !b.done)) replan(); const ok = save(); close(); if (ok) toast(t ? 'Saved' : 'To-do added'); },
  week(f) {
    const busy = []; for (const r of $('#busy').children) { const a = hm(r.querySelector('[name=bf]').value), z = hm(r.querySelector('[name=bt]').value), days = [...r.querySelectorAll('.dayp [aria-pressed=true]')].map(b => +b.dataset.id), name = r.querySelector('[name=bn]').value.trim(); if (days.length && a !== null && z !== null && a !== z) busy.push({ id: uid(), name: name || 'Busy', days, from: a, to: z }); }
    const w = hm(f.wake.value), b = hm(f.bed.value), lim = []; if (w === null) return bad(f.wake, 'Choose a time'); if (b === null) return bad(f.bed, 'Choose a time'); for (let i = 0; i < 7; i++) { const n = whole(f['l' + i], 0, 720); if (n === null) return; lim.push(n); }
    const s = whole(f.sess, 15, 120), k = whole(f.brk, 0, 60); if (s === null || k === null) return; Object.assign(db, { busy, wake: w, bed: b, limit: lim }); db.set.sess = s; db.set.brk = k; db.set.week = true; db.set.early = f.early.checked; replan(); const ok = save(); close(); if (ok) toast('Saved and planned');
  },
  block(f) { const b = db.blocks.find(b => b.id === sheet.b), a = hm(f.a.value), z = hm(f.z.value); if (!isKey(f.d.value)) return bad(f.d, 'Choose a day'); if (a === null || z === null || z <= a) return bad(f.z, 'The end must be after the start'); Object.assign(b, { d: f.d.value, a, z, pin: true }); save(); close(); },
  project(f) {
    const n = f.n.value.trim(), due = isKey(f.due.value) ? f.due.value : null; if (!n) return bad(f.n, 'Give it a name'); const p = sheet.p && proj();
    if (!p) { const x = { id: uid(), n, s: f.s.value, due, note: '', st: STAGES[f.type.value].map(([a, b]) => ({ n: a, m: b, sp: 0, done: null })) }; db.projects.push(x); save(); return projectSheet(x); }
    const st = [...$('#stages').children].map(r => { const [a, b] = r.querySelectorAll('input'), old = r.dataset.i === '' ? null : p.st[+r.dataset.i]; return { n: a.value.trim(), m: within(Math.round(num(b.value) || 60), 5, 6000), sp: old?.sp || 0, done: old?.done || null }; }).filter(s => s.n); if (!st.length) return toast('Keep at least one step');
    db.blocks = db.blocks.filter(b => b.r !== p.id || b.done); Object.assign(p, { n, s: f.s.value, due, note: f.note.value.trim(), st }); save(); projectSheet(p); toast('Saved');
  },
  topics(f) { const s = db.subjects.find(s => s.id === sheet.subject), l = f.n.value.split('\n').map(x => x.trim().slice(0, 80)).filter(Boolean); if (!l.length) return; (db.topics[s.id] ||= []).push(...l.map(n => ({ id: uid(), n, l: 0, at: null }))); save(); subjectSheet(s); },
  paste(f) { const snap = JSON.stringify(db), [n, sk] = pasteIn(f.t.value); save(); if (sk.length) { f.t.value = sk.join('\n'); return toast(`Added ${n}. I couldn't read the lines still here.`, n ? snap : null); } close(); toast(`Added ${n}`, snap); },
  water(f) { const a = f.n.value.trim(), t = f.t.value.trim(); if (!a && !t) return bad(f.n, 'Enter an amount'); const v = whole(a ? f.n : f.t, 0, 20000); if (v === null) return; const ml = a ? v : v - water(sel); ready(); undoable('Saved', () => { addWater(ml); waterSheet(); }); },
  sleep(f) { const b = hm(f.b.value), w = hm(f.w.value); if (b === null || w === null) return bad(f.b, 'Choose both times'); db.sleep[sel] = { b, w, q: +f.q.value || 0 }; save(); close(); toast(`${mins(slept(sel))} of sleep`); },
  wplan(f) { const p = db.wplans.find(p => p.id === sheet.wp), rest = whole(f.rest, 10, 300); if (rest === null) return; const l = [...$('#exs').children].map(r => { const [a, b, c] = r.querySelectorAll('input'); return ex(a.value.trim().slice(0, 60), within(Math.round(num(b.value) || 2), 1, 10), within(Math.round(num(c.value) || 10), 1, 600), r.querySelector('select').value, r.dataset.tip); }).filter(e => e.n); if (!l.length) return toast('Keep at least one exercise'); p.name = f.n.value.trim() || p.name; p.ex = l; db.set.rest = rest; if (db.wlog[sel]?.p === p.id && !db.wlog[sel].end) delete db.wlog[sel]; save(); sheet = { plan: p.id }; workoutPick(); },
  run(f) { const km = num(f.km.value); if (!(km > 0 && km <= 500)) return bad(f.km, 'Enter a distance, such as 5'); const r = { id: uid(), d: today, ms: Math.max(1, Math.round(runMs())), km, laps: db.runT.laps, feel: +f.feel.value || 0, note: f.note.value.trim() }; db.runs.push(r); db.runT = null; if (!item('run').hidden) logOf('run')[today] = 1; save(); play.chime(); runView(r); },
  book(f) { const n = f.n.value.trim(), ch = f.ch.value.trim() ? whole(f.ch, 0, 2000) : 0, base = f.base.value.trim() ? whole(f.base, 0, 2000) : 0; if (!n) return bad(f.n, 'Give it a title'); if (ch === null || base === null) return; const b = db.books.find(b => b.id === sheet.bk), o = { n, by: f.by.value.trim(), ch, base }; if (b) { for (const v of Object.values(db.log.read || {})) if (v.b === b.n) v.b = n; Object.assign(b, o); } else db.books.push({ id: uid(), end: null, at: today, ...o }); if (!b) db.book = n; save(); close(); },
  journal(f) { const t = f.t.value.trim(); if (t) db.notes[sheet.k] = t; else delete db.notes[sheet.k]; save(); close(); toast('Saved'); }
});
