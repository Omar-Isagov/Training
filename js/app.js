'use strict';
/* =========================================================
   Utilities
   ========================================================= */
const STORE_KEY = 'ironstart.v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad2 = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const todayISO = () => isoDate(new Date());
const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtDate = iso => parseISO(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const round1 = n => Math.round(n * 10) / 10;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const LB = 2.20462;

/* =========================================================
   Icons (inline SVG, no external assets)
   ========================================================= */
const ICON = {
  dumbbell:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
  fuel:'<path d="M12 7.5c-1.6-1.4-6.2-1.8-7 2.7S6.6 20.5 9 20.5c1.2 0 1.8-.6 3-.6s1.8.6 3 .6c2.4 0 4.8-5.8 4-10.3s-5.4-4.1-7-2.7z"/><path d="M12 7.5c0-2 1-3.6 3-4.5"/>',
  book:'<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20"/><path d="M9 7.5h7"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  swap:'<path d="M7 4L3 8l4 4"/><path d="M3 8h14"/><path d="M17 20l4-4-4-4"/><path d="M21 16H7"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  play:'<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  reset:'<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  trash:'<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  flame:'<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 3-5 5.5-5 8 0 4.3 3 7 7 7z"/>',
  drop:'<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',
  trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M17 6l3 3M15 8l2 2"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  scale:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 0 1 8 0l-3 3"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  stop:'<circle cx="12" cy="12" r="9"/><path d="M8 8l8 8"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  walk:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M8 12l2-5 4 1 2 4h3M10 7l-2 5"/>',
};
for (const k in ICON) ICON[k] = `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

/* Small body figure that highlights the targeted muscle region */
function bodySVG(r) {
  const has = k => r.includes(k);
  const f = on => on ? 'var(--accent)' : 'var(--fig)';
  const torso = has('chest') || has('back');
  return `<svg viewBox="0 0 60 100" aria-hidden="true">
    <circle cx="30" cy="9" r="7" fill="var(--fig)"/>
    <rect x="26.5" y="15" width="7" height="5" fill="var(--fig)"/>
    <circle cx="16" cy="24" r="5.6" fill="${f(has('shoulders'))}"/>
    <circle cx="44" cy="24" r="5.6" fill="${f(has('shoulders'))}"/>
    <rect x="19.5" y="19" width="21" height="17" rx="5" fill="${f(torso)}"/>
    ${has('back') ? '<path d="M30 21v13" stroke="#0f141b" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M22 23l5 9M38 23l-5 9" stroke="#0f141b" stroke-width="1.2" opacity=".6"/>' : ''}
    <rect x="8.5" y="28" width="7" height="26" rx="3.5" fill="${f(has('arms'))}"/>
    <rect x="44.5" y="28" width="7" height="26" rx="3.5" fill="${f(has('arms'))}"/>
    <rect x="20.5" y="37" width="19" height="14" rx="4" fill="${f(has('core'))}"/>
    <rect x="20" y="52" width="20" height="9" rx="4" fill="${f(has('glutes'))}"/>
    <rect x="20" y="62" width="9.5" height="34" rx="4.5" fill="${f(has('legs'))}"/>
    <rect x="30.5" y="62" width="9.5" height="34" rx="4.5" fill="${f(has('legs'))}"/>
  </svg>`;
}

/* =========================================================
   State & persistence
   ========================================================= */
const defaultState = () => ({
  profile:null, plan:null, setLog:{}, loads:{}, workouts:[], weights:[], water:{}, chat:[],
  ai:{enabled:false, provider:'openai', key:'', model:''},
  settings:{autoRest:true, sound:true}, activeDay:0, tab:'workout'
});
let S = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const d = JSON.parse(raw), base = defaultState();
    return Object.assign(base, d, { ai:Object.assign(base.ai, d.ai || {}), settings:Object.assign(base.settings, d.settings || {}) });
  } catch (e) { return defaultState(); }
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { if (!save.warned) { save.warned = true; toast('Could not save. Browser storage is full or blocked.'); } }
}

/* =========================================================
   Plan generation & prescriptions
   ========================================================= */
function candidates(pattern, injuries) {
  const ok = PATTERNS[pattern].filter(id => !EX[id].avoid.some(a => injuries.includes(a)));
  return ok.length ? ok : PATTERNS[pattern].slice();
}
function generatePlan(p) {
  const split = SPLITS[p.days];
  const days = split.ids.map((tid, k) => {
    const tpl = TEMPLATES[tid], used = [];
    const items = tpl.slots.map(s => {
      const list = candidates(s.p, p.injuries);
      let idx = (s.o || 0) % list.length, id = list[idx], tries = 0;
      while (used.includes(id) && tries < list.length) { idx = (idx + 1) % list.length; id = list[idx]; tries++; }
      used.push(id);
      return { pattern:s.p, exId:id };
    });
    return { tpl:tid, name:tpl.name, focus:tpl.focus, weekday:WEEKDAYS[p.days][k], items };
  });
  return { daysPerWeek:p.days, days, created:Date.now() };
}
function prescribe(ex) {
  const p = S.profile, g = p.goal; let r;
  if (ex.t === 'k') r = { sets:3, reps:ex.reps || '10–12', rest:45 };
  else if (ex.t === 'i') r = g === 'lose' ? {sets:3,reps:'12–15',rest:45} : g === 'muscle' ? {sets:3,reps:'10–15',rest:60} : {sets:2,reps:'10–12',rest:60};
  else r = g === 'lose' ? {sets:3,reps:'10–12',rest:60} : g === 'muscle' ? {sets:3,reps:'8–12',rest:90} : {sets:3,reps:'6–10',rest:120};
  if (p.age >= 50 && ex.t === 'c') r.rest += 30;
  if (ex.side && ex.t !== 'k') r.reps += ' / side';
  return r;
}
const fmtRest = s => s % 60 === 0 ? `${s / 60} min` : s > 60 ? `${Math.floor(s / 60)}:${pad2(s % 60)}` : `${s} s`;
const logKey = (d, i) => `${d}:${i}`;
function getLog(d, i, n) {
  const k = logKey(d, i); let a = S.setLog[k];
  if (!Array.isArray(a)) a = [];
  while (a.length < n) a.push(false);
  if (a.length > n) a = a.slice(0, n);
  S.setLog[k] = a; return a;
}
function dayProgress(d) {
  let total = 0, done = 0;
  S.plan.days[d].items.forEach((it, i) => { const rx = prescribe(EX[it.exId]); const l = getLog(d, i, rx.sets); total += rx.sets; done += l.filter(Boolean).length; });
  return { total, done };
}
function dayMinutes(d) {
  let sec = 0;
  S.plan.days[d].items.forEach(it => { const rx = prescribe(EX[it.exId]); sec += rx.sets * (45 + rx.rest); });
  return Math.round((sec / 60 + 8) / 5) * 5;
}
function nextDayIndex() {
  if (!S.plan) return 0;
  const n = S.plan.days.length;
  const last = S.workouts[S.workouts.length - 1];
  return last && typeof last.dayIdx === 'number' ? (last.dayIdx + 1) % n : 0;
}

/* =========================================================
   Nutrition
   ========================================================= */
function nutrition(p) {
  const w = p.weightKg, h = p.heightCm, a = p.age;
  const s = p.gender === 'male' ? 5 : p.gender === 'female' ? -161 : -78;
  const bmr = 10 * w + 6.25 * h - 5 * a + s;
  const af = {2:1.375, 3:1.45, 4:1.55, 5:1.6}[p.days] || 1.45;
  const tdee = bmr * af;
  let cal, adj;
  if (p.goal === 'lose') {
    cal = tdee * 0.8; adj = '−20% deficit for steady fat loss (about 0.5–1% of body weight per week)';
    const floor = p.gender === 'male' ? 1500 : p.gender === 'female' ? 1200 : 1350;
    if (cal < floor) { cal = floor; adj += ', held at a safe minimum'; }
  } else if (p.goal === 'muscle') { cal = tdee + 250; adj = '+250 kcal lean surplus to fuel muscle growth with minimal fat gain'; }
  else { cal = tdee; adj = 'maintenance, to fuel performance while you get stronger'; }
  cal = Math.round(cal / 10) * 10;
  const hm = h / 100, bmi = w / (hm * hm);
  const effW = bmi > 30 ? 27 * hm * hm : w;
  const pf = p.goal === 'general' ? 1.6 : 1.8;
  const protein = Math.round(effW * pf / 5) * 5;
  const fat = Math.round(cal * 0.28 / 9);
  const carbs = Math.max(50, Math.round((cal - protein * 4 - fat * 9) / 4));
  const waterL = round1(w * 0.035 + 0.5);
  return { bmr:Math.round(bmr), tdee:Math.round(tdee), af, cal, adj, protein, fat, carbs, waterL, glasses:Math.ceil(waterL / 0.25), bmi:round1(bmi), pf };
}
const isImp = () => S.profile && S.profile.units === 'imperial';
const wUnit = () => isImp() ? 'lb' : 'kg';
const kgDisp = kg => isImp() ? round1(kg * LB) : round1(kg);

/* =========================================================
   Toast
   ========================================================= */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800);
}

/* =========================================================
   Navigation
   ========================================================= */
const TABS = [['workout','Train','dumbbell'],['coach','Coach','chat'],['nutrition','Fuel','fuel'],['learn','Learn','book'],['progress','Progress','chart'],['profile','Profile','user']];
function buildNav() {
  $('#brandLogo').innerHTML = ICON.dumbbell;
  $('#tabs').innerHTML = TABS.map(([id, label, ic]) => `<button data-action="tab" data-tab="${id}" id="nav-${id}">${ICON[ic]}<span>${label}</span></button>`).join('');
}
function switchTab(t) {
  if (!$('#tab-' + t)) t = 'workout';
  S.tab = t; save();
  $$('.tab').forEach(s => s.classList.toggle('on', s.id === 'tab-' + t));
  $$('#tabs button').forEach(b => { b.classList.toggle('on', b.dataset.tab === t); b.setAttribute('aria-current', b.dataset.tab === t ? 'page' : 'false'); });
  window.scrollTo({ top:0 });
  if (t === 'progress') requestAnimationFrame(drawWeightChart);
  if (t === 'coach') scrollMsgs();
  updateTimerUI();
}

/* =========================================================
   Profile form (shared by onboarding & profile tab)
   ========================================================= */
const GOALS = [['lose','Lose Fat','Burn fat while keeping your muscle','flame'],['muscle','Build Muscle','Add size, shape and strength','dumbbell'],['general','General Fitness & Strength','Feel stronger, move better, more energy','bolt']];
const DAYS_OPT = [[2,'Busy schedule'],[3,'Recommended'],[4,'Committed'],[5,'All in']];
const INJ_OPT = [['none','None'],['back','Lower back'],['knees','Knees'],['shoulders','Shoulders']];

function profileFormHTML(p, withIntro) {
  p = p || { units:'metric', gender:'', goal:'', days:3, injuries:[] };
  const imp = p.units === 'imperial';
  const wVal = p.weightKg ? (imp ? round1(p.weightKg * LB) : round1(p.weightKg)) : '';
  let ft = '', inch = '';
  if (p.heightCm) { const tot = p.heightCm / 2.54; ft = Math.floor(tot / 12); inch = Math.round(tot - ft * 12); if (inch === 12) { ft++; inch = 0; } }
  const inj = p.injuries || [];
  return `
  ${withIntro ? `<div class="fgroup" data-step="0"><div class="ob-intro">
      <div class="logo">${ICON.dumbbell}</div>
      <h2>Welcome to IronStart</h2>
      <p class="muted">Your personal beginner gym coach. Answer a few quick questions (about 60 seconds) and you'll get:</p>
      <ul class="ticks"><li>A weekly workout plan built around you</li><li>Form cues and one-tap exercise swaps</li><li>Calorie, protein and water targets</li><li>A coach you can ask anything, even offline</li></ul>
      <p class="dim small">Everything is stored privately in this browser.</p></div></div>` : ''}
  <div class="fgroup" data-step="1">
    <h3>About you</h3>
    <label class="field"><span>First name</span><input name="name" maxlength="30" value="${esc(p.name || '')}" placeholder="e.g. Alex" autocomplete="given-name"></label>
    <label class="field"><span>Age</span><input name="age" type="number" inputmode="numeric" min="13" max="90" value="${p.age || ''}" placeholder="e.g. 28"></label>
    <div class="field"><span>Gender</span><div class="seg">
      ${[['male','Male'],['female','Female'],['other','Prefer not to say']].map(([v, l]) => `<label><input type="radio" name="gender" value="${v}" ${p.gender === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}
    </div><small>Only used to estimate your calorie needs.</small></div>
  </div>
  <div class="fgroup" data-step="2">
    <h3>Your body</h3>
    <div class="field"><span>Units</span><div class="seg">
      <label><input type="radio" name="units" value="metric" ${!imp ? 'checked' : ''}><span>Metric (kg, cm)</span></label>
      <label><input type="radio" name="units" value="imperial" ${imp ? 'checked' : ''}><span>Imperial (lb, ft)</span></label>
    </div></div>
    <label class="field"><span>Current weight (<b class="wunit">${imp ? 'lb' : 'kg'}</b>)</span><input name="weight" type="number" inputmode="decimal" step="0.1" value="${wVal}" placeholder="${imp ? 'e.g. 165' : 'e.g. 75'}"></label>
    <label class="field h-metric"><span>Height (cm)</span><input name="heightCm" type="number" inputmode="numeric" value="${p.heightCm ? Math.round(p.heightCm) : ''}" placeholder="e.g. 175"></label>
    <div class="field h-imperial"><span>Height</span><div class="row2">
      <input name="heightFt" type="number" inputmode="numeric" class="input" value="${ft}" placeholder="feet" aria-label="Feet">
      <input name="heightIn" type="number" inputmode="numeric" class="input" value="${inch}" placeholder="inches" aria-label="Inches">
    </div></div>
  </div>
  <div class="fgroup" data-step="3">
    <h3>Your goal &amp; schedule</h3>
    <div class="field"><span>Primary goal</span><div class="choices">
      ${GOALS.map(([v, l, d, ic]) => `<label class="choice"><input type="radio" name="goal" value="${v}" ${p.goal === v ? 'checked' : ''}><span>${ICON[ic]}<span><b>${l}</b><em>${d}</em></span></span></label>`).join('')}
    </div></div>
    <div class="field"><span>Days per week you can train</span><div class="seg">
      ${DAYS_OPT.map(([v, d]) => `<label><input type="radio" name="days" value="${v}" ${+p.days === v ? 'checked' : ''}><span>${v} days<small>${d}</small></span></label>`).join('')}
    </div></div>
  </div>
  <div class="fgroup" data-step="4">
    <h3>Any joint or injury limitations?</h3>
    <div class="field"><span>Select all that apply</span><div class="seg">
      ${INJ_OPT.map(([v, l]) => `<label><input type="checkbox" name="injury" value="${v}" ${(v === 'none' ? inj.length === 0 : inj.includes(v)) ? 'checked' : ''}><span>${l}</span></label>`).join('')}
    </div></div>
    <p class="note">We'll automatically avoid exercises that commonly aggravate these areas and pick joint-friendly alternatives. <b>This app is not medical advice.</b> If you have a diagnosed injury or ongoing pain, check with a doctor or physiotherapist first.</p>
  </div>`;
}
function readForm(root) {
  const v = n => { const el = root.querySelector(`[name="${n}"]`); return el ? el.value.trim() : ''; };
  const r = n => { const el = root.querySelector(`[name="${n}"]:checked`); return el ? el.value : ''; };
  const units = r('units') || 'metric';
  const w = parseFloat(v('weight'));
  const weightKg = isNaN(w) ? NaN : (units === 'imperial' ? w / LB : w);
  let heightCm;
  if (units === 'imperial') { const f = parseFloat(v('heightFt')) || 0, i = parseFloat(v('heightIn')) || 0; heightCm = (f * 12 + i) * 2.54; }
  else heightCm = parseFloat(v('heightCm'));
  const injuries = $$('[name="injury"]:checked', root).map(e => e.value).filter(x => x !== 'none');
  return { name:v('name'), age:parseInt(v('age'), 10), gender:r('gender'), units, weightKg, heightCm, goal:r('goal'), days:parseInt(r('days'), 10), injuries };
}
function validateProfile(p, step) {
  const all = step == null;
  if (all || step === 1) {
    if (!p.name) return 'Please enter your first name.';
    if (!(p.age >= 13 && p.age <= 90)) return 'Please enter an age between 13 and 90.';
    if (!p.gender) return 'Please choose an option for gender.';
  }
  if (all || step === 2) {
    if (!(p.weightKg >= 30 && p.weightKg <= 300)) return `Please enter a realistic weight (${p.units === 'imperial' ? '66–660 lb' : '30–300 kg'}).`;
    if (!(p.heightCm >= 120 && p.heightCm <= 230)) return `Please enter a realistic height (${p.units === 'imperial' ? "4'0\" – 7'6\"" : '120–230 cm'}).`;
  }
  if (all || step === 3) {
    if (!p.goal) return 'Pick your primary goal.';
    if (!(p.days >= 2 && p.days <= 5)) return 'Choose how many days per week you can train.';
  }
  return '';
}
function onUnitsChange(form) {
  const imp = $('[name="units"]:checked', form).value === 'imperial';
  form.classList.toggle('imperial', imp);
  $$('.wunit', form).forEach(e => e.textContent = imp ? 'lb' : 'kg');
  const wi = $('[name="weight"]', form), w = parseFloat(wi.value);
  if (!isNaN(w)) wi.value = imp ? round1(w * LB) : round1(w / LB);
  const cmI = $('[name="heightCm"]', form), ftI = $('[name="heightFt"]', form), inI = $('[name="heightIn"]', form);
  if (imp) {
    const cm = parseFloat(cmI.value);
    if (!isNaN(cm)) { const tot = cm / 2.54; let f = Math.floor(tot / 12), i = Math.round(tot - f * 12); if (i === 12) { f++; i = 0; } ftI.value = f; inI.value = i; }
  } else {
    const f = parseFloat(ftI.value) || 0, i = parseFloat(inI.value) || 0;
    if (f || i) cmI.value = Math.round((f * 12 + i) * 2.54);
  }
}
function onInjuryChange(input) {
  const form = input.closest('form');
  if (input.value === 'none' && input.checked) $$('[name="injury"]', form).forEach(e => { if (e.value !== 'none') e.checked = false; });
  else if (input.value !== 'none' && input.checked) $('[name="injury"][value="none"]', form).checked = false;
  if (!$$('[name="injury"]:checked', form).length) $('[name="injury"][value="none"]', form).checked = true;
}

/* =========================================================
   Onboarding wizard
   ========================================================= */
let obStep = 0;
const OB_LAST = 4;
function openOnboard() {
  obStep = 0;
  const ov = $('#onboard');
  ov.innerHTML = `<div class="ob-card">
    <div class="ob-head"><div class="brand"><div class="logo">${ICON.dumbbell}</div><div>IronStart<small>Setup</small></div></div><span class="muted small" id="obCount"></span></div>
    <div class="ob-progress"><i id="obBar"></i></div>
    <form class="pform" id="obForm" novalidate>${profileFormHTML(null, true)}</form>
    <div class="ob-err" id="obErr" role="alert"></div>
    <div class="ob-actions"><button type="button" class="btn" data-action="obBack" id="obBack">Back</button><button type="button" class="btn primary" data-action="obNext" id="obNext">Next</button></div>
  </div>`;
  ov.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  showObStep();
}
function showObStep() {
  $$('#obForm .fgroup').forEach(g => g.classList.toggle('hidden', +g.dataset.step !== obStep));
  $('#obBar').style.width = (obStep / OB_LAST * 100) + '%';
  $('#obCount').textContent = obStep === 0 ? '' : `Step ${obStep} of ${OB_LAST}`;
  $('#obBack').classList.toggle('hidden', obStep === 0);
  $('#obNext').textContent = obStep === 0 ? "Let's go" : obStep === OB_LAST ? 'Build my plan' : 'Next';
  $('#obErr').textContent = '';
  const first = $(`#obForm .fgroup[data-step="${obStep}"] input`);
  if (first && first.type !== 'radio' && first.type !== 'checkbox') setTimeout(() => first.focus(), 50);
}
function obNext() {
  const p = readForm($('#obForm'));
  if (obStep >= 1 && obStep <= 3) {
    const err = validateProfile(p, obStep);
    if (err) { $('#obErr').textContent = err; return; }
  }
  if (obStep < OB_LAST) { obStep++; showObStep(); return; }
  const err = validateProfile(p);
  if (err) { $('#obErr').textContent = err; return; }
  p.created = Date.now();
  S.profile = p;
  S.plan = generatePlan(p);
  S.setLog = {}; S.activeDay = 0;
  S.weights = [{ date:todayISO(), kg:round1(p.weightKg) }];
  save();
  $('#onboard').classList.add('hidden');
  $('#onboard').innerHTML = '';
  document.body.style.overflow = '';
  renderAll(); switchTab('workout');
  toast(`Your ${SPLITS[p.days].name} plan is ready, ${p.name}!`);
  if (p.age < 18) setTimeout(() => toast('Under 18? Train with an adult or qualified coach nearby.'), 3000);
}

/* =========================================================
   Rest timer
   ========================================================= */
const RING_C = 2 * Math.PI * 52;
const timer = { total:0, left:0, running:false, done:false, end:0, iv:null, last:90 };
let actx = null;
function ensureAudio() {
  try {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === 'suspended') actx.resume();
  } catch (e) { actx = null; }
}
function beep() {
  if (!S.settings.sound) return;
  ensureAudio(); if (!actx) return;
  const t0 = actx.currentTime;
  [0, 0.28, 0.56].forEach((t, k) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = k === 2 ? 1320 : 880;
    g.gain.setValueAtTime(0.0001, t0 + t);
    g.gain.exponentialRampToValueAtTime(0.35, t0 + t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + (k === 2 ? 0.45 : 0.2));
    o.connect(g); g.connect(actx.destination);
    o.start(t0 + t); o.stop(t0 + t + 0.5);
  });
}
function timerStart(sec) {
  ensureAudio();
  clearInterval(timer.iv);
  timer.total = sec; timer.left = sec; timer.last = sec; timer.done = false;
  timer.end = Date.now() + sec * 1000; timer.running = true;
  timer.iv = setInterval(timerTick, 200);
  updateTimerUI();
}
function timerTick() {
  if (!timer.running) return;
  timer.left = Math.max(0, (timer.end - Date.now()) / 1000);
  if (timer.left <= 0) { timer.running = false; clearInterval(timer.iv); timerDone(); }
  updateTimerUI();
}
function timerToggle() {
  ensureAudio();
  if (timer.running) { timer.left = Math.max(0, (timer.end - Date.now()) / 1000); timer.running = false; clearInterval(timer.iv); }
  else if (timer.left > 0) { timer.end = Date.now() + timer.left * 1000; timer.running = true; timer.iv = setInterval(timerTick, 200); }
  else { timerStart(timer.last || 90); return; }
  updateTimerUI();
}
function timerReset() { clearInterval(timer.iv); Object.assign(timer, { total:0, left:0, running:false, done:false }); updateTimerUI(); }
function timerAdd(s) {
  if (!timer.running && timer.left <= 0) { timerStart(s); return; }
  timer.left += s; timer.total += s; if (timer.running) timer.end += s * 1000;
  updateTimerUI();
}
const baseTitle = document.title;
function timerDone() {
  timer.done = true; timer.left = 0;
  beep();
  if (navigator.vibrate) { try { navigator.vibrate([250, 120, 250, 120, 400]); } catch (e) {} }
  $$('.timer-card, #timerDock').forEach(el => { el.classList.remove('timer-flash'); void el.offsetWidth; el.classList.add('timer-flash'); });
  toast('Rest over. Time for your next set!');
  document.title = '⏰ Rest over! · IronStart';
  setTimeout(() => { document.title = baseTitle; }, 6000);
  setTimeout(() => { if (timer.done && !timer.running) { timer.done = false; updateTimerUI(); } }, 12000);
}
function fmtClock(sec) { const s = Math.ceil(sec); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; }
function timerViewHTML(compact) {
  const ring = `<div class="ring" ${compact ? 'data-action="tab" data-tab="workout" title="Open workout"' : ''}><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="rbg"/><circle cx="60" cy="60" r="52" class="rfg t-ring" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C}"/></svg><div class="rtxt"><b class="t-time">0:00</b><small class="t-lbl">Ready</small></div></div>`;
  if (compact) return `<div class="tview compact" style="flex-direction:row;gap:12px">${ring}<div><div class="dlbl t-lbl">Resting</div><div class="dctrl">
    <button class="iconbtn t-toggle" data-action="timerToggle" aria-label="Pause or resume">${ICON.pause}</button>
    <button class="iconbtn" data-action="timerAdd" data-s="15" aria-label="Add 15 seconds">${ICON.plus}</button>
    <button class="iconbtn" data-action="timerReset" aria-label="Stop timer">${ICON.reset}</button></div></div></div>`;
  return `<div class="tview">${ring}
    <div class="tq">${[60, 90, 120].map(s => `<button class="btn sm" data-action="timerStart" data-s="${s}">${s}s</button>`).join('')}</div>
    <div class="tctrl"><button class="btn sm t-toggle" data-action="timerToggle">${ICON.play}<span>Start</span></button>
    <button class="btn sm" data-action="timerAdd" data-s="15">${ICON.plus}15s</button>
    <button class="btn sm" data-action="timerReset">${ICON.reset}Reset</button></div></div>`;
}
function updateTimerUI() {
  const active = timer.running || timer.left > 0 || timer.done;
  $$('.tview').forEach(v => {
    const t = $('.t-time', v), ring = $('.t-ring', v), lbl = $$('.t-lbl', v), tg = $('.t-toggle', v);
    if (t) t.textContent = timer.done ? 'GO' : fmtClock(timer.left);
    if (ring) ring.style.strokeDashoffset = timer.total > 0 && !timer.done ? RING_C * (1 - timer.left / timer.total) : (timer.done ? 0 : RING_C);
    const label = timer.done ? 'Next set!' : timer.running ? 'Resting' : timer.left > 0 ? 'Paused' : 'Ready';
    lbl.forEach(l => l.textContent = label);
    v.classList.toggle('done', timer.done);
    v.classList.toggle('paused', !timer.running && timer.left > 0);
    if (tg) {
      const compact = v.classList.contains('compact');
      tg.innerHTML = timer.running ? ICON.pause + (compact ? '' : '<span>Pause</span>') : ICON.play + (compact ? '' : `<span>${timer.left > 0 ? 'Resume' : 'Start'}</span>`);
    }
  });
  const dock = $('#timerDock');
  const show = active && S.profile && (S.tab !== 'workout' || window.innerWidth <= 900);
  dock.classList.toggle('hidden', !show);
}

