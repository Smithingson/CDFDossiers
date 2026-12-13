'use strict';

/* ---------------------------------------------------------------
   SHEET CONTENT
   To add a new option, add it to the END of its list. Codes store
   each choice by its position, so reordering or removing options
   would change what existing dossier links show.
---------------------------------------------------------------- */
const STEPS = [
  { n: 1, title: 'IDENTITY', ins: "Tell us who's playing and who your character is. Add a photo if you have one.", fields: [
    { k: 'n', label: 'Character Name', type: 'text', max: 60, req: true },
    { k: 'w', label: 'Assigned Wing', options: ['Field', 'Engineering', 'Research'], colors: ['#3a4535', '#2f4a7a', '#523357'], noOther: true, req: true, affects: 'rl' },
    { k: 'p', label: 'Pronouns', type: 'text', max: 30 },
    { k: 'rk', label: 'Rank', type: 'select', help: "Put the rank your character will hold if this character sheet gets approved. For example, if you're applying to be a Pioneer, select [LR2] Pioneer.", options: ['[LR1] Volunteer', '[LR2] Pioneer', '[LR3] Veteran', '[SR] Functionary', '[MR] Inspector', '[HR] Superintendent', '[CR] Chief'], noOther: true },
    { k: 'rl', label: 'Role', type: 'select', options: ['Assistant', 'Pathfinder', 'Regulator', 'Foreman', 'Techwright', 'Pilot', 'Architect', 'Bulldozer', 'Paramedic', 'Surgeon', 'Polymath', 'Bishop'],
      wingOf: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2] },   // which Assigned Wing each role belongs to
    { k: 'dob', label: 'Date of Birth', type: 'date' },
    { k: 'hd', label: 'Head', type: 'text', max: 8, ph: `1'3"` },
    { k: 'ht', label: 'Height', type: 'text', max: 8, ph: `5'10"` },
    { k: 'wd', label: 'Width', type: 'text', max: 8, ph: `3'8"` },
    { k: 'dp', label: 'Depth', type: 'text', max: 8, ph: `0'11"` },
    { k: 'ph', label: 'Photo link (optional)', type: 'url', max: 300, hint: 'Photos always show as a square, trimmed to the centre.' },
    { k: 'u', label: 'Player Username', type: 'text', max: 40, req: true },
    { k: 'd', label: 'Discord Username', type: 'text', max: 40 },
  ] },
  { n: 2, title: 'APPEARANCE', ins: 'Think about what people notice when they first meet your character. Pick any that fit, then add anything else in the notes.', fields: [
    { k: 'lk', label: 'Look', options: ['weathered', 'clean-cut', 'scarred', 'gaunt', 'heavyset', 'patched-together'] },
    { k: 'dm', label: 'Demeanor', options: ['calm', 'blunt', 'warm', 'guarded', 'jittery', 'wry'] },
    { k: 'mk', label: 'Distinguishing Marks', options: ['burn scars', 'tattoos', 'missing fingers', 'radiation spots', 'prosthetic', 'glasses'] },
    { k: 'vc', label: 'Voice', options: ['quiet', 'gravelly', 'fast talker', 'thick accent', 'stutters', 'rarely speaks'] },
    { k: 'an', label: 'Additional Notes', type: 'long', max: 300 },
  ] },
  { n: 3, title: 'PERSONALITY', ins: 'Think about how your character acts day to day. Pick their best and worst traits, habits and fears, then add anything else in the notes.', fields: [
    { k: 'bt', label: 'Best Trait', options: ['dependable', 'compassionate', 'resourceful', 'brave', 'patient', 'honest'] },
    { k: 'wt', label: 'Worst Trait', options: ['reckless', 'bitter', 'stubborn', 'secretive', 'cowardly', 'vengeful'] },
    { k: 'hb', label: 'Habit or Quirk', options: ['never sits with their back to a door', 'always fidgeting', 'hums while working', 'stands too close', 'talks to themselves', 'keeps everything they find'] },
    { k: 'fr', label: 'What Scares Them Most', options: ['losing another home', 'being forgotten', 'the sky lighting up again', 'becoming what they fight', "Liberty's Legion coming back", 'the CDF becoming the overlords it overthrew'] },
    { k: 'pn', label: 'Additional Notes', type: 'long', max: 300 },
  ] },
  { n: 4, title: 'MOTIVES', ins: 'Think about why your character signed up and what keeps them going. Pick any that fit, then finish both lines in your own words.', fields: [
    { k: 'wj', label: 'Why They Joined the CDF', options: ['to protect people', 'food and a rifle', 'revenge', 'they believe in rebuilding', 'nowhere else to go', "someone else's idea", 'priority water and food rations', "to keep Liberty's Legion from ever coming back"] },
    { k: 'dr', label: 'What Drives Them', type: 'multi', options: ['Duty', 'Redemption', 'Vengeance', 'Belonging', 'Ambition', 'Survival'] },
    { k: 'wm', label: 'Big Dream', type: 'text', max: 160, box: true },
    { k: 'ln', label: "A Line They Won't Cross", type: 'text', max: 160, box: true },
  ] },
  { n: 5, title: 'OUTLOOK', ins: 'Think about how your character sees the CDF, the wasteland and everyone else in it. Pick any that fit.', fields: [
    { k: 'ly', label: 'How They See the CDF', options: ['true believer', 'loyal to their squad, not command', 'has doubts', 'here for the people, not the cause', 'using it for their own ends', 'worried it could become what it overthrew'] },
    { k: 'ws', label: 'How They See the Wasteland', options: ['a graveyard of the old world', 'a place to rebuild', 'something to survive, nothing more', 'home, the only one they know', 'a resource waiting to be claimed', 'a punishment we earned'] },
    { k: 'of', label: 'How They See Other Factions', options: ['potential allies', 'trade partners, nothing more', 'rivals to keep an eye on', 'threats to be dealt with', 'no different from us', "doesn't trust any of them", 'wary of what other groups really want', "won't give power-hungry groups an inch"] },
  ] },
  { n: 6, title: 'SITUATIONALS', ins: 'Think about how your character would act in these situations. Write a few sentences for each of them.', fields: [
    { k: 's9', prompt: true, type: 'long', max: 1000, label: "Your closest friend in the CDF admits they've been taking extra rations from the stores to feed a sick neighbour. No one else knows. Then an Inspector starts asking questions. What do you do?" },
    { k: 's10', prompt: true, type: 'long', max: 1000, label: "You're outside Coaltown with two others when a sandstorm hits and one of them is badly hurt. Shelter is an hour's walk, carrying them doubles that, and you're low on water. What do you do?" },
    { k: 's11', prompt: true, type: 'long', max: 1000, label: "It's your day off. A stranger at the bar starts loudly mocking the CDF and the people who volunteer for it. Nobody else says anything. How do you react?" },
  ] },
  { n: 7, title: 'BACKGROUND', ins: 'Think about where your character came from and what shaped them. Pick any that fit, then write their backstory: at least a paragraph.', fields: [
    { k: 'bf', label: 'Before the CDF, They Were a', options: ['scavenger', 'farmer', 'guard', 'medic', 'mechanic', 'raider', 'Coaltowner', 'USCPF soldier', 'Ranger guildsman', 'Wrens follower'], hintWhen: [7, 8, 9], hint: "Playing someone who used to belong to another faction? You may need permission from that faction's staff first." },
    { k: 'ls', label: 'Who They Left Behind or Lost', options: ['family', 'a partner', 'a mentor', 'a whole settlement', "no one, and that's the problem"] },
    { k: 'sc', label: 'Backstory', type: 'long', min: 400, soft: 5000, max: 10000 },   // a note shows past soft; max is the hard stop
    { k: 'bl', label: 'Full Backstory Link (optional)', type: 'url', max: 300, ph: 'https://docs.google.com/document/…',
      hint: 'Wrote more than fits? Put your full backstory in a Google Doc set to "Anyone with the link can view" and paste the link here. With a link, the Backstory box above can be short.',
      check: v => v.trim() && !docUrl(v) ? 'This has to be a Google Docs link (https://docs.google.com/…).' : '',
      onInput: () => $('#f-sc')?.dispatchEvent(new Event('input')) },   // re-check the backstory minimum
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
// a full-backstory link lifts the backstory's 400-character minimum
const minOf = f => f.k === 'sc' && docUrl(data.bl) ? 0 : (f.min || 0);
const docUrl = s => { const u = safeUrl(s); return u && new URL(u).hostname === 'docs.google.com' ? u : null; };   // Google Docs links only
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
    else if (f.type === 'pick' || f.type === 'select') { if (okIdx(f, v) || (typeof v === 'string' && !f.noOther)) d[f.k] = v; }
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
  const m = s.match(/[#?&][de]=([A-Za-z0-9_-]+)/);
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
    if (f.affects) {
      const g = FIELD[f.affects];
      if (typeof data[g.k] === 'number' && typeof data[f.k] === 'number' && g.wingOf[data[g.k]] !== data[f.k]) delete data[g.k];
      document.getElementById(`f-${g.k}`)?.closest('.field').replaceWith(selectEl(g, true));
    }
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
  wrap.append(h('div', { class: f.prompt ? 'lbl prompt' : 'lbl', id: `l-${f.k}` }, f.label + (edit && f.req ? ' *' : ''), es(ES[f.k])), opts);
  if (edit && f.hint && (!f.hintWhen || chosen.some(x => f.hintWhen.includes(x)))) wrap.append(h('p', { class: 'hint' }, f.hint));
  if (otherOn) {
    wrap.append(edit
      ? h('input', { class: 'hand in', type: 'text', maxlength: OTHER_MAX, value: custom, placeholder: 'write your own', 'aria-label': `${f.label}: write your own`, oninput: e => setCustom(e.target.value) })
      : h('div', { class: 'hand' }, custom || ' '));
  }
  return wrap;
}

// A small "?" that shows a note on hover, keyboard focus or tap.
const helpTip = f => h('button', { type: 'button', class: 'help', 'aria-label': `About ${f.label}`, 'aria-describedby': `tip-${f.k}` },
  '?', h('span', { class: 'tip', role: 'tooltip', id: `tip-${f.k}` }, f.help));

// Dropdown: one choice (stored by position, like the pick lists), with "Custom..." for a write-in.
function selectEl(f, edit) {
  const v = data[f.k];
  const id = `f-${f.k}`;
  const custom = typeof v === 'string';
  if (!edit) return h('div', { class: 'field' }, h('div', { class: 'lbl' }, f.label, es(ES[f.k])), h('div', { class: 'hand' }, (custom ? v : f.options[v]) || '\u00a0'));
  const refresh = () => { const n = selectEl(f, true); wrap.replaceWith(n); if (typeof data[f.k] === 'string') n.querySelector('input').focus(); };
  const pick = e => {
    const x = e.target.value;
    if (x === '') delete data[f.k];
    else if (x === 'custom') data[f.k] = typeof data[f.k] === 'string' ? data[f.k] : '';
    else data[f.k] = +x;
    refresh();
  };
  const wrap = h('div', { class: 'field' },
    h('div', { class: 'lbl-row' }, h('label', { class: 'lbl', for: id }, f.label, es(ES[f.k])), f.help ? helpTip(f) : null),
    h('select', { class: 'hand in select', id, onchange: pick },
      h('option', { value: '' }, '— choose —'),
      f.options.map((o, i) => f.wingOf && typeof data.w === 'number' && f.wingOf[i] !== data.w ? null   // only the chosen wing's roles
        : h('option', { value: String(i), selected: v === i }, o)),
      f.noOther ? null : h('option', { value: 'custom', selected: custom }, 'Custom…')),
    custom ? h('input', { class: 'hand in', type: 'text', maxlength: OTHER_MAX, value: v, placeholder: 'write your own', 'aria-label': `${f.label}: write your own`, oninput: e => { data[f.k] = e.target.value; } }) : null);
  return wrap;
}

function textEl(f, edit, extraClass, onInput = f.onInput) {
  const v = typeof data[f.k] === 'string' ? data[f.k] : '';
  const id = `f-${f.k}`;
  const count = edit && (f.min || f.prompt) ? h('p', { class: 'count', role: 'status' }) : null;
  const over = count && f.soft ? h('p', { class: 'count short', hidden: true }, `Past ${f.soft.toLocaleString()} characters, your link may be too long to shorten or post in Discord. It will still open in a browser.`) : null;
  const tally = () => {
    const n = (data[f.k] || '').trim().length, min = minOf(f), cap = f.soft || f.max;
    count.textContent = n < min ? `${n} / ${min} characters minimum` : `${n} / ${cap} characters${f.min && n <= cap ? ' ✓' : ''}`;
    count.classList.toggle('short', n < min || n > cap); if (over) over.hidden = n <= f.soft;
  };
  const bad = edit && f.check ? h('p', { class: 'count short bad', role: 'status', hidden: !f.check(v) }, f.check(v)) : null;
  const set = e => { data[f.k] = e.target.value; if (onInput) onInput(); if (count) tally(); if (bad) { bad.textContent = f.check(e.target.value); bad.hidden = !bad.textContent; } };
  if (count) tally();
  let body;
  if (edit && f.type === 'long') {   // grows with its text so the page scrolls, not the box
    const grow = () => { body.style.height = 'auto'; body.style.height = body.scrollHeight + body.offsetHeight - body.clientHeight + 'px'; };
    body = h('textarea', { class: 'hand in lined', id, maxlength: f.max, rows: f.min ? 7 : 4, oninput: e => { set(e); grow(); } }, v);
    requestAnimationFrame(grow);
  }
  else if (edit) body = h('input', { class: `hand in ${extraClass || ''}`, id, type: f.type === 'url' ? 'url' : 'text', maxlength: f.max, value: v, placeholder: f.ph || (f.type === 'url' ? 'https://i.imgur.com/…' : null), required: f.req, oninput: set });
  else if (f.k === 'bl' && docUrl(v)) body = h('a', { class: 'hand doc-link', href: docUrl(v), target: '_blank', rel: 'noopener noreferrer' }, 'Read the full backstory ↗');
  else body = h('div', { class: `hand ${f.type === 'long' ? 'lined' : ''} ${extraClass || ''}` }, v || ' ');
  const lbl = f.prompt ? 'lbl prompt' : 'lbl';
  const answer = f.type === 'long' || f.box ? h('div', { class: 'answer-box' }, body, count, over) : [body, count, over, bad];   // written answers sit in a dashed box
  return h('div', { class: 'field' }, edit ? h('label', { class: lbl, for: id }, f.label + (f.req || f.min ? ' *' : ''), es(ES[f.k])) : h('div', { class: lbl }, f.label.replace(' (optional)', ''), es((ES[f.k] || '').replace(' (opcional)', ''))), answer,
    edit && f.hint ? h('p', { class: 'hint' }, f.hint) : null);
}

function fieldEl(f, edit) {
  if (f.options) return pickEl(f, edit);
  if (!edit && f.k === 'bl' && !docUrl(data.bl)) return null;   // no link: leave it off the finished dossier
  return textEl(f, edit);
}

/* ---------- step 1 layout ---------- */
const CLIP = '<svg width="20" height="50" viewBox="0 0 22 56" fill="none" stroke="#5c5747" stroke-width="2.5"><path d="M7 20 V8 a4 4 0 0 1 8 0 V44 a6 6 0 0 1 -12 0 V14"/></svg>';
function photoEl() {
  const noPhoto = () => h('div', { class: 'nophoto' }, 'NO PHOTO', h('br'), 'ON FILE');
  const clip = h('div', { class: 'clip', 'aria-hidden': 'true' }); clip.innerHTML = CLIP;
  const inner = h('div', { class: 'photo-in' });
  const col = h('div', { class: 'photo-col' }, h('div', { class: 'photo' }, clip, inner));
  const url = safeUrl(data.ph);
  if (!url) { inner.append(noPhoto()); return col; }
  const img = h('img', { src: url, alt: `Photo of ${data.n || 'the character'}`, referrerpolicy: 'no-referrer' });
  img.addEventListener('error', () => img.replaceWith(noPhoto()));
  inner.append(img);
  return col;
}

// The in-game year runs 38 years ahead (2026 → 2064, 2027 → 2065); the month and day are today's.
const GAME_YEAR_OFFSET = 38;
const pad = n => String(n).padStart(2, '0');
const gameDate = () => { const t = new Date(); return new Date(t.getFullYear() + GAME_YEAR_OFFSET, t.getMonth(), t.getDate()); };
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
    edit ? h('label', { class: 'lbl', for: 'f-dob' }, 'Date of Birth', es(ES.dob)) : h('div', { class: 'lbl' }, 'Date of Birth', es(ES.dob)),
    h('div', { class: 'dob-row' }, body, age),
    edit ? h('p', { class: 'game-date' }, `In-game date: ${usDate(gameDate())}`) : null);
}
const BUILD = ['hd', 'ht', 'wd', 'dp'];
const buildEl = edit => h('div', { class: 'build' },
  h('div', { class: 'ooc-title' }, edit ? 'BUILD (copy from the character creator)' : 'BUILD', es('COMPLEXIÓN')),
  h('div', { class: 'build-grid' }, BUILD.map(k => textEl(FIELD[k], edit))));

function identity(edit) {
  let photo = photoEl();
  let timer;
  const photoChanged = () => {   // show the new photo once they stop typing
    clearTimeout(timer);
    timer = setTimeout(() => { const n = photoEl(); photo.replaceWith(n); photo = n; }, 400);
  };
  return [
    h('div', { class: 'idrow' }, photo,
      h('div', { class: 'id-main' }, textEl(FIELD.n, edit, 'big'), pickEl(FIELD.w, edit), textEl(FIELD.p, edit), dobEl(edit)),
      h('div', { class: 'id-side' },
        buildEl(edit),
        h('div', { class: 'ooc' }, h('div', { class: 'ooc-title' }, 'OUT OF CHARACTER', es('FUERA DE PERSONAJE')), textEl(FIELD.u, edit), textEl(FIELD.d, edit)))),
    h('div', { class: 'id-row2' }, selectEl(FIELD.rk, edit), selectEl(FIELD.rl, edit)),
    edit ? textEl(FIELD.ph, edit, null, photoChanged) : null,
  ];
}

/* Spanish subtitles shown in small grey type under the English labels and headings */
const ES = {
  n: 'Nombre del personaje', w: 'Ala asignada', p: 'Pronombres', rk: 'Rango', rl: 'Función', dob: 'Fecha de nacimiento',
  hd: 'Cabeza', ht: 'Altura', wd: 'Ancho', dp: 'Profundidad', ph: 'Enlace de foto (opcional)', u: 'Usuario del jugador', d: 'Usuario de Discord',
  lk: 'Aspecto', dm: 'Actitud', mk: 'Señas particulares', vc: 'Voz', an: 'Notas adicionales',
  bt: 'Mejor rasgo', wt: 'Peor rasgo', hb: 'Hábito o manía', fr: 'Lo que más le asusta', pn: 'Notas adicionales',
  wj: 'Por qué se unió al CDF', dr: 'Lo que le motiva', wm: 'Gran sueño', ln: 'Un límite que no cruzará',
  ly: 'Cómo ve al CDF', ws: 'Cómo ve el yermo', of: 'Cómo ve a otras facciones',
  bf: 'Antes del CDF, era', ls: 'A quién dejó atrás o perdió', sc: 'Historia', bl: 'Enlace a la historia completa (opcional)',
};
const ES_STEPS = ['IDENTIDAD', 'APARIENCIA', 'PERSONALIDAD', 'MOTIVOS', 'PERSPECTIVA', 'SITUACIONES', 'ANTECEDENTES'];
const es = t => t ? h('span', { class: 'es' }, t) : null;
const esStep = label => { const m = /STEP (\d)/.exec(label); return m ? es(`${label.startsWith('NEXT') ? 'SIGUIENTE: ' : ''}PASO ${m[1]}`) : null; };

/* ---------- page pieces ---------- */
function stepEl(n, edit) {
  const s = STEPS[n - 1];
  const sec = h('section', { class: 'sec', 'aria-labelledby': `s${n}` },
    h('h2', { class: 'tab', id: `s${n}` }, `STEP ${n} — ${s.title}`, es(ES_STEPS[n - 1])),
    edit ? h('p', { class: 'ins' }, '▸ ' + s.ins) : null);
  const kids = n === 1 ? identity(edit) : s.fields.map(f => fieldEl(f, edit));
  sec.append(...kids.filter(Boolean));
  return sec;
}
const arrow = (label, pos) => h('div', { class: `arr ${pos || ''}`, 'aria-hidden': 'true' }, label ? h('span', {}, label, esStep(label)) : null);
const snake = label => h('div', { class: 'snake', 'aria-hidden': 'true' },
  h('div', { class: 'wide' }, h('i', { class: 's1' }), h('i', { class: 's2' }), h('i', { class: 's3' }), h('i', { class: 's4' }), h('span', {}, label, esStep(label))),
  arrow(label, 'narrow'));

function header(edit) {
  const wing = FIELD.w.options[data.w];
  return h('header', { class: 'head' },
    h('div', { class: 'brand' },
      h('img', { class: 'logo', src: 'logo.png', alt: 'Civil Defense Front emblem' }),
      h('div', {},
        h('div', { class: 'small-caps' }, 'FORM CDF-1 · CONFIDENTIAL', es('FORMULARIO CDF-1 · CONFIDENCIAL')),
        h('h1', {}, 'CIVIL DEFENSE FRONT'),
        h('div', { class: 'es head-es' }, 'FRENTE DE DEFENSA CIVIL · EXPEDIENTE PERSONAL'),
        h('div', { class: 'sub' }, 'PERSONNEL DOSSIER', h('span', { class: 'pk v2 place' }, 'COALTOWN - WENDOVER, UTAH')))),
    h('div', { class: 'head-right' },
      h('div', { class: 'small-caps' }, 'FILE NO. ', h('span', { class: 'fileno' }, edit ? 'PENDING' : fileNo()), es('EXPEDIENTE N.º')),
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
    h('label', { class: 'lbl', for: 'code-in' }, 'Have a code? Load it to edit', es('¿Tienes un código? Cárgalo para editar')),
    h('div', { class: 'load-row' }, inp, h('button', { type: 'button', class: 'btn', onclick: load }, 'LOAD')),
    note);
}

// Short links come from the free is.gd shortener (JSONP, so it works from a static page).
// Each browser remembers the short link it got for a dossier, so is.gd isn't asked twice.
function isgd(link, custom) {
  return new Promise((resolve, reject) => {
    const cb = 'isgd_' + Math.random().toString(36).slice(2);
    const tag = document.createElement('script');
    const done = () => { delete window[cb]; tag.remove(); clearTimeout(timer); };
    const timer = setTimeout(() => { done(); reject(new Error('timeout')); }, 10000);
    window[cb] = r => {
      done();
      if (r && r.shorturl) return resolve(r.shorturl);
      const err = new Error((r && r.errormessage) || 'no short link');
      err.code = r && r.errorcode;
      reject(err);
    };
    tag.onerror = () => { done(); reject(new Error('network')); };
    tag.src = `https://is.gd/create.php?format=json&callback=${cb}&url=${encodeURIComponent(link)}` + (custom ? `&shorturl=${custom}` : '');
    document.head.append(tag);
  });
}

// Named after the character, e.g. is.gd/CDF_RuthCalder. If that name is taken (an older
// version of the dossier, or a namesake), try _2 to _5, then settle for a random link.
async function shorten(link, name) {
  const key = 'cdf-short:' + link;
  try { const hit = localStorage.getItem(key); if (hit) return hit; } catch { /* storage blocked */ }
  const slug = String(name || '').normalize('NFKD').replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean)
    .map(w => w[0].toUpperCase() + w.slice(1)).join('').slice(0, 23);   // 'CDF_' + 23 + '_5' fits is.gd's 30
  let url = null;
  for (let i = 1; slug && i <= 5 && !url; i++) {
    try { url = await isgd(link, `CDF_${slug}${i > 1 ? '_' + i : ''}`); }
    catch (e) { if (e.code !== 2) throw e; }   // 2 = that name is taken or not allowed
  }
  if (!url) url = await isgd(link);
  try { localStorage.setItem(key, url); } catch { /* storage blocked */ }
  return url;
}

// Shared links go through the Cloudflare Worker so Discord shows the player and character in its preview.
const ISGD_MAX = 5000;   // is.gd won't shorten links longer than this
const SHARE_BASE = 'https://cdf-dossiers.smithingson.workers.dev/?d=';

let freshLink = false;   // true right after the player presses Done; that's when we ask is.gd for a short link

function cachedShort(link) { try { return localStorage.getItem('cdf-short:' + link); } catch { return null; } }

function shareBox(code) {
  const full = SHARE_BASE + code;
  let link = cachedShort(full) || full;
  const note = h('p', { class: 'note', role: 'status' });
  const linkOut = h('input', { class: 'code-in', readonly: true, value: link, 'aria-label': 'Dossier link', onfocus: e => e.target.select() });
  const copy = (txt, what) => navigator.clipboard.writeText(txt).then(
    () => { note.textContent = `${what} copied.`; },
    () => { note.textContent = "Couldn't copy. Copy it from the box above instead."; });
  if (freshLink && link === full && full.length > ISGD_MAX) {
    freshLink = false;
    note.textContent = 'This dossier is too long for a short link, so Copy Link gives the full link. It opens in a browser but is too long to post in Discord. Shortening the longest answers will fix this.';
  } else if (freshLink && link === full) {
    freshLink = false;
    note.textContent = 'Making a short link…';
    shorten(full, data.n).then(
      url => { link = url; linkOut.value = url; note.textContent = 'Short link ready. Press Copy Link to share it.'; },
      () => { note.textContent = "Couldn't make a short link right now, so Copy Link gives the full link."; });
  }
  freshLink = false;
  return h('div', { class: 'box' },
    h('h2', { class: 'box-title' }, 'SHARE THIS DOSSIER'),
    h('p', {}, 'Anyone with the link can read it. To change your dossier, press Edit, then share the new link it gives you.'),
    linkOut,
    h('div', { class: 'btns' },
      h('button', { type: 'button', class: 'btn', onclick: () => copy(link, 'Link') }, 'COPY LINK'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => copy(code, 'Code') }, 'COPY CODE'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { location.hash = 'e=' + code; } }, 'EDIT'),
      h('a', { class: 'btn ghost', href: location.pathname }, 'NEW')),
    note);
}

