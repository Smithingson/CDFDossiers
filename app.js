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
    { k: 'w', label: 'Wing', options: ['Field', 'Engineering', 'Research'], colors: ['#3a4535', '#2f4a7a', '#523357'], noOther: true, req: true },
    { k: 'p', label: 'Pronouns', type: 'text', max: 30 },
    { k: 'ph', label: 'Photo link (optional)', type: 'url', max: 300 },
    { k: 'pc', type: 'crop' },
    { k: 'u', label: 'Player Username', type: 'text', max: 40, req: true },
    { k: 'd', label: 'Discord Username', type: 'text', max: 40 },
  ] },
  { n: 2, title: 'FIRST IMPRESSION', ins: 'What people notice first. Pick one in each list.', fields: [
    { k: 'lk', label: 'Look', options: ['weathered', 'clean-cut', 'scarred', 'gaunt', 'heavyset', 'patched-together'] },
    { k: 'dm', label: 'Demeanor', options: ['calm', 'blunt', 'warm', 'guarded', 'jittery', 'wry'] },
    { k: 'ks', label: 'Keepsake', options: ["someone else's dog tags", 'a pre-Flash photograph', 'a dead radio', "a child's toy", 'first-muster armband'] },
  ] },
  { n: 3, title: 'PERSONALITY', ins: 'Pick a best and worst trait. Write one habit yourself.', fields: [
    { k: 'bt', label: 'Best Trait', options: ['dependable', 'compassionate', 'resourceful', 'brave', 'patient', 'honest'] },
    { k: 'wt', label: 'Worst Trait', options: ['reckless', 'bitter', 'stubborn', 'secretive', 'cowardly', 'vengeful'] },
    { k: 'hb', label: 'Habit or Quirk', type: 'text', max: 120 },
    { k: 'fr', label: 'What Scares Them Most', options: ['losing another home', 'being forgotten', 'the sky lighting up again', 'becoming what they fight'] },
  ] },
  { n: 4, title: 'BACKGROUND', ins: "Where they came from. Then tell one scar's story.", fields: [
    { k: 'fl', label: 'When the Flash Hit, They Were', options: ['born after it', 'too young to remember', "in a city that's gone now", 'in uniform', 'in a shelter', 'on the road'] },
    { k: 'bf', label: 'Before the CDF, They Were a', options: ['scavenger', 'farmer', 'settlement guard', 'medic', 'mechanic', 'drifter', 'raider'] },
    { k: 'ls', label: 'Who They Left Behind or Lost', options: ['family', 'a partner', 'a mentor', 'a whole settlement', "no one, and that's the problem"] },
    { k: 'sc', label: 'The Story Behind One Scar', type: 'long', max: 400 },
  ] },
  { n: 5, title: 'MOTIVES', ins: 'Pick one reason and 1–2 drives. Finish both lines.', fields: [
    { k: 'wj', label: 'Why They Joined the CDF', options: ['to protect people', 'food and a rifle', 'revenge', 'they believe in rebuilding', 'nowhere else to go', "someone else's idea"] },
    { k: 'dr', label: 'What Drives Them (pick 1–2)', type: 'multi', max: 2, options: ['Duty', 'Redemption', 'Vengeance', 'Belonging', 'Ambition', 'Survival'] },
    { k: 'wm', label: 'What They Want Most', type: 'text', max: 160 },
    { k: 'ln', label: "A Line They Won't Cross", type: 'text', max: 160 },
  ] },
  { n: 6, title: 'LOYALTY', ins: 'How they really feel about the CDF. Pick one.', fields: [
    { k: 'ly', label: 'How They See the CDF', options: ['true believer', 'loyal to their squad, not command', 'has doubts', 'here for the people, not the cause', 'using it for their own ends'] },
  ] },
  { n: 7, title: 'CONNECTIONS', ins: 'Optional. Name other CDF characters you know.', fields: [
    { k: 'c1', type: 'conn', before: '', after: ' and I go back to before the CDF.', q: 'What happened between you?' },
    { k: 'c2', type: 'conn', before: 'I owe ', after: ' my life.', q: 'How?' },
  ] },
];
const FIELDS = STEPS.flatMap(s => s.fields);
FIELDS.forEach(f => { if (f.options && !f.type) f.type = 'pick'; });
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
    else if (f.type === 'conn') { const a = v.map(x => (x || '').trim()); if (a[0] || a[2]) o[f.k] = a; }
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
    if (f.type === 'multi') { if (Array.isArray(v)) d[f.k] = v.filter(x => okIdx(f, x) || typeof x === 'string').slice(0, f.max); }
    else if (f.type === 'pick') { if (okIdx(f, v) || (typeof v === 'string' && !f.noOther)) d[f.k] = v; }
    else if (f.type === 'conn') { if (Array.isArray(v)) d[f.k] = [0, 1, 2].map(i => typeof v[i] === 'string' ? v[i] : ''); }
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
    const txt = otherOn ? 'other:' : 'other: ____';
    opts.append(edit
      ? h('button', { type: 'button', class: `opt v${f.options.length % 3}${otherOn ? ' pk' : ''}`, 'aria-pressed': String(otherOn), onclick: () => { toggle(''); refresh(!otherOn); } }, txt)
      : h('span', { class: otherOn ? `pk v${f.options.length % 3}` : null }, txt));
  }
  wrap.append(h('div', { class: 'lbl', id: `l-${f.k}` }, f.label + (edit && f.req ? ' *' : '')), opts);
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
  const set = e => { data[f.k] = e.target.value; if (onInput) onInput(); };
  let body;
  if (edit && f.type === 'long') body = h('textarea', { class: 'hand in lined', id, maxlength: f.max, rows: 4, oninput: set }, v);
  else if (edit) body = h('input', { class: `hand in ${extraClass || ''}`, id, type: f.type === 'url' ? 'url' : 'text', maxlength: f.max, value: v, placeholder: f.type === 'url' ? 'https://i.imgur.com/…' : null, required: f.req, oninput: set });
  else body = h('div', { class: `hand ${f.type === 'long' ? 'lined' : ''} ${extraClass || ''}` }, v || ' ');
  return h('div', { class: 'field' }, edit ? h('label', { class: 'lbl', for: id }, f.label + (f.req ? ' *' : '')) : h('div', { class: 'lbl' }, f.label), body);
}

