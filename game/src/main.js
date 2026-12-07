// Engine and UI for Pippa and the Sunken Observatory.
//
// Three layers, kept apart on purpose:
//   story.js decides what happens (pure rules, testable in Node),
//   art.js paints the scenes on canvas,
//   this file owns input, dialogue, inventory, saving and the frame loop.
//
// Visual decisions Frederick approved for this revision and that this
// engine must preserve: dialogue is a wide transparent panel along the
// bottom of the screen, Biscuit is marked by a smooth outline that
// follows his body (never a dashed box, no glow pool), and his name
// appears only while Pippa is interacting with him.

import {
  ITEMS, SCENES, HOTSPOTS, INTRO, STAR_NAMES,
  createState, interact, choose, combine, puzzleClick,
  objective, nextHint, endingText,
} from './story.js';
import {
  drawScene, drawPippa, drawMarker, drawItemIcon, drawCatOutline, W, H,
} from './art.js';
import { startAudio, sfx, setMuted, isMuted } from './audio.js';

// Older browsers may lack roundRect/ellipse; install small fallbacks
// once so the art code can use them unconditionally.
if (typeof CanvasRenderingContext2D !== 'undefined') {
  const proto = CanvasRenderingContext2D.prototype;
  if (!proto.roundRect) {
    proto.roundRect = function roundRect(x, y, w, h, r) {
      const radius = Math.min(r || 0, w / 2, h / 2);
      this.moveTo(x + radius, y);
      this.arcTo(x + w, y, x + w, y + h, radius);
      this.arcTo(x + w, y + h, x, y + h, radius);
      this.arcTo(x, y + h, x, y, radius);
      this.arcTo(x, y, x + w, y, radius);
      this.closePath();
    };
  }
  if (!proto.ellipse) {
    proto.ellipse = function ellipse(x, y, rx, ry, rot, start, end) {
      this.save();
      this.translate(x, y);
      this.rotate(rot || 0);
      this.scale(1, ry / rx);
      this.arc(0, 0, rx, start, end);
      this.restore();
    };
  }
}

const el = (id) => document.getElementById(id);
const canvas = el('game');
const ctx = canvas.getContext('2d');
const SAVE_KEY = 'pippa-sunken-observatory-save-v1';
const shotParam = new URLSearchParams(location.search).get('shot');

// ------------------------------------------------------------- game state
let state = createState();
let mode = 'title'; // title | play | ending
const pippa = { x: 430, facing: 1, targetX: null, walking: false, pending: null };
let hover = null;
let forcedHover = null;      // screenshot staging only
let verb = 'use';
let selectedItem = null;
let dialogueQueue = [];
let dialogueChoices = null;
let afterDialogue = null;
const pendingDialogues = []; // lines queued while one is already open
let fade = 0;
let fadeDir = 0;             // 1 fading out, -1 fading in, 0 idle
let pendingScene = null;
let shotTime = null;         // frozen clock for staged screenshots
let stepTimer = 0;
let lastRenderTs = 0;
let catNameUntil = 0;        // Biscuit's name shows only during interaction
const iconCache = new Map();

const sceneHotspots = () => HOTSPOTS.filter((h) => h.scene === state.scene);
const clampToScene = (x) => {
  const scene = SCENES[state.scene];
  return Math.max(scene.minX, Math.min(scene.maxX, x));
};
const isHidden = (id) => el(id).hidden;
const uiBusy = () => mode !== 'play' || fadeDir !== 0
  || !isHidden('dialogue') || !isHidden('panel') || !isHidden('puzzle');

// ---------------------------------------------------------------- saving
function save() {
  if (shotParam) return; // staged screenshots must not clobber a real save
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      v: 2, state, x: pippa.x, verb, selectedItem, muted: isMuted(),
    }));
  } catch (err) { /* private mode: the evening simply is not saved */ }
}