let warned = null;   // the missing-field list the player was last warned about
/* when Done is stopped, empty fields get a red brush on their label; it clears once that field is filled */
const NO_WARN = ['ph', 'an', 'pn', 'bl'];   // photo link, both Additional Notes and the backstory link are optional: never flagged or warned about
function isFilled(f) {
  const v = data[f.k];
  if (f.min) return (v || '').trim().length >= minOf(f);
  if (Array.isArray(v)) return v.length > 0;
  return typeof v === 'number' || (typeof v === 'string' && v.trim() !== '');
}
function markEmpty() {
  for (const f of FIELDS) {
    if (NO_WARN.includes(f.k)) continue;
    const lbl = document.getElementById(`l-${f.k}`) || document.querySelector(`label[for="f-${f.k}"]`);
    if (!lbl || lbl.classList.contains('miss') || isFilled(f)) continue;
    lbl.classList.add('pk', 'miss');
    const box = lbl.closest('.field') || lbl.parentElement;
    const ans = box.querySelector('.answer-box, .opts, select, input, textarea');   // the box the answer goes in
    ans?.classList.add('miss-box');
    const events = ['input', 'change', 'click'];
    const clear = () => setTimeout(() => {   // after the field's own handler has updated data
      if (!isFilled(f)) return;
      lbl.classList.remove('pk', 'miss');
      ans?.classList.remove('miss-box');
      events.forEach(t => box.removeEventListener(t, clear));
    });
    events.forEach(t => box.addEventListener(t, clear));
  }
}
async function submit() {
  const err = $('#err');
  const short = FIELDS.find(f => f.min && (data[f.k] || '').trim().length < minOf(f));
  if (short) {
    const n = (data[short.k] || '').trim().length;
    err.textContent = `Your ${short.label.toLowerCase()} needs at least a paragraph (${short.min} characters). You have ${n}.` + (short.k === 'sc' && (data.bl || '').trim() ? ' Your full backstory link only counts if it’s a Google Docs link.' : '');
    $(`#f-${short.k}`).focus();
    markEmpty();
    return;
  }
  const empty = FIELDS.filter(f => !NO_WARN.includes(f.k) && !isFilled(f));   // the backstory minimum was checked above
  if (empty.length && warned !== empty.map(f => f.k).join('|')) {   // warn once; a second press makes the link anyway
    warned = empty.map(f => f.k).join('|');
    const starred = empty.filter(f => f.req).map(f => f.label), rest = empty.length - starred.length;
    const others = `${rest} ${starred.length ? 'other ' : ''}field${rest > 1 ? 's' : ''}`;
    const named = starred.length ? starred.join(', ') + (rest ? ` and ${others}` : '') : others;
    const many = empty.length > 1;
    err.textContent = `Heads up: ${named} ${many ? 'are' : 'is'} empty (highlighted in red). Fill ${many ? 'them' : 'it'} in, or press the button again to make your link anyway.`;
    $('.submit').textContent = 'MAKE MY LINK ANYWAY';
    markEmpty();
    return;
  }
  try {
    freshLink = true;
    clearTimeout(saveTimer);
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
/* while editing, keep the work in the address bar (#e=…) so a refresh doesn't lose it */
let saveTimer;
function saveDraft() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const editing = () => !location.hash.startsWith('#d=') && $('.submit');
    if (!editing() || !Object.keys(clean(data)).length) return;
    try { const c = await encode(data); if (editing()) history.replaceState(null, '', '#e=' + c); } catch {}
  }, 400);
}
['input', 'change', 'click'].forEach(t => $('#app').addEventListener(t, saveDraft));
window.addEventListener('hashchange', route);
route();
