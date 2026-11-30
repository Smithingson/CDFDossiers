'use strict';

/* ---------------------------------------------------------------
   SHEET CONTENT
   To add a new option, add it to the END of its list. Codes store
   each choice by its position, so reordering or removing options
   would change what existing dossier links show.
---------------------------------------------------------------- */
const STEPS = [
  { n: 1, title: 'IDENTITY', ins: "Who's playing, and who they are. Photo optional.", fields: [
    { k: 'n', label: 'Character Name', type: 'text', max: 60, req: true },
    { k: 'w', label: 'Assigned Wing', options: ['Field', 'Engineering', 'Research'], colors: ['#3a4535', '#2f4a7a', '#523357'], noOther: true, req: true },
    { k: 'p', label: 'Pronouns', type: 'text', max: 30 },
    { k: 'dob', label: 'Date of Birth', type: 'date' },
    { k: 'hd', label: 'Head', type: 'text', max: 8, ph: `1'3"` },
    { k: 'ht', label: 'Height', type: 'text', max: 8, ph: `5'10"` },
    { k: 'wd', label: 'Width', type: 'text', max: 8, ph: `3'8"` },
    { k: 'dp', label: 'Depth', type: 'text', max: 8, ph: `0'11"` },
    { k: 'ph', label: 'Photo link (optional)', type: 'url', max: 300 },
    { k: 'pc', type: 'crop' },
    { k: 'u', label: 'Player Username', type: 'text', max: 40, req: true },
    { k: 'd', label: 'Discord Username', type: 'text', max: 40 },
  ] },
  { n: 2, title: 'APPEARANCE', ins: 'What people notice first. Pick any that fit, then add any notes.', fields: [
    { k: 'lk', label: 'Look', options: ['weathered', 'clean-cut', 'scarred', 'gaunt', 'heavyset', 'patched-together'] },
    { k: 'dm', label: 'Demeanor', options: ['calm', 'blunt', 'warm', 'guarded', 'jittery', 'wry'] },
    { k: 'an', label: 'Additional Notes', type: 'long', max: 300 },
  ] },
  { n: 3, title: 'PERSONALITY', ins: 'Pick their best and worst traits. Write one habit yourself.', fields: [
    { k: 'bt', label: 'Best Trait', options: ['dependable', 'compassionate', 'resourceful', 'brave', 'patient', 'honest'] },
    { k: 'wt', label: 'Worst Trait', options: ['reckless', 'bitter', 'stubborn', 'secretive', 'cowardly', 'vengeful'] },
    { k: 'hb', label: 'Habit or Quirk', type: 'text', max: 120 },
    { k: 'fr', label: 'What Scares Them Most', options: ['losing another home', 'being forgotten', 'the sky lighting up again', 'becoming what they fight', "Liberty's Legion coming back", 'the CDF becoming the overlords it overthrew'] },
  ] },
  { n: 4, title: 'MOTIVES', ins: 'Pick their reasons and drives. Finish both lines.', fields: [
    { k: 'wj', label: 'Why They Joined the CDF', options: ['to protect people', 'food and a rifle', 'revenge', 'they believe in rebuilding', 'nowhere else to go', "someone else's idea", 'priority water and food rations', "to keep Liberty's Legion from ever coming back"] },
    { k: 'dr', label: 'What Drives Them', type: 'multi', options: ['Duty', 'Redemption', 'Vengeance', 'Belonging', 'Ambition', 'Survival'] },
    { k: 'wm', label: 'Big Dream', type: 'text', max: 160 },
    { k: 'ln', label: "A Line They Won't Cross", type: 'text', max: 160 },
  ] },
  { n: 5, title: 'OUTLOOK', ins: 'How they see the CDF, the wastes and everyone else. Pick any that fit.', fields: [
    { k: 'ly', label: 'How They See the CDF', options: ['true believer', 'loyal to their squad, not command', 'has doubts', 'here for the people, not the cause', 'using it for their own ends', 'worried it could become what it overthrew'] },
    { k: 'ws', label: 'How They See the Wasteland', options: ['a graveyard of the old world', 'a place to rebuild', 'something to survive, nothing more', 'home, the only one they know', 'a resource waiting to be claimed', 'a punishment we earned'] },
    { k: 'of', label: 'How They See Other Factions', options: ['potential allies', 'trade partners, nothing more', 'rivals to keep an eye on', 'threats to be dealt with', 'no different from us', "doesn't trust any of them", "wary of the USCPF's real reasons for being here", "won't give the Wrens an inch"] },
  ] },
  { n: 6, title: 'SITUATIONALS', ins: 'How would they handle it? Write a few sentences for each.', fields: [
    { k: 's1', prompt: true, type: 'long', max: 500, label: "You witness someone steal a cut of meat from a merchant when he's not looking. When you stop and question them, they say they're trying to feed their family. How do you proceed?" },
    { k: 's2', prompt: true, type: 'long', max: 500, label: "On a supply run, your squad finds a wounded stranger by the road. They aren't CDF and won't say where they're from, and your water and medical supplies are already tight. What do you do?" },
    { k: 's3', prompt: true, type: 'long', max: 500, label: "A superior orders you to take a family's water barrels to supply the militia before a raid. The family will struggle without them. How do you respond?" },
    { k: 's4', prompt: true, type: 'long', max: 500, label: "You're escorting a Field Wing trade cart to an outlying camp. Halfway there, a Rangers Guild patrol offers to see you the rest of the way, for a cut of the goods. The road ahead is known raider territory, and the CDF works alongside the Rangers without depending on them. What do you do?" },
    { k: 's5', prompt: true, type: 'long', max: 500, label: "A USCPF patrol is roughing up a Wastelander at Coaltown's gate, accusing them of theft. The USCPF guards the town, and the Triple Council needs both factions getting along. What do you do?" },
    { k: 's6', prompt: true, type: 'long', max: 500, label: "A Wren envoy arrives at the walls asking to speak with the Chiefs about a share of power in Coaltown. Townsfolk in the crowd start throwing stones. You're the nearest CDF member. How do you handle it?" },
  ] },
  { n: 7, title: 'BACKGROUND', ins: 'Where they came from. Then write their backstory: at least a paragraph.', fields: [
    { k: 'bf', label: 'Before the CDF, They Were a', options: ['scavenger', 'farmer', 'settlement guard', 'medic', 'mechanic', 'drifter', 'raider', "a Coaltown local under Liberty's Legion", 'a rail hand on the old corridors'] },
    { k: 'ls', label: 'Who They Left Behind or Lost', options: ['family', 'a partner', 'a mentor', 'a whole settlement', "no one, and that's the problem"] },
    { k: 'sc', label: 'Backstory', type: 'long', min: 400, max: 1500 },
  ] },
];
const FIELDS = STEPS.flatMap(s => s.fields);
FIELDS.forEach(f => { if (f.options && !f.type) f.type = f.noOther ? 'pick' : 'multi'; });   // every list but Wing takes several picks
const FIELD = Object.fromEntries(FIELDS.map(f => [f.k, f]));
const OTHER_MAX = 80;

