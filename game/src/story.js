// Pippa and the Sunken Observatory — pure story & puzzle logic.
// No DOM here: the same module drives the browser game and the Node
// playthrough test, so the solution path can be verified headlessly.

export const ITEMS = {
  notebook: { name: 'Notebook', desc: 'Grandpa\u2019s tide tables, my sketches, one very confident doodle of a whale.' },
  sardines: { name: 'Tin of sardines', desc: 'Smells like a harbour argument. A cat would call it perfume.' },
  brassKey: { name: 'Brass key', desc: 'Warm from being sat on by a cat. Stamped with a tiny clock.' },
  oilCan: { name: 'Oil can', desc: 'Clock oil. One drop frees a gear; ten drops redecorate a floor.' },
  rag: { name: 'Linen rag', desc: 'Clean, soft, and about to have a much more interesting day.' },
  oiledRag: { name: 'Oiled rag', desc: 'A rag that has seen things. Rust does not stand a chance.' },
  screwdriver: { name: 'Screwdriver', desc: 'Grandpa says every problem is a screw that has not met me yet.' },
  brassGear: { name: 'Brass gear', desc: 'Heavy, toothed, and humming faintly when I hold it to my ear.' },
  greatLens: { name: 'Great lens', desc: 'It bends the whole room into a bright little promise.' },
  matches: { name: 'Storm matches', desc: 'Wax-dipped. They light in weather that bullies ordinary matches.' },
};

export const SCENES = {
  pier: { name: 'Harbour Pier', walkY: 452, minX: 70, maxX: 900 },
  workshop: { name: 'Clockmaker\u2019s Workshop', walkY: 462, minX: 80, maxX: 890 },
  market: { name: 'Flooded Market', walkY: 458, minX: 70, maxX: 900 },
  observatory: { name: 'Sunken Observatory', walkY: 460, minX: 80, maxX: 890 },
  lighthouse: { name: 'Lighthouse Top', walkY: 464, minX: 110, maxX: 860 },
};