/* =========================================================
   Workout tab
   ========================================================= */
function exerciseCardHTML(d, i, it) {
  const ex = EX[it.exId], rx = prescribe(ex), log = getLog(d, i, rx.sets);
  const allDone = log.every(Boolean);
  return `<article class="ex card ${allDone ? 'done' : ''}" id="ex-${d}-${i}">
    <div class="ex-top">
      <div class="ex-fig">${bodySVG(ex.r)}</div>
      <div class="ex-title"><span class="n">EXERCISE ${i + 1} · ${PATTERN_LABEL[it.pattern].toUpperCase()}</span><h3>${esc(ex.n)}</h3>
        <div class="tags"><span class="tag m">${esc(ex.m)}</span><span class="tag">${esc(ex.eq)}</span></div></div>
      <button class="btn ghost sm" data-action="swapOpen" data-d="${d}" data-i="${i}" aria-expanded="false">${ICON.swap}<span>Swap</span></button>
    </div>
    <div class="rx"><div><small>Sets</small><b>${rx.sets}</b></div><div><small>Reps</small><b>${rx.reps}</b></div><div><small>Rest</small><b>${fmtRest(rx.rest)}</b></div></div>
    <div class="sets">
      ${log.map((v, s) => `<button class="setbtn ${v ? 'on' : ''}" data-action="toggleSet" data-d="${d}" data-i="${i}" data-s="${s}" aria-pressed="${v}"><span class="box">${v ? ICON.check : ''}</span>Set ${s + 1}</button>`).join('')}
      <label class="load"><span>Weight used</span><input data-load="${it.exId}" value="${esc(S.loads[it.exId] || '')}" placeholder="e.g. ${isImp() ? '20 lb' : '10 kg'}" maxlength="24"></label>
    </div>
    <details class="how"><summary>${ICON.info}How to perform</summary>
      <ol>${ex.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ol>
      <p class="mistake"><b>Common mistake to avoid:</b> ${esc(ex.x)}</p>
    </details>
    <div class="swap-panel hidden" id="swap-${d}-${i}"></div>
  </article>`.trim();
}
function sessionCardHTML(d) {
  const { total, done } = dayProgress(d), pct = total ? Math.round(done / total * 100) : 0;
  return `<div class="sec-title">${ICON.trophy}<h3>Today's session</h3></div>
    <div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:8px"><span class="muted">Sets completed</span><b class="num">${done} / ${total}</b></div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <button class="btn primary block" style="margin-top:14px" data-action="finishWorkout" ${done ? '' : 'disabled'}>${ICON.check}Finish workout</button>
    <button class="btn ghost sm block" style="margin-top:8px" data-action="resetDay" ${done ? '' : 'disabled'}>Clear checked sets</button>`;
}
function renderWorkout() {
  const el = $('#tab-workout');
  if (!S.profile || !S.plan) { el.innerHTML = ''; return; }
  const p = S.profile, plan = S.plan;
  const d = clamp(S.activeDay || 0, 0, plan.days.length - 1); S.activeDay = d;
  const day = plan.days[d], next = nextDayIndex(), split = SPLITS[plan.daysPerWeek];
  const trainedToday = S.workouts.some(w => w.date === todayISO());
  const greet = trainedToday ? 'great work today! 💪' : `ready for ${esc(plan.days[next].name)}?`;
  const firstWeek = S.workouts.length < 3
    ? `<div class="note tip"><b>First week tip:</b> do just <b>2 sets</b> of each exercise instead of the full number, using light weights. Your only job right now is learning the movements. Tap <b>How to perform</b> on any exercise for form cues.</div>` : '';
  const injNote = p.injuries.length
    ? `<div class="note warn"><b>Adjusted for your ${p.injuries.map(x => INJ_LABEL[x]).join(' & ')}:</b> exercises that commonly aggravate ${p.injuries.length > 1 ? 'these areas' : 'this area'} were swapped for joint-friendly options. Mild discomfort (≤3/10) that doesn't worsen is usually okay. <b>Sharp or pinching pain means stop that exercise.</b></div>` : '';
  el.innerHTML = `
  <div class="hero card">
    <div><p class="eyebrow">Your plan · ${esc(split.name)}</p><h1>Hey ${esc(p.name)}, ${greet}</h1><p class="muted small">${split.why}</p></div>
    <div class="week">${plan.days.map((dd, k) => `<button class="wday ${k === d ? 'on' : ''}" data-action="day" data-d="${k}"><small>${dd.weekday}</small><b>${esc(dd.name)}</b>${k === next ? '<em>Up next</em>' : ''}</button>`).join('')}</div>
  </div>
  <div class="wgrid">
    <div class="wmain">
      <div class="dayhead"><div><p class="eyebrow">${day.weekday} · Day ${d + 1} of ${plan.days.length}</p><h2>${esc(day.name)}</h2>
        <div class="meta"><span class="tag">${esc(day.focus)}</span><span class="tag">${ICON.timer.replace('class="ic"', 'class="ic" style="width:13px;height:13px"')}~${dayMinutes(d)} min</span><span class="tag">${day.items.length} exercises</span></div></div></div>
      ${firstWeek}${injNote}
      <details class="card prep"><summary>${ICON.flame}5-minute warm-up <span class="muted small" style="font-weight:600">· don't skip it</span></summary><div class="body"><ol>
        <li><b>3–5 min easy cardio:</b> bike, rower or a brisk incline walk until you're slightly warm.</li>
        <li><b>Lower body:</b> 10 bodyweight squats + 10 glute bridges.</li>
        <li><b>Upper body:</b> 10 arm circles each way + 10 wall slides or band pull-aparts.</li>
        <li><b>Practice sets:</b> before your first exercise, do 1–2 light sets (about half your working weight) for 8 reps.</li>
      </ol></div></details>
      ${day.items.map((it, i) => exerciseCardHTML(d, i, it)).join('')}
      <details class="card prep"><summary>${ICON.heart}Cool-down</summary><div class="body"><ol>
        <li><b>3–5 min easy walk</b> to bring your heart rate down.</li>
        <li><b>Gentle stretches</b> for the muscles you trained, 20–30 sec each: quads, hamstrings, chest, lats.</li>
        <li><b>Log it:</b> tap <b>Finish workout</b> so your streak and progress update.</li>
      </ol></div></details>
    </div>
    <aside class="wside">
      <div class="card timer-card"><div class="sec-title">${ICON.timer}<h3>Rest timer</h3></div>${timerViewHTML(false)}
        <p class="dim small" style="margin-top:12px;text-align:center">Checking off a set starts the timer automatically.</p></div>
      <div class="card" id="sessionCard">${sessionCardHTML(d)}</div>
      <div class="card settings-card"><div class="sec-title">${ICON.gear}<h3>Workout settings</h3></div>
        <label class="switch">Auto-start rest after each set<input type="checkbox" data-setting="autoRest" ${S.settings.autoRest ? 'checked' : ''}></label>
        <label class="switch">Sound alert when rest ends<input type="checkbox" data-setting="sound" ${S.settings.sound ? 'checked' : ''}></label>
      </div>
      <div class="card coach-card"><div class="sec-title">${ICON.chat}<h3>Stuck on something?</h3></div>
        <p class="muted small" style="margin-bottom:12px">Ask your coach about weights, soreness, form, food and more.</p>
        <button class="btn block" data-action="askGo" data-q="How much weight should I start with?">How much weight should I use?</button></div>
    </aside>
  </div>`;
  updateTimerUI();
}
function refreshCard(d, i) {
  const old = document.getElementById(`ex-${d}-${i}`); if (!old) return;
  const open = old.querySelector('details.how').open;
  const tmp = document.createElement('div');
  tmp.innerHTML = exerciseCardHTML(d, i, S.plan.days[d].items[i]);
  const nu = tmp.firstElementChild;
  if (open) nu.querySelector('details.how').open = true;
  old.replaceWith(nu);
  const sc = $('#sessionCard'); if (sc) sc.innerHTML = sessionCardHTML(d);
}
function openSwap(d, i, btn) {
  const panel = $(`#swap-${d}-${i}`);
  if (!panel.classList.contains('hidden')) { panel.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); return; }
  const day = S.plan.days[d], it = day.items[i], cur = EX[it.exId], inj = S.profile.injuries;
  const used = day.items.map(x => x.exId);
  const alts = PATTERNS[it.pattern].filter(id => id !== it.exId);
  panel.innerHTML = `<p class="small muted">Equipment taken or feels awkward? These train the same <b>${PATTERN_LABEL[it.pattern].toLowerCase()}</b> pattern:</p>
    <div class="alts">${alts.map(id => {
      const e = EX[id], bad = e.avoid.filter(a => inj.includes(a)), dup = used.includes(id);
      const rel = e.lv < cur.lv ? 'Easier' : e.lv > cur.lv ? 'Harder' : 'Similar';
      return `<button class="alt" data-action="swapPick" data-d="${d}" data-i="${i}" data-id="${id}" ${bad.length || dup ? 'disabled' : ''}>
        <b>${esc(e.n)}</b><span>${esc(e.eq)} · <em class="lv lv-${rel.toLowerCase()}">${rel}</em></span>
        ${bad.length ? `<small>Not advised for your ${bad.map(x => INJ_LABEL[x]).join(', ')}</small>` : dup ? '<small>Already in this workout</small>' : ''}</button>`;
    }).join('')}</div>`;
  panel.classList.remove('hidden'); btn.setAttribute('aria-expanded', 'true');
}

