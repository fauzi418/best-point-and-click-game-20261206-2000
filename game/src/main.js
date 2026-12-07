// Engine & UI for Pippa and the Sunken Observatory.
// Rendering lives in art.js, story/puzzle rules in story.js, sound in audio.js.
import { ITEMS, SCENES, HOTSPOTS, INTRO, STAR_NAMES, createState, interact, choose, combine, puzzleClick, objective, nextHint, endingText } from './story.js';
import { drawScene, drawPippa, drawMarker, drawItemIcon, drawCatOutline, W, H } from './art.js';
import { startAudio, sfx, setMuted, isMuted } from './audio.js';

// Fallback browser lama: roundRect/ellipse tidak selalu tersedia.
if (typeof CanvasRenderingContext2D !== 'undefined') {
  const P = CanvasRenderingContext2D.prototype;
  if (!P.roundRect) P.roundRect = function (x, y, w, h, r) {
    r = Math.min(r || 0, w / 2, h / 2);
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r); this.closePath();
  };
  if (!P.ellipse) P.ellipse = function (x, y, rx, ry, rot, a0, a1) {
    this.save(); this.translate(x, y); this.rotate(rot || 0); this.scale(1, ry / rx);
    this.arc(0, 0, rx, a0, a1); this.restore();
  };
}
const $ = (id) => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const SAVE_KEY = 'pippa-sunken-observatory-save-v1';
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = createState();
let mode = 'title'; // title | play | ending
let pippa = { x: 430, facing: 1, targetX: null, walking: false, pending: null };
let hover = null, forcedHover = null;
let verb = 'use', selectedItem = null;
let dialogueQueue = [], dialogueChoices = null, afterDialogue = null;
let fade = 0, fadeDir = 0, pendingScene = null;
let shotTime = null, stepTimer = 0;
let pendingDialogues = [], iconCache = new Map(), lastRenderTs = 0;
let catNameUntil = 0; // nama Biscuit hanya muncul saat Pippa memegang/berinteraksi dengan kucing

const sceneHotspots = () => HOTSPOTS.filter(h => h.scene === state.scene);
const clampX = (x) => Math.max(SCENES[state.scene].minX, Math.min(SCENES[state.scene].maxX, x));

function save() {
  if (shot) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      v: 2, state, x: pippa.x, verb, selectedItem, muted: isMuted(),
    }));
  } catch (e) { /* private mode */ }
}
// Save lama/rusak tidak boleh bikin crash: validasi + sanitasi ke state segar.
function sanitizeSave(raw) {
  if (!raw || typeof raw !== 'object' || !raw.state || typeof raw.state !== 'object') return null;
  const base = createState(), st = raw.state;
  if (!SCENES[st.scene]) st.scene = base.scene;
  st.inventory = Array.isArray(st.inventory) ? st.inventory.filter(id => ITEMS[id]) : base.inventory;
  if (!st.inventory.length) st.inventory = ['notebook'];
  st.flags = st.flags && typeof st.flags === 'object' ? st.flags : {};
  st.talked = st.talked && typeof st.talked === 'object' ? st.talked : {};
  st.secrets = Array.isArray(st.secrets) ? st.secrets.filter(x => typeof x === 'string') : [];
  st.hintsUsed = Number.isFinite(st.hintsUsed) ? Math.max(0, st.hintsUsed | 0) : 0;
  st.startedAt = Number.isFinite(st.startedAt) ? st.startedAt : Date.now();
  st.ending = !!st.ending;
  st.endingChoice = ['steady', 'flash'].includes(st.endingChoice) ? st.endingChoice : null;
  const prog = st.puzzle && Array.isArray(st.puzzle.progress) ? st.puzzle.progress : [];
  st.puzzle = { open: false, progress: prog.filter(id => STAR_NAMES[id]) };
  const x = Number.isFinite(raw.x) ? Math.max(0, Math.min(W, raw.x)) : 430;
  return {
    state: st, x,
    verb: ['look', 'talk', 'use', 'take'].includes(raw.verb) ? raw.verb : 'use',
    selectedItem: st.inventory.includes(raw.selectedItem) ? raw.selectedItem : null,
    muted: !!raw.muted,
  };
}
function loadSave() {
  try { const raw = localStorage.getItem(SAVE_KEY); return raw ? sanitizeSave(JSON.parse(raw)) : null; } catch (e) { return null; }
}
const uiBusy = () => mode !== 'play' || fadeDir !== 0 || !$('dialogue').hidden ||
  !$('panel').hidden || !$('puzzle').hidden;