let data = {};

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c);
  return e;
}
function safeUrl(s) {
  try { const u = new URL(String(s || '').trim()); return u.protocol === 'https:' ? u.href : null; }
  catch { return null; }
}
function fileNo() {
  let x = 2166136261;
  for (const c of `${data.u || ''}|${data.n || ''}`.toLowerCase()) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619) >>> 0; }
  return 'CDF-' + String(x % 10000).padStart(4, '0');
}

/* ---------- code <-> data ---------- */
const toB64 = bytes => { let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64 = str => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function pipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}
function clean(d) {
  const o = {};
  for (const f of FIELDS) {
    const v = d[f.k];
    if (v === undefined) continue;
    if (f.type === 'multi') { const a = v.map(x => typeof x === 'string' ? x.trim() : x).filter(x => x !== ''); if (a.length) o[f.k] = a; }
    else if (f.type === 'crop') { if (d.ph && v.join() !== CROP0.join()) o[f.k] = v.map(n => Math.round(n * 10) / 10); }
    else if (typeof v === 'number') o[f.k] = v;
    else if (v.trim()) o[f.k] = v.trim();
  }
  return o;
}
function normalize(o) {
  const d = {};
  const okIdx = (f, x) => Number.isInteger(x) && x >= 0 && x < f.options.length;
  for (const f of FIELDS) {
    const v = o[f.k];
    if (v === undefined) continue;
    if (f.type === 'multi') d[f.k] = (Array.isArray(v) ? v : [v]).filter(x => okIdx(f, x) || typeof x === 'string').slice(0, f.max);
    else if (f.type === 'pick') { if (okIdx(f, v) || (typeof v === 'string' && !f.noOther)) d[f.k] = v; }
    else if (f.type === 'crop') { if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) d[f.k] = clampCrop(v); }
    else if (typeof v === 'string') d[f.k] = v;
  }
  return d;
}
async function encode(d) {
  const json = JSON.stringify({ v: 1, ...clean(d) });
  return toB64(await pipe(new TextEncoder().encode(json), new CompressionStream('deflate-raw')));
}
async function decode(code) {
  const json = new TextDecoder().decode(await pipe(fromB64(code), new DecompressionStream('deflate-raw')));
  const o = JSON.parse(json);
  if (!o || o.v !== 1) throw new Error('Unknown code version');
  return normalize(o);
}
function extractCode(s) {
  s = String(s || '').trim();
  const m = s.match(/#[de]=([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{8,}$/.test(s) ? s : null;
}

/* ---------- fields ---------- */
function pickEl(f, edit) {
  const multi = f.type === 'multi';
  const val = data[f.k];
  const chosen = multi ? (val || []) : (val === undefined ? [] : [val]);
  const custom = chosen.find(x => typeof x === 'string');
  const otherOn = custom !== undefined;
  const wrap = h('div', { class: 'field' });

  const refresh = focusOther => {
    const n = pickEl(f, true);
    wrap.replaceWith(n);
    if (focusOther) n.querySelector('input')?.focus();
  };
  const toggle = v => {
    const isOther = v === '';
    if (multi) {
      const a = data[f.k] || [];
      const i = isOther ? a.findIndex(x => typeof x === 'string') : a.indexOf(v);
      if (i >= 0) a.splice(i, 1); else { a.push(v); if (a.length > f.max) a.shift(); }
      data[f.k] = a;
    } else if (isOther ? typeof val === 'string' : val === v) delete data[f.k];
    else data[f.k] = v;
  };
  const setCustom = text => {
    if (multi) { const a = data[f.k]; a[a.findIndex(x => typeof x === 'string')] = text; }
    else data[f.k] = text;
  };

  const opts = h('div', { class: 'opts', role: edit ? 'group' : null, 'aria-labelledby': `l-${f.k}` });
  f.options.forEach((o, i) => {
    const on = chosen.includes(i);
    const hl = f.colors ? `--hl: ${f.colors[i]}` : null;
    opts.append(edit
      ? h('button', { type: 'button', class: `opt v${i % 3}${on ? ' pk' : ''}`, style: hl, 'aria-pressed': String(on), onclick: () => { toggle(i); refresh(); } }, o)
      : h('span', { class: on ? `pk v${i % 3}` : null, style: hl }, o));
  });
  if (!f.noOther) {
    const txt = otherOn ? 'custom:' : 'custom: ____';
    opts.append(edit
      ? h('button', { type: 'button', class: `opt v${f.options.length % 3}${otherOn ? ' pk' : ''}`, 'aria-pressed': String(otherOn), onclick: () => { toggle(''); refresh(!otherOn); } }, txt)
      : h('span', { class: otherOn ? `pk v${f.options.length % 3}` : null }, txt));
  }
  wrap.append(h('div', { class: f.prompt ? 'lbl prompt' : 'lbl', id: `l-${f.k}` }, f.label + (edit && f.req ? ' *' : '')), opts);
  if (otherOn) {
    wrap.append(edit
      ? h('input', { class: 'hand in', type: 'text', maxlength: OTHER_MAX, value: custom, placeholder: 'write your own', 'aria-label': `${f.label}: write your own`, oninput: e => setCustom(e.target.value) })
      : h('div', { class: 'hand' }, custom || ' '));
  }
  return wrap;
}

function textEl(f, edit, extraClass, onInput) {
  const v = typeof data[f.k] === 'string' ? data[f.k] : '';
  const id = `f-${f.k}`;
  const count = edit && f.min ? h('p', { class: 'count', role: 'status' }) : null;
  const tally = () => { const n = (data[f.k] || '').trim().length; count.textContent = n >= f.min ? `${n} / ${f.max} characters ✓` : `${n} / ${f.min} characters minimum`; count.classList.toggle('short', n < f.min); };
  const set = e => { data[f.k] = e.target.value; if (onInput) onInput(); if (count) tally(); };
  if (count) tally();
  let body;
  if (edit && f.type === 'long') body = h('textarea', { class: 'hand in lined', id, maxlength: f.max, rows: f.min ? 7 : 4, oninput: set }, v);
  else if (edit) body = h('input', { class: `hand in ${extraClass || ''}`, id, type: f.type === 'url' ? 'url' : 'text', maxlength: f.max, value: v, placeholder: f.ph || (f.type === 'url' ? 'https://i.imgur.com/…' : null), required: f.req, oninput: set });
  else body = h('div', { class: `hand ${f.type === 'long' ? 'lined' : ''} ${extraClass || ''}` }, v || ' ');
  const lbl = f.prompt ? 'lbl prompt' : 'lbl';
  return h('div', { class: 'field' }, edit ? h('label', { class: lbl, for: id }, f.label + (f.req || f.min ? ' *' : '')) : h('div', { class: lbl }, f.label), body, count);
}

function fieldEl(f, edit) {
  if (f.options) return pickEl(f, edit);
  return textEl(f, edit);
}

/* ---------- step 1 layout ---------- */
const CLIP = '<svg width="20" height="50" viewBox="0 0 22 56" fill="none" stroke="#5c5747" stroke-width="2.5"><path d="M7 20 V8 a4 4 0 0 1 8 0 V44 a6 6 0 0 1 -12 0 V14"/></svg>';
const CROP0 = [50, 50, 1];
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const clampCrop = ([x, y, z]) => [clamp(x, 0, 100), clamp(y, 0, 100), clamp(z, 1, 4)];
const cropOf = () => Array.isArray(data.pc) ? data.pc : CROP0;
function applyCrop(img) {
  const [x, y, z] = cropOf();
  img.style.objectPosition = img.style.transformOrigin = `${x}% ${y}%`;
  img.style.transform = `scale(${z})`;
}

function photoEl(edit) {
  const noPhoto = () => h('div', { class: 'nophoto' }, 'NO PHOTO', h('br'), 'ON FILE');
  const clip = h('div', { class: 'clip', 'aria-hidden': 'true' }); clip.innerHTML = CLIP;
  const inner = h('div', { class: 'photo-in' });
  const frame = h('div', { class: 'photo' }, clip, inner);
  const col = h('div', { class: 'photo-col' }, frame);
  const url = safeUrl(data.ph);
  if (!url) { inner.append(noPhoto()); return col; }

  const img = h('img', { src: url, alt: `Photo of ${data.n || 'the character'}`, referrerpolicy: 'no-referrer', draggable: 'false' });
  applyCrop(img);
  inner.append(img);
  if (!edit) { img.addEventListener('error', () => img.replaceWith(noPhoto())); return col; }

  // Edit mode: drag (or arrow keys) to move, slider to zoom.
  const set = (x, y, z) => { data.pc = clampCrop([x, y, z]); applyCrop(img); zoom.value = data.pc[2]; };
  const zoom = h('input', { type: 'range', min: 1, max: 4, step: 0.1, value: cropOf()[2], id: 'crop-zoom', oninput: e => { const [x, y] = cropOf(); set(x, y, +e.target.value); } });
  const controls = h('div', { class: 'crop', hidden: true },
    h('p', { class: 'crop-hint' }, 'Drag the photo to frame it.'),
    h('label', { class: 'lbl', for: 'crop-zoom' }, 'Zoom'), zoom,
    h('button', { type: 'button', class: 'btn ghost small', onclick: () => set(...CROP0) }, 'RESET'));
  col.append(controls);
  img.addEventListener('load', () => { controls.hidden = false; });
  img.addEventListener('error', () => { img.replaceWith(noPhoto()); controls.hidden = true; });

  frame.classList.add('cropping');
  frame.tabIndex = 0;
  frame.setAttribute('aria-label', 'Photo framing. Drag, or use the arrow keys, to move the photo.');
  let drag = null;
  frame.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, c: cropOf() }; frame.setPointerCapture(e.pointerId); });
  frame.addEventListener('pointermove', e => {
    if (!drag) return;
    const [x0, y0, z] = drag.c;
    set(x0 - (e.clientX - drag.x) / frame.clientWidth * 100 / z, y0 - (e.clientY - drag.y) / frame.clientHeight * 100 / z, z);
  });
  const stop = () => { drag = null; };
  frame.addEventListener('pointerup', stop);
  frame.addEventListener('pointercancel', stop);
  frame.addEventListener('keydown', e => {
    const d = { ArrowLeft: [2, 0], ArrowRight: [-2, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] }[e.key];
    if (!d) return;
    e.preventDefault();
    const [x, y, z] = cropOf();
    set(x + d[0], y + d[1], z);
  });
  return col;
}