// x,y,w,h is the clickable box in the 960x540 scene; walkX is where Pippa stands.
export const HOTSPOTS = [
  // ---- Harbour pier ----
  { id: 'mara', scene: 'pier', label: 'Mara the fisher', x: 600, y: 300, w: 90, h: 165, walkX: 560, verb: 'talk' },
  { id: 'cat', scene: 'pier', label: 'Biscuit the cat', x: 330, y: 398, w: 96, h: 62, walkX: 300, verb: 'talk' },
  { id: 'crate', scene: 'pier', label: 'Fish crate', x: 168, y: 392, w: 118, h: 78, walkX: 250, verb: 'take' },
  { id: 'boat', scene: 'pier', label: 'Grandpa\u2019s empty mooring', x: 730, y: 330, w: 210, h: 110, walkX: 720, verb: 'look' },
  { id: 'workshopDoor', scene: 'pier', label: 'Clockmaker\u2019s door', x: 452, y: 238, w: 92, h: 212, walkX: 500, verb: 'use' },
  { id: 'bottle', scene: 'pier', label: 'Message bottle', x: 58, y: 448, w: 64, h: 40, walkX: 130, verb: 'look' },
  { id: 'toMarket', scene: 'pier', label: 'To the flooded market \u2192', x: 880, y: 250, w: 80, h: 220, walkX: 880, verb: 'use', exit: true },
  // ---- Workshop ----
  { id: 'note', scene: 'workshop', label: 'Note on the bench', x: 400, y: 300, w: 110, h: 70, walkX: 450, verb: 'look' },
  { id: 'oilShelf', scene: 'workshop', label: 'Oil can', x: 640, y: 252, w: 74, h: 84, walkX: 640, verb: 'take' },
  { id: 'ragHook', scene: 'workshop', label: 'Linen rag', x: 742, y: 258, w: 70, h: 96, walkX: 730, verb: 'take' },
  { id: 'toolbox', scene: 'workshop', label: 'Toolbox', x: 250, y: 368, w: 130, h: 80, walkX: 320, verb: 'take' },
  { id: 'clocks', scene: 'workshop', label: 'A wall of clocks', x: 90, y: 110, w: 300, h: 190, walkX: 240, verb: 'look' },
  { id: 'toPier', scene: 'workshop', label: '\u2190 Back to the pier', x: 0, y: 240, w: 76, h: 230, walkX: 90, verb: 'use', exit: true },
  // ---- Flooded market ----
  { id: 'tam', scene: 'market', label: 'Tam the stall-keeper', x: 150, y: 292, w: 96, h: 168, walkX: 270, verb: 'talk' },
  { id: 'crank', scene: 'market', label: 'Rusted sluice crank', x: 520, y: 300, w: 110, h: 130, walkX: 500, verb: 'use' },
  { id: 'mudGear', scene: 'market', label: 'Something in the mud', x: 660, y: 428, w: 120, h: 52, walkX: 660, verb: 'take' },
  { id: 'stall', scene: 'market', label: 'Tam\u2019s stall', x: 60, y: 210, w: 250, h: 150, walkX: 300, verb: 'look' },
  { id: 'musicBox', scene: 'market', label: 'Wind-up music box', x: 330, y: 330, w: 70, h: 60, walkX: 380, verb: 'look' },
  { id: 'toPier2', scene: 'market', label: '\u2190 To the pier', x: 0, y: 250, w: 66, h: 220, walkX: 90, verb: 'use', exit: true },
  { id: 'toObservatory', scene: 'market', label: 'Observatory steps \u2192', x: 856, y: 190, w: 104, h: 280, walkX: 860, verb: 'use', exit: true },
  // ---- Observatory ----
  { id: 'orrery', scene: 'observatory', label: 'Great orrery', x: 380, y: 210, w: 220, h: 230, walkX: 490, verb: 'use' },
  { id: 'telescope', scene: 'observatory', label: 'Grand telescope', x: 640, y: 150, w: 250, h: 210, walkX: 660, verb: 'look' },
  { id: 'drawer', scene: 'observatory', label: 'Lens drawer', x: 150, y: 360, w: 150, h: 96, walkX: 280, verb: 'take' },
  { id: 'chart', scene: 'observatory', label: 'Star chart', x: 96, y: 120, w: 180, h: 150, walkX: 220, verb: 'look' },
  { id: 'toMarket2', scene: 'observatory', label: '\u2190 Down to the market', x: 0, y: 250, w: 70, h: 220, walkX: 100, verb: 'use', exit: true },
  { id: 'toLighthouse', scene: 'observatory', label: 'Lighthouse bridge \u2192', x: 862, y: 230, w: 98, h: 240, walkX: 862, verb: 'use', exit: true },
  // ---- Lighthouse ----
  { id: 'lamp', scene: 'lighthouse', label: 'Harbour lamp', x: 400, y: 120, w: 170, h: 240, walkX: 490, verb: 'use' },
  { id: 'matchbox', scene: 'lighthouse', label: 'Match tin', x: 668, y: 372, w: 84, h: 66, walkX: 660, verb: 'take' },
  { id: 'sea', scene: 'lighthouse', label: 'The darkening sea', x: 40, y: 300, w: 300, h: 150, walkX: 240, verb: 'look' },
  { id: 'toObservatory2', scene: 'lighthouse', label: '\u2190 Observatory bridge', x: 0, y: 250, w: 76, h: 220, walkX: 110, verb: 'use', exit: true },
];

export const CONSTELLATION = ['beak', 'wing', 'tail', 'eye'];
export const STAR_NAMES = { beak: 'Beak', wing: 'Wing', tail: 'Tail', eye: 'Eye', reed: 'Reed', foot: 'Foot' };

export function createState() {
  return {
    scene: 'pier', inventory: ['notebook'], flags: {}, secrets: [],
    hintsUsed: 0, startedAt: Date.now(), ending: null, endingChoice: null,
    puzzle: { open: false, progress: [] }, talked: {},
  };
}

const has = (s, item) => s.inventory.includes(item);
const give = (s, item) => { if (!has(s, item)) s.inventory.push(item); };
const drop = (s, item) => { s.inventory = s.inventory.filter((i) => i !== item); };
const L = (who, text) => ({ who, text });
const pip = (t) => L('Pippa', t);

