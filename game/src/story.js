// Pippa and the Sunken Observatory — story and puzzle rules.
//
// This module is deliberately free of DOM code. The browser engine in
// main.js renders whatever these functions decide, and the headless
// playthrough test drives the exact same functions in Node, so the
// solution path is verified without opening a browser.
//
// The evening in one breath: the harbour light is dark, a storm is
// coming, Grandpa is still out past the reef, and the great lens that
// belongs in the lamp is locked inside the flooded observatory.
// Pippa trades sardines with a cat, borrows a clockmaker's tools,
// drains a canal, repairs an orrery, aligns a constellation, and
// finally chooses how the light should speak to her grandfather.

// ---------------------------------------------------------------- items
export const ITEMS = {
  notebook: {
    name: 'Notebook',
    desc: 'Grandpa\u2019s tide tables, my sketches, one very confident doodle of a whale.',
  },
  sardines: {
    name: 'Tin of sardines',
    desc: 'Smells like a harbour argument. A cat would call it perfume.',
  },
  brassKey: {
    name: 'Brass key',
    desc: 'Warm from being sat on by a cat. Stamped with a tiny clock.',
  },
  oilCan: {
    name: 'Oil can',
    desc: 'Clock oil. One drop frees a gear; ten drops redecorate a floor.',
  },
  rag: {
    name: 'Linen rag',
    desc: 'Clean, soft, and about to have a much more interesting day.',
  },
  oiledRag: {
    name: 'Oiled rag',
    desc: 'A rag that has seen things. Rust does not stand a chance.',
  },
  screwdriver: {
    name: 'Screwdriver',
    desc: 'Grandpa says every problem is a screw that has not met me yet.',
  },
  brassGear: {
    name: 'Brass gear',
    desc: 'Heavy, toothed, and humming faintly when I hold it to my ear.',
  },
  greatLens: {
    name: 'Great lens',
    desc: 'It bends the whole room into a bright little promise.',
  },
  matches: {
    name: 'Storm matches',
    desc: 'Wax-dipped. They light in weather that bullies ordinary matches.',
  },
};

// ---------------------------------------------------------------- scenes
// walkY is the floor line Pippa walks on; minX/maxX keep her on stage.
export const SCENES = {
  pier: { name: 'Harbour Pier', walkY: 452, minX: 70, maxX: 900 },
  workshop: { name: 'Clockmaker\u2019s Workshop', walkY: 462, minX: 80, maxX: 890 },
  market: { name: 'Flooded Market', walkY: 458, minX: 70, maxX: 900 },
  observatory: { name: 'Sunken Observatory', walkY: 460, minX: 80, maxX: 890 },
  lighthouse: { name: 'Lighthouse Top', walkY: 464, minX: 110, maxX: 860 },
};

