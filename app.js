'use strict';
/* ---------- dates: plain "YYYY-MM-DD" strings, so time zones and clock changes can't shift a day ---------- */
const pad = n => String(n).padStart(2, '0');
const toDate = k => new Date(k + 'T12:00:00Z');
const toKey = d => d.toISOString().slice(0, 10);
const add = (k, n) => { const d = toDate(k); d.setUTCDate(d.getUTCDate() + n); return toKey(d); };
const now = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dow = k => (toDate(k).getUTCDay() + 6) % 7; // Monday = 0
const monday = k => add(k, -dow(k));
const gap = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const fmt = (k, o = { day: 'numeric', month: 'short' }) => toDate(k).toLocaleDateString(undefined, { ...o, timeZone: 'UTC' });
const isKey = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && !isNaN(toDate(k)) && toKey(toDate(k)) === k;

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = s => { const t = String(s ?? '').trim().replace(',', '.'); const n = Number(t); return t !== '' && Number.isFinite(n) ? n : null; };
const nice = n => (Math.round(n * 100) / 100).toLocaleString();
const unit = (n, u) => nice(n) + (u ? ' ' + esc(u) : '');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICON = {
  today: svg('<path d="M4 12.5l5 5L20 6.5"/>'), progress: svg('<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>'),
  goals: svg('<path d="M5 21V4h13l-3 4 3 4H5"/>'), notes: svg('<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>'),
  gear: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'),
  left: svg('<path d="M15 5l-7 7 7 7"/>'), right: svg('<path d="M9 5l7 7-7 7"/>'), close: svg('<path d="M6 6l12 12M18 6L6 18"/>')
};
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l5 5L19.5 7"/></svg>';
const PLUS = '<svg class="plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';

/* ---------- storage ---------- */
const KEY = 'tally-tracker-v1';
const blank = () => ({ v: 1, created: now(), backup: null, items: [], log: {}, goals: [], notes: {} });

// Rebuilds data field by field, so a damaged or edited backup can't break the app. Returns null if it isn't ours.
function clean(d) {
  if (!d || typeof d !== 'object' || d.v !== 1 || !Array.isArray(d.items)) return null;
  const out = blank(), str = (s, n) => String(s ?? '').slice(0, n), ids = new Set();
  const id = x => { x = typeof x === 'string' && /^[\w-]{1,40}$/.test(x) && !ids.has(x) && !(x in {}) ? x : uid(); ids.add(x); return x; };
  if (isKey(d.created)) out.created = d.created;
  if (isKey(d.backup)) out.backup = d.backup;
  for (const i of d.items) {
    if (!i || !['daily', 'weekly', 'number'].includes(i.type)) continue;
    const it = { id: id(i.id), type: i.type, name: str(i.name, 60) || 'Untitled', start: isKey(i.start) ? i.start : out.created, archived: isKey(i.archived) ? i.archived : null };
    if (it.type === 'weekly') it.per = Math.min(7, Math.max(1, Math.round(Number(i.per)) || 3));
    if (it.type === 'number') { it.unit = str(i.unit, 12); it.target = num(i.target); it.aim = i.aim === 'most' ? 'most' : 'least'; }
    out.items.push(it);
    const log = out.log[it.id] = {};
    for (const [k, v] of Object.entries((d.log && d.log[i.id]) || {})) {
      if (!isKey(k)) continue;
      if (it.type === 'number') { if (num(v) !== null) log[k] = num(v); } else if (v) log[k] = 1;
    }
  }
  for (const g of Array.isArray(d.goals) ? d.goals : []) {
    if (!g) continue;
    const target = num(g.target);
    out.goals.push({ id: id(g.id), name: str(g.name, 80) || 'Untitled', target: target > 0 ? target : null, unit: str(g.unit, 12), value: num(g.value) ?? 0 });
  }
  for (const [k, v] of Object.entries(d.notes || {})) if (isKey(k) && typeof v === 'string' && v.trim()) out.notes[k] = v.slice(0, 10000);
  return out;
}
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const d = clean(JSON.parse(raw));
    if (d) return d;
  } catch { /* handled below */ }
  if (raw) try { localStorage.setItem(KEY + '-unreadable', raw); } catch { /* storage full */ }
  return blank();
}
let db = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
  catch { toast('Could not save. Your phone may be out of storage.'); return false; }
}