function connEl(f, edit) {
  const [n, l, t] = Array.isArray(data[f.k]) ? data[f.k] : ['', '', ''];
  if (edit) {
    const upd = (i, v) => { const a = data[f.k] || ['', '', '']; a[i] = v; data[f.k] = a; };
    return h('div', { class: 'field conn' },
      h('div', { class: 'ty' }, f.before,
        h('input', { class: 'hand in inline', maxlength: 60, value: n, placeholder: 'character name', 'aria-label': 'Character name', oninput: e => upd(0, e.target.value) }),
        f.after),
      h('input', { class: 'hand in', maxlength: 160, value: t, placeholder: f.q, 'aria-label': f.q, oninput: e => upd(2, e.target.value) }),
      h('input', { class: 'hand in small', type: 'url', maxlength: 300, value: l, placeholder: 'link to their dossier (optional)', 'aria-label': 'Link to their dossier (optional)', oninput: e => upd(1, e.target.value) }));
  }
  if (!n && !t) return null;
  const href = safeUrl(l);
  const name = href ? h('a', { class: 'hand', href }, n || 'unnamed') : h('span', { class: 'hand' }, n || '____');
  return h('div', { class: 'field conn' }, h('div', { class: 'ty' }, f.before, name, f.after), t ? h('div', { class: 'hand' }, t) : null);
}