// A damaged or ancient save must never crash the game: rebuild a clean
// state and keep only the fields that still make sense.
function sanitizeSave(raw) {
  if (!raw || typeof raw !== 'object' || !raw.state || typeof raw.state !== 'object') {
    return null;
  }
  const fresh = createState();
  const st = raw.state;
  if (!SCENES[st.scene]) st.scene = fresh.scene;
  st.inventory = Array.isArray(st.inventory)
    ? st.inventory.filter((id) => ITEMS[id])
    : fresh.inventory;
  if (!st.inventory.length) st.inventory = ['notebook'];
  st.flags = st.flags && typeof st.flags === 'object' ? st.flags : {};
  st.talked = st.talked && typeof st.talked === 'object' ? st.talked : {};
  st.secrets = Array.isArray(st.secrets)
    ? st.secrets.filter((x) => typeof x === 'string')
    : [];
  st.hintsUsed = Number.isFinite(st.hintsUsed) ? Math.max(0, st.hintsUsed | 0) : 0;
  st.startedAt = Number.isFinite(st.startedAt) ? st.startedAt : Date.now();
  st.ending = Boolean(st.ending);
  st.endingChoice = ['steady', 'flash'].includes(st.endingChoice)
    ? st.endingChoice
    : null;
  const progress = st.puzzle && Array.isArray(st.puzzle.progress)
    ? st.puzzle.progress.filter((id) => STAR_NAMES[id])
    : [];
  st.puzzle = { open: false, progress };
  return {
    state: st,
    x: Number.isFinite(raw.x) ? Math.max(0, Math.min(W, raw.x)) : 430,
    verb: ['look', 'talk', 'use', 'take'].includes(raw.verb) ? raw.verb : 'use',
    selectedItem: st.inventory.includes(raw.selectedItem) ? raw.selectedItem : null,
    muted: Boolean(raw.muted),
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? sanitizeSave(JSON.parse(raw)) : null;
  } catch (err) {
    return null;
  }
}

// --------------------------------------------------------------- dialogue
// The panel itself is styled in style.css: wide, along the bottom,
// transparent enough that the scene shows through. This code only
// feeds it lines and choices, one click at a time.
function showLines(lines, choices, after) {
  if (!isHidden('dialogue')) {
    pendingDialogues.push({ lines, choices, after });
    return;
  }
  dialogueQueue = (lines || []).slice();
  dialogueChoices = choices || null;
  afterDialogue = after || null;
  if (!dialogueQueue.length && !dialogueChoices) {
    finishDialogue();
    return;
  }
  el('dialogue').hidden = false;
  nextLine();
}

function nextLine() {
  const line = dialogueQueue.shift();
  if (line) {
    el('speaker').textContent = line.who;
    el('dialogueText').textContent = line.text;
    el('choices').innerHTML = '';
    el('dialogueHint').style.visibility = 'visible';
    return;
  }
  if (dialogueChoices) {
    el('speaker').textContent = 'Pippa';
    el('dialogueText').textContent = 'What do I say?';
    const box = el('choices');
    box.innerHTML = '';
    dialogueChoices.forEach((choice) => {
      const button = document.createElement('button');
      button.textContent = choice.label;
      button.onclick = (event) => {
        event.stopPropagation();
        sfx('click');
        dialogueChoices = null;
        el('dialogue').hidden = true;
        applyResult(choose(state, choice.id));
      };
      box.appendChild(button);
    });
    el('dialogueHint').style.visibility = 'hidden';
    return;
  }
  finishDialogue();
}

function finishDialogue() {
  el('dialogue').hidden = true;
  if (performance.now() > catNameUntil) el('hoverLabel').hidden = true;
  const after = afterDialogue;
  afterDialogue = null;
  refreshUI();
  save();
  if (after) after();
  const next = pendingDialogues.shift();
  if (next) showLines(next.lines, next.choices, next.after);
}

function advanceDialogue() {
  if (isHidden('dialogue')) return;
  // While choice buttons are up, clicking must not skip past them.
  if (el('choices').children.length && !dialogueQueue.length) return;
  sfx('click');
  nextLine();
}
el('dialogue').addEventListener('click', (event) => {
  event.stopPropagation();
  advanceDialogue();
});