/* ---------- scoring ---------- */
const active = (it, k) => it.start <= k && (!it.archived || k < it.archived);
const has = (it, k) => db.log[it.id]?.[k] !== undefined;
const weekCount = (it, k) => { const m = monday(k); let n = 0; for (let i = 0; i < 7; i++) { const d = add(m, i); if (d >= it.start && has(it, d)) n++; } return n; };

// Daily: one score per day. Weekly: one per week, with partial credit (2 of 3 = 67%).
// Today, the current week and a partial first week only count once they succeed.
function score(it) {
  const end = it.archived ? add(it.archived, -1) : today, s = [], weekly = it.type === 'weekly';
  if (it.start <= end) {
    if (weekly) for (let m = monday(it.start); m <= end; m = add(m, 7)) {
      const v = Math.min(1, weekCount(it, m) / it.per);
      if (v === 1 || (m >= it.start && add(m, 6) < today && add(m, 6) <= end)) s.push(v);
    } else for (let k = it.start; k <= end; k = add(k, 1)) {
      if (has(it, k)) s.push(1); else if (k !== today) s.push(0);
    }
  }
  let run = 0, best = 0;
  for (const v of s) { run = v === 1 ? run + 1 : 0; best = Math.max(best, run); }
  const N = weekly ? 4 : 30, w = s.slice(-N), word = weekly ? 'week' : 'day';
  return { pct: w.length ? Math.round(w.reduce((a, b) => a + b, 0) / w.length * 100) : null, span: s.length >= N ? `last ${N} ${word}s` : 'so far', run, best, word };
}
// Whole-day score: every daily habit is expected; weekly habits and numbers only add credit.
function dayScore(k) {
  let done = 0, missed = 0;
  for (const it of db.items) if (active(it, k)) { if (has(it, k)) done++; else if (it.type === 'daily') missed++; }
  return { done, missed, part: done + missed ? done / (done + missed) : null };
}
const hit = (it, v) => it.target === null || (it.aim === 'most' ? v <= it.target : v >= it.target);

/* ---------- screens ---------- */
let today = now(), tab = 'today', sel = today, cell = null, sheet = null;
const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

function tallyMarks(done, per) {
  const n = Math.max(done, per); let x = 4, h = '';
  for (let i = 0; i < n; i++) {
    const c = i < done ? 'on' : 'off';
    if (i % 5 === 4) { h += `<path class="${c}" d="M${x - 36} 23L${x - 2} 7"/>`; x += 6; }
    else { h += `<path class="${c}" d="M${x} 4V26"/>`; x += 8; }
  }
  return `<svg class="tally" viewBox="0 0 ${x} 30" width="${x}" aria-hidden="true">${h}</svg>`;
}
const check = (on, act, id, label, icon = TICK) => `<button class="check" data-act="${act}" data-id="${id}" aria-pressed="${on}" aria-label="${label}"><span>${on ? TICK : icon}</span></button>`;