// ---------- dialogue ----------
function showLines(lines, choices, after) {
  if (!$('dialogue').hidden) { pendingDialogues.push({ lines, choices, after }); return; }
  dialogueQueue = (lines || []).slice();
  dialogueChoices = choices || null;
  afterDialogue = after || null;
  if (!dialogueQueue.length && !dialogueChoices) { finishDialogue(); return; }
  // Park the dialogue on the opposite side from Pippa so she stays visible.
  const dlg = $('dialogue');
  if (pippa.x < 480) { dlg.style.left = 'auto'; dlg.style.right = '2%'; }
  else { dlg.style.left = '2%'; dlg.style.right = 'auto'; }
  dlg.hidden = false;
  nextLine();
}
function nextLine() {
  const line = dialogueQueue.shift();
  if (line) {
    $('speaker').textContent = line.who;
    $('dialogueText').textContent = line.text;
    $('choices').innerHTML = '';
    $('dialogueHint').style.visibility = dialogueQueue.length || dialogueChoices ? 'visible' : 'visible';
    return;
  }
  if (dialogueChoices) {
    $('speaker').textContent = 'Pippa';
    $('dialogueText').textContent = 'What do I say?';
    const box = $('choices'); box.innerHTML = '';
    dialogueChoices.forEach(ch => {
      const b = document.createElement('button');
      b.textContent = ch.label;
      b.onclick = (e) => { e.stopPropagation(); sfx('click'); const c = dialogueChoices; dialogueChoices = null; $('dialogue').hidden = true; applyResult(choose(state, ch.id)); };
      box.appendChild(b);
    });
    $('dialogueHint').style.visibility = 'hidden';
    return;
  }
  finishDialogue();
}
function showCatName() {
  const h = HOTSPOTS.find(x => x.id === 'cat'); if (!h) return;
  const label = $('hoverLabel');
  label.hidden = false; label.textContent = 'Biscuit';
  label.style.left = (h.x + h.w / 2) / W * 100 + '%';
  label.style.top = h.y / H * 100 + '%';
  catNameUntil = performance.now() + 4000;
}
function finishDialogue() {
  $('dialogue').hidden = true;
  if (performance.now() > catNameUntil) $('hoverLabel').hidden = true;
  const after = afterDialogue; afterDialogue = null;
  refreshUI(); save();
  if (after) after();
  const next = pendingDialogues.shift();
  if (next) showLines(next.lines, next.choices, next.after);
}
function advanceDialogue() {
  if ($('dialogue').hidden) return;
  if ($('choices').children.length && !dialogueQueue.length) return; // must pick a choice
  sfx('click'); nextLine();
}
$('dialogue').addEventListener('click', (e) => { e.stopPropagation(); advanceDialogue(); });

// ---------- results ----------
function applyResult(res) {
  if (!res) return;
  if (res.sfx) sfx(res.sfx);
  refreshUI();
  const after = () => {
    refreshUI(); save();
    if (res.goto) goToScene(res.goto);
    if (res.openPuzzle) openPuzzle();
    if (res.ending) setTimeout(showEnding, 1400);
  };
  if ((res.lines && res.lines.length) || res.choices) showLines(res.lines, res.choices, after);
  else after();
}

function goToScene(scene) {
  if (!SCENES[scene] || fadeDir !== 0 || scene === state.scene) return;
  hideVerbMenu(); hover = null; $('hoverLabel').hidden = true;
  pippa.targetX = null; pippa.pending = null;
  pendingScene = scene; fadeDir = 1;
}
function arriveScene(scene) {
  state.scene = scene;
  const entryX = { pier: 500, workshop: 150, market: 130, observatory: 150, lighthouse: 170 };
  // Coming back from the right-hand exits lands Pippa on the right instead.
  pippa.x = pippa.x > 800 && (scene === 'pier' || scene === 'market' || scene === 'observatory') ? 830 : (entryX[scene] || 300);
  if (scene === 'workshop') pippa.x = 160;
  if (scene === 'lighthouse') pippa.x = 180;
  pippa.targetX = null; pippa.pending = null; pippa.walking = false;
  hover = null; refreshUI(); save();
}