// Biscuit's name is not a hover label. It appears when Pippa reaches
// him and interacts, stays for the conversation, then fades away.
function showCatName() {
  const cat = HOTSPOTS.find((h) => h.id === 'cat');
  if (!cat) return;
  const label = el('hoverLabel');
  label.hidden = false;
  label.textContent = 'Biscuit';
  label.style.left = ((cat.x + cat.w / 2) / W) * 100 + '%';
  label.style.top = (cat.y / H) * 100 + '%';
  catNameUntil = performance.now() + 4000;
}

// ------------------------------------------------------------ result flow
// story.js returns instructions; the engine performs them after the
// dialogue finishes so scene changes never cut a line off mid-sentence.
function applyResult(res) {
  if (!res) return;
  if (res.sfx) sfx(res.sfx);
  refreshUI();
  const after = () => {
    refreshUI();
    save();
    if (res.goto) goToScene(res.goto);
    if (res.openPuzzle) openPuzzle();
    if (res.ending) setTimeout(showEnding, 1400);
  };
  if ((res.lines && res.lines.length) || res.choices) {
    showLines(res.lines, res.choices, after);
  } else {
    after();
  }
}

function goToScene(scene) {
  if (!SCENES[scene] || fadeDir !== 0 || scene === state.scene) return;
  hideVerbMenu();
  hover = null;
  el('hoverLabel').hidden = true;
  pippa.targetX = null;
  pippa.pending = null;
  pendingScene = scene;
  fadeDir = 1;
}

function arriveScene(scene) {
  state.scene = scene;
  const entryX = { pier: 500, workshop: 160, market: 130, observatory: 150, lighthouse: 180 };
  // Returning through a right-hand exit should land Pippa on the right.
  const fromRight = pippa.x > 800
    && (scene === 'pier' || scene === 'market' || scene === 'observatory');
  pippa.x = fromRight ? 830 : (entryX[scene] || 300);
  pippa.targetX = null;
  pippa.pending = null;
  pippa.walking = false;
  hover = null;
  refreshUI();
  save();
}

// ------------------------------------------------------------------- UI
function inventoryIcon(id) {
  let cached = iconCache.get(id);
  if (!cached) {
    cached = document.createElement('canvas');
    cached.width = 112;
    cached.height = 112;
    drawItemIcon(cached.getContext('2d'), id, 56, 56, 96);
    iconCache.set(id, cached);
  }
  const copy = cached.cloneNode(false);
  copy.getContext('2d').drawImage(cached, 0, 0);
  return copy;
}

function refreshUI() {
  el('objText').textContent = objective(state);
  const bar = el('inventory');
  bar.innerHTML = '';
  state.inventory.forEach((id, index) => {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot' + (selectedItem === id ? ' selected' : '');
    slot.title = ITEMS[id].name;
    slot.setAttribute('aria-label', ITEMS[id].name);
    slot.setAttribute('aria-pressed', selectedItem === id ? 'true' : 'false');
    const key = document.createElement('span');
    key.className = 'key';
    key.textContent = index + 1;
    slot.append(inventoryIcon(id), key);
    slot.addEventListener('click', (event) => {
      event.stopPropagation();
      clickItem(id);
    });
    slot.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      if (!uiBusy()) showLines([{ who: ITEMS[id].name, text: ITEMS[id].desc }]);
    });
    bar.appendChild(slot);
  });
  el('selectedItem').textContent = selectedItem
    ? ITEMS[selectedItem].name + ' — click where to use it, or another item to combine'
    : 'Pippa\u2019s satchel';
  document.querySelectorAll('#verbs button').forEach((button) => {
    button.classList.toggle('active', button.dataset.verb === verb);
  });
}