// ------------------------------------------------------------- hotspots
// x/y/w/h is the clickable box inside the 960x540 scene. walkX is where
// Pippa stands before she interacts, so she never talks through a wall.
// verb is the default action for a plain click; exit marks doorways so
// the engine can let props win when boxes overlap.
export const HOTSPOTS = [
  // Harbour pier, where the evening starts.
  { id: 'mara', scene: 'pier', label: 'Mara the fisher', x: 600, y: 300, w: 90, h: 165, walkX: 560, verb: 'talk' },
  { id: 'cat', scene: 'pier', label: 'Biscuit', x: 330, y: 398, w: 96, h: 62, walkX: 300, verb: 'talk' },
  { id: 'crate', scene: 'pier', label: 'Fish crate', x: 168, y: 392, w: 118, h: 78, walkX: 250, verb: 'take' },
  { id: 'boat', scene: 'pier', label: 'Grandpa\u2019s empty mooring', x: 730, y: 330, w: 210, h: 110, walkX: 720, verb: 'look' },
  { id: 'workshopDoor', scene: 'pier', label: 'Clockmaker\u2019s door', x: 452, y: 238, w: 92, h: 212, walkX: 500, verb: 'use' },
  { id: 'bottle', scene: 'pier', label: 'Message bottle', x: 58, y: 448, w: 64, h: 40, walkX: 130, verb: 'look' },
  { id: 'toMarket', scene: 'pier', label: 'To the flooded market \u2192', x: 880, y: 250, w: 80, h: 220, walkX: 880, verb: 'use', exit: true },
  // Clockmaker's workshop, unlocked with the cat-guarded key.
  { id: 'note', scene: 'workshop', label: 'Note on the bench', x: 400, y: 300, w: 110, h: 70, walkX: 450, verb: 'look' },
  { id: 'oilShelf', scene: 'workshop', label: 'Oil can', x: 640, y: 252, w: 74, h: 84, walkX: 640, verb: 'take' },
  { id: 'ragHook', scene: 'workshop', label: 'Linen rag', x: 742, y: 258, w: 70, h: 96, walkX: 730, verb: 'take' },
  { id: 'toolbox', scene: 'workshop', label: 'Toolbox', x: 250, y: 368, w: 130, h: 80, walkX: 320, verb: 'take' },
  { id: 'clocks', scene: 'workshop', label: 'A wall of clocks', x: 90, y: 110, w: 300, h: 190, walkX: 240, verb: 'look' },
  { id: 'toPier', scene: 'workshop', label: '\u2190 Back to the pier', x: 0, y: 240, w: 76, h: 230, walkX: 90, verb: 'use', exit: true },
  // Flooded market and the rusted sluice.
  { id: 'tam', scene: 'market', label: 'Tam the stall-keeper', x: 150, y: 292, w: 96, h: 168, walkX: 270, verb: 'talk' },
  { id: 'crank', scene: 'market', label: 'Rusted sluice crank', x: 520, y: 300, w: 110, h: 130, walkX: 500, verb: 'use' },
  { id: 'mudGear', scene: 'market', label: 'Something in the mud', x: 660, y: 428, w: 120, h: 52, walkX: 660, verb: 'take' },
  { id: 'stall', scene: 'market', label: 'Tam\u2019s stall', x: 60, y: 210, w: 250, h: 150, walkX: 300, verb: 'look' },
  { id: 'musicBox', scene: 'market', label: 'Wind-up music box', x: 330, y: 330, w: 70, h: 60, walkX: 380, verb: 'look' },
  { id: 'toPier2', scene: 'market', label: '\u2190 To the pier', x: 0, y: 250, w: 66, h: 220, walkX: 90, verb: 'use', exit: true },
  { id: 'toObservatory', scene: 'market', label: 'Observatory steps \u2192', x: 856, y: 190, w: 104, h: 280, walkX: 860, verb: 'use', exit: true },
  // Sunken observatory and the great orrery.
  { id: 'orrery', scene: 'observatory', label: 'Great orrery', x: 380, y: 210, w: 220, h: 230, walkX: 490, verb: 'use' },
  { id: 'telescope', scene: 'observatory', label: 'Grand telescope', x: 640, y: 150, w: 250, h: 210, walkX: 660, verb: 'look' },
  { id: 'drawer', scene: 'observatory', label: 'Lens drawer', x: 150, y: 360, w: 150, h: 96, walkX: 280, verb: 'take' },
  { id: 'chart', scene: 'observatory', label: 'Star chart', x: 96, y: 120, w: 180, h: 150, walkX: 220, verb: 'look' },
  { id: 'toMarket2', scene: 'observatory', label: '\u2190 Down to the market', x: 0, y: 250, w: 70, h: 220, walkX: 100, verb: 'use', exit: true },
  { id: 'toLighthouse', scene: 'observatory', label: 'Lighthouse bridge \u2192', x: 862, y: 230, w: 98, h: 240, walkX: 862, verb: 'use', exit: true },
  // Lighthouse top, where the evening ends.
  { id: 'lamp', scene: 'lighthouse', label: 'Harbour lamp', x: 400, y: 120, w: 170, h: 240, walkX: 490, verb: 'use' },
  { id: 'matchbox', scene: 'lighthouse', label: 'Match tin', x: 668, y: 372, w: 84, h: 66, walkX: 660, verb: 'take' },
  { id: 'sea', scene: 'lighthouse', label: 'The darkening sea', x: 40, y: 300, w: 300, h: 150, walkX: 240, verb: 'look' },
  { id: 'toObservatory2', scene: 'lighthouse', label: '\u2190 Observatory bridge', x: 0, y: 250, w: 76, h: 220, walkX: 110, verb: 'use', exit: true },
];

// The Heron flies beak-first and watches you last. Reed and foot are
// decoys on the orrery; touching one resets the rings.
export const CONSTELLATION = ['beak', 'wing', 'tail', 'eye'];
export const STAR_NAMES = {
  beak: 'Beak', wing: 'Wing', tail: 'Tail',
  eye: 'Eye', reed: 'Reed', foot: 'Foot',
};

