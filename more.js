'use strict';
/* Calendar, streaks, badges, reports, settings and start-up. Loaded last. */

/* ---------- calendar ---------- */
const HIJRI = ['Muharram', 'Safar', 'Rabi I', 'Rabi II', 'Jumada I', 'Jumada II', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'];
const ISLAMIC = { '1-1': 'Islamic New Year', '1-10': 'Ashura', '9-1': 'Ramadan begins', '9-20': 'Last ten nights begin', '10-1': 'Eid al-Fitr', '12-1': 'First ten days of Dhul Hijjah', '12-9': 'Day of Arafah', '12-10': 'Eid al-Adha' };
let hijriFmt = null; try { hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch { /* very old phone */ }
const hijriCache = new Map();
function hijri(k) {
  const id = k + db.set.hijri; if (hijriCache.has(id)) return hijriCache.get(id);
  let r = { d: '', m: 0, name: '', text: '', day: '' };
  if (hijriFmt) { const p = Object.fromEntries(hijriFmt.formatToParts(toDate(add(k, db.set.hijri))).map(x => [x.type, x.value])), m = parseInt(p.month, 10), d = parseInt(p.day, 10), y = parseInt(p.year ?? p.relatedYear, 10); if (m && d) r = { d, m, y, name: HIJRI[m - 1], text: `${d} ${HIJRI[m - 1]}`, day: ISLAMIC[`${m}-${d}`] || '' }; }
  hijriCache.set(id, r); return r;
}
function happens(e, k) {
  if (k < e.d) return false; if (k === e.d) return true;
  return e.rep === 'week' ? wd(k) === wd(e.d) : e.rep === 'month' ? k.slice(8) === e.d.slice(8) : e.rep === 'year' ? k.slice(5) === e.d.slice(5) : false;
}
// Everything dated on a day, apart from the daily schedule.
function marks(k) {
  const a = [], h = hijri(k).day; if (h) a.push({ n: h, c: 'faith' }); if (db.exam === k) a.push({ n: 'Exams begin', c: 'school' });
  for (const p of db.projects) if (p.due === k && stageAt(p) >= 0) a.push({ n: `${p.n} due`, c: 'school', act: 'project', id: p.id });
  for (const e of db.events) if (happens(e, k)) a.push({ n: e.n, c: e.area, act: 'event', id: e.id, t: e.a });
  for (const t of db.tasks) if (t.due === k && !t.done) a.push({ n: t.n, c: 'accent', act: 'task', id: t.id });
  return a;
}
const weekly = m => m.act === 'event' && ['week', 'month'].includes(db.events.find(e => e.id === m.id)?.rep); // too regular to be a key date
function upcoming(n, days = 120) { const a = []; for (let i = 0; i < days && a.length < n; i++) { const k = add(today, i); for (const m of marks(k)) a.push({ ...m, d: k }); } return a.slice(0, n); }
let calMonth = null, calSel = null, calView = 'month', calHabit = '';
const shade = k => { if (k > today) return 0; if (!calHabit) return dayScore(k).part || 0; const it = item(calHabit); return it.kind === 'pray' ? prayerLog(k).filter(prayed).length / 5 : done(it, k) ? 1 : 0; };
const monthDays = m => { const out = []; for (let k = m + '-01'; k.slice(0, 7) === m; k = add(k, 1)) out.push(k); return out; };
const shiftMonth = (m, n) => { const d = toDate(m + '-01'); d.setUTCMonth(d.getUTCMonth() + n); return toKey(d).slice(0, 7); };
function miniMonth(m, numbers) {
  return `<span class="mm ${numbers ? 'num' : ''}">${'<i class="e"></i>'.repeat(dow(m + '-01'))}${monthDays(m).map(k => { const v = numbers ? 0 : shade(k), mk = marks(k).some(m => m.act !== 'task' && !weekly(m)); return `<i class="${k === today ? 'n' : ''} ${k > today && !numbers ? 'f' : ''} ${mk ? 'k' : ''}" ${v ? `style="background:color-mix(in srgb,${calHabit ? tint(item(calHabit)) : 'var(--accent)'} ${Math.round(20 + v * 80)}%,var(--g0))"` : ''}>${numbers ? +k.slice(8) : ''}</i>`; }).join('')}</span>`;
}
function viewCal() {
  calMonth ||= today.slice(0, 7); calSel ||= today; if (calHabit && (!item(calHabit) || item(calHabit).hidden)) calHabit = '';
  const y = calMonth.slice(0, 4), year = calView === 'year', first = calMonth + '-01', ds = monthDays(calMonth), hs = [...new Set([hijri(first), hijri(ds.at(-1))].map(h => h.name))].filter(Boolean).join(' and ');
  const top = `<header class="top"><h1>Calendar</h1>${calMonth === today.slice(0, 7) && calSel === today ? '' : '<button class="pill" data-act="calnow">Today</button>'}<button class="pill on" data-act="event">${ICON.plus} Event</button></header>
  <div class="seg" style="margin:0 0 8px">${[['month', 'Month'], ['year', 'Year']].map(([k, n]) => `<button data-act="calview" data-id="${k}" aria-pressed="${calView === k}">${n}</button>`).join('')}</div>
  <div class="between"><button class="icon" data-act="calmove" data-id="${year ? -12 : -1}" aria-label="Previous">${ICON.left}</button><span class="center"><b>${year ? y : fmt(first, { month: 'long', year: 'numeric' })}</b>${year ? '' : `<br><small class="soft">${hs}</small>`}</span><button class="icon" data-act="calmove" data-id="${year ? 12 : 1}" aria-label="Next">${ICON.right}</button></div>`;
  const pick = `<div class="between" style="margin:10px 0 0"><span class="soft">Shading shows</span><select class="pill" id="calhabit" aria-label="What the shading shows"><option value="">Whole day</option>${ranked().filter(isOn).map(i => `<option value="${i.id}" ${calHabit === i.id ? 'selected' : ''}>${esc(i.name)}</option>`).join('')}</select></div>`;
  if (year) return `${top}<div class="yr">${Array.from({ length: 12 }, (_, i) => `${y}-${pad(i + 1)}`).map(m => `<button data-act="calopen" data-id="${m}" data-flip="ym:${m}"><b>${fmt(m + '-01', { month: 'long' })}</b>${miniMonth(m)}</button>`).join('')}</div>${pick}<div class="card pad">${head(`Key dates in ${y}`)}${keyDates(y)}</div><p class="soft" style="margin-top:8px">Islamic dates are calculated and can be a day off from the moon sighting. You can shift them in Settings.</p>`;
  return `${top}<div class="mon">${weekDays(first).map(d => `<small>${fmt(d, { weekday: 'short' })}</small>`).join('')}${'<span></span>'.repeat(dow(first))}${ds.map(k => { const m = marks(k), h = hijri(k); return `<button class="dc ${k === today ? 'now' : ''} ${k > today ? 'fut' : ''}" data-act="calday2" data-id="${k}" aria-pressed="${k === calSel}" aria-label="${fmt(k, LONG)}${m.length ? ', ' + esc(m.map(x => x.n).join(', ')) : ''}" style="--o:${shade(k)}${calHabit ? `;--h:${tint(item(calHabit))}` : ''}"><b>${+k.slice(8)}</b><small>${h.d}</small><span>${m.slice(0, 4).map(x => `<i style="--c:var(--${x.c})"></i>`).join('')}</span></button>`; }).join('')}</div>${pick}${dayPanel(calSel)}`;
}
function keyDates(y) { const out = []; for (let k = y + '-01-01'; k.slice(0, 4) === y; k = add(k, 1)) for (const m of marks(k)) if (m.act !== 'task' && !weekly(m)) out.push(`<button class="evt" data-act="calday2" data-id="${k}"><i style="--c:var(--${m.c})"></i><span>${esc(m.n)}</span><em>${fmt(k, SHORT)}</em></button>`); return out.join('') || '<p class="none">Nothing yet.</p>'; }
function dayPanel(k) {
  const h = hijri(k), m = marks(k).filter(x => x.act !== 'event'), tl = timeline(k), s = dayScore(k);
  return `<div class="card pad" data-flip="panel">${head(fmt(k, LONG), `<em>${h.text}</em>`)}${m.map(x => x.act ? `<button class="evt" data-act="${x.act}" data-id="${x.id}"><i style="--c:var(--${x.c})"></i><span>${esc(x.n)}</span></button>` : `<div class="evt"><i style="--c:var(--${x.c})"></i><span>${esc(x.n)}</span></div>`).join('')}${tl}${!m.length && !tl ? '<p class="none">Nothing on this day.</p>' : ''}
  ${k <= today ? `<div class="between"><span class="soft">${s.need ? `${s.got} of ${s.need} habits done` : 'Not counted'}${db.notes[k] ? ' · has a journal entry' : ''}</span><button class="pill" data-act="open" data-id="${k}">Open day</button></div>` : ''}<button class="fold add" data-act="event">${ICON.plus} Add an event</button></div>`;
}
function eventSheet(e) {
  const d = e?.d || (tab === 'cal' && calSel) || today;
  open(e ? 'Edit event' : 'New event', `<form data-form="event">${field('What', `name="n" required maxlength="80" value="${esc(e?.n)}"`)}${field('Date', `name="d" type="date" required value="${d}"`)}<div class="two">${timeField('From (empty for all day)', 'a', e?.a)}${timeField('To', 'z', e?.z)}</div><div class="two">${pickOne('Repeats', 'rep', [['', 'Never'], ['week', 'Every week'], ['month', 'Every month'], ['year', 'Every year']], e?.rep || '')}${pickOne('Area', 'area', Object.entries(AREAS), e?.area || 'mind')}</div><label class="field"><span>Note (optional)</span><textarea name="note" rows="2" maxlength="1000">${esc(e?.note)}</textarea></label><p class="soft" style="margin-top:8px">Events with a time are kept free in your schedule.</p><div class="btns"><button class="btn">${e ? 'Save' : 'Add'}</button>${e ? `<button type="button" class="btn bad" data-act="eventdel" data-id="${e.id}">Delete${e.rep ? ' every repeat' : ''}</button>` : ''}</div></form>`, { e: e?.id });
}
document.addEventListener('change', e => { if (e.target.id === 'calhabit') { calHabit = e.target.value; render(); } });

/* ---------- streaks and badges ---------- */
const streakList = () => ranked().filter(isOn).map(i => ({ i, s: score(i) })).filter(x => x.s.run > 0).sort((a, b) => b.s.run * (b.s.word === 'week' ? 7 : 1) - a.s.run * (a.s.word === 'week' ? 7 : 1));
const nextMark = (n, word) => (word === 'week' ? [2, 4, 8, 12, 26, 40, 52] : [3, 7, 14, 30, 60, 100, 200, 300, 365]).find(x => x > n) || Math.ceil((n + 1) / 100) * 100;
const tracked = () => { const f = db.items.map(i => i.start).filter(Boolean).sort()[0]; const a = []; if (f) for (let k = f; k <= today; k = add(k, 1)) a.push(k); return a; };
function fullDays() { // days where everything that counted was done, and the run of them
  let n = 0, run = 0, best = 0; for (const k of tracked()) { const s = dayScore(k); if (!s.need) continue; if (s.got === s.need) { n++; run++; best = Math.max(best, run); } else if (k !== today) run = 0; } return { n, run, best };
}
const vals = id => Object.values(db.log[id] || {});
const BADGES = { // name, icon, area, what is counted, the steps, and how the count reads
  full: ['Full days', 'star', 'accent', () => fullDays().n, [1, 7, 30, 100, 250], 'full days'], salah: ['Five a day', 'mosque', 'faith', () => vals('pray').filter(l => l.every(s => prayed(s) || s === P_EXCUSED) && l.some(prayed)).length, [1, 7, 30, 100, 300], 'days with all five'],
  ontime: ['On time', 'clock', 'faith', () => vals('pray').flat().filter(s => s === P_ON).length, [5, 50, 250, 1000, 1500], 'prayers on time'], zikr: ['Remembrance', 'beads', 'faith', () => sum(vals('zikr').flat()), [500, 5000, 25000, 75000, 150000], 'zikr'],
  quran: ['Quran', 'book', 'faith', () => sum(vals('quran')), [10, 60, 200, 604, 1208], 'pages'], after: ['After prayer', 'heart', 'faith', () => sum(Object.values(db.after).flat()), [5, 35, 150, 500, 1200], 'times'],
  streak: ['Consistent', 'flame', 'body', () => Math.max(0, ...db.items.filter(i => !i.hidden && !isWeekly(i)).map(i => score(i).best)), [3, 14, 40, 100, 300], 'days in a row'], workout: ['Strong', 'gym', 'body', () => vals('workout').length, [1, 12, 40, 100, 180], 'workouts'],
  run: ['Runner', 'bolt', 'body', () => Math.round(sum(db.runs.map(r => r.km))), [5, 25, 100, 250, 500], 'km'], swim: ['Swimmer', 'wave', 'body', () => vals('swim').length, [1, 20, 60, 120, 200], 'sessions'],
  water: ['Hydrated', 'drop', 'body', () => Object.keys(db.log.water || {}).filter(k => done(item('water'), k)).length, [1, 7, 30, 100, 250], 'days at your goal'], study: ['Scholar', 'cap', 'school', () => Math.floor(sum(vals('study').flat().map(x => x.m)) / 60), [1, 20, 75, 200, 400], 'hours'],
  finish: ['Finisher', 'check', 'school', () => db.tasks.filter(t => t.done).length + db.projects.flatMap(p => p.st).filter(s => s.done).length, [1, 15, 50, 150, 300], 'things finished'], read: ['Reader', 'bulb', 'mind', () => sum(vals('read').map(v => v.n)), [1, 20, 75, 200, 365], 'chapters'], journal: ['Reflective', 'pen', 'mind', () => Object.keys(db.notes).length, [1, 10, 40, 120, 250], 'entries']
};
const tiers = () => Object.fromEntries(Object.entries(BADGES).map(([k, b]) => { const n = b[3](); return [k, { n, t: b[4].filter(x => n >= x).length }]; }));
let soonT = null;
function soon() { clearTimeout(soonT); soonT = setTimeout(celebrate, 700); } // after a change settles, see if it earned something
function celebrate() {
  const now = tiers(), had = db.badges; db.badges = Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v.t]));
  const won = had && Object.keys(now).find(k => now[k].t > (had[k] || 0));
  if (!had || Object.keys(now).some(k => now[k].t !== had[k])) try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* saved with the next change */ }
  if (!won) return; const b = BADGES[won], el = document.createElement('div'); el.className = 'won-pop'; el.setAttribute('role', 'status'); el.innerHTML = `${svg(GLYPH[b[1]])}<span><b>${b[0]}${now[won].t > 1 ? `, level ${now[won].t}` : ''}</b><small>${nice(b[4][now[won].t - 1])} ${b[5]}</small></span>`;
  (dlg.open ? dlg : document.body).append(el); play.chime(); move(el, [{ transform: 'translateY(-90px) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, 'cubic-bezier(.2,1.5,.4,1)'); if (!dlg.open) burst(el.getBoundingClientRect(), 26, '#ffd15c'); setTimeout(() => el.remove(), 3600);
}
function streakPage() {
  const f = fullDays(), t = tiers(), a = ranked().filter(isOn).map(i => ({ i, s: score(i) })).sort((a, b) => b.s.run - a.s.run), won = sum(Object.values(t).map(x => x.t));
  return `<div class="stats" style="margin-top:10px"><div><b>${f.run}</b><span>full days in a row</span></div><div><b>${f.best}</b><span>your best</span></div><div><b>${won}</b><span>badge levels earned</span></div></div>
  <div class="card pad" data-flip="sk">${head('Streaks')}${a.map(({ i, s }) => { const g = nextMark(s.run, s.word); return `<button class="cons flame" data-act="detail" data-id="${i.id}" style="--c:${tint(i)}"><i>${svg(GLYPH.flame)}</i><span class="tx"><b>${esc(i.name)}</b>${bar(s.run / g, 'sk:' + i.id, tint(i))}<small>${s.run ? `${plural(g - s.run, s.word)} to ${g}` : 'Ready to start'}${s.best > s.run ? ` · best ${s.best}` : ''}</small></span><em><b>${s.run}</b></em></button>`; }).join('')}</div>
  <div class="card pad" data-flip="bd">${head('Badges')}<div class="bdg">${Object.entries(BADGES).map(([k, b]) => { const { n, t: l } = t[k], goalN = b[4][l], prev = l ? b[4][l - 1] : 0; return `<div><span class="med ${l ? 'won' : ''}" style="--c:var(--${b[2]})">${ring(goalN ? (n - prev) / (goalN - prev) : 1, 'bd:' + k, `var(--${b[2]})`, 2.5)}${svg(GLYPH[b[1]])}</span><b>${b[0]}${l ? ` ${l}` : ''}</b><small>${goalN ? `${nice(n)} of ${nice(goalN)} ${b[5]}` : `${nice(n)} ${b[5]}`}</small></div>`; }).join('')}</div></div>
  <p class="soft" style="margin-top:10px">A missed day ends a streak but never your badges or your history. Paused days are skipped.</p>`;
}

/* ---------- report ---------- */
let repKind = 'week', repAt = null;
const range = (kind, at) => { if (kind === 'week') { const a = weekOf(at); return [a, add(a, 6)]; } const d = monthDays(at.slice(0, 7)); return [d[0], d.at(-1)]; };
function digest(a, z) {
  const ds = []; for (let k = a; k <= z && k <= today; k = add(k, 1)) ds.push(k); const days = gap(a, z) + 1, has = o => ds.filter(k => o[k] !== undefined), open = k => k === today, parts = ds.map(k => { const s = dayScore(k); return open(k) ? { ...s, need: s.got } : s; }), need = sum(parts.map(p => p.need));
  const pr = ds.filter(k => counted(item('pray'), k) && !item('pray').hidden).flatMap(k => prayerLog(k).filter(s => s !== P_EXCUSED && (s || !open(k)))), on = ranked().filter(i => ds.some(k => counted(i, k)));
  const habits = on.map(i => { const c = ds.filter(k => counted(i, k) && (!open(k) || done(i, k)) && (i.kind === 'pray' || db.mode[k] !== 'pause')); let v, t;
    if (i.kind === 'pray') { v = pr.length ? pr.filter(prayed).length / pr.length : 0; t = `${pr.filter(prayed).length} of ${pr.length}`; }
    else if (isWeekly(i)) { const n = i.kind === 'study' ? sum(ds.map(sessions)) : ds.filter(k => done(i, k)).length, g = Math.max(1, Math.round(goalAt(i, ds.at(-1)) * (days > 7 ? ds.length : 7) / 7)); v = Math.min(1, n / g); t = `${n} of ${g}`; }
    else { const n = c.filter(k => done(i, k)).length; v = c.length ? n / c.length : 0; t = `${n} of ${plural(c.length, 'day')}`; } return { i, v, t, run: score(i) }; });
  const st = ds.flatMap(k => db.log.study?.[k] || []), runs = db.runs.filter(r => r.d >= a && r.d <= z), sl = ds.map(slept).filter(x => x !== null), wt = has(db.log.water || {}), mood = ds.map(k => db.mood[k]).filter(Boolean);
  return { a, z, ds, days, parts, pct: need ? Math.round(sum(parts.map(p => p.got)) / need * 100) : null, full: ds.filter(k => dayScore(k).part === 1).length, pr: pr.length, prayed: pr.filter(prayed).length, ontime: pr.filter(s => s === P_ON).length, habits,
    areas: Object.entries(AREAS).map(([k, n]) => { const g = habits.filter(h => h.i.area === k); return { k, n, v: g.length ? sum(g.map(h => h.v)) / g.length : null }; }),
    study: sum(st.map(x => x.m)), subj: db.subjects.map(s => [s.name, sum(st.filter(x => x.s === s.id).map(x => x.m))]).filter(x => x[1]).sort((x, y) => y[1] - x[1]), runs, km: sum(runs.map(r => r.km)), sleep: sl.length ? Math.round(sum(sl) / sl.length) : null, nights: sl.length, water: wt.length ? sum(wt.map(water)) / wt.length : null,
    zikr: sum(ds.flatMap(k => db.log.zikr?.[k] || [])), pages: sum(ds.map(k => db.log.quran?.[k] || 0)), work: ds.filter(k => db.log.workout?.[k]).length, swim: ds.filter(k => db.log.swim?.[k]).length, chap: sum(ds.map(k => db.log.read?.[k]?.n || 0)), tasks: db.tasks.filter(t => t.done && t.done >= a && t.done <= z).length + db.projects.flatMap(p => p.st).filter(s => s.done && s.done >= a && s.done <= z).length, mood: mood.length ? sum(mood) / mood.length : null };
}
const INKS = { ink: '#141c2c', soft: '#5b667c', line: '#e0e5ef', navy: '#14284f', accent: '#1f3f7a', gold: '#ffd15c', faith: '#0b7a5e', body: '#c2560c', mind: '#6a4fc9', school: '#c0388a' };
function drawReport() {
  const kind = repKind, [a, z] = range(kind, repAt), d = digest(a, z), [pa, pe] = range(kind, add(a, -1)), pz = z > today ? add(pa, Math.min(d.ds.length - 1, gap(pa, pe))) : pe, prev = digest(pa, pz), than = z > today ? `than this far last ${kind}` : `than the ${kind} before`, c = document.createElement('canvas'), Wd = 1240, H = 1754, M = 76; c.width = Wd; c.height = H; const x = c.getContext('2d');
  const T = (s, px, py, size = 26, color = INKS.ink, weight = 500, align = 'left', max = 0) => { x.font = `${weight} ${size}px ui-rounded, "SF Pro Rounded", system-ui, -apple-system, sans-serif`; x.fillStyle = color; x.textAlign = align; s = String(s); if (max && x.measureText(s).width > max) { while (s.length > 1 && x.measureText(s + '…').width > max) s = s.slice(0, -1); s += '…'; } x.fillText(s, px, py); return x.measureText(s).width; };
  const box = (px, py, w, h, color, r = 14) => { x.fillStyle = color; x.beginPath(); x.roundRect(px, py, Math.max(w, 0), h, Math.min(r, h / 2, Math.max(w, 0) / 2)); x.fill(); }, arc = (px, py, r, v, color, w) => { x.beginPath(); x.lineWidth = w; x.lineCap = 'round'; x.strokeStyle = color; x.arc(px, py, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v); x.stroke(); };
  const section = (t, px, py) => T(t, px, py, 30, INKS.navy, 750), delta = (n, p, s = '') => { const q = Math.round(n - p); return !q ? 'Same as before' : `${s ? Math.abs(q) + s : mins(Math.abs(q))} ${q > 0 ? 'more' : 'less'}`; }, was = prev.pct !== null;
  x.fillStyle = '#fff'; x.fillRect(0, 0, Wd, H);
  // heading
  x.fillStyle = INKS.navy; x.fillRect(0, 0, Wd, 262); x.save(); x.translate(M - 14, 44); x.scale(.62, .62); x.lineCap = x.lineJoin = 'round'; for (const [p, s, w, f] of LOGO) { const q = new Path2D(p); x.strokeStyle = s; x.lineWidth = w; x.stroke(q); if (f) { x.fillStyle = f; x.fill(q); } } x.restore();
  T('Mizan', M + 62, 90, 34, '#fff', 750); T(kind === 'week' ? 'Weekly report' : 'Monthly report', M, 166, 54, '#fff', 800); T(kind === 'week' ? `${fmt(a)} to ${fmt(z, { day: 'numeric', month: 'long', year: 'numeric' })}` : fmt(a, { month: 'long', year: 'numeric' }), M, 212, 28, '#c9d4ec', 500);
  arc(Wd - 176, 131, 82, 1, '#ffffff2e', 20); if (d.pct) arc(Wd - 176, 131, 82, d.pct / 100, INKS.gold, 20); T(d.pct === null ? '–' : d.pct + '%', Wd - 176, 144, 48, '#fff', 800, 'center'); T('of your targets', Wd - 296, 122, 24, '#c9d4ec', 500, 'right'); T(was && d.pct !== null ? `${delta(d.pct, prev.pct, ' points')}${Math.round(d.pct - prev.pct) ? ' ' + than : ''}` : 'so far', Wd - 296, 154, 24, was ? INKS.gold : '#c9d4ec', 600, 'right');
  // headline numbers
  const best = [...d.habits].sort((p, q) => q.run.run - p.run.run)[0], cells = [[d.pr ? `${d.prayed}/${d.pr}` : '–', 'prayers', d.pr ? `${Math.round(d.ontime / d.pr * 100)}% on time` : ''], [d.full, d.full === 1 ? 'full day' : 'full days', `of ${d.ds.length}`], [mins(d.study), 'studied', was ? delta(d.study, prev.study) + (d.study === prev.study ? '' : ` than last ${kind}`) : ''], [best?.run.run || 0, `${best?.run.word || 'day'} streak`, best?.run.run ? best.i.name : 'starts with a full day']], cw = (Wd - M * 2 - 54) / 4;
  cells.forEach(([n, l, s], i) => { const px = M + i * (cw + 18); box(px, 296, cw, 150, '#f1f3f8', 20); T(n, px + 22, 352, 44, INKS.ink, 800, 'left', cw - 40); T(l, px + 22, 386, 25, INKS.ink, 600); T(s, px + 22, 420, 22, INKS.soft, 500, 'left', cw - 40); });
  // balance and day by day
  const mid = Wd / 2 + 24, half = Wd / 2 - M - 24; section('Balance', M, 510); d.areas.forEach((s, i) => { const y = 556 + i * 50; T(s.n, M, y, 25, INKS.ink, 600); box(M + 104, y - 17, half - 194, 18, INKS.line, 9); if (s.v) box(M + 104, y - 17, Math.max(18, (half - 194) * s.v), 18, INKS[s.k], 9); T(s.v === null ? '–' : Math.round(s.v * 100) + '%', M + half, y, 25, INKS.ink, 650, 'right'); });
  section('Day by day', mid, 510); const all = Array.from({ length: d.days }, (_, i) => add(a, i)), bw = half / all.length; x.strokeStyle = INKS.line; x.lineWidth = 2; x.beginPath(); x.moveTo(mid, 690); x.lineTo(mid + half, 690); x.stroke();
  all.forEach((k, i) => { const p = k <= today ? dayScore(k).part : null, w = Math.min(44, bw - 4), px = mid + i * bw + (bw - w) / 2; if (p) { const h = Math.max(6, p * 150); x.fillStyle = p === 1 ? INKS.accent : '#8fa3c9'; x.beginPath(); x.roundRect(px, 690 - h, w, h, [6, 6, 0, 0]); x.fill(); } if (kind === 'week') T(fmt(k, { weekday: 'short' }), px + w / 2, 716, 21, INKS.soft, 500, 'center'); else if (i % 5 === 0 || i === all.length - 1 && i % 5 > 2) T(+k.slice(8), px + w / 2, 716, 20, INKS.soft, 500, 'center'); });
  T('Dark bars are full days', mid + half, 510, 21, INKS.soft, 500, 'right');
  // habits
  section('Habits', M, 786); const hs = d.habits.slice(0, 14), rows = Math.ceil(hs.length / 2) || 1; hs.forEach((h, i) => { const px = i < rows ? M : mid, y = 830 + (i % rows) * 58; T(h.i.name, px, y, 25, INKS.ink, 600, 'left', half - 150); T(h.t, px + half, y, 22, INKS.soft, 500, 'right'); box(px, y + 11, half, 10, INKS.line, 5); if (h.v) box(px, y + 11, Math.max(10, half * h.v), 10, INKS[h.i.area], 5); });
  // totals
  let y = 830 + rows * 58 + 30; section('In numbers', M, y); const per = kind === 'week' ? 'week' : 'month', fast = [...d.runs].sort((p, q) => pace(p) - pace(q))[0];
  const nums = [[nice(d.zikr), 'zikr', d.zikr, 'faith'], [d.pages, 'Quran pages', d.pages, 'faith'], [d.water === null ? 0 : litres(Math.round(d.water / 10) * 10), 'water on logged days', d.water, 'body'], [d.work, d.work === 1 ? 'workout' : 'workouts', d.work, 'body'], [d.swim, d.swim === 1 ? 'swim' : 'swims', d.swim, 'body'], [nice(d.km) + ' km', fast ? `run, best ${dur(pace(fast))} per km` : 'run', d.km, 'body'], [d.sleep === null ? 0 : mins(d.sleep), `sleep, ${plural(d.nights, 'night')} logged`, d.sleep, 'mind'], [d.chap, 'chapters read', d.chap, 'mind'], [d.mood ? MOODS[Math.round(d.mood) - 1] : 0, 'usual mood', d.mood, 'mind'], [d.tasks, 'to-dos and steps finished', d.tasks, 'school']].filter(n => n[2]).slice(0, 9);
  if (!nums.length) T(`Nothing logged this ${per} yet.`, M, y + 46, 25, INKS.soft); const nw = (Wd - M * 2) / 3; nums.forEach(([n, l, , k], i) => { const px = M + i % 3 * nw, py = y + 50 + Math.floor(i / 3) * 78; box(px, py - 30, 6, 56, INKS[k], 3); T(n, px + 20, py - 2, 30, INKS.ink, 750); T(l, px + 20, py + 25, 21, INKS.soft, 500, 'left', nw - 40); }); y += 50 + Math.max(1, Math.ceil(nums.length / 3)) * 78;
  // what next
  const weak = [...d.habits].filter(h => h.i.level < 3).sort((p, q) => p.v - q.v)[0], top = [...d.habits].sort((p, q) => q.v - p.v || p.i.level - q.i.level)[0], lines = []; if (top?.v) lines.push(`Strongest: ${top.i.name}, ${top.t}.`); if (weak && weak.v < .8 && weak !== top) lines.push(`Give a little more to: ${weak.i.name}, ${weak.t}.`); if (d.subj.length) lines.push(`Study time: ${d.subj.slice(0, 2).map(([n, m]) => `${n} ${mins(m)}`).join(', ')}.`);
  const room = Math.max(0, Math.floor((H - 66 - y - 52) / 38)), due = upcoming(Math.max(0, Math.min(4, room)), 45); y += 22;
  if (room > 0 && lines.length) { section('Looking back', M, y); lines.slice(0, room).forEach((l, i) => wrap(l, M, y + 42 + i * 38, half)); } if (room > 0 && due.length) { section('Coming up', mid, y); due.forEach((u, i) => { T(fmt(u.d), mid, y + 42 + i * 38, 23, INKS.soft, 600); T(u.n, mid + 104, y + 42 + i * 38, 23, INKS.ink, 500, 'left', half - 104); }); }
  function wrap(s, px, py, w) { T(s, px, py, 23, INKS.ink, 500, 'left', w); }
  T(`Made ${fmt(today, { day: 'numeric', month: 'long', year: 'numeric' })}${z > today ? `, before the ${per} ended` : ''}`, M, H - 36, 20, INKS.soft); return c;
}
const LOGO = [['M14 50A36 36 0 1186 50A36 36 0 1114 50', '#ffffff33', 6.5], ['M50 14A36 36 0 1114.3 55', '#fff', 6.5], ['M50 32V66M42 67H58', '#fff', 5], ['M33 40Q50 33 67 40', '#fff', 5], ['M33 40v9M67 40v9', '#fff', 3], ['M25.5 50a7.5 7.5 0 0015 0z', '#ffd15c', 2, '#ffd15c'], ['M59.5 50a7.5 7.5 0 0015 0z', '#ffd15c', 2, '#ffd15c']];
const bytes = url => Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0));
function pdf(jpg, w, h) { // one A4 page holding the picture
  const enc = new TextEncoder(), parts = [], at = []; let n = 0; const put = b => { b = typeof b === 'string' ? enc.encode(b) : b; parts.push(b); n += b.length; }, obj = (i, s) => { at[i] = n; put(`${i} 0 obj\n${s}\nendobj\n`); }, draw = 'q 595 0 0 842 0 0 cm /I Do Q';
  put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>'); obj(4, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
  at[5] = n; put(`5 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`); put(jpg); put('\nendstream\nendobj\n');
  const x = n; put(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(i => String(at[i]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return parts;
}
async function share(file) { // false only if it failed or was cancelled
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } return true;
  } catch (e) { if (e.name !== 'AbortError') toast('That could not be saved. Try again.'); return false; }
}
function reportSheet() {
  repAt ||= today; const c = drawReport(), [a, z] = range(repKind, repAt);
  open('Report', `<div class="seg">${[['week', 'Weekly'], ['month', 'Monthly']].map(([k, n]) => `<button data-act="repkind" data-id="${k}" aria-pressed="${repKind === k}">${n}</button>`).join('')}</div><div class="between"><button class="icon" data-act="repmove" data-id="-1" aria-label="Previous">${ICON.left}</button><b>${repKind === 'week' ? `${fmt(a)} to ${fmt(z)}` : fmt(a, { month: 'long', year: 'numeric' })}</b><button class="icon" data-act="repmove" data-id="1" aria-label="Next" ${z >= today ? 'disabled' : ''}>${ICON.right}</button></div>
  <div class="btns two" style="margin-top:4px"><button class="btn" data-act="reppdf">Save PDF</button><button class="btn quiet" data-act="reppng">Save image</button></div><img class="rep" alt="Your ${repKind}ly report" src="${c.toDataURL('image/jpeg', .9)}">`, { c }, true);
}
const repName = ext => `mizan-${repKind}-${range(repKind, repAt)[0]}.${ext}`;

/* ---------- settings ---------- */
const darkNow = matchMedia('(prefers-color-scheme: dark)');
function look() { // applies theme, colour, text size and motion
  const r = document.documentElement, s = db.set, dark = s.theme === 'dark' || (s.theme === 'auto' && darkNow.matches);
  r.dataset.theme = dark ? 'dark' : 'light'; r.dataset.accent = s.accent; r.dataset.size = s.size; r.toggleAttribute('data-calm', !s.motion); hijriCache.clear(); $('meta[name=theme-color]').content = dark ? '#0e131d' : '#f1f3f8';
}
darkNow.addEventListener('change', look);
const swRow = (k, n, d, on, act = 'toggleset') => `<div class="srow"><span class="tx"><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span><button class="sw" role="switch" data-act="${act}" data-id="${k}" aria-checked="${on}" aria-label="${n}"><i></i></button></div>`;
const goRow = (act, n, d = '') => `<button class="srow" data-act="${act}"><span class="tx"><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span>${ICON.right}</button>`;
const segRow = (k, n, opts, cur) => `<span class="lb">${n}</span><div class="seg">${opts.map(([v, t]) => `<button data-act="setting" data-id="${k}|${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
function settings() {
  const s = db.set, y = sheet?.settings ? dlg.scrollTop : 0;
  open('Settings', `<div class="set"><h2 style="margin-top:0">Look</h2><div class="card">${segRow('theme', 'Theme', [['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']], s.theme)}<span class="lb">Colour</span><div class="swt">${Object.entries({ navy: '#1f3f7a', teal: '#0b6470', green: '#0b6e55', plum: '#6b2f7d', clay: '#94401f' }).map(([k, c]) => `<button style="--c:${c}" data-act="setting" data-id="accent|${k}" aria-pressed="${s.accent === k}" aria-label="${ACCENTS[k]}">${s.accent === k ? TICK : ''}</button>`).join('')}</div>${segRow('size', 'Text size', [[0, 'Small'], [1, 'Normal'], [2, 'Large']], s.size)}${swRow('motion', 'Motion', 'Slides, rings and sparks', s.motion)}</div>
  <h2>Sounds</h2><div class="card">${swRow('tick', 'Tick on each count', '', s.tick)}${swRow('ding', 'Ding when moving on', 'Next phrase, rest over, lap', s.ding)}${swRow('chime', 'Chime when all done', 'Counters, timers, goals, badges', s.chime)}${swRow('loud', 'Play in silent mode', 'May pause music playing in another app', s.loud)}${goRow('testsound', 'Test the sounds')}</div>
  <h2>Layout</h2><div class="card">${goRow('layout', 'Edit Home Screen widgets')}${Object.entries(SECTIONS).map(([k, v]) => swRow(k, `${v[0]} section`, '', !s.hide.includes(k), 'togglesec')).join('')}</div>
  <h2>Setup</h2><div class="card">${goRow('setup', 'City, subjects, exam date', db.place ? esc(db.place.name) : 'Not set yet')}${goRow('week', 'My week', 'School, swimming, study limits')}${goRow('adjs', 'Prayer times and Hijri date', 'Move them by a few minutes or a day')}${goRow('paste', 'Add a lot by pasting', 'Subjects, projects, to-dos')}</div>
  <h2>Your data</h2><p class="soft" style="margin-bottom:8px">Everything stays on this phone. Deleting the app deletes it, so save a backup file now and then.</p><div class="card">${goRow('backup', 'Save a backup file', `Last: ${db.backup ? fmt(db.backup, { day: 'numeric', month: 'long' }) : 'never'}`)}${goRow('restore', 'Restore from a backup file')}${goRow('copies', 'Daily safety copies', 'Kept automatically for the last 5 days')}${goRow('report', 'Weekly or monthly report')}</div><input type="file" id="file" accept=".json,application/json" hidden>
  <p class="soft" style="margin-top:16px">A day runs from Fajr to Fajr, so Isha or qiyam after midnight counts for the evening before. Offline: <span id="off">checking</span>. Mizan, version 4.</p></div>`, { settings: true });
  dlg.scrollTop = y; const say = t => { const o = $('#off'); if (o) o.textContent = t; };
  if (!('serviceWorker' in navigator)) say('not supported in this browser'); else navigator.serviceWorker.getRegistration().then(r => say(r?.active ? 'ready' : 'not ready yet, stay online for a moment'));
}
function adjSheet() {
  const t = times(today), step = (act, id, v, lab) => `<button class="icon" data-act="${act}" data-id="${id}-1" aria-label="${lab} earlier">${svg('<path d="M6 12h12"/>')}</button><span class="value" style="min-width:3.6em;text-align:center">${v}</span><button class="icon" data-act="${act}" data-id="${id}1" aria-label="${lab} later">${ICON.plus}</button>`;
  open('Prayer times and Hijri date', `${t ? `<p class="soft">Egyptian General Authority of Survey method for ${esc(db.place.name)}. Usually within 2 minutes. If your mosque differs, adjust it here.</p><div class="card" style="margin-top:10px">${PRAYERS.map((p, i) => `<div class="rowp"><span style="flex:1"><strong>${p}</strong> <span class="soft">${clock(t.p[i])}</span></span>${step('adj', i + '|', `${db.adj[i] > 0 ? '+' : ''}${db.adj[i]} min`, p)}</div>`).join('')}</div>` : '<button class="btn" data-act="setup">Choose your city first</button>'}
  <h2>Hijri date</h2><div class="card"><div class="rowp"><span style="flex:1"><strong>${hijri(today).text || 'Not available on this phone'}</strong></span>${step('hij', '', `${db.set.hijri > 0 ? '+' : ''}${plural(db.set.hijri, 'day')}`, 'Hijri date')}</div></div><p class="soft" style="margin-top:8px">Based on the Umm al-Qura calendar. Move it a day if Egypt announces a different start to the month.</p>`);
}
/* daily safety copies */
const copies = () => Object.keys(localStorage).filter(k => k.startsWith(KEY + '-day-')).sort();
function keepCopy() {
  try { const raw = localStorage.getItem(KEY), k = `${KEY}-day-${today}`; if (!raw || localStorage.getItem(k)) return; const old = copies(); old.slice(0, Math.max(0, old.length - 4)).forEach(x => localStorage.removeItem(x)); localStorage.setItem(k, raw); } catch { /* no room, the real data matters more */ }
}
function copySheet() {
  const extra = [['-before-mizan', 'Before the Mizan update'], ['-before-v2', 'Before version 2'], ['-unreadable', 'A file that could not be read']].filter(([k]) => localStorage.getItem(KEY + k)), l = copies().reverse();
  open('Safety copies', `<p class="soft">Taken when you first open the app each day. They live on this phone only, so they protect against mistakes, not a lost phone.</p><div class="card" style="margin-top:12px">${[...l.map(k => [k, `Start of ${fmt(k.slice(-10), LONG)}`]), ...extra.map(([k, n]) => [KEY + k, n])].map(([k, n]) => `<button class="srow" data-act="opencopy" data-id="${k}"><span class="tx"><b>${n}</b></span>${ICON.right}</button>`).join('') || '<p class="none" style="padding:12px">The first one is made tomorrow.</p>'}</div>`);
}

/* ---------- actions ---------- */
Object.assign(ACT, {
  calview: v => { calView = v; render(); }, calmove: n => { calMonth = shiftMonth(calMonth, +n); if (calView === 'month') calSel = calMonth === today.slice(0, 7) ? today : calMonth + '-01'; render(Math.sign(n)); }, calnow: () => { calMonth = today.slice(0, 7); calSel = today; calView = 'month'; render(); }, calopen: m => { calMonth = m; calView = 'month'; calSel = m === today.slice(0, 7) ? today : m + '-01'; render(); },
  calday2: k => { const here = tab === 'cal' && calView === 'month' && !dlg.open; calSel = k; calMonth = k.slice(0, 7); calView = 'month'; here ? render() : go('cal'); }, event: id => eventSheet(db.events.find(e => e.id === id)), eventdel: id => undoable('Event deleted', () => { db.events = db.events.filter(e => e.id !== id); close(); }),
  report: () => { repAt = today; reportSheet(); }, repkind: k => { repKind = k; repAt = today; reportSheet(); }, repmove: n => { const [a, z] = range(repKind, repAt); repAt = +n < 0 ? add(a, -1) : add(z, 1); if (repAt > today) repAt = today; reportSheet(); },
  reppng: () => share(new File([bytes(sheet.c.toDataURL('image/png'))], repName('png'), { type: 'image/png' })), reppdf: () => share(new File(pdf(bytes(sheet.c.toDataURL('image/jpeg', .92)), sheet.c.width, sheet.c.height), repName('pdf'), { type: 'application/pdf' })),
  setting: x => { const [k, v] = x.split('|'); db.set[k] = k === 'size' ? +v : v; look(); save(); settings(); }, toggleset: k => { db.set[k] = !db.set[k]; look(); save(); settings(); }, togglesec: k => { const h = db.set.hide; db.set.hide = h.includes(k) ? h.filter(x => x !== k) : [...h, k]; save(); settings(); },
  testsound: () => { play.tick(); setTimeout(play.ding, 500); setTimeout(play.chime, 1500); toast('Tick, ding, chime'); }, layout: () => { tab = 'home'; sel = today; editing = true; close(); scrollTo(0, 0); },
  adjs: adjSheet, hij: n => { db.set.hijri = within(db.set.hijri + +n, -2, 2); hijriCache.clear(); save(); again(adjSheet); }, copies: copySheet,
  opencopy: k => { let d = null; try { d = clean(JSON.parse(localStorage.getItem(k))); } catch { /* reported below */ } if (!d) return toast('That copy can\'t be read.'); open('Go back to this copy?', '<p>This replaces everything in the app now. Save a backup file first if you are unsure.</p><div class="btns"><button class="btn" data-act="dorestore">Go back to it</button><button class="btn quiet" data-act="close">Cancel</button></div>', { d }); }
});
FORM.event = f => {
  const n = f.n.value.trim(), a = hm(f.a.value), z = hm(f.z.value); if (!n) return bad(f.n, 'Say what it is'); if (!isKey(f.d.value)) return bad(f.d, 'Choose a date'); if (z !== null && (a === null || z <= a)) return bad(f.z, 'The end must be after the start');
  const o = { n, d: f.d.value, a, z, rep: f.rep.value, area: f.area.value, note: f.note.value.trim() }, e = db.events.find(e => e.id === sheet.e); if (e) Object.assign(e, o); else db.events.push({ id: uid(), ...o }); if (a !== null && db.blocks.some(b => !b.done)) replan(); calSel = o.d; calMonth = o.d.slice(0, 7); save(); close(); toast(e ? 'Saved' : 'Event added');
};

/* ---------- start ---------- */
if ('serviceWorker' in navigator) {
  const had = navigator.serviceWorker.controller, t0 = Date.now(); navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !dlg.open && Date.now() - t0 < 8000) location.reload(); }); // a new version arrived just as the app opened
}
navigator.storage?.persist?.().catch(() => {});
db = load(); look(); today = sel = wk = appDay(); keepCopy(); render(); soon();