function clickItem(id) {
  if (uiBusy()) return;
  startAudio();
  sfx('click');
  if (selectedItem && selectedItem !== id) {
    const before = state.inventory.slice();
    const res = combine(state, selectedItem, id);
    const merged = before.some((held) => !state.inventory.includes(held));
    if (merged) selectedItem = null; // failed combines keep the selection
    applyResult(res);
    refreshUI();
    return;
  }
  if (id === 'notebook' && selectedItem === id) {
    selectedItem = null;
    openJournal();
    refreshUI();
    return;
  }
  selectedItem = selectedItem === id ? null : id;
  refreshUI();
}

document.querySelectorAll('#verbs button').forEach((button) => {
  button.addEventListener('click', () => {
    if (uiBusy()) return;
    verb = button.dataset.verb;
    sfx('click');
    refreshUI();
    save();
  });
});

// ---------------------------------------------------------------- panels
function openPanel(title, body, buttons) {
  if (!isHidden('puzzle')) return; // panels never stack over the puzzle
  el('panelTitle').textContent = title;
  el('panelBody').textContent = body;
  const box = el('panelButtons');
  box.innerHTML = '';
  (buttons || [{ label: 'Close', fn: closePanel }]).forEach(({ label, fn }) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => { sfx('click'); fn(); };
    box.appendChild(button);
  });
  el('panel').hidden = false;
}

function closePanel() {
  el('panel').hidden = true;
}

function openJournal() {
  const f = state.flags;
  const clues = [];
  if (f.noteRead) clues.push('\u2022 Clockmaker\u2019s note: the orrery remembers the Heron — beak, wing, tail, eye.');
  if (state.talked.mara) clues.push('\u2022 Mara: lens in the observatory, orrery missing its gear, cat sitting on something shiny.');
  if (state.talked.tam) clues.push('\u2022 Tam: drain the canal and the flood gives back what it stole.');
  if (f.scopeLooked) clues.push('\u2022 Through the telescope: a tiny sail, still out past the reef.');
  if (!clues.length) clues.push('No clues yet. Talk to people. Look at things. Feed cats.');
  const minutes = Math.max(0, Math.round((Date.now() - state.startedAt) / 60000));
  openPanel('Pippa\u2019s Journal',
    'Objective: ' + objective(state)
    + '\n\nClues:\n' + clues.join('\n')
    + '\n\nSecrets found: ' + state.secrets.length + ' of 3'
    + '   ·   Hints used: ' + state.hintsUsed
    + '   ·   Time: ' + minutes + ' min'
    + '\n\nSatchel: ' + state.inventory.map((id) => ITEMS[id].name).join(', '));
}

function openMenu() {
  openPanel('Menu',
    'Your progress saves automatically after every discovery.\n\n'
    + 'Click to walk and interact. Right-click a hotspot for verbs. '
    + 'Select an item, then click a hotspot to use it — or click a second item to combine them.\n'
    + 'Keys: arrows/WASD walk, Space talk, H hint, J journal, 1–9 items, Esc menu.',
    [
      { label: 'Resume', fn: closePanel },
      {
        label: isMuted() ? 'Sound: off' : 'Sound: on',
        fn: () => { toggleMute(); openMenu(); },
      },
      { label: 'Restart evening', fn: () => { closePanel(); restart(); } },
      {
        label: 'Title screen',
        fn: () => {
          closePanel();
          mode = 'title';
          el('title').hidden = false;
          el('btnContinue').hidden = !loadSave();
          setChrome(false);
        },
      },
    ]);
}

function toggleMute() {
  setMuted(!isMuted());
  el('btnMute').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  save();
}

el('btnJournal').onclick = () => { if (!uiBusy()) { startAudio(); openJournal(); } };
el('btnHint').onclick = () => {
  if (uiBusy()) return;
  startAudio();
  showLines([{ who: 'Pippa (thinking)', text: nextHint(state) }]);
  refreshUI();
};
el('btnMute').onclick = () => { startAudio(); toggleMute(); };
el('btnMenu').onclick = () => {
  if (mode !== 'play' || !isHidden('puzzle')) return;
  startAudio();
  openMenu();
};

// ------------------------------------------------- constellation puzzle
const STAR_POS = {
  beak: [16, 64], wing: [38, 26], tail: [64, 40],
  eye: [46, 76], reed: [80, 72], foot: [86, 24],
};