// ---------------------------------------------------------------- state
export function createState() {
  return {
    scene: 'pier',
    inventory: ['notebook'],
    flags: {},
    secrets: [],
    hintsUsed: 0,
    startedAt: Date.now(),
    ending: null,
    endingChoice: null,
    puzzle: { open: false, progress: [] },
    talked: {},
  };
}

const carries = (s, item) => s.inventory.includes(item);
function giveItem(s, item) {
  if (!carries(s, item)) s.inventory.push(item);
}
function removeItem(s, item) {
  s.inventory = s.inventory.filter((held) => held !== item);
}
const say = (who, text) => ({ who, text });
const pippa = (text) => say('Pippa', text);
const result = (lines, extra) => Object.assign({ lines }, extra || {});

// The objective line at the top of the screen always names the next
// honest step, derived purely from flags and inventory.
export function objective(s) {
  const f = s.flags;
  if (s.ending) return 'Grandpa is coming home.';
  if (f.lensInstalled) return 'Light the harbour lamp before the storm lands.';
  if (carries(s, 'greatLens')) return 'Carry the great lens to the lighthouse top.';
  if (f.orreryAligned) return 'Take the great lens from the opened drawer.';
  if (f.gearInstalled) return 'Align the Heron constellation on the orrery.';
  if (carries(s, 'brassGear')) return 'Fit the brass gear into the observatory orrery.';
  if (f.gateRaised) return 'Search the drained canal mud.';
  if (f.crankClean) return 'Turn the sluice crank to drain the canal.';
  if (carries(s, 'oiledRag')) return 'Clean the rusted sluice crank in the flooded market.';
  if (f.workshopOpen && (carries(s, 'oilCan') || carries(s, 'rag'))) {
    return 'Combine the oil and the rag, then find the sluice crank.';
  }
  if (f.workshopOpen) return 'Search the workshop: oil, a rag, and any clue about the lens.';
  if (carries(s, 'brassKey')) return 'Unlock the clockmaker\u2019s workshop on the pier.';
  if (f.catFed && !f.keyTaken) return 'Take the brass key Biscuit was sitting on.';
  if (carries(s, 'sardines')) return 'Someone on this pier is hungry, and sitting on something useful.';
  return 'Relight the harbour light before the storm. Start by exploring the pier.';
}

// ---------------------------------------------------------------- hints
// Three escalating nudges per puzzle tier: a whisper, a direction, and
// finally the plain answer, so nobody stays stuck on the pier all night.
const HINT_TIERS = [
  [
    'Mara knows this harbour better than the gulls do. Talk to her.',
    'The fish crate by the bollards still has something in it.',
    'Take the sardines, then use them on Biscuit. Cats trade fairly: food for whatever they are sitting on.',
  ],
  [
    'Biscuit is guarding something shiny with his whole bottom.',
    'Feed him. Use the sardines on the cat.',
    'Use sardines \u2192 cat, then take the brass key he was sitting on.',
  ],
  [
    'That key is stamped with a tiny clock.',
    'The clockmaker\u2019s door is on the pier, under the round window.',
    'Use the brass key on the workshop door.',
  ],
  [
    'Clockmakers hoard useful things: oil, rags, tools, opinions.',
    'Take the oil can, the linen rag, and check the toolbox. Read the note, too.',
    'Oil + rag combine in your inventory. The note names the star order you will need later.',
  ],
  [
    'Rust is just iron that has given up. Persuade it.',
    'An oiled rag on the sluice crank in the flooded market.',
    'Use the oiled rag on the crank, then turn the crank.',
  ],
  [
    'The canal is hiding something under all that water.',
    'Turn the crank and let the sluice do the heavy lifting.',
    'Use the crank. Then search the drained mud.',
  ],
  [
    'A gear that size belongs to a machine that thinks about the sky.',
    'The observatory is up the steps past the market.',
    'Use the brass gear on the great orrery.',
  ],
  [
    'The clockmaker left the star order in her note. The chart helps too.',
    'A heron flies beak-first, then wing, then tail \u2014 and it watches you last.',
    'Touch the orrery stars in this order: Beak, Wing, Tail, Eye.',
  ],
  [
    'Something clicked open in the observatory.',
    'The lens drawer under the chart.',
    'Take the great lens from the drawer.',
  ],
  [
    'The lens is only half a lighthouse. It needs height and fire.',
    'Cross the bridge to the lighthouse top.',
    'Use the great lens on the harbour lamp, take the storm matches, then light it.',
  ],
  [
    'One small flame, one very large promise.',
    'Storm matches, harbour lamp. You know the rest.',
    'Use the matches on the lamp \u2014 then choose how Grandpa finds his way home.',
  ],
];