export function objective(s) {
  const f = s.flags;
  if (s.ending) return 'Grandpa is coming home.';
  if (f.lensInstalled) return 'Light the harbour lamp before the storm lands.';
  if (has(s, 'greatLens')) return 'Carry the great lens to the lighthouse top.';
  if (f.orreryAligned) return 'Take the great lens from the opened drawer.';
  if (f.gearInstalled) return 'Align the Heron constellation on the orrery.';
  if (has(s, 'brassGear')) return 'Fit the brass gear into the observatory orrery.';
  if (f.gateRaised) return 'Search the drained canal mud.';
  if (f.crankClean) return 'Turn the sluice crank to drain the canal.';
  if (has(s, 'oiledRag')) return 'Clean the rusted sluice crank in the flooded market.';
  if (f.workshopOpen && (has(s, 'oilCan') || has(s, 'rag'))) return 'Combine the oil and the rag, then find the sluice crank.';
  if (f.workshopOpen) return 'Search the workshop: oil, a rag, and any clue about the lens.';
  if (has(s, 'brassKey')) return 'Unlock the clockmaker\u2019s workshop on the pier.';
  if (f.catFed && !f.keyTaken) return 'Take the brass key Biscuit was sitting on.';
  if (has(s, 'sardines')) return 'Someone on this pier is hungry, and sitting on something useful.';
  return 'Relight the harbour light before the storm. Start by exploring the pier.';
}

const HINTS = [
  ['Mara knows this harbour better than the gulls do. Talk to her.',
   'The fish crate by the bollards still has something in it.',
   'Take the sardines, then use them on Biscuit the cat. Cats trade fairly: food for whatever they are sitting on.'],
  ['Biscuit is guarding something shiny with his whole bottom.',
   'Feed him. Use the sardines on the cat.',
   'Use sardines \u2192 cat, then take the brass key he was sitting on.'],
  ['That key is stamped with a tiny clock.',
   'The clockmaker\u2019s door is on the pier, under the round window.',
   'Use the brass key on the workshop door.'],
  ['Clockmakers hoard useful things: oil, rags, tools, opinions.',
   'Take the oil can, the linen rag, and check the toolbox. Read the note, too.',
   'Oil + rag combine in your inventory. The note names the star order you will need later.'],
  ['Rust is just iron that has given up. Persuade it.',
   'An oiled rag on the sluice crank in the flooded market.',
   'Use the oiled rag on the crank, then turn the crank.'],
  ['The canal is hiding something under all that water.',
   'Turn the crank and let the sluice do the heavy lifting.',
   'Use the crank. Then search the drained mud.'],
  ['A gear that size belongs to a machine that thinks about the sky.',
   'The observatory is up the steps past the market.',
   'Use the brass gear on the great orrery.'],
  ['The clockmaker left the star order in her note. The chart helps too.',
   'A heron flies beak-first, then wing, then tail \u2014 and it watches you last.',
   'Touch the orrery stars in this order: Beak, Wing, Tail, Eye.'],
  ['Something clicked open in the observatory.',
   'The lens drawer under the chart.',
   'Take the great lens from the drawer.'],
  ['The lens is only half a lighthouse. It needs height and fire.',
   'Cross the bridge to the lighthouse top.',
   'Use the great lens on the harbour lamp, take the storm matches, then light it.'],
  ['One small flame, one very large promise.',
   'Storm matches, harbour lamp. You know the rest.',
   'Use the matches on the lamp \u2014 then choose how Grandpa finds his way home.'],
];

export function hintTier(s) {
  const f = s.flags;
  if (f.lensInstalled) return 10;
  if (has(s, 'greatLens')) return 9;
  if (f.orreryAligned) return 8;
  if (f.gearInstalled) return 7;
  if (has(s, 'brassGear')) return 6;
  if (f.gateRaised) return 5;
  if (f.crankClean || has(s, 'oiledRag')) return 4;
  if (f.workshopOpen) return 3;
  if (has(s, 'brassKey')) return 2;
  if (has(s, 'sardines')) return 1;
  return 0;
}

export function nextHint(s) {
  const tier = HINTS[hintTier(s)];
  const seen = s.flags['hint' + hintTier(s)] || 0;
  s.flags['hint' + hintTier(s)] = Math.min(seen + 1, tier.length);
  s.hintsUsed += 1;
  return tier[Math.min(seen, tier.length - 1)];
}

function secret(s, id, line) {
  if (!s.secrets.includes(id)) { s.secrets.push(id); return [line, pip('Wait \u2014 that felt like a secret. Noted. (' + s.secrets.length + ' of 3)')]; }
  return [line];
}