function paintPuzzleProgress(field) {
  const order = Object.keys(STAR_POS);
  field.querySelectorAll('.starBtn').forEach((button, index) => {
    button.classList.toggle('lit', state.puzzle.progress.includes(order[index]));
  });
  el('puzzleProgress').textContent = state.puzzle.progress
    .map((id) => STAR_NAMES[id])
    .join('  \u2192  ');
}

function openPuzzle() {
  state.puzzle.open = true;
  if (!Array.isArray(state.puzzle.progress)) state.puzzle.progress = [];
  const field = el('starField');
  field.innerHTML = '';
  Object.entries(STAR_POS).forEach(([id, [x, y]]) => {
    const button = document.createElement('button');
    button.className = 'starBtn';
    button.style.left = x + '%';
    button.style.top = y + '%';
    button.innerHTML = '\u2605<small>' + STAR_NAMES[id] + '</small>';
    button.onclick = () => {
      startAudio();
      const res = puzzleClick(state, id);
      if (res.sfx) sfx(res.sfx);
      paintPuzzleProgress(field);
      save();
      if (res.solved) {
        el('puzzle').hidden = true;
        applyResult(res);
      } else if (res.lines && res.lines.length) {
        el('puzzleText').textContent = res.lines[0].text;
      }
      refreshUI();
    };
    field.appendChild(button);
  });
  el('puzzleText').textContent = 'Touch the brass stars in the order the clockmaker wrote: beak first, and the eye watches last.';
  paintPuzzleProgress(field);
  el('puzzle').hidden = false;
}

el('puzzleClose').onclick = () => {
  state.puzzle.open = false;
  el('puzzle').hidden = true;
  sfx('click');
  save();
};

// ------------------------------------------------------ title and ending
function setChrome(on) {
  el('topbar').style.visibility = on ? 'visible' : 'hidden';
  el('inventoryBar').style.visibility = on ? 'visible' : 'hidden';
}

function begin(fresh) {
  startAudio();
  sfx('chime');
  if (fresh) {
    state = createState();
    pippa.x = 430;
    selectedItem = null;
    verb = 'use';
  }
  mode = 'play';
  el('title').hidden = true;
  el('ending').hidden = true;
  setChrome(true);
  refreshUI();
  if (fresh) showLines(INTRO);
  else if (state.ending) { showEnding(); return; }
  save();
}

function restart() {
  try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
  el('ending').hidden = true;
  begin(true);
}

function showEnding() {
  mode = 'ending';
  el('endingText').textContent = endingText(state);
  const seconds = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
  const clock = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  const stats = [
    [clock, 'Evening length'],
    [state.hintsUsed, 'Hints used'],
    [state.secrets.length + ' / 3', 'Secrets found'],
    [state.endingChoice === 'flash' ? 'Three flashes' : 'Steady beam', 'Your signal'],
  ];
  el('endingStats').innerHTML = stats
    .map(([value, label]) => '<div class="stat"><b>' + value + '</b><span>' + label + '</span></div>')
    .join('');
  el('ending').hidden = false;
  save();
}

el('btnBegin').onclick = () => begin(true);
el('btnContinue').onclick = () => {
  const saved = loadSave();
  if (saved) {
    state = saved.state;
    pippa.x = saved.x;
    verb = saved.verb;
    selectedItem = saved.selectedItem;
    setMuted(saved.muted);
    el('btnMute').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  }
  begin(false);
};
el('btnAgain').onclick = restart;
el('btnKeepExploring').onclick = () => {
  el('ending').hidden = true;
  mode = 'play';
  state.ending = null;
  refreshUI();
  save();
};