export function hintTier(s) {
  const f = s.flags;
  if (f.lensInstalled) return 10;
  if (carries(s, 'greatLens')) return 9;
  if (f.orreryAligned) return 8;
  if (f.gearInstalled) return 7;
  if (carries(s, 'brassGear')) return 6;
  if (f.gateRaised) return 5;
  if (f.crankClean || carries(s, 'oiledRag')) return 4;
  if (f.workshopOpen) return 3;
  if (carries(s, 'brassKey')) return 2;
  if (carries(s, 'sardines')) return 1;
  return 0;
}

export function nextHint(s) {
  const tierIndex = hintTier(s);
  const tier = HINT_TIERS[tierIndex];
  const alreadySeen = s.flags['hint' + tierIndex] || 0;
  s.flags['hint' + tierIndex] = Math.min(alreadySeen + 1, tier.length);
  s.hintsUsed += 1;
  return tier[Math.min(alreadySeen, tier.length - 1)];
}

// Three optional secrets reward poking at the scenery: a message in a
// bottle, Tam's music box, and initials carved into the telescope.
function foundSecret(s, id, line) {
  if (s.secrets.includes(id)) return [line];
  s.secrets.push(id);
  return [line, pippa('Wait \u2014 that felt like a secret. Noted. (' + s.secrets.length + ' of 3)')];
}

// ------------------------------------------------------------- combining
// Two inventory items clicked in sequence. Only oil + rag truly merges;
// the lens + matches pair gets a safety lecture instead of an accident.
export function combine(s, first, second) {
  const pair = [first, second].sort().join('+');
  if (pair === 'oilCan+rag') {
    removeItem(s, 'oilCan');
    removeItem(s, 'rag');
    giveItem(s, 'oiledRag');
    return {
      sfx: 'squelch',
      lines: [pippa('One careful soak later: a rag with a purpose. The crank will never know what hit it.')],
    };
  }
  if (pair === 'greatLens+matches') {
    return {
      lines: [pippa('No. Absolutely not. The lens goes in the lamp first, fire second. Order matters, Pippa.')],
    };
  }
  const a = ITEMS[first].name.toLowerCase();
  const b = ITEMS[second].name.toLowerCase();
  return {
    lines: [pippa('I hold the ' + a + ' next to the ' + b + '. Nothing. Science is disappointed in me.')],
  };
}

// ---------------------------------------------------- constellation puzzle
export function puzzleClick(s, star) {
  const expected = CONSTELLATION[s.puzzle.progress.length];
  if (star !== expected) {
    s.puzzle.progress = [];
    return {
      sfx: 'thunk',
      lines: [pippa('The rings shudder and reset. Beak first, Pippa. A heron does not fly tail-first.')],
    };
  }
  s.puzzle.progress.push(star);
  if (s.puzzle.progress.length < CONSTELLATION.length) {
    return { sfx: 'ping', lines: [] };
  }
  s.puzzle.open = false;
  s.puzzle.progress = [];
  s.flags.orreryAligned = true;
  return {
    sfx: 'chime',
    solved: true,
    lines: [
      pippa('Beak, wing, tail, eye\u2026 The Heron looks back at me.'),
      say('Orrery', 'Click. Whirr. Somewhere below, a drawer sighs open.'),
      pippa('The lens drawer! Grandpa, hold on.'),
    ],
  };
}