// ---------- UI refresh ----------
function refreshUI() {
  $('objText').textContent = objective(state);
  const inv = $('inventory'); inv.innerHTML = '';
  state.inventory.forEach((id, i) => {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot' + (selectedItem === id ? ' selected' : '');
    slot.title = ITEMS[id].name;
    slot.setAttribute('aria-label', ITEMS[id].name);
    slot.setAttribute('aria-pressed', selectedItem === id ? 'true' : 'false');
    let cv = iconCache.get(id);
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = 112; cv.height = 112;
      drawItemIcon(cv.getContext('2d'), id, 56, 56, 96);
      iconCache.set(id, cv);
    } else cv = cv.cloneNode(false), cv.getContext('2d').drawImage(iconCache.get(id), 0, 0);
    const key = document.createElement('span'); key.className = 'key'; key.textContent = i + 1;
    slot.append(cv, key);
    slot.addEventListener('click', (e) => { e.stopPropagation(); clickItem(id); });
    slot.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!uiBusy()) showLines([{ who: ITEMS[id].name, text: ITEMS[id].desc }]); });
    inv.appendChild(slot);
  });
  $('selectedItem').textContent = selectedItem
    ? ITEMS[selectedItem].name + ' — click where to use it, or another item to combine'
    : 'Pippa\u2019s satchel';
  document.querySelectorAll('#verbs button').forEach(b => b.classList.toggle('active', b.dataset.verb === verb));
}
function clickItem(id) {
  if (uiBusy()) return;
  startAudio(); sfx('click');
  if (selectedItem && selectedItem !== id) {
    const a = selectedItem;
    const before = state.inventory.slice();
    const res = combine(state, a, id);
    const success = before.some(x => !state.inventory.includes(x));
    if (success) selectedItem = null; // gagal combine: pilihan tetap, tidak hilang
    applyResult(res); refreshUI(); return;
  }
  if (id === 'notebook' && selectedItem === id) { selectedItem = null; openJournal(); refreshUI(); return; }
  selectedItem = selectedItem === id ? null : id;
  refreshUI();
}
document.querySelectorAll('#verbs button').forEach(b => {
  b.addEventListener('click', () => { if (uiBusy()) return; verb = b.dataset.verb; sfx('click'); refreshUI(); save(); });
});

// ---------- panels ----------
function openPanel(title, body, buttons) {
  if (!$('puzzle').hidden) return;
  $('panelTitle').textContent = title;
  $('panelBody').textContent = body;
  const box = $('panelButtons'); box.innerHTML = '';
  (buttons || [{ label: 'Close', fn: closePanel }]).forEach(({ label, fn }) => {
    const b = document.createElement('button'); b.textContent = label;
    b.onclick = () => { sfx('click'); fn(); }; box.appendChild(b);
  });
  $('panel').hidden = false;
}
function closePanel() { $('panel').hidden = true; }