// ---------------------------------------------------------------- pointer
function toScene(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function hotspotAt(point) {
  // Smallest prop first, doorways last, so a crate in front of a door
  // is what the player actually clicks.
  const sorted = sceneHotspots().slice().sort((a, b) => {
    const exitRank = (a.exit ? 1 : 0) - (b.exit ? 1 : 0);
    return exitRank || (a.w * a.h) - (b.w * b.h);
  });
  return sorted.find((h) => point.x >= h.x && point.x <= h.x + h.w
    && point.y >= h.y && point.y <= h.y + h.h) || null;
}

function walkThen(x, pending) {
  pippa.targetX = clampToScene(x);
  pippa.pending = pending || null;
  pippa.facing = pippa.targetX >= pippa.x ? 1 : -1;
}

function doInteract(hotspot, useVerb, item) {
  if (hotspot.id === 'cat') showCatName();
  pippa.facing = (hotspot.x + hotspot.w / 2) >= pippa.x ? 1 : -1;
  const res = interact(state, hotspot.id, useVerb, item);
  selectedItem = null;
  verb = 'use';
  applyResult(res);
}

canvas.addEventListener('pointermove', (event) => {
  if (mode !== 'play') return;
  hover = hotspotAt(toScene(event));
  const label = el('hoverLabel');
  if (hover && hover.id === 'cat') {
    // No name on hover for Biscuit; it belongs to the interaction.
    if (performance.now() > catNameUntil) label.hidden = true;
    canvas.style.cursor = 'pointer';
  } else if (hover && isHidden('dialogue')) {
    label.hidden = false;
    label.textContent = (selectedItem
      ? 'Use ' + ITEMS[selectedItem].name + ' on '
      : '') + hover.label;
    label.style.left = ((hover.x + hover.w / 2) / W) * 100 + '%';
    label.style.top = (hover.y / H) * 100 + '%';
    canvas.style.cursor = 'pointer';
  } else {
    label.hidden = true;
    canvas.style.cursor = 'pointer';
  }
});

canvas.addEventListener('click', (event) => {
  startAudio();
  if (mode !== 'play' || fadeDir !== 0) return;
  if (!isHidden('panel') || !isHidden('puzzle')) return;
  hideVerbMenu();
  if (!isHidden('dialogue')) { advanceDialogue(); return; }
  const point = toScene(event);
  const hotspot = hotspotAt(point);
  if (hotspot) {
    const useVerb = verb === 'use' ? hotspot.verb : verb;
    const item = selectedItem;
    walkThen(hotspot.walkX, () => doInteract(hotspot, useVerb, item));
  } else {
    selectedItem = null;
    refreshUI();
    walkThen(point.x, null);
  }
});

function hideVerbMenu() {
  el('verbMenu').hidden = true;
}

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (uiBusy()) return;
  const hotspot = hotspotAt(toScene(event));
  if (!hotspot) return;
  const menu = el('verbMenu');
  menu.innerHTML = '<div class="vmTitle">' + hotspot.label + '</div>';
  [['look', 'Look at'], ['talk', 'Talk to'], ['use', 'Use'], ['take', 'Take']]
    .forEach(([choice, label]) => {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = () => {
        hideVerbMenu();
        startAudio();
        walkThen(hotspot.walkX, () => doInteract(hotspot, choice, selectedItem));
      };
      menu.appendChild(button);
    });
  const rect = canvas.getBoundingClientRect();
  menu.hidden = false;
  const menuW = (menu.offsetWidth / rect.width) * 100;
  const menuH = (menu.offsetHeight / rect.height) * 100;
  const left = ((event.clientX - rect.left) / rect.width) * 100;
  const top = ((event.clientY - rect.top) / rect.height) * 100;
  menu.style.left = Math.max(1, Math.min(99 - menuW, left)) + '%';
  menu.style.top = Math.max(1, Math.min(99 - menuH, top)) + '%';
});