// ------------------------------------------------------------ interacting
// verb is look/talk/use/take; item is a selected inventory id or null.
// Every branch returns dialogue lines plus optional engine instructions:
// sfx, goto (scene change), openPuzzle, choices, or ending.
export function interact(s, id, verb, item) {
  const f = s.flags;

  // An inventory item used on a hotspot outranks the plain verb.
  if (item) return useItemOn(s, id, item);

  switch (id) {
    case 'mara': return talkToMara(s, verb);
    case 'cat': return meetBiscuit(s, verb);
    case 'crate': return searchCrate(s, verb);
    case 'boat':
      return result([
        pippa('Grandpa\u2019s mooring, empty. His lantern should be swinging right there by now.'),
        pippa('Hold your course, Grandpa. I\u2019m building you a star.'),
      ]);
    case 'bottle':
      return result(foundSecret(s, 'bottle',
        pippa('A message in a bottle: \u201cDay 9. The sea is big. Send sandwiches.\u201d \u2014 someone after my own heart.')));
    case 'workshopDoor': return tryWorkshopDoor(s, verb);
    case 'note': return readNote(s);
    case 'oilShelf': return takeFromWorkshop(s, verb, 'oilTaken', 'oilCan',
      'Clock oil, labelled in three languages and one warning drawing.',
      'Oil can acquired. Everything rusty just felt a disturbance.',
      'The shelf holds only dust in the shape of an oil can.');
    case 'ragHook': return takeFromWorkshop(s, verb, 'ragTaken', 'rag',
      'A linen rag, folded with more care than most wedding dresses.',
      'Rag acquired. Clean, brave, unsuspecting.',
      'The hook is bare. The rag has gone on to greatness.');
    case 'toolbox': return takeFromWorkshop(s, verb, 'toolTaken', 'screwdriver',
      'A toolbox organised by size, mood, and threat level.',
      'A screwdriver. Grandpa calls this \u201cthe universal argument.\u201d',
      'Wrenches. All of them judging me for only taking the screwdriver.');
    case 'clocks':
      return result([pippa('Forty clocks, forty opinions about the time. The storm, rudely, will not wait for a consensus.')]);
    case 'tam': return talkToTam(s, verb);
    case 'crank': return turnCrank(s, verb);
    case 'mudGear': return searchMud(s, verb);
    case 'stall':
      return result([pippa('Umbrellas, soup, storm matches at the lighthouse, Tam says. Everything a drowning town needs.')]);
    case 'musicBox':
      if (f.musicFixed) return result([pippa('The waltz plays on, slightly soggy, entirely lovely.')]);
      return result([pippa('A wind-up music box with one loose screw and a song stuck in its throat. A screwdriver could help.')]);
    case 'orrery': return touchOrrery(s, verb);
    case 'telescope': return lookThroughTelescope(s);
    case 'drawer': return openDrawer(s, verb);
    case 'chart':
      return result([pippa('The Heron constellation, inked in gold: beak, wing, tail, eye \u2014 reed and foot are just neighbours.')]);
    case 'lamp': return tendLamp(s, verb);
    case 'matchbox': return takeMatches(s, verb);
    case 'sea':
      return result([pippa('The sea is putting on its storm face. Somewhere out there, a small boat is reading the dark for a light.')]);
    // Doorways simply move Pippa; the engine fades between scenes.
    case 'toMarket': return result([], { goto: 'market' });
    case 'toPier':
    case 'toPier2': return result([], { goto: 'pier' });
    case 'toObservatory': return result([], { goto: 'observatory' });
    case 'toMarket2': return result([], { goto: 'market' });
    case 'toLighthouse': return result([], { goto: 'lighthouse' });
    case 'toObservatory2': return result([], { goto: 'observatory' });
    default:
      return result([pippa('Nothing happens, but it happens beautifully.')]);
  }
}

function useItemOn(s, id, item) {
  const f = s.flags;
  if (id === 'cat' && item === 'sardines') {
    removeItem(s, 'sardines');
    f.catFed = true;
    return result([
      say('Biscuit', 'Mrrp. Mrrp mrrp. (Translation: finally, a professional.)'),
      pippa('He stood up to eat \u2014 and look what his bottom was guarding. A brass key!'),
    ], { sfx: 'purr' });
  }
  if (id === 'workshopDoor' && item === 'brassKey') {
    f.workshopOpen = true;
    return result(
      [pippa('The key turns like it has been waiting all week to be useful.')],
      { sfx: 'unlock', goto: 'workshop' },
    );
  }
  if (id === 'crank' && item === 'oiledRag') {
    removeItem(s, 'oiledRag');
    f.crankClean = true;
    return result(
      [pippa('Scrub, soak, scrub. Under the rust: good honest iron. Now turn, you stubborn wheel.')],
      { sfx: 'squelch' },
    );
  }
  if (id === 'orrery' && item === 'brassGear') {
    removeItem(s, 'brassGear');
    f.gearInstalled = true;
    return result([
      pippa('The gear slots home with a sound like a held breath let go.'),
      say('Orrery', 'The rings rise. Six brass stars wait to be touched in the right order.'),
    ], { sfx: 'clunk', openPuzzle: true });
  }
  if (id === 'lamp' && item === 'greatLens') {
    removeItem(s, 'greatLens');
    f.lensInstalled = true;
    return result(
      [pippa('The great lens settles into the lamp like it never left. Now: fire.')],
      { sfx: 'clunk' },
    );
  }
  if (id === 'lamp' && item === 'matches') {
    if (!f.lensInstalled) {
      return result([pippa('Lighting an empty lamp would just be a candle with ambitions. Lens first.')]);
    }
    return result(
      [pippa('One match. One lens. One boat somewhere out there in the dark. How should the light speak?')],
      {
        choices: [
          { id: 'steady', label: 'A steady beam \u2014 \u201cThe way home is here.\u201d' },
          { id: 'flash', label: 'Grandpa\u2019s signal: three flashes \u2014 \u201cPippa is waiting.\u201d' },
        ],
      },
    );
  }
  if (id === 'musicBox' && item === 'screwdriver') {
    if (!f.musicFixed) {
      f.musicFixed = true;
      return result(foundSecret(s, 'music',
        pippa('One loose screw, one brave turn \u2014 and the music box remembers a waltz. Tam is pretending not to cry.')),
      { sfx: 'chime' });
    }
    return result([pippa('It plays beautifully now. I will not improve it into silence.')]);
  }
  const name = ITEMS[item].name.toLowerCase();
  return result([pippa('The ' + name + ' does nothing here. Noted, without judgement. Mostly.')]);
}