// Combine two inventory items. Returns a result object like interact().
export function combine(s, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'oilCan+rag') {
    drop(s, 'oilCan'); drop(s, 'rag'); give(s, 'oiledRag');
    return { sfx: 'squelch', lines: [pip('One careful soak later: a rag with a purpose. The crank will never know what hit it.')] };
  }
  if (pair === 'greatLens+matches') return { lines: [pip('No. Absolutely not. The lens goes in the lamp first, fire second. Order matters, Pippa.')] };
  return { lines: [pip('I hold the ' + ITEMS[a].name.toLowerCase() + ' next to the ' + ITEMS[b].name.toLowerCase() + '. Nothing. Science is disappointed in me.')] };
}

export function puzzleClick(s, star) {
  const want = CONSTELLATION[s.puzzle.progress.length];
  if (star === want) {
    s.puzzle.progress.push(star);
    if (s.puzzle.progress.length === CONSTELLATION.length) {
      s.puzzle.open = false; s.puzzle.progress = []; s.flags.orreryAligned = true;
      return { sfx: 'chime', solved: true, lines: [
        pip('Beak, wing, tail, eye\u2026 The Heron looks back at me.'),
        L('Orrery', 'Click. Whirr. Somewhere below, a drawer sighs open.'),
        pip('The lens drawer! Grandpa, hold on.'),
      ] };
    }
    return { sfx: 'ping', lines: [] };
  }
  s.puzzle.progress = [];
  return { sfx: 'thunk', lines: [pip('The rings shudder and reset. Beak first, Pippa. A heron does not fly tail-first.')] };
}