// The game is set in 2067; the in-game date is today's month and day in that year.
const GAME_YEAR = 2067;
const pad = n => String(n).padStart(2, '0');
const gameDate = () => { const t = new Date(); return new Date(GAME_YEAR, t.getMonth(), t.getDate()); };
const usDate = d => `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function parseDob(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
function ageOn(dob, on) {
  let a = on.getFullYear() - dob.getFullYear();
  if (on.getMonth() < dob.getMonth() || (on.getMonth() === dob.getMonth() && on.getDate() < dob.getDate())) a--;
  return a;
}
function dobEl(edit) {
  const age = h('span', { class: 'age' });
  const showAge = () => { const d = parseDob(data.dob); age.textContent = d && ageOn(d, gameDate()) >= 0 ? `Age ${ageOn(d, gameDate())}` : ''; };
  showAge();
  const d = parseDob(data.dob);
  const body = edit
    ? h('input', { class: 'hand in', id: 'f-dob', type: 'date', value: data.dob || '', max: isoDate(gameDate()), oninput: e => { data.dob = e.target.value; showAge(); } })
    : h('div', { class: 'hand' }, d ? usDate(d) : '\u00a0');
  return h('div', { class: 'field' },
    edit ? h('label', { class: 'lbl', for: 'f-dob' }, 'Date of Birth') : h('div', { class: 'lbl' }, 'Date of Birth'),
    h('div', { class: 'dob-row' }, body, age),
    edit ? h('p', { class: 'game-date' }, `In-game date: ${usDate(gameDate())}`) : null);
}
const BUILD = ['hd', 'ht', 'wd', 'dp'];
const buildEl = edit => h('div', { class: 'build' },
  h('div', { class: 'ooc-title' }, edit ? 'BUILD (copy from the character creator)' : 'BUILD'),
  h('div', { class: 'build-grid' }, BUILD.map(k => textEl(FIELD[k], edit))));

function identity(edit) {
  let photo = photoEl(edit);
  let timer;
  const photoChanged = () => {   // new link = new photo: reset its framing
    clearTimeout(timer);
    timer = setTimeout(() => { delete data.pc; const n = photoEl(true); photo.replaceWith(n); photo = n; }, 400);
  };
  return [
    h('div', { class: 'idrow' }, photo, h('div', {}, textEl(FIELD.n, edit, 'big'), pickEl(FIELD.w, edit), textEl(FIELD.p, edit), dobEl(edit))),
    edit ? textEl(FIELD.ph, edit, null, photoChanged) : null,
    buildEl(edit),
    h('div', { class: 'ooc' }, h('div', { class: 'ooc-title' }, 'OUT OF CHARACTER'), textEl(FIELD.u, edit), textEl(FIELD.d, edit)),
  ];
}

/* ---------- page pieces ---------- */
function stepEl(n, edit) {
  const s = STEPS[n - 1];
  const sec = h('section', { class: 'sec', 'aria-labelledby': `s${n}` },
    h('h2', { class: 'tab', id: `s${n}` }, `STEP ${n} — ${s.title}`),
    edit ? h('p', { class: 'ins' }, '▸ ' + s.ins) : null);
  const kids = n === 1 ? identity(edit) : s.fields.map(f => fieldEl(f, edit));
  sec.append(...kids.filter(Boolean));
  return sec;
}
const arrow = (label, pos) => h('div', { class: `arr ${pos || ''}`, 'aria-hidden': 'true' }, label ? h('span', {}, label) : null);
const snake = label => h('div', { class: 'snake', 'aria-hidden': 'true' },
  h('div', { class: 'wide' }, h('i', { class: 's1' }), h('i', { class: 's2' }), h('i', { class: 's3' }), h('i', { class: 's4' }), h('span', {}, label)),
  arrow(label, 'narrow'));

function header(edit) {
  const wing = FIELD.w.options[data.w];
  return h('header', { class: 'head' },
    h('div', { class: 'brand' },
      h('img', { class: 'logo', src: 'logo.png', alt: 'Civil Defense Front emblem' }),
      h('div', {},
        h('div', { class: 'small-caps' }, 'FORM CDF-1 · CONFIDENTIAL'),
        h('h1', {}, 'CIVIL DEFENSE FRONT'),
        h('div', { class: 'sub' }, 'PERSONNEL DOSSIER', h('span', { class: 'pk v2 place' }, 'COALTOWN - WENDOVER, UTAH')))),
    h('div', { class: 'head-right' },
      h('div', { class: 'small-caps' }, 'FILE NO. ', h('span', { class: 'fileno' }, edit ? 'PENDING' : fileNo())),
      !edit && wing ? h('div', { class: 'stamp', style: `--stamp: ${FIELD.w.colors[data.w]}` }, `${wing} Wing`.toUpperCase()) : null));
}

function recruitBox(err) {
  const inp = h('input', { class: 'code-in', id: 'code-in', placeholder: 'paste a dossier link or code' });
  const note = h('p', { class: 'note', role: 'status' }, err || '');
  const load = () => { const c = extractCode(inp.value); if (c) location.hash = 'e=' + c; else note.textContent = "That doesn't look like a dossier link or code."; };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') load(); });
  return h('div', { class: 'box' },
    h('h2', { class: 'box-title' }, 'NEW RECRUIT? START HERE'),
    h('p', {}, 'Follow the arrows from ', h('b', {}, 'Step 1'), ' to ', h('b', {}, 'Step 7'), '. In each list, ',
      h('span', { class: 'pk v1' }, 'pick any that fit'), ' or choose ', h('b', {}, 'custom'), ' and ', h('span', { class: 'hand' }, 'write your own'),
      '. When you finish, you get a link to share your dossier.'),
    h('label', { class: 'lbl', for: 'code-in' }, 'Have a code? Load it to edit'),
    h('div', { class: 'load-row' }, inp, h('button', { type: 'button', class: 'btn', onclick: load }, 'LOAD')),
    note);
}

// Short links come from the free is.gd shortener (JSONP, so it works from a static page).
// Each browser remembers the short link it got for a dossier, so is.gd isn't asked twice.
function shorten(link) {
  const key = 'cdf-short:' + link;
  try { const hit = localStorage.getItem(key); if (hit) return Promise.resolve(hit); } catch { /* storage blocked */ }
  return new Promise((resolve, reject) => {
    const cb = 'isgd_' + Math.random().toString(36).slice(2);
    const tag = document.createElement('script');
    const done = () => { delete window[cb]; tag.remove(); clearTimeout(timer); };
    const timer = setTimeout(() => { done(); reject(new Error('timeout')); }, 10000);
    window[cb] = r => {
      done();
      if (r && r.shorturl) { try { localStorage.setItem(key, r.shorturl); } catch { /* storage blocked */ } resolve(r.shorturl); }
      else reject(new Error((r && r.errormessage) || 'no short link'));
    };
    tag.onerror = () => { done(); reject(new Error('network')); };
    tag.src = `https://is.gd/create.php?format=json&callback=${cb}&url=${encodeURIComponent(link)}`;
    document.head.append(tag);
  });
}