// ------------------------------------------------------- pier encounters
function talkToMara(s, verb) {
  if (verb === 'look') {
    return result([pippa('Mara has mended nets through forty storms and one marriage proposal. The nets lasted longer.')]);
  }
  if (!s.talked.mara) {
    s.talked.mara = true;
    return result([
      say('Mara', 'Pippa. Storm\u2019s coming in sideways and the harbour light is still dark. Your grandpa\u2019s out past the reef.'),
      pippa('I know. The lens vanished when the observatory flooded. I\u2019m going to get it back.'),
    ], {
      choices: [
        { id: 'maraPlan', label: '\u201cWhat would you do first?\u201d' },
        { id: 'maraCat', label: '\u201cWhy is Biscuit sitting like that?\u201d' },
        { id: 'maraBrave', label: '\u201cI\u2019m not scared.\u201d (lie)' },
      ],
    });
  }
  const line = s.flags.catFed
    ? 'Workshop\u2019s yours now, clever girl. Mind the clocks; they gossip.'
    : 'Feed that cat, love. He\u2019s sitting on the whole evening, I swear.';
  return result([say('Mara', line)]);
}

function meetBiscuit(s, verb) {
  const f = s.flags;
  // Once fed, Biscuit stands aside and the key underneath is Pippa's.
  if (f.catFed && !f.keyTaken) {
    f.keyTaken = true;
    giveItem(s, 'brassKey');
    return result(
      [pippa('Got it. Brass key, slightly warm, stamped with a tiny clock. Thank you, Biscuit.')],
      { sfx: 'take' },
    );
  }
  if (verb === 'look') {
    return result([pippa(f.catFed
      ? 'Biscuit, post-sardine, is a changed cat. Softer. Rounder.'
      : 'Biscuit is sitting with enormous purpose on something small and metallic.')]);
  }
  return result([say('Biscuit', f.catFed
    ? 'Purr.'
    : 'Mrow. (Translation: this seat is taken. Bring tribute.)')]);
}

function searchCrate(s, verb) {
  if (verb === 'look') {
    return result([pippa('Ice, rope, and the last tin of sardines in the harbour, judging by the smell of destiny.')]);
  }
  if (!s.flags.sardinesTaken) {
    s.flags.sardinesTaken = true;
    giveItem(s, 'sardines');
    return result(
      [pippa('One tin of sardines. I am now the most powerful person on this pier, cat-wise.')],
      { sfx: 'take' },
    );
  }
  return result([pippa('Just ice and good intentions left.')]);
}

function tryWorkshopDoor(s, verb) {
  if (s.flags.workshopOpen) return result([], { goto: 'workshop' });
  if (verb === 'look') {
    return result([pippa('The clockmaker\u2019s door. Locked, ticking faintly, smelling of cedar and secrets.')]);
  }
  return result(
    [pippa('Locked. The keyhole is shaped like a tiny clock. Subtle, as ever.')],
    { sfx: 'thunk' },
  );
}