function itemRow(it) {
  const on = has(it, sel), name = esc(it.name); let sub, right = '';
  if (it.type === 'number') {
    const v = db.log[it.id]?.[sel];
    if (on) right = `<span class="value">${unit(v, it.unit)}</span>`;
    const last = Object.keys(db.log[it.id] || {}).filter(k => k < sel).sort().pop();
    sub = on && it.target !== null ? (hit(it, v) ? 'Target met' : `Target: at ${it.aim} ${unit(it.target, it.unit)}`)
      : last ? `Last: ${unit(db.log[it.id][last], it.unit)}, ${fmt(last)}` : on ? 'First entry' : 'Tap + to log a number';
  } else {
    const s = score(it);
    if (it.type === 'weekly') { const n = weekCount(it, sel); right = tallyMarks(n, it.per); sub = `${n} of ${it.per} ${monday(sel) === monday(today) ? 'this' : 'that'} week`; }
    else sub = s.pct === null ? 'Every day' : `${s.pct}% ${s.span}`;
    if (s.run > 1) sub += ` · ${s.run}-${s.word} streak`;
  }
  const btn = it.type === 'number' ? check(on, 'num', it.id, `Log ${name}`, PLUS) : check(on, 'toggle', it.id, name);
  return `<div class="row">${btn}<button class="body" data-act="detail" data-id="${it.id}"><span class="name">${name}</span><span class="soft">${sub}</span></button>${right}</div>`;
}
const IDEAS = [
  { type: 'daily', name: 'Read' }, { type: 'daily', name: 'No phone in bed' }, { type: 'weekly', name: 'Exercise', per: 3 },
  { type: 'number', name: 'Sleep', unit: 'hours', target: 8 }, { type: 'number', name: 'Weight', unit: 'kg', target: null }
];
function banner() {
  if (!standalone) return `<div class="banner"><strong>Install before you start.</strong> In Safari, tap Share, then Add to Home Screen. The installed app keeps its own data, so anything you enter here won't carry over.</div>`;
  const since = db.backup || db.created;
  if (gap(since, today) >= 14 && (db.items.length || db.goals.length || Object.keys(db.notes).length))
    return `<div class="banner">${db.backup ? `Your last backup was ${fmt(since)}.` : 'You have no backup yet.'} Your data exists only on this phone.<br><button data-act="backup">Back up now</button></div>`;
  return '';
}
function viewToday() {
  const m = monday(sel), items = db.items.filter(i => active(i, sel)), soon = db.items.filter(i => !i.archived && i.start > today);
  let days = '';
  for (let i = 0; i < 7; i++) {
    const k = add(m, i), s = dayScore(k);
    days += `<button class="day" data-act="day" data-id="${k}" aria-pressed="${k === sel}" aria-label="${fmt(k, { weekday: 'long', day: 'numeric', month: 'long' })}" ${k > today ? 'disabled' : ''}><small>${fmt(k, { weekday: 'short' })}</small>${+k.slice(8)}<i><b style="width:${(s.part || 0) * 100}%"></b></i></button>`;
  }
  let h = `${banner()}<div class="top"><div><h1>${sel === today ? 'Today' : fmt(sel, { weekday: 'long' })}</h1><p class="soft">${fmt(sel, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div><button class="icon" data-act="settings" aria-label="Settings and backup">${ICON.gear}</button></div>
  <div class="week">${days}</div>
  <div class="weeknav"><button class="icon" data-act="week" data-id="-7" aria-label="Previous week">${ICON.left}</button>${sel !== today ? '<button class="small" data-act="now"><strong>Back to today</strong></button>' : '<span>Tap a past day to fill it in</span>'}<button class="icon" data-act="week" data-id="7" aria-label="Next week" ${add(m, 7) > today ? 'disabled' : ''}>${ICON.right}</button></div>`;
  if (!db.items.some(i => !i.archived)) h += `<div class="empty"><p><strong>What do you want to do more of in 2027?</strong></p><p class="soft">Add your own, or start from an idea. Two or three is easier to keep up than ten.</p><div class="chips">${IDEAS.map((x, i) => `<button class="chip" data-act="idea" data-id="${i}">${x.name}</button>`).join('')}</div></div>`;
  else if (items.length) h += `<div class="list">${items.map(itemRow).join('')}</div>`;
  else h += `<div class="empty"><p>Nothing was being tracked on this day.</p></div>`;
  h += `<div class="btns"><button class="btn quiet" data-act="new">Add something to track</button></div>`;
  if (soon.length && sel === today) h += `<h2>Coming up</h2><div class="list">${soon.map(i => `<button class="row plain" style="width:100%" data-act="edit" data-id="${i.id}"><span class="body"><span class="name">${esc(i.name)}</span><span class="soft">Starts ${fmt(i.start, { weekday: 'short', day: 'numeric', month: 'short' })}</span></span></button>`).join('')}</div>`;
  return h + `<h2><label for="note">Note</label></h2><textarea class="note" id="note" maxlength="10000" placeholder="Anything worth remembering about this day">${esc(db.notes[sel])}</textarea>`;
}
function viewProgress() {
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
  const left = gap(today, `${y}-12-31`), before = today < `${y}-01-01`;
  let read = `<span class="soft">Tap a day to see it</span>`;
  if (cell) { const s = dayScore(cell); read = `<span><strong>${fmt(cell, { weekday: 'short', day: 'numeric', month: 'short' })}</strong>: ${s.part === null ? 'nothing tracked' : `${s.done} done, ${s.missed} missed`}</span><button data-act="open" data-id="${cell}">Open day</button>`; }
  const items = db.items.filter(i => !i.archived);
  return `<div class="top"><div><h1>${y}</h1><p class="soft">${before ? 'Your year starts soon' : left ? `${plural(left, 'day')} left` : 'Last day of the year'}</p></div></div>
  <div class="year" role="group" aria-label="Every day of ${y}">${g}</div>
  <div class="key">None <i class="c0"></i><i class="c1"></i><i class="c2"></i><i class="c3"></i> All done</div>
  <div class="readout" aria-live="polite">${read}</div>
  <h2>Each one</h2>${items.length ? `<div class="list">${items.map(it => {
    let sub, val = '', bar = '';
    if (it.type === 'number') {
      const ks = Object.keys(db.log[it.id] || {}).sort();
      sub = ks.length ? `${ks.length} ${ks.length === 1 ? 'entry' : 'entries'}, latest ${fmt(ks.at(-1))}` : 'No entries yet';
      if (ks.length) val = unit(db.log[it.id][ks.at(-1)], it.unit);
    } else {
      const s = score(it);
      sub = it.start > today ? `Starts ${fmt(it.start)}` : s.pct === null ? 'No results yet' : `${s.span[0].toUpperCase() + s.span.slice(1)} · best streak ${plural(s.best, s.word)}`;
      if (s.pct !== null) { val = s.pct + '%'; bar = `<span class="bar"><b style="width:${s.pct}%"></b></span>`; }
    }
    return `<div class="row plain"><button class="body" data-act="detail" data-id="${it.id}"><span class="name">${esc(it.name)}</span><span class="soft">${sub}</span>${bar}</button><span class="value" style="margin-left:12px">${val}</span></div>`;
  }).join('')}</div>` : '<div class="empty"><p class="soft">Add something to track on the Today tab and its results show up here.</p></div>'}`;
}
function viewGoals() {
  const done = g => g.value >= (g.target ?? 1), n = db.goals.filter(done).length;
  return `<div class="top"><div><h1>Goals</h1><p class="soft">${db.goals.length ? `${n} of ${db.goals.length} reached` : 'Things to reach once, not repeat'}</p></div></div>
  ${db.goals.length ? `<div class="list">${db.goals.map(g => {
    const name = esc(g.name);
    if (g.target === null) return `<div class="row">${check(done(g), 'goaltoggle', g.id, name)}<button class="body" data-act="goal" data-id="${g.id}"><span class="name">${name}</span></button></div>`;
    return `<div class="row plain"><button class="body" data-act="goal" data-id="${g.id}"><span class="name">${name}</span><span class="soft">${nice(g.value)} of ${unit(g.target, g.unit)}${done(g) ? ' · reached' : ''}</span><span class="bar"><b style="width:${Math.max(0, Math.min(100, g.value / g.target * 100))}%"></b></span></button><button class="btn quiet small" style="margin-left:12px" data-act="goaladd" data-id="${g.id}" aria-label="Add progress to ${name}">Add</button></div>`;
  }).join('')}</div>` : '<div class="empty"><p class="soft">For example “Read 20 books”, “Save 1,000” or “Get my driving licence”.</p></div>'}
  <div class="btns"><button class="btn quiet" data-act="goal">Add a goal</button></div>`;
}
function viewNotes() {
  const ks = Object.keys(db.notes).sort().reverse();
  return `<div class="top"><div><h1>Notes</h1><p class="soft">${ks.length ? plural(ks.length, 'day') + ' written' : 'One note per day'}</p></div></div>
  ${ks.length ? `<div class="list">${ks.map(k => `<button class="row plain" style="width:100%" data-act="open" data-id="${k}"><span class="body"><span class="soft">${fmt(k, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span><span style="white-space:pre-line;overflow-wrap:anywhere">${esc(db.notes[k])}</span></span></button>`).join('')}</div>` : '<div class="empty"><p class="soft">Notes you write at the bottom of the Today tab collect here.</p></div>'}
  <div class="btns"><button class="btn quiet" data-act="writenote">Write today's note</button></div>`;
}
function render() {
  const f = document.activeElement?.dataset || {}, inView = $('#view').contains(document.activeElement);
  $('#view').innerHTML = { today: viewToday, progress: viewProgress, goals: viewGoals, notes: viewNotes }[tab]();
  $('#tabs').innerHTML = [['today', 'Today'], ['progress', 'Progress'], ['goals', 'Goals'], ['notes', 'Notes']]
    .map(([k, l]) => `<button class="tab" data-act="tab" data-id="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ICON[k]}${l}</button>`).join('');
  if (f.act && inView) [...document.querySelectorAll(`[data-act="${f.act}"]`)].find(e => e.dataset.id === f.id)?.focus({ preventScroll: true });
}