function shareBox(code) {
  const link = location.origin + location.pathname + '#d=' + code;
  const note = h('p', { class: 'note', role: 'status' });
  const shortOut = h('input', { class: 'code-in', readonly: true, hidden: true, 'aria-label': 'Short link', onfocus: e => e.target.select() });
  const copy = (txt, what, fallback) => navigator.clipboard.writeText(txt).then(
    () => { note.textContent = `${what} copied.`; },
    () => { note.textContent = `Couldn't copy. ${fallback || 'Copy it from the address bar instead.'}`; });
  const copyShort = async () => {
    note.textContent = 'Making a short link…';
    try {
      const url = await shorten(link);
      shortOut.value = url; shortOut.hidden = false;
      await copy(url, 'Short link', 'Copy it from the box below.');
    } catch {
      note.textContent = "Couldn't make a short link right now. Use Copy Link instead.";
    }
  };
  return h('div', { class: 'box' },
    h('h2', { class: 'box-title' }, 'SHARE THIS DOSSIER'),
    h('p', {}, 'Anyone with the link can read it. Use the short link for Discord. To change your dossier, press Edit, then share the new link it gives you.'),
    h('div', { class: 'btns' },
      h('button', { type: 'button', class: 'btn', onclick: copyShort }, 'COPY SHORT LINK'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => copy(link, 'Link') }, 'COPY LINK'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => copy(code, 'Code') }, 'COPY CODE'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { location.hash = 'e=' + code; } }, 'EDIT'),
      h('a', { class: 'btn ghost', href: location.pathname }, 'NEW')),
    shortOut,
    note);
}