function openJournal() {
  const f = state.flags, clues = [];
  if (f.noteRead) clues.push('\u2022 Clockmaker\u2019s note: the orrery remembers the Heron — beak, wing, tail, eye.');
  if (state.talked.mara) clues.push('\u2022 Mara: lens in the observatory, orrery missing its gear, cat sitting on something shiny.');
  if (state.talked.tam) clues.push('\u2022 Tam: drain the canal and the flood gives back what it stole.');
  if (f.scopeLooked) clues.push('\u2022 Through the telescope: a tiny sail, still out past the reef.');
  if (!clues.length) clues.push('No clues yet. Talk to people. Look at things. Feed cats.');
  const mins = Math.max(0, Math.round((Date.now() - state.startedAt) / 60000));
  openPanel('Pippa\u2019s Journal',
    'Objective: ' + objective(state) + '\n\nClues:\n' + clues.join('\n') +
    '\n\nSecrets found: ' + state.secrets.length + ' of 3   ·   Hints used: ' + state.hintsUsed + '   ·   Time: ' + mins + ' min' +
    '\n\nSatchel: ' + state.inventory.map(i => ITEMS[i].name).join(', '));
}
function openMenu() {
  openPanel('Menu', 'Your progress saves automatically after every discovery.\n\nClick to walk and interact. Right-click a hotspot for verbs. Select an item, then click a hotspot to use it — or click a second item to combine them.\nKeys: arrows/WASD walk, Space talk, H hint, J journal, 1–9 items, Esc menu.', [
    { label: 'Resume', fn: closePanel },
    { label: isMuted() ? 'Sound: off' : 'Sound: on', fn: () => { toggleMute(); openMenu(); } },
    { label: 'Restart evening', fn: () => { closePanel(); restart(); } },
    { label: 'Title screen', fn: () => { closePanel(); mode = 'title'; $('title').hidden = false; $('btnContinue').hidden = !loadSave(); setChrome(false); } },
  ]);
}
function toggleMute() {
  setMuted(!isMuted());
  $('btnMute').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  save();
}
$('btnJournal').onclick = () => { if (uiBusy()) return; startAudio(); openJournal(); };
$('btnHint').onclick = () => { if (uiBusy()) return; startAudio(); showLines([{ who: 'Pippa (thinking)', text: nextHint(state) }]); refreshUI(); };
$('btnMute').onclick = () => { startAudio(); toggleMute(); };
$('btnMenu').onclick = () => { if (mode !== 'play' || !$('puzzle').hidden) return; startAudio(); openMenu(); };

// ---------- constellation puzzle ----------
const STAR_POS = { beak: [16, 64], wing: [38, 26], tail: [64, 40], eye: [46, 76], reed: [80, 72], foot: [86, 24] };
function openPuzzle() {
  state.puzzle.open = true; if (!Array.isArray(state.puzzle.progress)) state.puzzle.progress = [];
  const field = $('starField'); field.innerHTML = '';
  Object.entries(STAR_POS).forEach(([id, [x, y]]) => {
    const b = document.createElement('button');
    b.className = 'starBtn'; b.style.left = x + '%'; b.style.top = y + '%';
    b.innerHTML = '\u2605<small>' + STAR_NAMES[id] + '</small>';
    b.onclick = () => {
      startAudio();
      const res = puzzleClick(state, id);
      if (res.sfx) sfx(res.sfx);
      field.querySelectorAll('.starBtn').forEach(el => el.classList.remove('lit'));
      state.puzzle.progress.forEach((sid) => {
        const idx = Object.keys(STAR_POS).indexOf(sid);
        if (field.children[idx]) field.children[idx].classList.add('lit');
      });
      $('puzzleProgress').textContent = state.puzzle.progress.map(sid => STAR_NAMES[sid]).join('  \u2192  '); save();
      if (res.solved) { $('puzzle').hidden = true; applyResult(res); }
      else if (res.lines && res.lines.length) $('puzzleText').textContent = res.lines[0].text;
      refreshUI();
    };
    field.appendChild(b);
  });
  $('puzzleText').textContent = 'Touch the brass stars in the order the clockmaker wrote: beak first, and the eye watches last.';
  $('puzzleProgress').textContent = state.puzzle.progress.map(sid => STAR_NAMES[sid]).join('  \u2192  ');
  field.querySelectorAll('.starBtn').forEach((el, idx) => {
    if (state.puzzle.progress.includes(Object.keys(STAR_POS)[idx])) el.classList.add('lit');
  });
  $('puzzle').hidden = false;
}
$('puzzleClose').onclick = () => { state.puzzle.open = false; $('puzzle').hidden = true; sfx('click'); save(); };