canvas.addEventListener('pointerleave', () => {
  hover = null;
  el('hoverLabel').hidden = true;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!isHidden('verbMenu')) hideVerbMenu();
    else if (!isHidden('panel')) closePanel();
    else if (!isHidden('puzzle')) el('puzzleClose').click();
    else if (mode === 'play') openMenu();
    return;
  }
  if (mode === 'title' && (event.key === ' ' || event.key === 'Enter')) {
    begin(true);
    return;
  }
  if (mode !== 'play') return;
  const key = event.key.toLowerCase();
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    advanceDialogue();
  } else if (uiBusy()) {
    return; // no walking or hotkeys while a dialogue owns the screen
  } else if (key === 'h') el('btnHint').click();
  else if (key === 'j') openJournal();
  else if (key === 'arrowleft' || key === 'a') walkThen(pippa.x - 150, null);
  else if (key === 'arrowright' || key === 'd') walkThen(pippa.x + 150, null);
  else if (/^[1-9]$/.test(key)) {
    const id = state.inventory[Number(key) - 1];
    if (id) clickItem(id);
  }
});

// ------------------------------------------- staged screenshots (?shot=n)
// Four frozen moments used for the entry screenshots. The clock is
// pinned so waves, markers and Biscuit's tail pose identically every
// time the shot is reproduced.
function setupShot(n) {
  mode = 'play';
  el('title').hidden = true;
  setChrome(true);
  shotTime = 12.4;
  state = createState();
  if (n === 1) {
    state.inventory = ['notebook', 'sardines'];
    state.flags.sardinesTaken = true;
    state.talked.mara = true;
    pippa.x = 428;
    pippa.facing = 1;
    forcedHover = 'cat';
    catNameUntil = performance.now() + 60000;
    showLines([{ who: 'Mara', text: 'Feed that cat, love. He\u2019s sitting on the whole evening, I swear.' }]);
  } else if (n === 2) {
    state.scene = 'workshop';
    state.inventory = ['notebook', 'brassKey', 'oilCan', 'rag', 'screwdriver'];
    Object.assign(state.flags, {
      catFed: true, keyTaken: true, workshopOpen: true,
      oilTaken: true, ragTaken: true, toolTaken: true, noteRead: true,
    });
    pippa.x = 628;
    pippa.facing = -1;
    forcedHover = 'note';
    showLines([{ who: 'The clockmaker\u2019s note', text: '\u201cIf the lens is needed: the orrery remembers the Heron. Beak, wing, tail, eye.\u201d' }]);
  } else if (n === 3) {
    state.scene = 'market';
    state.inventory = ['notebook', 'screwdriver', 'brassGear'];
    Object.assign(state.flags, {
      catFed: true, keyTaken: true, workshopOpen: true,
      crankClean: true, gateRaised: true, gearTaken: true,
    });
    state.talked.tam = true;
    pippa.x = 700;
    pippa.facing = -1;
    forcedHover = 'crank';
    showLines([{ who: 'Tam', text: 'You drained my canal, hero! And look what the mud was hiding \u2014 pure brass.' }]);
  } else {
    state.scene = 'observatory';
    state.inventory = ['notebook', 'brassKey', 'screwdriver'];
    Object.assign(state.flags, {
      catFed: true, keyTaken: true, workshopOpen: true, crankClean: true,
      gateRaised: true, gearTaken: true, gearInstalled: true, noteRead: true,
    });
    pippa.x = 348;
    pippa.facing = 1;
    forcedHover = 'orrery';
    showLines([{ who: 'Pippa', text: 'Beak, wing, tail, eye. Six brass stars, one heron, no pressure.' }]);
  }
  refreshUI();
  const hotspot = HOTSPOTS.find((h) => h.id === forcedHover);
  if (hotspot) {
    const label = el('hoverLabel');
    label.hidden = false;
    label.textContent = hotspot.label;
    label.style.left = ((hotspot.x + hotspot.w / 2) / W) * 100 + '%';
    label.style.top = (hotspot.y / H) * 100 + '%';
  }
}

// -------------------------------------------------------------- frame loop
// The canvas backing store follows the displayed size so the game
// stays sharp on UHD/HiDPI screens; devicePixelRatio is capped at 2
// and logical coordinates always remain 960x540.
function fitCanvas() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  const scale = Math.min(2, window.devicePixelRatio || 1) * (rect.width / W);
  const width = Math.round(W * scale);
  const height = Math.round(H * scale);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