// ---------------------------------------------------------- the workshop
function readNote(s) {
  s.flags.noteRead = true;
  return result([
    say('Note', '\u201cGone to argue with the tide. If the lens is needed: the orrery remembers the Heron. Beak, wing, tail, eye. \u2014 W.\u201d'),
    pippa('Beak, wing, tail, eye. Written in the notebook of my brain, underlined twice.'),
  ]);
}

// Oil, rag and screwdriver share one shape: look, take once, then the
// empty spot gets a small joke so revisiting never feels broken.
function takeFromWorkshop(s, verb, flag, item, lookLine, takeLine, emptyLine) {
  if (verb === 'look') return result([pippa(lookLine)]);
  if (!s.flags[flag]) {
    s.flags[flag] = true;
    giveItem(s, item);
    return result([pippa(takeLine)], { sfx: 'take' });
  }
  return result([pippa(emptyLine)]);
}

// ------------------------------------------------------------- the market
function talkToTam(s, verb) {
  if (verb === 'look') {
    return result([pippa('Tam sells umbrellas, soup, and unsolicited weather forecasts. Two of those are excellent.')]);
  }
  if (!s.talked.tam) {
    s.talked.tam = true;
    return result([
      say('Tam', 'Pippa! Mind the canal, it\u2019s come up to visit. Sluice crank\u2019s rusted solid since Tuesday.'),
    ], {
      choices: [
        { id: 'tamCrank', label: '\u201cWhat happens if the sluice opens?\u201d' },
        { id: 'tamSoup', label: '\u201cIs that soup or a weather event?\u201d' },
      ],
    });
  }
  const line = s.flags.gateRaised
    ? 'You drained my canal, hero. Soup\u2019s on me when Grandpa\u2019s home.'
    : 'Oil that crank, love. Rust hates a spa day.';
  return result([say('Tam', line)]);
}

function turnCrank(s, verb) {
  const f = s.flags;
  if (verb === 'look') {
    return result([pippa(f.crankClean
      ? 'Clean iron, ready to turn. My favourite kind of ready.'
      : 'The sluice crank, wearing a thick coat of rust and regret.')]);
  }
  if (f.gateRaised) {
    return result([pippa('The gate is up, the canal is drained, the crank is smug. We are done here.')]);
  }
  if (!f.crankClean) {
    return result(
      [pippa('It does not budge. It does not even consider budging. It needs oil and elbow grease.')],
      { sfx: 'thunk' },
    );
  }
  f.gateRaised = true;
  return result([
    pippa('Turn\u2026 turn\u2026 YES. Hear that? The canal is leaving.'),
    say('Tam', 'The water\u2019s going down! And look \u2014 something brass in the mud!'),
  ], { sfx: 'splash' });
}

function searchMud(s, verb) {
  const f = s.flags;
  if (!f.gateRaised) {
    return result([pippa('Something glints under the canal water, far too deep to reach. Drain first, treasure second.')]);
  }
  if (verb === 'look') {
    return result([pippa('A brass gear the size of a dinner plate, half-buried in very pleased mud.')]);
  }
  if (!f.gearTaken) {
    f.gearTaken = true;
    giveItem(s, 'brassGear');
    return result(
      [pippa('One brass gear, rescued. It hums when I hold it up. Machines do that when they miss home.')],
      { sfx: 'take' },
    );
  }
  return result([pippa('Only mud now, and one extremely smug frog.')]);
}

// --------------------------------------------------------- the observatory
function touchOrrery(s, verb) {
  const f = s.flags;
  if (verb === 'look') {
    return result([pippa(f.gearInstalled
      ? 'The orrery turns slowly, six brass stars waiting for the Heron\u2019s order.'
      : 'The great orrery: rings, planets, and one very obvious empty socket where a gear should be.')]);
  }
  if (!f.gearInstalled) {
    return result(
      [pippa('I turn a ring. It sighs and stops. No gear, no stars, no lens. Find the gear.')],
      { sfx: 'thunk' },
    );
  }
  if (f.orreryAligned) {
    return result([pippa('The Heron hangs above the rings, eye bright. We did that.')]);
  }
  return result(
    [pippa('Beak, wing, tail, eye. Touch the stars in the Heron\u2019s order.')],
    { openPuzzle: true },
  );
}

function lookThroughTelescope(s) {
  if (!s.flags.scopeLooked) {
    s.flags.scopeLooked = true;
    return result([pippa('Through the telescope: white water on the reef, and far out\u2026 a tiny sail. Grandpa. He\u2019s still out there.')]);
  }
  return result(foundSecret(s, 'initials',
    pippa('Carved into the telescope brass: \u201cW + E, first light, 1962.\u201d The clockmaker and Grandpa. Oh. OH.')));
}