// ---------- title / ending / restart ----------
function begin(fresh) {
  startAudio(); sfx('chime');
  if (fresh) { state = createState(); pippa.x = 430; }
  mode = 'play'; $('title').hidden = true; $('ending').hidden = true; setChrome(true);
  if (fresh) { selectedItem = null; verb = 'use'; }
  refreshUI();
  if (fresh) showLines(INTRO);
  else if (state.ending) { showEnding(); return; }
  save();
}
function setChrome(on) { $('topbar').style.visibility = on ? 'visible' : 'hidden'; $('inventoryBar').style.visibility = on ? 'visible' : 'hidden'; }
function restart() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  $('ending').hidden = true; begin(true);
}
function showEnding() {
  mode = 'ending';
  $('endingText').textContent = endingText(state);
  const secs = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
  const time = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  $('endingStats').innerHTML =
    '<div class="stat"><b>' + time + '</b><span>Evening length</span></div>' +
    '<div class="stat"><b>' + state.hintsUsed + '</b><span>Hints used</span></div>' +
    '<div class="stat"><b>' + state.secrets.length + ' / 3</b><span>Secrets found</span></div>' +
    '<div class="stat"><b>' + (state.endingChoice === 'flash' ? 'Three flashes' : 'Steady beam') + '</b><span>Your signal</span></div>';
  $('ending').hidden = false;
  save();
}
$('btnBegin').onclick = () => begin(true);
$('btnContinue').onclick = () => {
  const saved = loadSave();
  if (saved) {
    state = saved.state; pippa.x = saved.x; verb = saved.verb;
    selectedItem = saved.selectedItem; setMuted(saved.muted);
    $('btnMute').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  }
  begin(false);
};
$('btnAgain').onclick = restart;
$('btnKeepExploring').onclick = () => { $('ending').hidden = true; mode = 'play'; state.ending = null; refreshUI(); save(); };

// ---------- pointer ----------
function toScene(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
function hotspotAt(p) {
  const list = sceneHotspots();
  // smallest non-exit first, exits last, so props win over doorways
  const sorted = list.slice().sort((a, b) => (a.exit ? 1 : 0) - (b.exit ? 1 : 0) || (a.w * a.h) - (b.w * b.h));
  return sorted.find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) || null;
}
function walkThen(x, pending) {
  pippa.targetX = clampX(x);
  pippa.pending = pending || null;
  pippa.facing = pippa.targetX >= pippa.x ? 1 : -1;
}
function doInteract(h, useVerb, item) {
  if (h.id === 'cat') showCatName();
  pippa.facing = (h.x + h.w / 2) >= pippa.x ? 1 : -1;
  const res = interact(state, h.id, useVerb, item);
  selectedItem = null; verb = 'use';
  applyResult(res);
}
canvas.addEventListener('pointermove', (e) => {
  if (mode !== 'play') return;
  const p = toScene(e);
  hover = hotspotAt(p);
  const label = $('hoverLabel');
  if (hover && hover.id === 'cat') { if (performance.now() > catNameUntil) label.hidden = true; canvas.style.cursor = 'pointer'; }
  else if (hover && $('dialogue').hidden) {
    label.hidden = false;
    label.textContent = (selectedItem ? 'Use ' + ITEMS[selectedItem].name + ' on ' : '') + hover.label;
    label.style.left = (hover.x + hover.w / 2) / W * 100 + '%';
    label.style.top = hover.y / H * 100 + '%';
    canvas.style.cursor = 'pointer';
  } else label.hidden = true;
});
canvas.addEventListener('click', (e) => {
  startAudio();
  if (mode !== 'play' || fadeDir !== 0 || !$('panel').hidden || !$('puzzle').hidden) return;
  hideVerbMenu();
  if (!$('dialogue').hidden) { advanceDialogue(); return; }
  const p = toScene(e), h = hotspotAt(p);
  if (h) {
    const useVerb = verb === 'use' ? h.verb : verb;
    const item = selectedItem;
    walkThen(h.walkX, () => doInteract(h, useVerb, item));
  } else {
    selectedItem = null; refreshUI();
    walkThen(p.x, null);
  }
});
canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (uiBusy()) return;
  const p = toScene(e), h = hotspotAt(p);
  if (!h) return;
  const menu = $('verbMenu');
  menu.innerHTML = '<div class="vmTitle">' + h.label + '</div>';
  [['look', 'Look at'], ['talk', 'Talk to'], ['use', 'Use'], ['take', 'Take']].forEach(([v, label]) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => { hideVerbMenu(); startAudio(); walkThen(h.walkX, () => doInteract(h, v, selectedItem)); };
    menu.appendChild(b);
  });
  const r = canvas.getBoundingClientRect();
  menu.hidden = false;
  const mw = menu.offsetWidth / r.width * 100, mh = menu.offsetHeight / r.height * 100;
  menu.style.left = Math.max(1, Math.min(99 - mw, (e.clientX - r.left) / r.width * 100)) + '%';
  menu.style.top = Math.max(1, Math.min(99 - mh, (e.clientY - r.top) / r.height * 100)) + '%';
});
function hideVerbMenu() { $('verbMenu').hidden = true; }
canvas.addEventListener('pointerleave', () => { hover = null; $('hoverLabel').hidden = true; });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('verbMenu').hidden) hideVerbMenu();
    else if (!$('panel').hidden) closePanel();
    else if (!$('puzzle').hidden) $('puzzleClose').click();
    else if (mode === 'play') openMenu();
    return;
  }
  if (mode === 'title' && (e.key === ' ' || e.key === 'Enter')) { begin(true); return; }
  if (mode !== 'play') return;
  const k = e.key.toLowerCase();
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); advanceDialogue(); }
  else if (uiBusy()) return;
  else if (k === 'h') $('btnHint').click();
  else if (k === 'j') openJournal();
  else if (k === 'arrowleft' || k === 'a') walkThen(pippa.x - 150, null);
  else if (k === 'arrowright' || k === 'd') walkThen(pippa.x + 150, null);
  else if (/^[1-9]$/.test(k)) { const id = state.inventory[Number(k) - 1]; if (id) clickItem(id); }
});