let warned = null;   // the missing-field list the player was last warned about
async function submit() {
  const missing = FIELDS.filter(f => f.req && (f.options ? typeof data[f.k] !== 'number' : !(data[f.k] || '').trim())).map(f => f.label);
  const err = $('#err');
  const short = FIELDS.find(f => f.min && (data[f.k] || '').trim().length < f.min);
  if (short) {
    const n = (data[short.k] || '').trim().length;
    err.textContent = `Your ${short.label.toLowerCase()} needs at least a paragraph (${short.min} characters). You have ${n}.`;
    $(`#f-${short.k}`).focus();
    return;
  }
  if (missing.length && warned !== missing.join('|')) {   // warn once; a second press makes the link anyway
    warned = missing.join('|');
    const many = missing.length > 1;
    err.textContent = `Heads up: ${missing.join(', ')} ${many ? 'are' : 'is'} empty. Fill ${many ? 'them' : 'it'} in, or press the button again to make your link anyway.`;
    $('.submit').textContent = 'MAKE MY LINK ANYWAY';
    return;
  }
  try {
    location.hash = 'd=' + await encode(data);
    window.scrollTo(0, 0);
  } catch {
    err.textContent = "Your browser couldn't make the link. Try an up-to-date Chrome, Edge, Firefox or Safari.";
  }
}