// Main interaction. verb: look|talk|use|take. item: selected inventory id or null.
export function interact(s, id, verb, item) {
  const f = s.flags;
  const done = (lines, extra) => Object.assign({ lines }, extra || {});

  // Item used on a hotspot.
  if (item) {
    if (id === 'cat' && item === 'sardines') {
      drop(s, 'sardines'); f.catFed = true;
      return done([L('Biscuit', 'Mrrp. Mrrp mrrp. (Translation: finally, a professional.)'),
        pip('He stood up to eat \u2014 and look what his bottom was guarding. A brass key!')], { sfx: 'purr' });
    }
    if (id === 'workshopDoor' && item === 'brassKey') {
      f.workshopOpen = true;
      return done([pip('The key turns like it has been waiting all week to be useful.')], { sfx: 'unlock', goto: 'workshop' });
    }
    if (id === 'crank' && item === 'oiledRag') {
      drop(s, 'oiledRag'); f.crankClean = true;
      return done([pip('Scrub, soak, scrub. Under the rust: good honest iron. Now turn, you stubborn wheel.')], { sfx: 'squelch' });
    }
    if (id === 'orrery' && item === 'brassGear') {
      drop(s, 'brassGear'); f.gearInstalled = true;
      return done([pip('The gear slots home with a sound like a held breath let go.'),
        L('Orrery', 'The rings rise. Six brass stars wait to be touched in the right order.')], { sfx: 'clunk', openPuzzle: true });
    }
    if (id === 'lamp' && item === 'greatLens') {
      drop(s, 'greatLens'); f.lensInstalled = true;
      return done([pip('The great lens settles into the lamp like it never left. Now: fire.')], { sfx: 'clunk' });
    }
    if (id === 'lamp' && item === 'matches') {
      if (!f.lensInstalled) return done([pip('Lighting an empty lamp would just be a candle with ambitions. Lens first.')]);
      return done([pip('One match. One lens. One boat somewhere out there in the dark. How should the light speak?')],
        { choices: [
          { id: 'steady', label: 'A steady beam \u2014 \u201cThe way home is here.\u201d' },
          { id: 'flash', label: 'Grandpa\u2019s signal: three flashes \u2014 \u201cPippa is waiting.\u201d' },
        ] });
    }
    if (id === 'musicBox' && item === 'screwdriver') {
      if (!f.musicFixed) { f.musicFixed = true; return done(secret(s, 'music', pip('One loose screw, one brave turn \u2014 and the music box remembers a waltz. Tam is pretending not to cry.')), { sfx: 'chime' }); }
      return done([pip('It plays beautifully now. I will not improve it into silence.')]);
    }
    return done([pip('The ' + ITEMS[item].name.toLowerCase() + ' does nothing here. Noted, without judgement. Mostly.')]);
  }

  switch (id) {
    case 'mara': {
      if (verb === 'look') return done([pip('Mara has mended nets through forty storms and one marriage proposal. The nets lasted longer.')]);
      if (!s.talked.mara) {
        s.talked.mara = true;
        return done([L('Mara', 'Pippa. Storm\u2019s coming in sideways and the harbour light is still dark. Your grandpa\u2019s out past the reef.'),
          pip('I know. The lens vanished when the observatory flooded. I\u2019m going to get it back.')],
          { choices: [
            { id: 'maraPlan', label: '\u201cWhat would you do first?\u201d' },
            { id: 'maraCat', label: '\u201cWhy is Biscuit sitting like that?\u201d' },
            { id: 'maraBrave', label: '\u201cI\u2019m not scared.\u201d (lie)' },
          ] });
      }
      return done([L('Mara', f.catFed ? 'Workshop\u2019s yours now, clever girl. Mind the clocks; they gossip.' : 'Feed that cat, love. He\u2019s sitting on the whole evening, I swear.')]);
    }
    case 'cat': {
      if (f.catFed && !f.keyTaken) { f.keyTaken = true; give(s, 'brassKey'); return done([pip('Got it. Brass key, slightly warm, stamped with a tiny clock. Thank you, Biscuit.')], { sfx: 'take' }); }
      if (verb === 'look') return done([pip(f.catFed ? 'Biscuit, post-sardine, is a changed cat. Softer. Rounder.' : 'Biscuit is sitting with enormous purpose on something small and metallic.')]);
      return done([L('Biscuit', f.catFed ? 'Purr.' : 'Mrow. (Translation: this seat is taken. Bring tribute.)')]);
    }
    case 'crate': {
      if (verb === 'look') return done([pip('Ice, rope, and the last tin of sardines in the harbour, judging by the smell of destiny.')]);
      if (!f.sardinesTaken) { f.sardinesTaken = true; give(s, 'sardines'); return done([pip('One tin of sardines. I am now the most powerful person on this pier, cat-wise.')], { sfx: 'take' }); }
      return done([pip('Just ice and good intentions left.')]);
    }
    case 'boat':
      return done([pip('Grandpa\u2019s mooring, empty. His lantern should be swinging right there by now.'),
        pip('Hold your course, Grandpa. I\u2019m building you a star.')]);
    case 'bottle':
      return done(secret(s, 'bottle', pip('A message in a bottle: \u201cDay 9. The sea is big. Send sandwiches.\u201d \u2014 someone after my own heart.')));
    case 'workshopDoor': {
      if (f.workshopOpen) return done([], { goto: 'workshop' });
      if (verb === 'look') return done([pip('The clockmaker\u2019s door. Locked, ticking faintly, smelling of cedar and secrets.')]);
      return done([pip('Locked. The keyhole is shaped like a tiny clock. Subtle, as ever.')], { sfx: 'thunk' });
    }
    case 'toMarket': return done([], { goto: 'market' });
    case 'toPier': case 'toPier2': return done([], { goto: 'pier' });
    case 'toObservatory': return done([], { goto: 'observatory' });
    case 'toMarket2': return done([], { goto: 'market' });
    case 'toLighthouse': return done([], { goto: 'lighthouse' });
    case 'toObservatory2': return done([], { goto: 'observatory' });

    case 'note':
      f.noteRead = true;
      return done([L('Note', '\u201cGone to argue with the tide. If the lens is needed: the orrery remembers the Heron. Beak, wing, tail, eye. \u2014 W.\u201d'),
        pip('Beak, wing, tail, eye. Written in the notebook of my brain, underlined twice.')]);
    case 'oilShelf': {
      if (verb === 'look') return done([pip('Clock oil, labelled in three languages and one warning drawing.')]);
      if (!f.oilTaken) { f.oilTaken = true; give(s, 'oilCan'); return done([pip('Oil can acquired. Everything rusty just felt a disturbance.')], { sfx: 'take' }); }
      return done([pip('The shelf holds only dust in the shape of an oil can.')]);
    }
    case 'ragHook': {
      if (verb === 'look') return done([pip('A linen rag, folded with more care than most wedding dresses.')]);
      if (!f.ragTaken) { f.ragTaken = true; give(s, 'rag'); return done([pip('Rag acquired. Clean, brave, unsuspecting.')], { sfx: 'take' }); }
      return done([pip('The hook is bare. The rag has gone on to greatness.')]);
    }
    case 'toolbox': {
      if (verb === 'look') return done([pip('A toolbox organised by size, mood, and threat level.')]);
      if (!f.toolTaken) { f.toolTaken = true; give(s, 'screwdriver'); return done([pip('A screwdriver. Grandpa calls this \u201cthe universal argument.\u201d')], { sfx: 'take' }); }
      return done([pip('Wrenches. All of them judging me for only taking the screwdriver.')]);
    }
    case 'clocks':
      return done([pip('Forty clocks, forty opinions about the time. The storm, rudely, will not wait for a consensus.')]);

    case 'tam': {
      if (verb === 'look') return done([pip('Tam sells umbrellas, soup, and unsolicited weather forecasts. Two of those are excellent.')]);
      if (!s.talked.tam) {
        s.talked.tam = true;
        return done([L('Tam', 'Pippa! Mind the canal, it\u2019s come up to visit. Sluice crank\u2019s rusted solid since Tuesday.')],
          { choices: [
            { id: 'tamCrank', label: '\u201cWhat happens if the sluice opens?\u201d' },
            { id: 'tamSoup', label: '\u201cIs that soup or a weather event?\u201d' },
          ] });
      }
      return done([L('Tam', f.gateRaised ? 'You drained my canal, hero. Soup\u2019s on me when Grandpa\u2019s home.' : 'Oil that crank, love. Rust hates a spa day.')]);
    }
    case 'crank': {
      if (verb === 'look') return done([pip(f.crankClean ? 'Clean iron, ready to turn. My favourite kind of ready.' : 'The sluice crank, wearing a thick coat of rust and regret.')]);
      if (f.gateRaised) return done([pip('The gate is up, the canal is drained, the crank is smug. We are done here.')]);
      if (!f.crankClean) return done([pip('It does not budge. It does not even consider budging. It needs oil and elbow grease.')], { sfx: 'thunk' });
      f.gateRaised = true;
      return done([pip('Turn\u2026 turn\u2026 YES. Hear that? The canal is leaving.'),
        L('Tam', 'The water\u2019s going down! And look \u2014 something brass in the mud!')], { sfx: 'splash' });
    }
    case 'mudGear': {
      if (!f.gateRaised) return done([pip('Something glints under the canal water, far too deep to reach. Drain first, treasure second.')]);
      if (verb === 'look') return done([pip('A brass gear the size of a dinner plate, half-buried in very pleased mud.')]);
      if (!f.gearTaken) { f.gearTaken = true; give(s, 'brassGear'); return done([pip('One brass gear, rescued. It hums when I hold it up. Machines do that when they miss home.')], { sfx: 'take' }); }
      return done([pip('Only mud now, and one extremely smug frog.')]);
    }
    case 'stall':
      return done([pip('Umbrellas, soup, storm matches at the lighthouse, Tam says. Everything a drowning town needs.')]);
    case 'musicBox': {
      if (f.musicFixed) return done([pip('The waltz plays on, slightly soggy, entirely lovely.')]);
      return done([pip('A wind-up music box with one loose screw and a song stuck in its throat. A screwdriver could help.')]);
    }

    case 'orrery': {
      if (verb === 'look') return done([pip(f.gearInstalled ? 'The orrery turns slowly, six brass stars waiting for the Heron\u2019s order.' : 'The great orrery: rings, planets, and one very obvious empty socket where a gear should be.')]);
      if (!f.gearInstalled) return done([pip('I turn a ring. It sighs and stops. No gear, no stars, no lens. Find the gear.')], { sfx: 'thunk' });
      if (f.orreryAligned) return done([pip('The Heron hangs above the rings, eye bright. We did that.')]);
      return done([pip('Beak, wing, tail, eye. Touch the stars in the Heron\u2019s order.')], { openPuzzle: true });
    }
    case 'telescope': {
      const first = !f.scopeLooked; f.scopeLooked = true;
      if (first) return done([pip('Through the telescope: white water on the reef, and far out\u2026 a tiny sail. Grandpa. He\u2019s still out there.')]);
      return done(secret(s, 'initials', pip('Carved into the telescope brass: \u201cW + E, first light, 1962.\u201d The clockmaker and Grandpa. Oh. OH.')));
    }
    case 'drawer': {
      if (!f.orreryAligned) return done([pip('A drawer with no handle and a star-shaped lock. It is waiting for the orrery to vouch for me.')], { sfx: 'thunk' });
      if (verb === 'look') return done([pip('Inside, nested in velvet: the great lens, catching every candle in the room.')]);
      if (!f.lensTaken) { f.lensTaken = true; give(s, 'greatLens'); return done([pip('The great lens. Heavier than it looks, lighter than the dark. To the lighthouse.')], { sfx: 'take' }); }
      return done([pip('Empty velvet, shaped like a promise kept.')]);
    }
    case 'chart':
      return done([pip('The Heron constellation, inked in gold: beak, wing, tail, eye \u2014 reed and foot are just neighbours.')]);

    case 'lamp': {
      if (verb === 'look') return done([pip(f.lensInstalled ? 'The lens waits, dark and patient. One match from morning.' : 'The harbour lamp, hollow where its great lens should be. A lighthouse with its eye closed.')]);
      if (!f.lensInstalled) return done([pip('I can polish the housing all night; without the lens it is just a tall candle holder.')]);
      if (!has(s, 'matches')) return done([pip('Lens: in. Fire: missing. Tam said storm matches live up here somewhere.')]);
      return interact(s, 'lamp', 'use', 'matches');
    }
    case 'matchbox': {
      if (verb === 'look') return done([pip('A tin of storm matches, kept dry under the lamp housing. Sensible people, lighthouse keepers.')]);
      if (!f.matchesTaken) { f.matchesTaken = true; give(s, 'matches'); return done([pip('Storm matches acquired. Handle with hope.')], { sfx: 'take' }); }
      return done([pip('The tin is empty. The matches are with me, where the destiny is.')]);
    }
    case 'sea':
      return done([pip('The sea is putting on its storm face. Somewhere out there, a small boat is reading the dark for a light.')]);

    default:
      return done([pip('Nothing happens, but it happens beautifully.')]);
  }
}