// ---------- staged screenshot states (?shot=1..4) ----------
function setupShot(n) {
  mode = 'play'; $('title').hidden = true; setChrome(true);
  shotTime = 12.4;
  const base = createState(); state = base;
  if (n === 1) {
    state.inventory = ['notebook', 'sardines']; state.flags.sardinesTaken = true; state.talked.mara = true;
    pippa.x = 428; pippa.facing = 1; forcedHover = 'cat'; catNameUntil = performance.now() + 60000;
    showLines([{ who: 'Mara', text: 'Feed that cat, love. He\u2019s sitting on the whole evening, I swear.' }]);
  } else if (n === 2) {
    state.scene = 'workshop'; state.inventory = ['notebook', 'brassKey', 'oilCan', 'rag', 'screwdriver'];
    Object.assign(state.flags, { catFed: true, keyTaken: true, workshopOpen: true, oilTaken: true, ragTaken: true, toolTaken: true, noteRead: true });
    pippa.x = 628; pippa.facing = -1; forcedHover = 'note';
    showLines([{ who: 'The clockmaker\u2019s note', text: '\u201cIf the lens is needed: the orrery remembers the Heron. Beak, wing, tail, eye.\u201d' }]);
  } else if (n === 3) {
    state.scene = 'market'; state.inventory = ['notebook', 'screwdriver', 'brassGear'];
    Object.assign(state.flags, { catFed: true, keyTaken: true, workshopOpen: true, crankClean: true, gateRaised: true, gearTaken: true });
    state.talked.tam = true;
    pippa.x = 700; pippa.facing = -1; forcedHover = 'crank';
    showLines([{ who: 'Tam', text: 'You drained my canal, hero! And look what the mud was hiding \u2014 pure brass.' }]);
  } else {
    state.scene = 'observatory'; state.inventory = ['notebook', 'brassKey', 'screwdriver'];
    Object.assign(state.flags, { catFed: true, keyTaken: true, workshopOpen: true, crankClean: true, gateRaised: true, gearTaken: true, gearInstalled: true, noteRead: true });
    pippa.x = 348; pippa.facing = 1; forcedHover = 'orrery';
    showLines([{ who: 'Pippa', text: 'Beak, wing, tail, eye. Six brass stars, one heron, no pressure.' }]);
  }
  refreshUI();
  const h = HOTSPOTS.find(x => x.id === forcedHover);
  if (h) {
    const label = $('hoverLabel');
    label.hidden = false; label.textContent = h.label;
    label.style.left = (h.x + h.w / 2) / W * 100 + '%';
    label.style.top = h.y / H * 100 + '%';
  }
}