/* ---------- pop-up sheets ---------- */
const dlg = $('#sheet'), toastEl = $('#toast'); // the message box moves into an open pop-up so it isn't hidden behind it
function open(title, body, state = {}) {
  sheet = state;
  dlg.innerHTML = `<div class="sheet"><header><h2 id="sheet-title" tabindex="-1">${title}</h2><button class="icon" type="button" data-act="close" aria-label="Close">${ICON.close}</button></header>${body}</div>`;
  dlg.append(toastEl);
  if (!dlg.open) { dlg.showModal(); $('#sheet-title').focus(); }
}
const close = () => dlg.open && dlg.close();
dlg.addEventListener('close', () => { sheet = null; document.body.append(toastEl); dlg.innerHTML = ''; render(); });
dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
const field = (label, attrs) => `<label class="field"><span>${label}</span><input autocomplete="off" ${attrs}></label>`;
const val = n => n === null || n === undefined ? '' : esc(n);

function itemForm(it, isNew) {
  const t = it.type;
  open(isNew ? 'New tracker' : 'Edit', `<form data-form="item">
    ${isNew ? `<div class="seg">${[['daily', 'Every day'], ['weekly', 'Per week'], ['number', 'Number']].map(([k, l]) => `<button type="button" data-act="type" data-id="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div>
    <p class="soft" style="margin-top:8px">${{ daily: 'Did you do it today, yes or no.', weekly: 'A set number of times a week, on any days you like.', number: 'An amount you log, shown as a graph.' }[t]}</p>` : ''}
    ${field('Name', `name="name" required maxlength="60" value="${esc(it.name)}"`)}
    ${t === 'weekly' ? `<fieldset><legend>Times a week</legend><div class="seg">${[1, 2, 3, 4, 5, 6, 7].map(n => `<label><input type="radio" name="per" value="${n}" ${n === (it.per || 3) ? 'checked' : ''}>${n}</label>`).join('')}</div></fieldset>` : ''}
    ${t === 'number' ? `${field('Unit, such as kg, pages or hours (optional)', `name="unit" maxlength="12" autocapitalize="off" value="${esc(it.unit)}"`)}
      <div class="two"><label class="field"><span>Aim for</span><select name="aim"><option value="least">At least</option><option value="most" ${it.aim === 'most' ? 'selected' : ''}>At most</option></select></label>${field('Target (optional)', `name="target" inputmode="decimal" value="${val(it.target)}"`)}</div>` : ''}
    ${field('Start date', `name="start" type="date" required value="${it.start}"`)}
    <p class="soft" style="margin-top:6px">Days before this don't count as missed.</p>
    <div class="btns"><button class="btn">${isNew ? 'Add' : 'Save'}</button>
    ${isNew ? '' : `<div class="two"><button type="button" class="btn quiet" data-act="move" data-id="-1">Move up</button><button type="button" class="btn quiet" data-act="move" data-id="1">Move down</button></div>
    <button type="button" class="btn quiet" data-act="archive">Stop tracking, keep history</button><button type="button" class="btn bad" data-act="delitem" data-confirm="Tap again to delete it and its history">Delete</button>`}</div></form>`, { it, isNew });
}
const newItem = (o = {}) => itemForm({ type: 'daily', name: '', unit: '', target: null, aim: 'least', per: 3, start: today < '2027-01-01' ? '2027-01-01' : today, archived: null, ...o }, true);

function numForm(it, k, back) {
  const v = db.log[it.id]?.[k];
  open(esc(it.name), `<form data-form="num"><label class="field big"><span>${fmt(k, { weekday: 'long', day: 'numeric', month: 'long' })}${it.unit ? `, in ${esc(it.unit)}` : ''}</span><input name="n" inputmode="decimal" autocomplete="off" required value="${val(v)}"></label>
    <div class="btns"><button class="btn">Save</button>${v !== undefined ? '<button type="button" class="btn bad" data-act="clearnum">Remove this entry</button>' : ''}</div></form>`, { it, k, back });
  dlg.querySelector('input').focus(); dlg.querySelector('input').select();
}
function goalForm(g) {
  open(g ? 'Edit goal' : 'New goal', `<form data-form="goal">${field('Goal', `name="name" required maxlength="80" value="${esc(g?.name)}"`)}
    <div class="two">${field('Target number', `name="target" inputmode="decimal" value="${val(g?.target)}"`)}${field('Unit', `name="unit" maxlength="12" autocapitalize="off" value="${esc(g?.unit)}"`)}</div>
    <p class="soft" style="margin-top:6px">Leave the number empty for a goal you simply tick off.</p>
    ${g && g.target !== null ? field('Progress so far', `name="value" inputmode="decimal" value="${val(g.value)}"`) : ''}
    <div class="btns"><button class="btn">${g ? 'Save' : 'Add'}</button>${g ? '<button type="button" class="btn bad" data-act="delgoal" data-confirm="Tap again to delete">Delete</button>' : ''}</div></form>`, { g });
}
function goalAdd(g) {
  open(esc(g.name), `<form data-form="goaladd"><label class="field big"><span>Add to ${unit(g.value, g.unit)}</span><input name="n" inputmode="decimal" autocomplete="off" required value="1"></label><div class="btns"><button class="btn">Add</button></div></form>`, { g });
  dlg.querySelector('input').focus(); dlg.querySelector('input').select();
}
function detail(it, month, range) {
  month ||= today.slice(0, 7); range ||= '30';
  let h;
  if (it.type === 'number') h = numberDetail(it, range);
  else {
    const s = score(it), first = month + '-01', lead = dow(first); let c = '';
    for (let i = 0; i < 7; i++) c += `<small>${fmt(add('2027-01-04', i), { weekday: 'short' })}</small>`;
    c += '<span></span>'.repeat(lead);
    for (let k = first; k.slice(0, 7) === month; k = add(k, 1)) c += `<button data-act="calday" data-id="${k}" class="${k === today ? 'now' : ''}" aria-pressed="${has(it, k)}" aria-label="${fmt(k)}" ${k > today || !active(it, k) ? 'disabled' : ''}>${+k.slice(8)}</button>`;
    h = `<div class="stats"><div><b>${s.pct === null ? '–' : s.pct + '%'}</b><span>${s.pct === null ? 'consistency' : s.span}</span></div><div><b>${s.run}</b><span>${s.word} streak now</span></div><div><b>${s.best}</b><span>best streak</span></div></div>
    <div class="weeknav"><button class="icon" data-act="month" data-id="-1" aria-label="Previous month" ${month <= it.start.slice(0, 7) ? 'disabled' : ''}>${ICON.left}</button><strong>${fmt(first, { month: 'long', year: 'numeric' })}</strong><button class="icon" data-act="month" data-id="1" aria-label="Next month" ${month >= today.slice(0, 7) ? 'disabled' : ''}>${ICON.right}</button></div>
    <div class="cal">${c}</div>`;
  }
  const top = dlg.open ? dlg.scrollTop : 0, f = dlg.contains(document.activeElement) ? { ...document.activeElement.dataset } : {};
  open(esc(it.name), h + '<div class="btns"><button class="btn quiet" data-act="editcur">Edit tracker</button></div>', { it, month, range, detail: true });
  dlg.scrollTop = top;
  if (f.act) [...dlg.querySelectorAll(`[data-act="${f.act}"]`)].find(e => e.dataset.id === f.id)?.focus({ preventScroll: true });
}
let plot = null;
function numberDetail(it, range) {
  const log = db.log[it.id] || {}, all = Object.keys(log).sort();
  if (!all.length) return '<div class="empty"><p class="soft">No entries yet. Log one on the Today tab and the graph starts here.</p></div>';
  const ks = range === 'all' ? all : all.filter(k => k > add(today, -range)), month = all.filter(k => k > add(today, -30)), last = log[all.at(-1)], diff = last - log[all[0]];
  let h = `<div class="stats"><div><b>${nice(last)}</b><span>latest${it.unit ? ', ' + esc(it.unit) : ''}</span></div><div><b>${month.length ? nice(month.reduce((a, k) => a + log[k], 0) / month.length) : '–'}</b><span>average, last 30 days</span></div><div><b>${diff > 0 ? '+' : ''}${nice(diff)}</b><span>since first entry</span></div></div>`;
  if (it.target !== null) h += `<p class="soft" style="margin-bottom:12px">Target of at ${it.aim} ${unit(it.target, it.unit)} met in ${all.filter(k => hit(it, log[k])).length} of ${plural(all.length, 'entry').replace('entrys', 'entries')}.</p>`;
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
    plot = { pts, unit: it.unit, base: `Latest: ${unit(z.v, it.unit)}, ${fmt(z.k)}` };
    h += `<p class="readout" id="read" style="margin-bottom:0">${plot.base}</p><svg class="chart" viewBox="0 0 340 174" role="img" aria-label="Line graph of ${esc(it.name)}. The entries are listed below.">${g}<path class="l" d="M${pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}"/><line class="x" id="cross" y1="${T}" y2="${B}" visibility="hidden"/><circle class="p" id="dot" r="5" cx="${z.x}" cy="${z.y}"/><text x="${L}" y="169">${fmt(ks[0])}</text><text x="${R}" y="169" text-anchor="end">${fmt(z.k)}</text></svg>`;
  } else h += `<p class="soft" style="margin:16px 0">The graph needs at least two entries in this period.</p>`;
  return h + `<h2>Entries</h2><div class="list">${ks.slice().reverse().map(k => `<button class="row plain" style="width:100%;min-height:50px" data-act="editnum" data-id="${k}"><span style="flex:1">${fmt(k, { weekday: 'short', day: 'numeric', month: 'short' })}</span><span class="value">${unit(log[k], it.unit)}</span></button>`).join('')}</div>`;
}
dlg.addEventListener('pointermove', scrub); dlg.addEventListener('pointerdown', scrub);
function scrub(e) {
  const c = e.target.closest?.('.chart'); if (!c || !plot) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 340;
  const p = plot.pts.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
  const l = $('#cross'); l.setAttribute('x1', p.x); l.setAttribute('x2', p.x); l.setAttribute('visibility', 'visible');
  $('#dot').setAttribute('cx', p.x); $('#dot').setAttribute('cy', p.y);
  $('#read').innerHTML = `<strong>${unit(p.v, plot.unit)}</strong><span class="soft">${fmt(p.k, { weekday: 'short', day: 'numeric', month: 'short' })}</span>`;
}
function settings() {
  const old = db.items.filter(i => i.archived);
  open('Settings', `<p>Everything you enter is stored only on this phone. Deleting the app deletes it too, so save a backup now and then.</p>
    <p class="soft" style="margin-top:8px">Last backup: ${db.backup ? fmt(db.backup, { day: 'numeric', month: 'long', year: 'numeric' }) : 'never'}. Offline: <span id="off">checking</span>.</p>
    <div class="btns"><button class="btn" data-act="backup">Save a backup file</button><button class="btn quiet" data-act="restore">Restore from a backup</button></div>
    <input type="file" id="file" accept=".json,application/json" hidden>
    ${old.length ? `<h2>Stopped</h2><div class="list">${old.map(i => `<div class="row plain"><span class="body"><span class="name">${esc(i.name)}</span><span class="soft">Stopped ${fmt(i.archived, { day: 'numeric', month: 'short', year: 'numeric' })}</span></span><button class="btn quiet small" data-act="resume" data-id="${i.id}">Resume</button></div>`).join('')}</div>` : ''}`);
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
  db.backup = today; if (save()) toast('Backup saved'); if (sheet && dlg.open) settings(); else render();
}
dlg.addEventListener('change', async e => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  let d = null; try { d = clean(JSON.parse(await e.target.files[0].text())); } catch { /* reported below */ }
  if (!d) return toast('That file is not a Tally backup.');
  open('Restore backup?', `<p>The file has ${plural(d.items.length, 'tracker')}, ${plural(d.goals.length, 'goal')} and ${plural(Object.keys(d.notes).length, 'note')}. It replaces everything in the app now.</p><div class="btns"><button class="btn" data-act="dorestore">Replace with backup</button><button class="btn quiet" data-act="close">Cancel</button></div>`, { d });
});
let toastT;
function toast(t) { const el = toastEl; el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3000); }

/* ---------- actions ---------- */
const item = id => db.items.find(i => i.id === id), goal = id => db.goals.find(g => g.id === id);
function toggle(it, k) { const l = db.log[it.id] ||= {}; if (l[k]) delete l[k]; else l[k] = 1; save(); }
const go = (t, k) => { tab = t; if (k) sel = k; render(); scrollTo(0, 0); };
const ACT = {
  tab: id => go(id, id === 'today' ? today : null),
  day: id => { sel = id; render(); },
  now: () => { sel = today; render(); },
  week: n => { const k = add(sel, +n); sel = k > today ? today : k; render(); },
  toggle: id => { toggle(item(id), sel); render(); },
  num: id => numForm(item(id), sel),
  detail: id => detail(item(id)),
  calday: k => { toggle(sheet.it, k); detail(sheet.it, sheet.month); },
  month: n => { const d = toDate(sheet.month + '-01'); d.setUTCMonth(d.getUTCMonth() + +n); detail(sheet.it, toKey(d).slice(0, 7)); },
  range: r => detail(sheet.it, null, r),
  editnum: k => numForm(sheet.it, k, sheet.range),
  editcur: () => itemForm(sheet.it), edit: id => itemForm(item(id)),
  new: () => newItem(), idea: i => newItem(IDEAS[i]),
  type: t => { const f = dlg.querySelector('form'); itemForm({ ...sheet.it, name: f.elements.name.value, start: f.elements.start.value || sheet.it.start, type: t }, true); dlg.querySelector(`[data-id="${t}"]`).focus(); },
  move: n => { const a = db.items, i = a.indexOf(sheet.it); let j = i + +n; while (a[j]?.archived) j += +n; if (!a[j]) return toast(n < 0 ? 'Already first' : 'Already last'); [a[i], a[j]] = [a[j], a[i]]; save(); render(); toast('Moved'); },
  archive: () => { sheet.it.archived = today; save(); close(); toast('Stopped. Resume it from Settings.'); },
  resume: id => { item(id).archived = null; save(); settings(); toast('Resumed'); },
  delitem: () => { const { it } = sheet; db.items = db.items.filter(i => i !== it); delete db.log[it.id]; save(); close(); toast('Deleted'); },
  clearnum: () => { delete db.log[sheet.it.id][sheet.k]; save(); after(); },
  goal: id => goalForm(goal(id)), goaladd: id => goalAdd(goal(id)),
  goaltoggle: id => { const g = goal(id); g.value = g.value >= 1 ? 0 : 1; save(); render(); },
  delgoal: () => { const { g } = sheet; db.goals = db.goals.filter(x => x !== g); save(); close(); toast('Deleted'); },
  cell: k => { cell = k; render(); }, open: k => go('today', k),
  writenote: () => { go('today', today); $('#note').focus(); },
  settings, backup, close, restore: () => $('#file').click(),
  dorestore: () => { db = sheet.d; if (save()) toast('Backup restored'); sel = today; close(); }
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
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.elements, kind = e.target.dataset.form, bad = (el, t) => { toast(t); el.focus(); };
  const optional = el => el.value.trim() === '' ? null : num(el.value) ?? undefined; // undefined = not a number
  if (kind === 'num' || kind === 'goaladd') {
    const n = num(f.n.value); if (n === null) return bad(f.n, 'Enter a number, such as 7.5');
    if (kind === 'num') { (db.log[sheet.it.id] ||= {})[sheet.k] = n; save(); after(); }
    else { sheet.g.value = Math.round((sheet.g.value + n) * 1e6) / 1e6; save(); close(); }
    return;
  }
  const name = f.name.value.trim(); if (!name) return bad(f.name, 'Give it a name');
  if (kind === 'item') {
    const { it, isNew } = sheet, o = { id: it.id, type: it.type, name, start: f.start.value, archived: it.archived };
    if (!isKey(o.start)) return bad(f.start, 'Choose a start date');
    if (it.type === 'weekly') o.per = +f.per.value;
    if (it.type === 'number') { o.unit = f.unit.value.trim(); o.aim = f.aim.value; o.target = optional(f.target); if (o.target === undefined) return bad(f.target, 'The target must be a number'); }
    if (isNew) { o.id = uid(); db.items.push(o); } else Object.assign(it, o);
  } else {
    const target = optional(f.target); if (target === undefined || (target !== null && target <= 0)) return bad(f.target, 'The target must be a number above 0');
    const value = f.value ? optional(f.value) : sheet.g?.value ?? 0; if (value === undefined) return bad(f.value, 'Progress must be a number');
    const o = { name, target, unit: f.unit.value.trim(), value: value ?? 0 };
    if (sheet.g) Object.assign(sheet.g, o); else db.goals.push({ id: uid(), ...o });
  }
  const ok = save(); close(); if (ok) toast('Saved');
});

/* ---------- app lifecycle ---------- */
// The app can stay open overnight: move on to the new day when it is next looked at.
function rollover() { const t = now(); if (t === today) return; if (sel === today) sel = t; today = t; if (!dlg.open) render(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) rollover(); });
setInterval(rollover, 30000);
addEventListener('storage', e => { if (e.key === KEY) { db = load(); if (dlg.open) close(); else render(); } });
// Keep pop-ups above the iPhone keyboard, which covers the page instead of resizing it.
const vv = window.visualViewport;
if (vv) { const fit = () => document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'); vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
render();