/* ---------- render + routing ---------- */
function render(edit, code, err) {
  warned = null;
  document.title = !edit && data.n ? `${data.n} — CDF Dossier` : 'CDF Personnel Dossier';
  const row = (a, b) => h('div', { class: 'row' }, stepEl(a, edit), arrow(`STEP ${b}`, 'side'), stepEl(b, edit));
  const page = h('div', { class: 'page' },
    header(edit),
    edit ? recruitBox(err) : shareBox(code),
    stepEl(1, edit),
    arrow('NEXT: STEP 2', 'at-l'),
    row(2, 3), snake('NEXT: STEP 4'), row(4, 5), arrow('NEXT: STEP 6', 'at-r'), stepEl(6, edit), arrow('NEXT: STEP 7', 'at-l'), stepEl(7, edit),
    edit
      ? [arrow(null, 'at-l'), h('div', { class: 'end' }, h('button', { type: 'button', class: 'submit', onclick: submit }, 'DONE — GENERATE MY LINK'), h('p', { class: 'note', id: 'err', role: 'alert' }))]
      : h('div', { class: 'foot' }, 'CDF-1 · PERSONNEL RECORD'));
  $('#app').replaceChildren(h('div', { class: 'sheet' }, page));
}

async function route() {
  const m = location.hash.match(/^#([de])=([A-Za-z0-9_-]+)$/);
  data = {};
  if (!m) return render(true);
  try {
    data = await decode(m[2]);
    render(m[1] === 'e', m[2]);
  } catch {
    data = {};
    render(true, null, 'That link or code is damaged or incomplete. Check you copied all of it.');
  }
}
window.addEventListener('hashchange', route);
route();