function openDrawer(s, verb) {
  const f = s.flags;
  if (!f.orreryAligned) {
    return result(
      [pippa('A drawer with no handle and a star-shaped lock. It is waiting for the orrery to vouch for me.')],
      { sfx: 'thunk' },
    );
  }
  if (verb === 'look') {
    return result([pippa('Inside, nested in velvet: the great lens, catching every candle in the room.')]);
  }
  if (!f.lensTaken) {
    f.lensTaken = true;
    giveItem(s, 'greatLens');
    return result(
      [pippa('The great lens. Heavier than it looks, lighter than the dark. To the lighthouse.')],
      { sfx: 'take' },
    );
  }
  return result([pippa('Empty velvet, shaped like a promise kept.')]);
}

// ---------------------------------------------------------- the lighthouse
function tendLamp(s, verb) {
  const f = s.flags;
  if (verb === 'look') {
    return result([pippa(f.lensInstalled
      ? 'The lens waits, dark and patient. One match from morning.'
      : 'The harbour lamp, hollow where its great lens should be. A lighthouse with its eye closed.')]);
  }
  if (!f.lensInstalled) {
    return result([pippa('I can polish the housing all night; without the lens it is just a tall candle holder.')]);
  }
  if (!carries(s, 'matches')) {
    return result([pippa('Lens: in. Fire: missing. Tam said storm matches live up here somewhere.')]);
  }
  return useItemOn(s, 'lamp', 'matches');
}

function takeMatches(s, verb) {
  if (verb === 'look') {
    return result([pippa('A tin of storm matches, kept dry under the lamp housing. Sensible people, lighthouse keepers.')]);
  }
  if (!s.flags.matchesTaken) {
    s.flags.matchesTaken = true;
    giveItem(s, 'matches');
    return result(
      [pippa('Storm matches acquired. Handle with hope.')],
      { sfx: 'take' },
    );
  }
  return result([pippa('The tin is empty. The matches are with me, where the destiny is.')]);
}

// --------------------------------------------------------------- dialogue
// Answers to the choice buttons. The final two set the ending; which
// signal Pippa sends changes the closing text, not whether Grandpa
// survives — this is a kind game.
export function choose(s, id) {
  switch (id) {
    case 'maraPlan':
      return result([say('Mara', 'Lens is locked in the observatory, observatory answers to the orrery, orrery\u2019s missing its gear. Start small: feed the cat.')]);
    case 'maraCat':
      return result([say('Mara', 'That is his \u201cI found something shiny\u201d sit. Sardines will move him. Nothing else on earth will.')]);
    case 'maraBrave':
      return result([say('Mara', 'Course you\u2019re not. Brave and scared fit in the same coat, love. Yours is yellow, there\u2019s room.')]);
    case 'tamCrank':
      return result([say('Tam', 'Canal drains, market dries, and whatever the flood stole shows itself in the mud. Worth doing, if the crank forgives you.')]);
    case 'tamSoup':
      return result([say('Tam', 'Both. It\u2019s raining in the pot and the pot is winning. Eat later, hero first.')]);
    case 'steady':
      s.endingChoice = 'steady';
      s.ending = true;
      return result(
        [pippa('The beam goes out steady and sure, a road made of light across the water.')],
        { ending: true, sfx: 'beam' },
      );
    case 'flash':
      s.endingChoice = 'flash';
      s.ending = true;
      return result(
        [pippa('Flash. Flash. Flash. The signal Grandpa taught me on the pier when I was six.')],
        { ending: true, sfx: 'beam' },
      );
    default:
      return result([]);
  }
}

export const INTRO = [
  pippa('Dusk, a rising storm, a dark harbour light \u2014 and Grandpa still out past the reef.'),
  pippa('The great lens is locked in the flooded observatory. Fine. I have a notebook, a yellow coat, and absolutely no intention of waiting.'),
];

export function endingText(s) {
  if (s.endingChoice === 'flash') {
    return 'Three flashes. A pause. Then, far out on the black water, a small lantern answers: flash, flash, flash. Grandpa remembers. The boat turns toward home, and the whole harbour exhales at once.';
  }
  return 'The steady beam lays a bright road over the waves. At its far end, a small sail finds the line and follows it in, past the reef, past the storm\u2019s teeth, all the way home.';
}