function fieldEl(f, edit) {
  if (f.type === 'conn') return connEl(f, edit);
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

function identity(edit) {
  let photo = photoEl(edit);
  let timer;
  const photoChanged = () => {   // new link = new photo: reset its framing
    clearTimeout(timer);
    timer = setTimeout(() => { delete data.pc; const n = photoEl(true); photo.replaceWith(n); photo = n; }, 400);
  };
  return [
    h('div', { class: 'idrow' }, photo, h('div', {}, textEl(FIELD.n, edit, 'big'), pickEl(FIELD.w, edit), textEl(FIELD.p, edit))),
    edit ? textEl(FIELD.ph, edit, null, photoChanged) : null,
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
  const shown = kids.filter(Boolean);
  sec.append(...shown);
  if (n === 7 && !edit && !shown.length) sec.append(h('p', { class: 'empty' }, 'No connections on file.'));
  return sec;
}
const arrow = (label, pos) => h('div', { class: `arr ${pos || ''}`, 'aria-hidden': 'true' }, label ? h('span', {}, label) : null);
const snake = label => h('div', { class: 'snake', 'aria-hidden': 'true' },
  h('div', { class: 'wide' }, h('i', { class: 's1' }), h('i', { class: 's2' }), h('i', { class: 's3' }), h('i', { class: 's4' }), h('span', {}, label)),
  arrow(label, 'narrow'));

function header(edit) {
  const wing = FIELD.w.options[data.w];
  return h('header', { class: 'head' },
    h('div', {},
      h('div', { class: 'small-caps' }, 'FORM CDF-1 · CONFIDENTIAL'),
      h('h1', {}, 'CIVIL DEFENSE FRONT'),
      h('div', { class: 'sub' }, 'PERSONNEL DOSSIER')),
    h('div', { class: 'head-right' },
      h('div', { class: 'small-caps' }, 'FILE NO. ', h('span', { class: 'fileno' }, edit ? 'PENDING' : fileNo())),
      !edit && wing ? h('div', { class: 'stamp' }, wing.toUpperCase()) : null));
}

function recruitBox(err) {
  const inp = h('input', { class: 'code-in', id: 'code-in', placeholder: 'paste a dossier link or code' });
  const note = h('p', { class: 'note', role: 'status' }, err || '');
  const load = () => { const c = extractCode(inp.value); if (c) location.hash = 'e=' + c; else note.textContent = "That doesn't look like a dossier link or code."; };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') load(); });
  return h('div', { class: 'box' },
    h('h2', { class: 'box-title' }, 'NEW RECRUIT? START HERE'),
    h('p', {}, 'Follow the arrows from ', h('b', {}, 'Step 1'), ' to ', h('b', {}, 'Step 7'), '. In each list, ',
      h('span', { class: 'pk v1' }, 'pick one'), ' or choose ', h('b', {}, 'other'), ' and ', h('span', { class: 'hand' }, 'write your own'),
      '. When you finish, you get a link to share your dossier.'),
    h('label', { class: 'lbl', for: 'code-in' }, 'Have a code? Load it to edit'),
    h('div', { class: 'load-row' }, inp, h('button', { type: 'button', class: 'btn', onclick: load }, 'LOAD')),
    note);
}

function shareBox(code) {
  const link = location.origin + location.pathname + '#d=' + code;
  const note = h('p', { class: 'note', role: 'status' });
  const copy = (txt, what) => navigator.clipboard.writeText(txt).then(
    () => { note.textContent = `${what} copied.`; },
    () => { note.textContent = `Couldn't copy. Copy it from the address bar instead.`; });
  return h('div', { class: 'box' },
    h('h2', { class: 'box-title' }, 'SHARE THIS DOSSIER'),
    h('p', {}, 'Anyone with the link can read it. To change it, press Edit, then share the new link it gives you.'),
    h('div', { class: 'btns' },
      h('button', { type: 'button', class: 'btn', onclick: () => copy(link, 'Link') }, 'COPY LINK'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => copy(code, 'Code') }, 'COPY CODE'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { location.hash = 'e=' + code; } }, 'EDIT'),
      h('a', { class: 'btn ghost', href: location.pathname }, 'NEW')),
    note);
}

async function submit() {
  const missing = FIELDS.filter(f => f.req && (f.options ? typeof data[f.k] !== 'number' : !(data[f.k] || '').trim())).map(f => f.label);
  const err = $('#err');
  if (missing.length) { err.textContent = 'Still needed: ' + missing.join(', ') + '.'; return; }
  try {
    location.hash = 'd=' + await encode(data);
    window.scrollTo(0, 0);
  } catch {
    err.textContent = "Your browser couldn't make the link. Try an up-to-date Chrome, Edge, Firefox or Safari.";
  }
}

/* ---------- render + routing ---------- */
function render(edit, code, err) {
  document.title = !edit && data.n ? `${data.n} — CDF Dossier` : 'CDF Personnel Dossier';
  const row = (a, b) => h('div', { class: 'row' }, stepEl(a, edit), arrow(`STEP ${b}`, 'side'), stepEl(b, edit));
  const page = h('div', { class: 'page' },
    header(edit),
    edit ? recruitBox(err) : shareBox(code),
    stepEl(1, edit),
    arrow('NEXT: STEP 2', 'at-l'),
    row(2, 3), snake('NEXT: STEP 4'), row(4, 5), snake('NEXT: STEP 6'), row(6, 7),
    edit
      ? [arrow(null, 'at-r'), h('div', { class: 'end' }, h('button', { type: 'button', class: 'submit', onclick: submit }, 'DONE — GENERATE MY LINK'), h('p', { class: 'note', id: 'err', role: 'alert' }))]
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