/* =========================================================
   Coach (rule-based engine + optional live LLM)
   ========================================================= */
const CHIPS = ['What should I eat before lifting?','Why am I so sore?','How much weight should I start with?','Gym etiquette basics','How do I progress each week?','I feel nervous at the gym','How much protein do I need?','Should I do cardio?','How long until I see results?','Do I need supplements?','What is my workout today?','I missed a workout'];
const ul = arr => `<ul>${arr.map(x => `<li>${x}</li>`).join('')}</ul>`;
function P() { return S.profile; }
function NU() { return nutrition(S.profile); }
function startWeights() {
  return isImp() ? { db:'10–20 lb', gob:'15–25 lb', lat:'5–10 lb', curl:'10–15 lb' } : { db:'4–8 kg', gob:'6–12 kg', lat:'2–4 kg', curl:'4–7 kg' };
}
const INJ_TIPS = {
  knees:'<b>Knees:</b> squat only to a comfortable depth (box squat or leg press), keep your knees tracking over your toes, and skip jumping for now. Stronger quads and glutes usually make knees feel <i>better</i> over time.',
  back:'<b>Lower back:</b> brace your core on every lift, prefer supported exercises (machines, chest-supported rows), and never round your back under load. Your plan already removes heavy hip-hinge moves.',
  shoulders:'<b>Shoulders:</b> use neutral (palms-facing) grips, keep elbows about 45° from your body on presses, and skip overhead pressing and dips while it\'s sensitive. Never push into pinching pain.',
};
const TOPICS = [
  { k:['before lifting','before workout','before a workout','before the gym','before training','pre workout','pre-workout','preworkout','eat before','before i lift','before i train','before exercising'], a:() => `
    <p>Good question, ${esc(P().name)}! You don't need anything fancy:</p>${ul([
    '<b>2–3 hours before:</b> a normal meal with protein + carbs, e.g. chicken, rice and veggies, or eggs on toast with fruit.',
    '<b>30–60 min before (if hungry):</b> something light: a banana, Greek yogurt, a rice cake with honey, or half a protein shake.',
    '<b>Hydrate:</b> about 500 ml (2 cups) of water in the 2 hours before.',
    '<b>Avoid right before:</b> big, greasy or very high-fiber meals. They sit heavy and can make you queasy.'])}
    <p>Training on an empty stomach in the morning is fine too if you feel good. A coffee 30–60 min before gives a nice boost.</p>` },
  { k:['after workout','after a workout','after lifting','after the gym','after training','post workout','post-workout','recovery meal','eat after'], a:() => `${ul([
    'Aim for <b>25–40 g of protein</b> within a few hours: a protein shake + banana, a chicken wrap, or Greek yogurt with granola.',
    'Add carbs to refuel: rice, potatoes, bread, pasta or fruit.',
    `The "30-minute anabolic window" is mostly a myth. Your <b>total daily protein (${NU().protein} g for you)</b> matters far more than exact timing.`,
    'Rehydrate and get a good night of sleep. That\'s when the real rebuilding happens.'])}` },
  { k:['sore','doms','aching','achy','stiff','next day','can\'t walk','cant walk','hurts to'], a:() => `
    <p>Totally normal! It's called <b>DOMS</b> (Delayed Onset Muscle Soreness). It usually peaks <b>24–72 hours</b> after a new or harder workout and is strongest in your first few weeks.</p>${ul([
    '<b>Why it happens:</b> your muscles are adapting to a new stress. It is <i>not</i> a sign of a good or bad workout, and it fades as your body adapts.',
    `<b>What helps:</b> a 20-minute walk, good sleep, enough protein (${NU().protein} g/day), water, and gentle mobility.`,
    '<b>Can I still train?</b> Yes, mild soreness is fine. Warm up well; it often eases during the session.'])}
    <span class="warnline"><b>See a doctor if:</b> pain is sharp or in a joint, there's major swelling, you can't move the limb normally, or your urine turns dark (cola-colored) after extreme soreness.</span>` },
  { k:['how much weight','what weight','starting weight','start with','how heavy','which weight','pick a weight','choose a weight','too heavy','too light','what weights'], a:() => { const w = startWeights(), rx = prescribe(EX.cable_row); return `
    <p>Start lighter than your ego wants. Seriously! Here's the beginner method:</p><ol>
    <li>Pick a weight you think is easy and do your reps (<b>${rx.reps}</b> on most of your exercises).</li>
    <li>Ask: <b>"Could I have done 2–3 more reps with perfect form?"</b> That's the sweet spot (RIR 2–3).</li>
    <li>Way too easy (5+ reps left)? Go up next set. Form broke down? Go down.</li>
    <li>Write it in the <b>Weight used</b> box on each exercise card so you know where to start next time.</li></ol>
    <p><b>Rough first-day guide:</b> machines, start around the 2nd–3rd plate on the stack. Dumbbell presses and rows: ${w.db} per hand. Goblet squat: ${w.gob}. Lateral raises: ${w.lat}. Curls: ${w.curl}. Adjust from there.</p>`; } },
  { k:['etiquette','gym rules','manners','unwritten','rude','polite'], a:() => `${ul([
    '<b>Re-rack your weights.</b> Put dumbbells and plates back where they belong.',
    '<b>Wipe down equipment</b> after use: benches, handles and mats.',
    '<b>Don\'t hog machines.</b> If someone\'s waiting, let them "work in" (alternate sets with you).',
    '<b>Ask before taking</b> equipment with a towel or bottle on it: "Hey, how many sets do you have left?"',
    '<b>Give space.</b> Don\'t stand right in front of the dumbbell rack or walk directly in front of someone mid-lift.',
    '<b>Phones:</b> no long scrolling while sitting on a machine, and never film other people.',
    '<b>Headphones in = focusing.</b> Wait until they finish their set before asking something.'])}
    <p>Most gym-goers are friendly and remember being new. Asking staff "can you show me how this machine adjusts?" is totally normal.</p>` },
  { k:['nervous','anxious','anxiety','intimidat','scared','embarrass','judg','afraid','shy','awkward','self conscious','self-conscious','everyone is watching','look stupid'], a:() => `
    <p>Gym nerves are incredibly common, and they fade faster than you'd think. A few things that help:</p>${ul([
    '<b>Have a plan.</b> You already do! Open the Train tab and follow it step by step. Wandering is what makes people feel lost.',
    '<b>Go at quieter times:</b> mid-morning, early afternoon, or later evenings.',
    '<b>Start with machines.</b> They have instructions printed on them and feel more controlled.',
    '<b>Headphones + a playlist</b> create your own bubble.',
    '<b>Truth:</b> almost nobody is watching you. Everyone is focused on their own workout (and the mirror 😄).'])}
    <p>Each visit gets easier. By week three it'll feel like your place.</p>` },
  { k:['progress','progressive overload','increase weight','add weight','when to increase','get stronger','plateau','stuck','not improving','go up in weight','add more weight'], a:() => { const rx = prescribe(EX.cable_row); return `
    <p>Use <b>double progression</b>, the simplest way to keep improving:</p><ol>
    <li>Your target range is <b>${rx.reps}</b> reps for most lifts.</li>
    <li>Use the same weight and try to add <b>1 rep</b> somewhere each session.</li>
    <li>When you hit the <b>top of the range on all sets</b> with good form, increase the weight by the smallest step (1–2.5 kg / 2.5–5 lb).</li>
    <li>Reps will drop back to the bottom of the range. That's expected. Build back up and repeat.</li></ol>
    <p>Log your numbers in the <b>Weight used</b> boxes. Stuck for 3+ weeks? Check sleep (7+ hours), protein (${NU().protein} g) and whether you're eating enough.</p>`; } },
  { k:['rest day','how often','how many days','every day','days a week','frequency','overtrain','train daily','work out daily','two days in a row','back to back'], a:() => { const p = P(); return `
    <p>Your plan is <b>${p.days} days/week</b> (${SPLITS[p.days].name}) on ${WEEKDAYS[p.days].join(', ')}.</p>${ul([
    'Muscles grow while you <b>rest</b>, not while you train. Give a muscle about 48 hours before hitting it hard again.',
    'On rest days, stay active: walk, cycle, stretch. That\'s "active recovery".',
    'Training more than planned as a beginner usually means worse recovery, not faster results.',
    'Can\'t make a scheduled day? Shift it to the next day. The order of workouts matters more than the weekday.'])}`; } },
  { k:['rest between','between sets','should i rest','long to rest','rest time','rest period','how long do i rest','rest timer'], a:() => `${ul([
    `<b>Big compound lifts</b> (squats, presses, rows): ${fmtRest(prescribe(EX.cable_row).rest)} for your goal.`,
    '<b>Small isolation moves</b> (curls, raises): 45–60 seconds.',
    'Rest until your breathing has calmed down and you feel ready to do quality reps.',
    'The <b>Rest Timer</b> on the Train tab starts automatically when you check off a set.'])}` },
  { k:['cardio','running','run ','treadmill','walking','steps','hiit','bike','cycling','elliptical','conditioning','stairmaster'], a:() => { const g = P().goal; return `
    <p>Yes, cardio is great for your heart, energy and recovery. How to fit it in for <b>your goal</b>:</p>${ul([
    g === 'lose' ? '<b>Fat loss:</b> aim for 7,000–10,000 daily steps plus 2–3 sessions of 20–30 min easy cardio. Diet still does most of the work.'
      : g === 'muscle' ? '<b>Muscle gain:</b> 2 sessions of 20 min easy cardio per week is plenty. It won\'t "kill your gains" in moderate amounts.'
      : '<b>General fitness:</b> 2–3 sessions of 20–30 min per week, mixing easy and moderately hard efforts.',
    'Do cardio <b>after</b> lifting or on separate days so your legs are fresh for strength work.',
    '"Easy" means you could still hold a conversation. That\'s where most of your cardio should be.',
    'HIIT is optional. It\'s hard on recovery, so keep it to once a week at most while you\'re new.'])}`; } },
  { k:['lose fat','lose weight','weight loss','fat loss','burn fat','belly fat','slim','cutting','get lean','toned','tone up','get skinny'], a:() => { const n = NU(); return `
    <p>Fat loss comes down to a <b>calorie deficit</b>, eating slightly less than you burn. Your plan:</p>${ul([
    `Daily target: <b>~${n.cal} kcal</b> (your maintenance is about ${n.tdee} kcal).`,
    `Hit <b>${n.protein} g protein</b> daily to keep muscle while losing fat. It also keeps you full.`,
    'Keep lifting! It tells your body to keep muscle, so the weight you lose is mostly fat.',
    'Walk more: 7–10k steps per day adds up fast.',
    'Aim to lose <b>0.5–1% of body weight per week</b>. Faster usually means losing muscle and rebounding.'])}
    <p><b>Myth alert:</b> you can't "spot reduce" belly fat with crunches. Fat comes off your whole body over time.</p>`; } },
  { k:['build muscle','gain muscle','bulk','get bigger','hypertrophy','gain weight','muscle growth','grow muscle','put on size','get big'], a:() => { const n = NU(); return `
    <p>Building muscle needs three things: <b>progressive training, enough food, and recovery</b>.</p>${ul([
    `Eat <b>~${n.cal} kcal</b> a day, a small surplus over your ~${n.tdee} kcal maintenance.`,
    `Get <b>${n.protein} g protein</b> spread across 3–4 meals.`,
    'Follow your plan and add reps or weight over time (ask me "how do I progress?").',
    'Sleep 7–9 hours. Growth happens during recovery.',
    'Expect roughly 0.25–0.5 kg (0.5–1 lb) of weight gain per week; much faster is mostly fat.'])}
    <p>Beginners gain muscle faster than anyone. Enjoy these "newbie gains"!</p>`; } },
  { k:['protein','whey','how much protein','protein shake','high protein'], a:() => { const n = NU(); return `
    <p>Your daily protein target is <b>${n.protein} g</b> (about ${n.pf} g per kg${n.bmi > 30 ? ' of a healthy reference weight' : ' of body weight'}).</p>${ul([
    'Split it into 3–4 meals of 25–45 g each.',
    '<b>Easy sources:</b> chicken (30 g per palm-sized portion), eggs (6 g each), Greek yogurt (15–20 g per cup), canned tuna (25 g per can), tofu, lentils, cottage cheese, lean beef.',
    'A protein shake is just convenient food, not magic. Use it when real meals fall short.'])}`; } },
  { k:['supplement','creatine','bcaa','fat burner','vitamin','pills','pre-workout powder','test booster'], a:() => `
    <p>Supplements are the last 5%. Food, sleep and training are the 95%. If you want some:</p>${ul([
    '<b>Creatine monohydrate</b> (3–5 g daily): the most researched, safe and effective option for strength. Optional.',
    '<b>Protein powder:</b> convenient way to hit your protein target.',
    '<b>Vitamin D</b> if you get little sun (ask your doctor to test levels).',
    '<b>Caffeine/coffee</b> before training for energy.',
    '<b>Skip:</b> fat burners, BCAAs (pointless if you eat enough protein), "test boosters".'])}
    <p class="dim small">Check with a doctor or pharmacist before starting supplements, especially with medical conditions or medications.</p>` },
  { k:['warm up','warmup','warm-up','stretch','mobility','cool down','cooldown','flexib'], a:() => `${ul([
    '<b>Before lifting:</b> 3–5 min easy cardio, then dynamic moves: bodyweight squats, glute bridges, arm circles.',
    '<b>Practice sets:</b> do 1–2 light sets of your first exercise before your working weight.',
    '<b>Save long static stretches</b> (holding 30+ seconds) for after your workout or rest days.',
    'The warm-up is built into every workout on the Train tab. Tap it to see the steps.'])}` },
  { k:['form','technique','posture','doing it right','correct way','proper way','am i doing'], a:() => `${ul([
    'Tap <b>How to perform</b> on any exercise card for 3 key cues + the most common mistake.',
    '<b>Film yourself</b> from the side on your phone and compare to the cues.',
    'Use a weight light enough that every rep looks the same, controlled and full range.',
    'Ask a staff member or trainer to watch a set. Most gyms offer a free induction.',
    'If an exercise just feels wrong, tap <b>Swap</b> for an easier or machine alternative.'])}` },
  { k:['pain','injur','hurt','sharp','pinch','tweak','pulled','strain','popped','clicking','knee','lower back','back pain','shoulder','joint'], a:() => { const inj = P().injuries; return `
    <p><b>Soreness vs. pain:</b> dull muscle ache 1–3 days later is normal. Sharp, stabbing, pinching or joint pain during a lift is <b>not</b>. Stop that exercise.</p>${ul([
    'Try a lighter weight, smaller range of motion, or tap <b>Swap</b> for a gentler alternative.',
    'Use the "traffic light" rule: discomfort 0–3/10 that doesn\'t worsen = okay; 4–5 = modify; 6+ = stop.',
    'Pain that lasts more than a few days, swelling, numbness or tingling: see a doctor or physiotherapist.'])}
    ${inj.length ? `<p>Specific to you:</p>${ul(inj.map(x => INJ_TIPS[x]))}` : ''}
    <span class="warnline">I'm a coaching tool, not a medical professional. I can't diagnose injuries.</span>`; } },
  { k:['sleep','tired','fatigue','energy','exhausted','no energy','recover'], a:() => `${ul([
    'Aim for <b>7–9 hours</b> per night. It\'s the most powerful recovery tool there is (and free).',
    'Keep a consistent bedtime, a dark, cool room, and screens away 30–60 min before bed.',
    'Avoid caffeine within ~8 hours of bedtime.',
    'Constantly exhausted? You may be under-eating, under-sleeping or doing too much. Consider a lighter week (a "deload").'])}` },
  { k:['motivat','lazy','consisten','discipline','habit','give up','quit','don\'t feel like','dont feel like','can\'t be bothered'], a:() => `
    <p>Motivation comes and goes. <b>Habits</b> keep you going. Try these:</p>${ul([
    '<b>Schedule it</b> like a meeting: same days, same time.',
    '<b>Lower the bar:</b> on bad days, promise yourself just the warm-up and first exercise. You\'ll usually finish.',
    '<b>Track wins:</b> your streak and workout count on the Progress tab. Don\'t break the chain!',
    '<b>Pack your bag</b> the night before.',
    'Focus on how training makes you <i>feel</i> (energy, mood, sleep). Visible changes come later.'])}` },
  { k:['missed','miss a workout','skipped','fell off','vacation','holiday','was sick','been sick','took a break','time off'], a:() => `${ul([
    'No stress. One missed workout changes nothing. Just do the <b>next workout in your plan</b> (it\'s marked "Up next").',
    'Back after 1–2 weeks off? Use about 80% of your previous weights for the first session.',
    'After being ill, wait until you\'ve been symptom-free for a day or two, then ease back in.',
    'Consistency over months beats perfection over weeks.'])}` },
  { k:['water','hydrat','drink','thirsty','dehydrat'], a:() => { const n = NU(); return `
    <p>Your daily water target is about <b>${n.waterL} L</b> (${n.glasses} glasses of 250 ml)${isImp() ? `, roughly ${Math.round(n.waterL * 33.8)} oz` : ''}.</p>${ul([
    'Drink a glass when you wake up and with every meal.',
    'Sip during your workout, about 500 ml per hour of training.',
    'Pale yellow urine = well hydrated. Dark = drink more.',
    'Track your glasses on the Fuel tab.'])}`; } },
  { k:['machine','free weight','dumbbell or','barbell','which equipment','equipment','smith'], a:() => `${ul([
    '<b>Machines:</b> easiest to learn, very safe, great for beginners and for finishing a muscle off.',
    '<b>Dumbbells:</b> more freedom and balance work; each side works on its own.',
    '<b>Barbells:</b> best for heavy strength work once your technique is solid. Learn with light weights first.',
    'All three build muscle. Your plan mixes machines and dumbbells, and you can tap <b>Swap</b> anytime.'])}` },
  { k:['how long should my workout','how long should a workout','how long is a workout','workout take','long workouts','time at the gym','how much time','how long at the gym','long should i train','long should i work out','long should i workout'], a:() => { const d = S.activeDay || 0; return `
    <p>Your current workout takes about <b>${dayMinutes(d)} minutes</b> including the warm-up.</p>${ul([
    '45–75 minutes is the sweet spot for beginners.',
    'Longer isn\'t better. Quality sets with focus beat 2-hour sessions.',
    'Short on time? Do the first 3–4 exercises (the big compound lifts) and leave the rest.'])}`; } },
  { k:['wear','shoes','clothes','outfit','gloves','bring','gym bag','pack','towel'], a:() => `${ul([
    '<b>Clothes:</b> anything comfortable you can squat and move in.',
    '<b>Shoes:</b> flat, stable trainers are better for lifting than very cushioned running shoes.',
    '<b>Bring:</b> water bottle, small towel, headphones, padlock, and this app.',
    'Gloves are optional. Calluses are normal and harmless.'])}` },
  { k:['breathe','breathing','brace','bracing','hold my breath','exhale','inhale'], a:() => `${ul([
    '<b>General rule:</b> breathe in as you lower the weight, breathe out as you push or pull it.',
    '<b>Bracing for big lifts:</b> take a breath into your belly, tighten your abs like you\'re about to be poked, then do the rep.',
    'Don\'t hold your breath for long sets. Breathe between reps.',
    'Feeling dizzy or light-headed? Stop, sit down, and breathe normally.'])}` },
  { k:['bulky','too big','look bulky','manly','too muscular'], a:() => `
    <p>Lifting weights will <b>not</b> make you accidentally bulky. Building significant muscle takes years of dedicated training and eating in a surplus.</p>${ul([
    'In your first months you\'ll look firmer, more defined, and stand taller.',
    'The "toned" look people want = some muscle + lower body fat. Lifting builds the muscle part.',
    'You\'re fully in control. If you ever feel too muscular, just maintain.'])}` },
  { k:['alcohol','beer','wine','drinking','party','hangover'], a:() => `${ul([
    'Occasional drinks won\'t ruin your progress. Regular heavy drinking will hurt recovery, sleep and muscle growth.',
    'Alcohol has ~7 kcal per gram, so drinks add up fast. Count them in your daily calories.',
    'Skip training while hungover or still drunk. Coordination and judgment are off.',
    'Alternate alcoholic drinks with water.'])}` },
  { k:['how long until','see results','when will i see','results','how fast','timeline','how soon','notice a difference','first results'], a:() => `${ul([
    '<b>Weeks 1–4:</b> you\'ll feel better, sleep better, and get stronger quickly as your nervous system learns the moves.',
    '<b>Weeks 4–8:</b> clothes start fitting differently and others may start to notice.',
    '<b>Months 3–6:</b> clear visible changes in muscle and/or body fat with consistent training and nutrition.',
    'Take progress photos and log your weight weekly on the Progress tab. The mirror is a bad judge day to day.'])}` },
  { k:['deload','burnout','burned out','overtrained','beat up'], a:() => `
    <p>A <b>deload</b> is a planned easier week: same exercises, but about half the sets and lighter weights.</p>${ul([
    'Beginners usually only need one every 8–10 weeks, or when you feel run-down, achy and progress stalls.',
    'It\'s not lost progress. You usually come back stronger.'])}` },
  { k:['my workout','workout today','todays workout','today\'s workout','what should i train','my plan','my program','my routine','next workout','what do i do today','what am i doing today'], a:() => { const n = nextDayIndex(), day = S.plan.days[n]; return `
    <p>Your next workout is <b>${esc(day.name)}</b> (${esc(day.focus)}), about ${dayMinutes(n)} minutes:</p>
    <ol>${day.items.map(it => { const e = EX[it.exId], rx = prescribe(e); return `<li><b>${esc(e.n)}</b>: ${rx.sets} × ${rx.reps}</li>`; }).join('')}</ol>
    <p>Open the <b>Train</b> tab to start. Don't forget the 5-minute warm-up!</p>`; } },
  { k:['diet','what should i eat','what to eat','meal','food','nutrition','calorie','macro','carbs','fats','eat healthy'], a:() => { const n = NU(); return `
    <p>Your daily targets (see the Fuel tab for more):</p>${ul([
    `<b>Calories:</b> ~${n.cal} kcal`, `<b>Protein:</b> ${n.protein} g`, `<b>Carbs:</b> ~${n.carbs} g · <b>Fats:</b> ~${n.fat} g`])}
    <p><b>Simple plate rule:</b> half your plate veggies, a quarter protein, a quarter carbs, plus a thumb of healthy fat. Eat mostly whole foods and keep treats to around 10–20% of your calories.</p>`; } },
  { k:[/\b(hi|hello|hey|hiya|yo|sup|good morning|good evening)\b/], a:() => `<p>Hey ${esc(P().name)}! 👋 I'm your coach. Ask me anything about training, food, soreness, gym etiquette or motivation, or tap one of the quick questions below.</p>` },
  { k:[/\b(thanks|thank you|thx|cheers|ty)\b/], a:() => `<p>Anytime, ${esc(P().name)}! Keep showing up. Consistency is the real secret. 💪</p>` },
];
function normQ(t) { return ' ' + t.toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
function coachReply(q) {
  const t = normQ(q); let best = null, score = 0;
  for (const topic of TOPICS) {
    let s = 0;
    for (const k of topic.k) {
      if (k instanceof RegExp) { if (k.test(t)) s += 3; }
      else if (t.includes(' ' + k)) s += k.length;
    }
    if (s > score) { score = s; best = topic; }
  }
  if (best) return best.a();
  return `<p>Hmm, I don't have a confident answer for that one yet. I'm best at beginner topics like:</p>${ul([
    'Food before/after training, protein, water', 'Soreness, pain, sleep and recovery', 'Starting weights, progression and form', 'Gym etiquette and nerves', 'Cardio, fat loss and muscle gain'])}
    <p class="dim small">Tip: add your own OpenAI or Gemini API key under <b>Live AI</b> to ask absolutely anything.</p>`;
}
function mdLite(text) {
  const lines = esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').split('\n');
  let out = '', list = null;
  const close = () => { if (list) { out += `</${list}>`; list = null; } };
  for (let raw of lines) {
    const l = raw.trim();
    if (/^[-*•]\s+/.test(l)) { if (list !== 'ul') { close(); out += '<ul>'; list = 'ul'; } out += `<li>${l.replace(/^[-*•]\s+/, '')}</li>`; }
    else if (/^\d+[.)]\s+/.test(l)) { if (list !== 'ol') { close(); out += '<ol>'; list = 'ol'; } out += `<li>${l.replace(/^\d+[.)]\s+/, '')}</li>`; }
    else if (!l) close();
    else { close(); out += `<p>${l.replace(/^#{1,6}\s*/, '')}</p>`; }
  }
  close(); return out;
}
function systemPrompt() {
  const p = P(), n = NU();
  const plan = S.plan.days.map(d => `${d.name}: ${d.items.map(it => EX[it.exId].n).join(', ')}`).join(' | ');
  return `You are "Coach", a warm, encouraging Certified Strength & Conditioning Coach helping a COMPLETE BEGINNER at the gym. Use plain, non-intimidating language, short paragraphs and bullet points. Keep answers under 180 words. Put safety first: for pain or medical issues, never diagnose; recommend seeing a doctor or physiotherapist. Do not recommend extreme diets or unsafe practices.
User profile: name ${p.name}; age ${p.age}; gender ${p.gender}; goal ${({lose:'lose fat',muscle:'build muscle',general:'general fitness/strength'})[p.goal]}; trains ${p.days} days/week; weight ${round1(p.weightKg)} kg; height ${Math.round(p.heightCm)} cm; joint limitations: ${p.injuries.length ? p.injuries.map(x => INJ_LABEL[x]).join(', ') : 'none'}.
Targets: ${n.cal} kcal/day, ${n.protein} g protein, ${n.waterL} L water. Preferred units: ${p.units}.
Current plan: ${plan}.`;
}
async function callLLM(question) {
  const ai = S.ai, model = (ai.model || '').trim() || (ai.provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4.1-mini');
  const hist = S.chat.slice(-9, -1).map(m => ({ role:m.role === 'user' ? 'user' : 'assistant', text:m.role === 'user' ? m.text : htmlToText(m.html) }));
  const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 30000);
  try {
    if (ai.provider === 'gemini') {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method:'POST', signal:ctrl.signal, headers:{ 'Content-Type':'application/json', 'x-goog-api-key':ai.key.trim() },
        body:JSON.stringify({ systemInstruction:{ parts:[{ text:systemPrompt() }] },
          contents:[...hist.map(h => ({ role:h.role === 'user' ? 'user' : 'model', parts:[{ text:h.text }] })), { role:'user', parts:[{ text:question }] }],
          generationConfig:{ temperature:0.6, maxOutputTokens:700 } })
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((j.error && j.error.message) || `HTTP ${res.status}`);
      const txt = (((j.candidates || [])[0] || {}).content || {}).parts;
      if (!txt) throw new Error('Empty response');
      return txt.map(p => p.text || '').join('');
    }
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method:'POST', signal:ctrl.signal, headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + ai.key.trim() },
      body:JSON.stringify({ model, temperature:0.6, max_tokens:600,
        messages:[{ role:'system', content:systemPrompt() }, ...hist.map(h => ({ role:h.role, content:h.text })), { role:'user', content:question }] })
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((j.error && j.error.message) || `HTTP ${res.status}`);
    const c = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!c) throw new Error('Empty response');
    return c;
  } finally { clearTimeout(to); }
}
function htmlToText(h) { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent.replace(/\s+\n/g, '\n').trim(); }
const liveAI = () => S.ai.enabled && S.ai.key.trim().length > 10;
let coachBusy = false;
async function ask(q) {
  q = (q || '').trim(); if (!q || coachBusy) return;
  coachBusy = true;
  S.chat.push({ role:'user', text:q.slice(0, 500) });
  renderMsgs(true);
  let html, src;
  if (liveAI()) {
    try { html = mdLite(await callLLM(q)); src = `Live AI · ${S.ai.provider === 'gemini' ? 'Gemini' : 'OpenAI'}`; }
    catch (e) {
      html = coachReply(q) + `<span class="warnline">Live AI unavailable (${esc(String(e.message || e).slice(0, 140))}). Answered with the offline coach instead.</span>`;
      src = 'Offline coach';
    }
  } else {
    await new Promise(r => setTimeout(r, 450 + Math.random() * 400));
    html = coachReply(q); src = 'Offline coach';
  }
  S.chat.push({ role:'coach', html, src });
  if (S.chat.length > 60) S.chat = S.chat.slice(-60);
  save(); coachBusy = false;
  renderMsgs(false);
}
function welcomeMsg() {
  return `<p>Hey ${esc(P().name)}! I'm your coach. 👋</p><p>Ask me anything a beginner might wonder: what to eat, why you're sore, how heavy to lift, or how not to annoy people at the gym. Tap a quick question below to start.</p>`;
}
function renderMsgs(typing) {
  const box = $('#msgs'); if (!box) return;
  box.innerHTML = `<div class="msg coach">${welcomeMsg()}</div>` +
    S.chat.map(m => m.role === 'user' ? `<div class="msg user">${esc(m.text)}</div>` : `<div class="msg coach">${m.html}<span class="src">${esc(m.src || 'Coach')}</span></div>`).join('') +
    (typing ? '<div class="msg coach typing" aria-label="Coach is typing"><i></i><i></i><i></i></div>' : '');
  const inp = $('#chatIn'), btn = $('#chatSend');
  if (inp) inp.disabled = !!typing; if (btn) btn.disabled = !!typing;
  scrollMsgs();
  if (!typing && inp && S.tab === 'coach' && window.innerWidth > 900) inp.focus();
}
function scrollMsgs() { const b = $('#msgs'); if (b) requestAnimationFrame(() => { b.scrollTop = b.scrollHeight; }); }
function renderCoach() {
  const el = $('#tab-coach'); if (!S.profile) { el.innerHTML = ''; return; }
  const live = liveAI(), ai = S.ai;
  el.innerHTML = `<div class="coach-grid">
    <div class="card chat">
      <div class="chat-head"><div class="coach-av">${ICON.chat}</div><div style="flex:1"><b>Ask Your Coach</b>
        <div class="status ${live ? 'live' : ''}"><i></i>${live ? `Live AI · ${ai.provider === 'gemini' ? 'Gemini' : 'OpenAI'}` : 'Offline coach · works without internet'}</div></div>
        <button class="btn ghost sm" data-action="chatClear" title="Clear conversation">${ICON.trash}<span>Clear</span></button></div>
      <div class="msgs" id="msgs" aria-live="polite"></div>
      <div class="chips">${CHIPS.map(c => `<button class="chip" data-action="ask" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <form class="chat-form" id="chatForm"><input id="chatIn" placeholder="Ask about training, food, soreness…" autocomplete="off" maxlength="500" aria-label="Your question"><button class="btn primary" id="chatSend" aria-label="Send">${ICON.send}</button></form>
    </div>
    <aside class="stack">
      <div class="card"><div class="sec-title">${ICON.key}<h3>Live AI (optional)</h3></div>
        <p class="muted small" style="margin-bottom:12px">The coach works 100% offline. For open-ended questions, paste your own API key to get live answers personalized with your profile.</p>
        <form id="aiForm">
          <label class="switch" style="padding-top:0">Use live AI answers<input type="checkbox" name="enabled" ${ai.enabled ? 'checked' : ''}></label>
          <label class="field"><span>Provider</span><select name="provider"><option value="openai" ${ai.provider === 'openai' ? 'selected' : ''}>OpenAI</option><option value="gemini" ${ai.provider === 'gemini' ? 'selected' : ''}>Google Gemini</option></select></label>
          <label class="field"><span>API key</span><input name="key" type="password" autocomplete="off" value="${esc(ai.key)}" placeholder="Paste your key"></label>
          <label class="field"><span>Model (optional)</span><input name="model" value="${esc(ai.model)}" placeholder="${ai.provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4.1-mini'}"><small>Any chat model your account can use.</small></label>
          <div style="display:flex;gap:8px"><button class="btn primary sm" style="flex:1" type="submit">Save</button>${ai.key ? '<button class="btn danger sm" type="button" data-action="aiForget">Remove key</button>' : ''}</div>
        </form>
        <p class="dim small" style="margin-top:12px">Your key is stored only in this browser and sent directly to the provider. Don't save it on shared computers.</p>
      </div>
      <div class="card"><div class="sec-title">${ICON.info}<h3>Good to know</h3></div>
        <p class="muted small">Your coach knows your goal, schedule, targets and limitations, so answers are tailored to you. For pain or medical questions, always consult a qualified professional.</p></div>
    </aside></div>`;
  renderMsgs(false);
}

/* =========================================================
   Nutrition tab
   ========================================================= */
function wedge(cx, cy, r, a0, a1) {
  const rad = a => (a - 90) * Math.PI / 180;
  const x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0));
  const x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
  return `M${cx} ${cy}L${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z`;
}
function plateSVG() {
  return `<svg viewBox="0 0 240 220" role="img" aria-label="Plate: half vegetables, a quarter protein, a quarter carbs, plus a thumb of fats">
    <circle cx="110" cy="110" r="104" fill="#1f2834" stroke="#2f3d51" stroke-width="2"/>
    <circle cx="110" cy="110" r="88" fill="#0f141b"/>
    <path d="${wedge(110, 110, 84, 180, 360)}" fill="#34d399"/>
    <path d="${wedge(110, 110, 84, 0, 90)}" fill="#4cc9f0"/>
    <path d="${wedge(110, 110, 84, 90, 180)}" fill="#ffa94d"/>
    <path d="M110 26V194M110 110H194" stroke="#0f141b" stroke-width="4"/>
    <text x="68" y="114" text-anchor="middle" font-size="14" font-weight="800" fill="#062b1d">VEGGIES</text>
    <text x="68" y="130" text-anchor="middle" font-size="11" font-weight="700" fill="#062b1d">½ plate</text>
    <text x="146" y="80" text-anchor="middle" font-size="12" font-weight="800" fill="#05222c">PROTEIN</text>
    <text x="146" y="94" text-anchor="middle" font-size="10.5" font-weight="700" fill="#05222c">¼ plate</text>
    <text x="146" y="142" text-anchor="middle" font-size="12" font-weight="800" fill="#2d1700">CARBS</text>
    <text x="146" y="156" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2d1700">¼ plate</text>
    <circle cx="214" cy="40" r="20" fill="#a78bfa"/><text x="214" y="44" text-anchor="middle" font-size="10" font-weight="800" fill="#1a0f3d">FATS</text>
  </svg>`;
}
const MEALS = [
  { tag:'No-cook · Breakfast', name:'Greek Yogurt Power Bowl', kcal:430, p:35, items:['250 g (1 cup) plain Greek yogurt','A handful of berries + ½ banana','30 g oats or granola','1 tsp honey + sprinkle of nuts'] },
  { tag:'No-cook · Lunch', name:'Tuna & Bean Wrap', kcal:480, p:40, items:['1 can tuna (drained), mixed with a spoon of yogurt or light mayo','½ can rinsed beans or sweetcorn','Large whole-wheat wrap + lettuce, tomato','Salsa or hot sauce to taste'] },
  { tag:'Basic cook · Dinner', name:'Sheet-Pan Chicken & Potatoes', kcal:560, p:45, items:['150–180 g chicken breast or thighs, cubed','200 g potatoes, cubed + frozen broccoli','1 tbsp olive oil, salt, paprika, garlic','Roast everything at 200°C / 400°F for 25–30 min'] },
  { tag:'5-minute · Any time', name:'Egg Scramble on Toast', kcal:450, p:32, items:['3 eggs (or 2 eggs + egg whites)','Handful of spinach + cherry tomatoes','2 slices whole-grain toast','A piece of fruit on the side'] },
];
function renderNutrition() {
  const el = $('#tab-nutrition'); if (!S.profile) { el.innerHTML = ''; return; }
  const p = S.profile, n = nutrition(p), today = todayISO(), wc = S.water[today] || 0;
  const pc = Math.round(n.protein * 4 / n.cal * 100), fc = Math.round(n.fat * 9 / n.cal * 100), cc = Math.max(0, 100 - pc - fc);
  const goalTxt = { lose:'lose fat', muscle:'build muscle', general:'get fitter and stronger' }[p.goal];
  el.innerHTML = `
  <div style="margin-bottom:18px"><p class="eyebrow">Fuel</p><h1 style="font-size:28px;margin-top:4px">Your daily nutrition targets</h1>
    <p class="muted">Calculated from your profile to help you ${goalTxt}. These are starting points; adjust after 2–3 weeks based on your progress.</p></div>
  <div class="ntiles">
    <div class="stat cal"><small>${ICON.flame}Calories</small><b>${n.cal.toLocaleString()}</b><span>kcal per day</span></div>
    <div class="stat"><small>${ICON.dumbbell}Protein</small><b style="color:var(--blue)">${n.protein} g</b><span>${Math.round(n.protein / 4)}–${Math.round(n.protein / 3)} g × 3–4 meals</span></div>
    <div class="stat"><small>${ICON.bolt}Carbs</small><b style="color:var(--orange)">${n.carbs} g</b><span>energy for training</span></div>
    <div class="stat"><small>${ICON.heart}Fats</small><b style="color:var(--violet)">${n.fat} g</b><span>hormones & health</span></div>
    <div class="stat"><small>${ICON.drop}Water</small><b style="color:var(--blue)">${n.waterL} L</b><span>${n.glasses} glasses${isImp() ? ` · ${Math.round(n.waterL * 33.8)} oz` : ''}</span></div>
  </div>
  <div class="grid2" style="margin-bottom:16px">
    <div class="card"><div class="sec-title">${ICON.fuel}<h3>Beginner Plate Guide</h3></div>
      <div class="plate-wrap">${plateSVG()}
        <div class="legend">
          <div><i style="background:#34d399"></i><div><b>Half: vegetables & fruit</b><span>Fiber, vitamins, keeps you full</span></div></div>
          <div><i style="background:#4cc9f0"></i><div><b>Quarter: lean protein</b><span>Chicken, fish, eggs, tofu, Greek yogurt</span></div></div>
          <div><i style="background:#ffa94d"></i><div><b>Quarter: smart carbs</b><span>Rice, potatoes, oats, whole-grain bread</span></div></div>
          <div><i style="background:#a78bfa"></i><div><b>A thumb of fats</b><span>Olive oil, nuts, avocado, cheese</span></div></div>
        </div></div>
      <p class="small muted" style="margin-top:16px"><b style="color:var(--text)">Your daily calorie split</b></p>
      <div class="mbar"><div style="width:${pc}%;background:#4cc9f0">Protein ${pc}%</div><div style="width:${cc}%;background:#ffa94d">Carbs ${cc}%</div><div style="width:${fc}%;background:#a78bfa">Fat ${fc}%</div></div>
      <p class="small dim">No food scale? Use your hand per meal:</p>
      <div class="hands"><div><b>1–2 palms</b>protein</div><div><b>1–2 cupped hands</b>carbs</div><div><b>2 fists</b>veggies</div><div><b>1–2 thumbs</b>fats</div></div>
    </div>
    <div class="stack">
      <div class="card"><div class="sec-title">${ICON.drop}<h3>Today's hydration</h3></div>
        <p class="muted small">Tap a glass each time you drink 250 ml (about 8 oz).</p>
        <div class="glasses">${Array.from({ length:Math.max(n.glasses, wc) }, (_, k) => `<button class="glass ${k < wc ? 'on' : ''}" data-action="waterSet" data-n="${k + 1}" aria-label="Glass ${k + 1}"><svg viewBox="0 0 30 38"><path class="w" d="M6 9h18l-2.2 25H8.2z"/><path class="o" d="M4 3h22l-3 32H7z"/></svg></button>`).join('')}</div>
        <div style="display:flex;align-items:center;gap:10px"><button class="iconbtn" data-action="waterAdd" data-n="-1" aria-label="Remove a glass">${ICON.minus}</button>
          <b class="num" style="font-size:20px">${wc} / ${n.glasses}</b><span class="muted small">glasses · ${round1(wc * 0.25)} L</span>
          <button class="iconbtn" data-action="waterAdd" data-n="1" aria-label="Add a glass" style="margin-left:auto">${ICON.plus}</button></div>
        <div class="bar" style="margin-top:12px"><i style="width:${Math.min(100, wc / n.glasses * 100)}%;background:var(--blue)"></i></div>
      </div>
      <div class="card"><div class="sec-title">${ICON.info}<h3>How we calculated this</h3></div>
        <ul class="ticks small" style="margin:0">
          <li><span><b>Resting burn (BMR):</b> ~${n.bmr} kcal (Mifflin-St Jeor formula)</span></li>
          <li><span><b>Daily burn (TDEE):</b> ~${n.tdee} kcal at ${p.days} training days/week (×${n.af})</span></li>
          <li><span><b>Goal adjustment:</b> ${n.adj}</span></li>
          <li><span><b>Protein:</b> ${n.pf} g per kg${n.bmi > 30 ? ' of a healthy reference weight' : ''}; fats ~28% of calories; carbs fill the rest</span></li>
          <li><span><b>Water:</b> 35 ml per kg + 0.5 L for training</span></li>
        </ul>
        <p class="dim small" style="margin-top:10px">Estimates only. Pregnant, breastfeeding, or managing a medical condition? Consult a doctor or registered dietitian.</p>
      </div>
    </div>
  </div>
  <div class="card"><div class="sec-title">${ICON.flame}<h3>Easy meal ideas</h3><span class="muted small" style="margin-left:auto">No-cook or basic cooking</span></div>
    <div class="meals">${MEALS.map(m => `<div class="meal"><span class="tag">${m.tag}</span><h4>${m.name}</h4><ul>${m.items.map(i => `<li>${i}</li>`).join('')}</ul>
      <div class="mm"><span class="tag m">~${m.p} g protein</span><span class="tag">~${m.kcal} kcal</span><span class="tag">${Math.round(m.p / n.protein * 100)}% of your protein</span></div></div>`).join('')}</div>
    <div class="grid2" style="margin-top:14px">
      <p class="note"><b>Pre-workout snack (30–60 min before):</b> banana + yogurt, rice cakes with honey, or toast with peanut butter.</p>
      <p class="note"><b>Post-workout:</b> any of the meals above, or a protein shake + fruit if your next meal is a while away.</p>
    </div>
  </div>`;
}

/* =========================================================
   Learn tab: Survival guide + Dictionary
   ========================================================= */
const DICT = [
  ['Rep (Repetition)','Training','One complete movement of an exercise, like lowering and lifting a dumbbell once.','"Do 10 reps" means do the movement 10 times in a row.'],
  ['Set','Training','A group of reps done back-to-back before you rest.','"3 sets of 10" = 10 reps, rest, 10 reps, rest, 10 reps.'],
  ['Rest Period','Training','The break between sets so your muscles and breathing recover. Beginners usually rest 60–120 seconds.','The Rest Timer on the Train tab handles this for you.'],
  ['RPE (Rate of Perceived Exertion)','Training','A 1–10 scale of how hard a set felt. 10 means absolute max, nothing left. Beginners should mostly train around RPE 7–8.','RPE 8 ≈ you could have done 2 more reps.'],
  ['RIR (Reps in Reserve)','Training','How many more good reps you could have done when you stopped. The flip side of RPE.','Stop with 2–3 RIR while you\'re learning a movement.'],
  ['Progressive Overload','Training','Gradually making workouts a little harder over time (more reps, more weight, or better control) so your body keeps adapting.','Last week 3×10 at 10 kg → this week 3×11 at 10 kg.'],
  ['Double Progression','Training','A simple overload method: first add reps until you hit the top of your range on every set, then add a little weight and start back at the bottom.','8–12 range: hit 12, 12, 12 → add weight → aim for 8+ again.'],
  ['Compound Exercise','Training','A movement that uses several joints and big muscle groups at once. The most bang for your buck.','Squats, rows, presses, deadlifts.'],
  ['Isolation Exercise','Training','A single-joint movement that focuses on one muscle.','Biceps curls, leg curls, lateral raises.'],
  ['Range of Motion (ROM)','Training','How far you move through an exercise. Full, controlled range usually builds more strength and muscle than half reps.',''],
  ['Tempo','Training','How fast you lift and lower. A beginner-friendly tempo: lower in 2–3 seconds, lift with control in about 1 second.',''],
  ['Failure','Training','The point where you can\'t complete another rep with good form. Beginners don\'t need to go to failure; stop 1–3 reps short.',''],
  ['Superset','Training','Doing two exercises back-to-back with no rest in between, then resting. Saves time.','Biceps curls immediately followed by triceps pushdowns.'],
  ['Split','Training','How you divide your training across the week.','Full Body, Upper/Lower, Push/Pull/Legs.'],
  ['Warm-up Set','Training','A lighter practice set before your real sets to groove the movement and prepare your joints.',''],
  ['Working Set','Training','The sets that count, done at your target weight and reps after warming up.',''],
  ['Volume','Training','The total amount of work you do, often counted as hard sets per muscle per week.','Beginners grow well on about 8–12 sets per muscle per week.'],
  ['Hypertrophy','Training','The scientific word for muscle growth.',''],
  ['1RM (One-Rep Max)','Training','The most weight you can lift for a single rep. Beginners don\'t need to test it.',''],
  ['Eccentric / Concentric','Training','Eccentric is the lowering part of a rep (muscle lengthening). Concentric is the lifting part (muscle shortening).','In a curl, lowering the dumbbell is the eccentric.'],
  ['Mind-Muscle Connection','Training','Focusing on feeling the target muscle work during each rep. Especially helpful on isolation exercises.',''],
  ['AMRAP','Training','"As Many Reps As Possible" with good form in one set.',''],
  ['Bracing','Training','Breathing into your belly and tightening your core as if about to be poked. Creates a stable torso for lifting.',''],
  ['Plateau','Training','When progress stalls for a few weeks. Usually fixed by more sleep, enough food, or a small program change.',''],
  ['Deload','Recovery','A planned easier week (fewer sets, lighter weights) so your body can recover and come back stronger. Usually every 8–10 weeks for beginners.',''],
  ['DOMS','Recovery','Delayed Onset Muscle Soreness: the stiffness 1–3 days after a new workout. Normal, and it fades as you adapt.',''],
  ['Active Recovery','Recovery','Light movement on rest days (walking, cycling, stretching) that helps you feel better.',''],
  ['Mobility','Recovery','Your ability to actively move a joint through its full range. Improved with warm-ups and stretching.',''],
  ['Barbell','Equipment','The long straight bar you load plates onto. A standard Olympic bar weighs 20 kg (45 lb).',''],
  ['Dumbbell','Equipment','A short handheld weight. Great for beginners because each side works independently.',''],
  ['Cable Machine','Equipment','A tower with a pulley and weight stack. Clip on handles (rope, bar, D-handle) and adjust the height.','Used for pushdowns, rows and pulldowns.'],
  ['Smith Machine','Equipment','A barbell fixed on vertical rails. More stable than a free barbell, but the path is locked in.',''],
  ['Power Rack (Squat Rack)','Equipment','A steel cage for barbell squats and presses with safety bars that catch the bar if you get stuck.','Set the safeties just below your lowest point.'],
  ['Collars (Clips)','Equipment','Clips that lock plates onto a barbell so they don\'t slide off. Always use them.',''],
  ['Adjustable Bench','Equipment','A bench that can be flat, inclined, or upright for presses, rows and more.',''],
  ['Weight Stack & Pin','Equipment','The column of plates on a machine. Move the pin to choose the weight; the number usually shows the load.',''],
  ['Calories & TDEE','Nutrition','Calories are energy from food. TDEE (Total Daily Energy Expenditure) is how many calories you burn per day, including exercise.',''],
  ['Calorie Deficit / Surplus','Nutrition','Deficit: eating fewer calories than you burn (for fat loss). Surplus: eating more than you burn (to support muscle gain).',''],
  ['Macros','Nutrition','Short for macronutrients: protein, carbohydrates and fats, the three nutrients that provide calories.',''],
  ['Protein','Nutrition','The building block for muscle repair. Found in meat, fish, eggs, dairy, tofu and legumes. Lifters aim for about 1.6–2.2 g per kg of body weight.',''],
  ['Creatine','Nutrition','One of the most researched, safe supplements. 3–5 g daily helps strength and muscle over time. Optional, not required.',''],
  ['Pre-Workout','Nutrition','A supplement usually loaded with caffeine. Not necessary; a coffee does a similar job.',''],
  ['Spotter','Gym Culture','A person who watches your set and can help lift the weight if you get stuck. Ask: "Could you give me a spot?"',''],
  ['Working In','Gym Culture','Sharing a machine by alternating sets with someone. Polite to offer or ask: "Mind if I work in?"',''],
  ['Re-racking','Gym Culture','Putting weights back where they belong when you\'re done. The golden rule of the gym.',''],
  ['PR (Personal Record)','Gym Culture','Your best-ever performance on a lift: more weight or more reps than before. Celebrate them!',''],
  ['Pump','Gym Culture','The temporary full, tight feeling in a muscle during training from increased blood flow.',''],
  ['Form','Gym Culture','The technique you use to perform an exercise. Good form is safer and more effective.',''],
];
const DCATS = ['All','Training','Equipment','Nutrition','Recovery','Gym Culture'];
let dictQ = '', dictCat = 'All';
const GUIDE = [
  ['calendar','Your first visit',['Ask for a <b>free gym tour</b> or induction.','Find the changing rooms, water, and cleaning spray.','Do <b>only the warm-up + first 3 exercises</b>. That\'s a win.','Use light weights and focus on the form cues.']],
  ['shield','Gym etiquette 101',['<b>Re-rack</b> your weights and <b>wipe</b> equipment.','Ask "how many sets left?" before using taken gear.','Let others <b>work in</b> between your sets.','Don\'t stand in front of the dumbbell rack.']],
  ['bag','What to bring',['Water bottle & small towel','Flat, stable trainers','Headphones & a padlock','This app, with your plan ready']],
  ['chart','The golden rule of progress',['Write down every weight you use.','Add <b>1 rep</b> or a <b>little weight</b> each week.','Top of rep range on all sets → go heavier.','Consistency beats intensity, every time.']],
  ['gear','Machine setup basics',['Line up the joint that moves with the machine\'s <b>pivot point</b> (often marked with a dot).','Adjust seat height <b>before</b> loading.','Push the pin all the way into the stack.','Start light; increase after the first set.']],
  ['stop','Stop and get help if…',['Sharp, stabbing or pinching pain','Chest pain, dizziness or unusual shortness of breath','Numbness or tingling','Joint swelling after training']],
];
function renderLearn() {
  const el = $('#tab-learn');
  el.innerHTML = `
  <div style="margin-bottom:18px"><p class="eyebrow">Learn</p><h1 style="font-size:28px;margin-top:4px">Beginner Survival Guide</h1><p class="muted">Everything nobody tells you before your first weeks at the gym.</p></div>
  <div class="guide">${GUIDE.map(([ic, t, items]) => `<div class="card gcard"><h4>${ICON[ic]}${t}</h4><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>
  <div class="sec-title">${ICON.book}<h2 style="font-size:22px">Gym Dictionary</h2><span class="muted small" id="dictCount" style="margin-left:auto"></span></div>
  <div class="dsearch">${ICON.search}<input class="input" id="dictSearch" type="search" placeholder="Search terms like RPE, deload, spotter…" value="${esc(dictQ)}" aria-label="Search dictionary"></div>
  <div class="cats" id="dictCats"></div>
  <div class="dlist" id="dictList"></div>`;
  renderDictList();
}
function hl(text) {
  const t = esc(text); if (!dictQ) return t;
  const q = esc(dictQ).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return t.replace(new RegExp(`(${q})`, 'ig'), '<mark>$1</mark>');
}
function renderDictList() {
  const q = dictQ.toLowerCase();
  const list = DICT.filter(([t, c, d, e]) => (dictCat === 'All' || c === dictCat) && (!q || (t + ' ' + d + ' ' + e).toLowerCase().includes(q)));
  $('#dictCats').innerHTML = DCATS.map(c => `<button class="chip ${c === dictCat ? 'on' : ''}" data-action="dictCat" data-c="${c}">${c}</button>`).join('');
  $('#dictCount').textContent = `${list.length} term${list.length === 1 ? '' : 's'}`;
  $('#dictList').innerHTML = list.length ? list.map(([t, c, d, e]) => `<div class="term"><header><h4>${hl(t)}</h4><span class="tag">${c}</span></header><p>${hl(d)}</p>${e ? `<span class="ex">${hl(e)}</span>` : ''}</div>`).join('')
    : `<div class="empty" style="grid-column:1/-1">No terms found for "${esc(dictQ)}". <button class="btn sm" data-action="askGo" data-q="${esc(dictQ)}" style="margin-left:6px">Ask the coach</button></div>`;
}

/* =========================================================
   Progress tab
   ========================================================= */
function mondayOf(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }
function streaks() {
  const target = S.profile.days, counts = {};
  S.workouts.forEach(w => { const k = isoDate(mondayOf(parseISO(w.date))); counts[k] = (counts[k] || 0) + 1; });
  const thisMon = mondayOf(new Date());
  const prev = d => { const x = new Date(d); x.setDate(x.getDate() - 7); return x; };
  let cur = 0, c = thisMon;
  if ((counts[isoDate(c)] || 0) >= target) cur = 1;
  c = prev(c);
  while ((counts[isoDate(c)] || 0) >= target) { cur++; c = prev(c); }
  let best = 0, run = 0;
  if (S.workouts.length) {
    let w = mondayOf(parseISO(S.workouts.map(x => x.date).sort()[0]));
    while (w <= thisMon) { if ((counts[isoDate(w)] || 0) >= target) { run++; best = Math.max(best, run); } else if (isoDate(w) !== isoDate(thisMon)) run = 0; const n = new Date(w); n.setDate(n.getDate() + 7); w = n; }
  }
  return { cur, best:Math.max(best, cur), thisWeek:counts[isoDate(thisMon)] || 0, target };
}
function renderProgress() {
  const el = $('#tab-progress'); if (!S.profile) { el.innerHTML = ''; return; }
  const st = streaks(), totalSets = S.workouts.reduce((a, w) => a + (w.done || 0), 0);
  const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
  const delta = ws.length > 1 ? kgDisp(ws[ws.length - 1].kg) - kgDisp(ws[0].kg) : 0;
  // habit grid: 12 weeks, Monday-first rows
  const start = mondayOf(new Date()); start.setDate(start.getDate() - 7 * 11);
  const done = new Set(S.workouts.map(w => w.date)), today = todayISO();
  let cells = '';
  for (let k = 0; k < 84; k++) {
    const d = new Date(start); d.setDate(start.getDate() + k); const iso = isoDate(d);
    cells += `<i class="${done.has(iso) ? 'on' : ''} ${iso > today ? 'future' : ''} ${iso === today ? 'today' : ''}" title="${fmtDate(iso)}${done.has(iso) ? ' · workout' : ''}"></i>`;
  }
  el.innerHTML = `
  <div style="margin-bottom:18px"><p class="eyebrow">Progress</p><h1 style="font-size:28px;margin-top:4px">Your progress & habits</h1><p class="muted">Show up, log it, watch the trend. Small wins compound.</p></div>
  <div class="stats" style="margin-bottom:16px">
    <div class="stat"><small>${ICON.flame}Weekly streak</small><b>${st.cur}</b><span>week${st.cur === 1 ? '' : 's'} hitting ${st.target} workouts · best ${st.best}</span></div>
    <div class="stat"><small>${ICON.calendar}This week</small><b>${st.thisWeek} / ${st.target}</b><span>${st.thisWeek >= st.target ? 'Target hit! 🎉' : `${st.target - st.thisWeek} to go`}</span></div>
    <div class="stat"><small>${ICON.trophy}Total workouts</small><b>${S.workouts.length}</b><span>since you started</span></div>
    <div class="stat"><small>${ICON.check}Sets completed</small><b>${totalSets}</b><span>logged across all sessions</span></div>
  </div>
  <div class="grid2">
    <div class="card"><div class="sec-title">${ICON.scale}<h3>Body weight</h3>
      ${ws.length > 1 ? `<span class="tag ${(S.profile.goal === 'lose' ? delta <= 0 : S.profile.goal === 'muscle' ? delta >= 0 : true) ? 'm' : ''}" style="margin-left:auto">${delta > 0 ? '+' : ''}${round1(delta)} ${wUnit()} since start</span>` : ''}</div>
      <div class="chart-box"><canvas id="wChart" height="240" aria-label="Body weight chart" role="img"></canvas></div>
      <form class="wform" id="weightForm">
        <label class="field"><span>Date</span><input type="date" name="date" value="${today}" max="${today}" required></label>
        <label class="field"><span>Weight (${wUnit()})</span><input type="number" name="w" step="0.1" inputmode="decimal" placeholder="${kgDisp(S.profile.weightKg)}" required></label>
        <button class="btn primary" type="submit">${ICON.plus}Log</button>
      </form>
      <p class="dim small" style="margin-top:10px">Weigh in 1–2× per week, first thing in the morning after the bathroom. Daily numbers bounce around; watch the trend.</p>
    </div>
    <div class="card"><div class="sec-title">${ICON.calendar}<h3>Workout habit · last 12 weeks</h3></div>
      <div class="habit" aria-label="Workout calendar">${cells}</div>
      <div class="hlabels"><span>${fmtDate(isoDate(start))}</span><span>Today</span></div>
      <p class="dim small" style="margin-top:10px">Each column is a week (Mon → Sun). Green squares are completed workouts.</p>
    </div>
  </div>
  <div class="grid2" style="margin-top:16px">
    <div class="card"><div class="sec-title">${ICON.dumbbell}<h3>Workout history</h3></div>
      <div class="hist">${S.workouts.length ? S.workouts.slice().reverse().slice(0, 30).map(w => `<div class="hrow"><span class="d">${fmtDate(w.date)}</span><span class="t"><b>${esc(w.day)}</b><small>${w.done} of ${w.total} sets completed</small></span><button data-action="delWorkout" data-id="${w.id}" aria-label="Delete workout">${ICON.trash}</button></div>`).join('')
        : '<div class="empty">No workouts yet. Finish your first one on the Train tab! 💪</div>'}</div></div>
    <div class="card"><div class="sec-title">${ICON.scale}<h3>Weight check-ins</h3></div>
      <div class="hist">${ws.length ? ws.slice().reverse().map(w => `<div class="hrow"><span class="d">${fmtDate(w.date)}</span><span class="t"><b class="num">${kgDisp(w.kg)} ${wUnit()}</b></span><button data-action="delWeight" data-date="${w.date}" aria-label="Delete check-in">${ICON.trash}</button></div>`).join('')
        : '<div class="empty">No check-ins yet.</div>'}</div></div>
  </div>`;
  if (S.tab === 'progress') requestAnimationFrame(drawWeightChart);
}
function drawWeightChart() {
  const c = $('#wChart'); if (!c || !S.profile) return;
  const w = c.parentElement.clientWidth; if (!w) return;
  const h = 240, dpr = window.devicePixelRatio || 1;
  c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  const cs = getComputedStyle(document.documentElement), col = n => cs.getPropertyValue(n).trim();
  const accent = col('--accent'), line = col('--line'), muted = col('--muted');
  ctx.font = '12px ' + col('--font');
  const data = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date)).map(x => ({ t:parseISO(x.date).getTime(), v:kgDisp(x.kg), d:x.date }));
  if (!data.length) { ctx.fillStyle = muted; ctx.textAlign = 'center'; ctx.fillText('Log your weight to see your trend', w / 2, h / 2); return; }
  const pad = { l:46, r:16, t:16, b:30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  let mn = Math.min(...data.map(p => p.v)), mx = Math.max(...data.map(p => p.v));
  const span = Math.max(mx - mn, 2); mn -= span * 0.2; mx += span * 0.2;
  const t0 = data[0].t, t1 = data[data.length - 1].t;
  const X = t => t1 === t0 ? pad.l + iw / 2 : pad.l + (t - t0) / (t1 - t0) * iw;
  const Y = v => pad.t + (1 - (v - mn) / (mx - mn)) * ih;
  ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.fillStyle = muted; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let k = 0; k <= 4; k++) {
    const v = mn + (mx - mn) * k / 4, y = Y(v);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
    ctx.fillText(round1(v).toFixed(1), pad.l - 8, y);
  }
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillText(fmtDate(data[0].d), pad.l, h - 8);
  if (data.length > 1) { ctx.textAlign = 'right'; ctx.fillText(fmtDate(data[data.length - 1].d), w - pad.r, h - 8); }
  if (data.length > 1) {
    const g = ctx.createLinearGradient(0, pad.t, 0, pad.t + ih);
    g.addColorStop(0, 'rgba(196,241,53,.28)'); g.addColorStop(1, 'rgba(196,241,53,0)');
    ctx.beginPath(); ctx.moveTo(X(data[0].t), Y(data[0].v));
    data.forEach(p => ctx.lineTo(X(p.t), Y(p.v)));
    ctx.lineTo(X(t1), pad.t + ih); ctx.lineTo(X(t0), pad.t + ih); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); data.forEach((p, k) => k ? ctx.lineTo(X(p.t), Y(p.v)) : ctx.moveTo(X(p.t), Y(p.v)));
    ctx.strokeStyle = accent; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
  }
  data.forEach((p, k) => {
    ctx.beginPath(); ctx.arc(X(p.t), Y(p.v), k === data.length - 1 ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = k === data.length - 1 ? accent : '#0f141b'; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
  });
  const last = data[data.length - 1];
  ctx.fillStyle = col('--text'); ctx.font = '700 12px ' + col('--font'); ctx.textAlign = X(last.t) > w - 70 ? 'right' : 'left';
  ctx.fillText(`${last.v} ${wUnit()}`, X(last.t) + (ctx.textAlign === 'right' ? -8 : 8), Y(last.v) - 10);
}

/* =========================================================
   Profile tab
   ========================================================= */
function renderProfile() {
  const el = $('#tab-profile'); if (!S.profile) { el.innerHTML = ''; return; }
  const p = S.profile;
  el.innerHTML = `
  <div style="margin-bottom:18px"><p class="eyebrow">Profile</p><h1 style="font-size:28px;margin-top:4px">Your profile & settings</h1><p class="muted">Update your details anytime. Your nutrition targets and workout prescriptions update automatically.</p></div>
  <div class="grid2" style="align-items:start">
    <form class="card pform ${p.units === 'imperial' ? 'imperial' : ''}" id="profileForm" novalidate>
      ${profileFormHTML(p, false)}
      <div class="ob-err" id="pfErr" role="alert"></div>
      <button class="btn primary block" type="submit">${ICON.check}Save changes</button>
    </form>
    <div class="stack">
      <div class="card"><div class="sec-title">${ICON.dumbbell}<h3>Your current plan</h3></div>
        <p style="margin-bottom:10px"><b>${SPLITS[S.plan.daysPerWeek].name}</b></p>
        <div class="hist" style="max-height:none">${S.plan.days.map(d => `<div class="hrow"><span class="d">${d.weekday}</span><span class="t"><b>${esc(d.name)}</b><small>${d.items.map(it => esc(EX[it.exId].n)).join(' · ')}</small></span></div>`).join('')}</div>
        <p class="dim small" style="margin:12px 0">Changing training days or limitations rebuilds your plan. Rebuilding also undoes any swaps you made.</p>
        <button class="btn block" data-action="regenPlan">${ICON.reset}Rebuild plan from scratch</button>
      </div>
      <div class="card"><div class="sec-title">${ICON.shield}<h3>Your data</h3></div>
        <p class="muted small" style="margin-bottom:12px">Everything (profile, plan, logs, chat) is saved only in this browser's local storage. Nothing is uploaded unless you enable Live AI on the Coach tab.</p>
        <button class="btn danger block" data-action="resetAll">${ICON.trash}Reset all data</button>
      </div>
    </div>
  </div>`;
}
function saveProfile(form) {
  const np = readForm(form), err = validateProfile(np);
  if (err) { $('#pfErr').textContent = err; return; }
  $('#pfErr').textContent = '';
  const old = S.profile;
  const rebuild = np.days !== old.days || np.injuries.slice().sort().join() !== old.injuries.slice().sort().join();
  const weightChanged = Math.abs(np.weightKg - old.weightKg) > 0.05;
  S.profile = Object.assign({}, old, np);
  if (rebuild) { S.plan = generatePlan(S.profile); S.setLog = {}; S.activeDay = 0; }
  if (weightChanged) upsertWeight(todayISO(), np.weightKg, false);
  save(); renderAll(); switchTab('profile');
  toast(rebuild ? 'Saved! Your workout plan was rebuilt.' : 'Profile saved.');
}
function upsertWeight(date, kg, syncProfile = true) {
  S.weights = S.weights.filter(w => w.date !== date);
  S.weights.push({ date, kg:round1(kg) });
  S.weights.sort((a, b) => a.date.localeCompare(b.date));
  if (syncProfile) S.profile.weightKg = S.weights[S.weights.length - 1].kg;
}

/* =========================================================
   Render all + header
   ========================================================= */
function renderAll() {
  $('#hdrAvatar').textContent = S.profile ? S.profile.name.charAt(0).toUpperCase() : '?';
  renderWorkout(); renderCoach(); renderNutrition(); renderLearn(); renderProgress(); renderProfile();
  $('#timerDock').innerHTML = timerViewHTML(true);
  updateTimerUI();
}

/* =========================================================
   Event handling (delegated)
   ========================================================= */
const actions = {
  tab: el => switchTab(el.dataset.tab),
  day: el => { S.activeDay = +el.dataset.d; save(); renderWorkout(); },
  toggleSet: el => {
    const d = +el.dataset.d, i = +el.dataset.i, s = +el.dataset.s;
    const ex = EX[S.plan.days[d].items[i].exId], rx = prescribe(ex), log = getLog(d, i, rx.sets);
    log[s] = !log[s]; save(); refreshCard(d, i);
    if (log[s]) {
      const { total, done } = dayProgress(d);
      if (done === total) { timerReset(); toast('All sets done! Tap "Finish workout" to log it. 🎉'); }
      else if (S.settings.autoRest) timerStart(rx.rest);
    }
  },
  swapOpen: el => openSwap(+el.dataset.d, +el.dataset.i, el),
  swapPick: el => {
    const d = +el.dataset.d, i = +el.dataset.i, id = el.dataset.id;
    S.plan.days[d].items[i].exId = id; delete S.setLog[logKey(d, i)]; save();
    refreshCard(d, i); toast(`Swapped to ${EX[id].n}`);
  },
  finishWorkout: () => {
    const d = S.activeDay, { total, done } = dayProgress(d);
    if (!done) { toast('Check off at least one set first.'); return; }
    S.workouts.push({ id:Date.now(), date:todayISO(), dayIdx:d, day:S.plan.days[d].name, done, total });
    S.plan.days[d].items.forEach((_, i) => delete S.setLog[logKey(d, i)]);
    S.activeDay = nextDayIndex(); timerReset(); save();
    renderWorkout(); renderProgress();
    const st = streaks();
    toast(`Workout logged! ${st.thisWeek}/${st.target} this week. Great job! 💪`);
    window.scrollTo({ top:0, behavior:'smooth' });
  },
  resetDay: () => {
    if (!confirm('Uncheck all completed sets for this workout?')) return;
    S.plan.days[S.activeDay].items.forEach((_, i) => delete S.setLog[logKey(S.activeDay, i)]);
    save(); renderWorkout();
  },
  timerStart: el => timerStart(+el.dataset.s),
  timerToggle: () => timerToggle(),
  timerReset: () => timerReset(),
  timerAdd: el => timerAdd(+el.dataset.s),
  ask: el => ask(el.dataset.q),
  askGo: el => { switchTab('coach'); ask(el.dataset.q); },
  chatClear: () => { if (!S.chat.length || confirm('Clear the whole conversation?')) { S.chat = []; save(); renderMsgs(false); } },
  aiForget: () => { S.ai.key = ''; S.ai.enabled = false; save(); renderCoach(); toast('API key removed from this browser.'); },
  dictCat: el => { dictCat = el.dataset.c; renderDictList(); },
  waterAdd: el => { const t = todayISO(); S.water[t] = Math.max(0, (S.water[t] || 0) + +el.dataset.n); pruneWater(); save(); renderNutrition(); },
  waterSet: el => { const t = todayISO(), n = +el.dataset.n; S.water[t] = (S.water[t] || 0) === n ? n - 1 : n; pruneWater(); save(); renderNutrition(); },
  delWorkout: el => {
    if (!confirm('Delete this workout from your history?')) return;
    S.workouts = S.workouts.filter(w => String(w.id) !== el.dataset.id); save(); renderProgress(); renderWorkout();
  },
  delWeight: el => {
    if (S.weights.length <= 1) { toast('Keep at least one weight check-in.'); return; }
    if (!confirm('Delete this weight check-in?')) return;
    S.weights = S.weights.filter(w => w.date !== el.dataset.date);
    S.profile.weightKg = S.weights[S.weights.length - 1].kg;
    save(); renderProgress(); renderNutrition();
  },
  regenPlan: () => {
    if (!confirm('Rebuild your plan? Any exercise swaps and checked sets will be reset.')) return;
    S.plan = generatePlan(S.profile); S.setLog = {}; S.activeDay = 0; save(); renderAll(); toast('Plan rebuilt.');
  },
  resetAll: () => {
    if (!confirm('Delete ALL your data (profile, plan, history, chat, API key)? This cannot be undone.')) return;
    localStorage.removeItem(STORE_KEY); S = defaultState(); timerReset(); renderAll(); openOnboard();
  },
  obNext: () => obNext(),
  obBack: () => { if (obStep > 0) { obStep--; showObStep(); } },
};
function pruneWater() { const keys = Object.keys(S.water).sort(); while (keys.length > 60) delete S.water[keys.shift()]; }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'units') onUnitsChange(t.closest('form'));
  else if (t.name === 'injury') onInjuryChange(t);
  else if (t.dataset.load) { S.loads[t.dataset.load] = t.value.trim().slice(0, 24); save(); toast('Weight saved for next time.'); }
  else if (t.dataset.setting) { S.settings[t.dataset.setting] = t.checked; save(); }
  else if (t.name === 'provider' && t.closest('#aiForm')) { const m = $('#aiForm [name="model"]'); m.placeholder = t.value === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4.1-mini'; }
});
document.addEventListener('input', e => {
  if (e.target.id === 'dictSearch') { dictQ = e.target.value.trim(); renderDictList(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.closest('#obForm') && e.target.tagName === 'INPUT') { e.preventDefault(); obNext(); }
});
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'chatForm') { const i = $('#chatIn'); const q = i.value; i.value = ''; ask(q); }
  else if (f.id === 'aiForm') {
    const fd = new FormData(f);
    S.ai = { enabled:!!fd.get('enabled'), provider:fd.get('provider'), key:String(fd.get('key') || '').trim(), model:String(fd.get('model') || '').trim() };
    if (S.ai.enabled && S.ai.key.length <= 10) { S.ai.enabled = false; toast('Add a valid API key to enable live AI.'); }
    else toast(S.ai.enabled ? 'Live AI enabled.' : 'Settings saved. Using the offline coach.');
    save(); renderCoach();
  }
  else if (f.id === 'profileForm') saveProfile(f);
  else if (f.id === 'weightForm') {
    const date = f.date.value, v = parseFloat(f.w.value);
    const kg = isImp() ? v / LB : v;
    if (!date || date > todayISO()) { toast('Pick a valid date (not in the future).'); return; }
    if (!(kg >= 30 && kg <= 300)) { toast('Please enter a realistic weight.'); return; }
    upsertWeight(date, kg); save(); renderProgress(); renderNutrition();
    toast('Weight logged. Consistency is key!');
  }
});
let rsT;
window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if (S.tab === 'progress') drawWeightChart(); updateTimerUI(); }, 150); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && timer.running) timerTick(); });
window.addEventListener('storage', e => { if (e.key === STORE_KEY) { S = loadState(); if (S.profile) renderAll(); } });

/* =========================================================
   Init
   ========================================================= */
(function init() {
  buildNav();
  if (S.profile && !S.plan) { S.plan = generatePlan(S.profile); save(); }
  if (S.plan && S.plan.days.some(d => d.items.some(it => !EX[it.exId]))) { S.plan = generatePlan(S.profile); S.setLog = {}; save(); }
  if (!S.profile) { renderAll(); openOnboard(); return; }
  S.activeDay = nextDayIndex();
  renderAll();
  switchTab(S.tab || 'workout');
})();