// ---------- main loop ----------
// Canvas tajam di UHD/HiDPI: backing store mengikuti ukuran tampil,
// DPR dibatasi 2 supaya tetap ringan; koordinat logis tetap 960x540.
function fitCanvas() {
  const r = canvas.getBoundingClientRect();
  if (!r.width) return;
  const scale = Math.min(2, window.devicePixelRatio || 1) * r.width / W;
  const bw = Math.round(W * scale), bh = Math.round(H * scale);
  if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
}
window.addEventListener('resize', () => { fitCanvas(); hover = null; $('hoverLabel').hidden = true; hideVerbMenu(); });
let lastTs = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  if (document.hidden) { lastTs = ts; return; }
  // Ambient cukup ±30 FPS; jalan/fade tetap mulus.
  const busy = pippa.walking || pippa.targetX != null || fadeDir !== 0;
  if (!busy && shotTime == null && ts - lastRenderTs < 33) return;
  lastRenderTs = ts;
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016); lastTs = ts;
  fitCanvas();
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  const t = shotTime != null ? shotTime : ts / 1000;
  // walking
  pippa.walking = false;
  if (mode === 'play' && pippa.targetX != null && $('dialogue').hidden && $('panel').hidden && $('puzzle').hidden) {
    const dx = pippa.targetX - pippa.x;
    if (Math.abs(dx) < 6) {
      pippa.x = pippa.targetX; pippa.targetX = null;
      const pending = pippa.pending; pippa.pending = null;
      if (pending) pending();
    } else {
      pippa.walking = true;
      pippa.facing = dx > 0 ? 1 : -1;
      pippa.x += Math.sign(dx) * Math.min(Math.abs(dx), 285 * dt);
      stepTimer -= dt;
      if (stepTimer <= 0) { sfx('step'); stepTimer = 0.34; }
    }
  }
  // fade transitions
  if (fadeDir === 1) {
    fade = Math.min(1, fade + dt * 3.2);
    if (fade >= 1 && pendingScene) { arriveScene(pendingScene); pendingScene = null; fadeDir = -1; }
  } else if (fadeDir === -1) {
    fade = Math.max(0, fade - dt * 3.2);
    if (fade <= 0) fadeDir = 0;
  }
  drawScene(ctx, state.scene, t, state);
  // hotspot markers + hover outline (play only, not on title)
  if (mode === 'play') {
    sceneHotspots().forEach(h => {
      if (h.exit) return;
      const active = (hover && hover.id === h.id) || forcedHover === h.id;
      drawMarker(ctx, h.x + h.w / 2, Math.max(46, h.y + 8), t, active);
      if (active && h.id === 'cat') drawCatOutline(ctx, t);
      else if (active) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,233,168,0.95)'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
        ctx.shadowColor = 'rgba(255,205,110,0.9)'; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.roundRect(h.x + 3, h.y + 3, h.w - 6, h.h - 6, 14); ctx.stroke();
        ctx.restore();
      }
    });
  }
  drawPippa(ctx, pippa.x, SCENES[state.scene].walkY, t, pippa.facing, pippa.walking);
  if (fade > 0) { ctx.fillStyle = 'rgba(4,12,20,' + fade + ')'; ctx.fillRect(0, 0, W, H); }
}

if (shot) setupShot(Number(shot) || 1);
else { $('title').hidden = false; $('btnContinue').hidden = !loadSave(); setChrome(false); refreshUI(); }
requestAnimationFrame(frame);

// Hooks for automated testing.
window.__game = {
  get state() { return state; },
  get mode() { return mode; },
  interact: (id, v, item) => { const res = interact(state, id, v || 'use', item || null); applyResult(res); return res; },
  choose: (id) => { const res = choose(state, id); applyResult(res); return res; },
  combine: (a, b) => { const res = combine(state, a, b); applyResult(res); return res; },
  puzzleClick: (star) => puzzleClick(state, star),
  objective: () => objective(state),
  begin: () => begin(true),
};