window.addEventListener('resize', () => {
  fitCanvas();
  hover = null;
  el('hoverLabel').hidden = true;
  hideVerbMenu();
});

let lastTs = 0;

function updateWalking(dt) {
  pippa.walking = false;
  const blocked = mode !== 'play' || pippa.targetX == null
    || !isHidden('dialogue') || !isHidden('panel') || !isHidden('puzzle');
  if (blocked) return;
  const dx = pippa.targetX - pippa.x;
  if (Math.abs(dx) < 6) {
    pippa.x = pippa.targetX;
    pippa.targetX = null;
    const pending = pippa.pending;
    pippa.pending = null;
    if (pending) pending();
    return;
  }
  pippa.walking = true;
  pippa.facing = dx > 0 ? 1 : -1;
  pippa.x += Math.sign(dx) * Math.min(Math.abs(dx), 285 * dt);
  stepTimer -= dt;
  if (stepTimer <= 0) {
    sfx('step');
    stepTimer = 0.34;
  }
}

function updateFade(dt) {
  if (fadeDir === 1) {
    fade = Math.min(1, fade + dt * 3.2);
    if (fade >= 1 && pendingScene) {
      arriveScene(pendingScene);
      pendingScene = null;
      fadeDir = -1;
    }
  } else if (fadeDir === -1) {
    fade = Math.max(0, fade - dt * 3.2);
    if (fade <= 0) fadeDir = 0;
  }
}

function drawHotspotHints(t) {
  if (mode !== 'play') return;
  sceneHotspots().forEach((hotspot) => {
    if (hotspot.exit) return;
    const active = (hover && hover.id === hotspot.id) || forcedHover === hotspot.id;
    drawMarker(ctx, hotspot.x + hotspot.w / 2, Math.max(46, hotspot.y + 8), t, active);
    if (!active) return;
    if (hotspot.id === 'cat') {
      // Biscuit gets a smooth outline that follows his body.
      drawCatOutline(ctx, t);
      return;
    }
    ctx.save();
    ctx.strokeStyle = 'rgba(255,233,168,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.shadowColor = 'rgba(255,205,110,0.9)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect(hotspot.x + 3, hotspot.y + 3, hotspot.w - 6, hotspot.h - 6, 14);
    ctx.stroke();
    ctx.restore();
  });
}

function frame(ts) {
  requestAnimationFrame(frame);
  if (document.hidden) { lastTs = ts; return; }
  // Ambient animation is capped near 30fps to stay light; walking and
  // fades render every frame so movement stays smooth.
  const busy = pippa.walking || pippa.targetX != null || fadeDir !== 0;
  if (!busy && shotTime == null && ts - lastRenderTs < 33) return;
  lastRenderTs = ts;
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  fitCanvas();
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  const t = shotTime != null ? shotTime : ts / 1000;
  updateWalking(dt);
  updateFade(dt);
  drawScene(ctx, state.scene, t, state);
  drawHotspotHints(t);
  drawPippa(ctx, pippa.x, SCENES[state.scene].walkY, t, pippa.facing, pippa.walking);
  if (fade > 0) {
    ctx.fillStyle = 'rgba(4,12,20,' + fade + ')';
    ctx.fillRect(0, 0, W, H);
  }
}

if (shotParam) {
  setupShot(Number(shotParam) || 1);
} else {
  el('title').hidden = false;
  el('btnContinue').hidden = !loadSave();
  setChrome(false);
  refreshUI();
}
requestAnimationFrame(frame);

// Hooks for automated testing and headless verification.
window.__game = {
  get state() { return state; },
  get mode() { return mode; },
  interact: (id, v, item) => {
    const res = interact(state, id, v || 'use', item || null);
    applyResult(res);
    return res;
  },
  choose: (id) => {
    const res = choose(state, id);
    applyResult(res);
    return res;
  },
  combine: (a, b) => {
    const res = combine(state, a, b);
    applyResult(res);
    return res;
  },
  puzzleClick: (star) => puzzleClick(state, star),
  objective: () => objective(state),
  begin: () => begin(true),
};