export function choose(s, id) {
  const done = (lines, extra) => Object.assign({ lines }, extra || {});
  switch (id) {
    case 'maraPlan': return done([L('Mara', 'Lens is locked in the observatory, observatory answers to the orrery, orrery\u2019s missing its gear. Start small: feed the cat.')]);
    case 'maraCat': return done([L('Mara', 'That is his \u201cI found something shiny\u201d sit. Sardines will move him. Nothing else on earth will.')]);
    case 'maraBrave': return done([L('Mara', 'Course you\u2019re not. Brave and scared fit in the same coat, love. Yours is yellow, there\u2019s room.')]);
    case 'tamCrank': return done([L('Tam', 'Canal drains, market dries, and whatever the flood stole shows itself in the mud. Worth doing, if the crank forgives you.')]);
    case 'tamSoup': return done([L('Tam', 'Both. It\u2019s raining in the pot and the pot is winning. Eat later, hero first.')]);
    case 'steady':
      s.endingChoice = 'steady'; s.ending = true;
      return done([pip('The beam goes out steady and sure, a road made of light across the water.')], { ending: true, sfx: 'beam' });
    case 'flash':
      s.endingChoice = 'flash'; s.ending = true;
      return done([pip('Flash. Flash. Flash. The signal Grandpa taught me on the pier when I was six.')], { ending: true, sfx: 'beam' });
    default: return done([]);
  }
}

export const INTRO = [
  L('Pippa', 'Dusk, a rising storm, a dark harbour light \u2014 and Grandpa still out past the reef.'),
  L('Pippa', 'The great lens is locked in the flooded observatory. Fine. I have a notebook, a yellow coat, and absolutely no intention of waiting.'),
];

export function endingText(s) {
  if (s.endingChoice === 'flash') {
    return 'Three flashes. A pause. Then, far out on the black water, a small lantern answers: flash, flash, flash. Grandpa remembers. The boat turns toward home, and the whole harbour exhales at once.';
  }
  return 'The steady beam lays a bright road over the waves. At its far end, a small sail finds the line and follows it in, past the reef, past the storm\u2019s teeth, all the way home.';
}
