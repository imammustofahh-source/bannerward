// BANNERWARD unit data: 12 classes, 12 named heroes, 6 factions.
// A class fixes the tactical job; a hero adds a trait and a voice; a
// faction fixes how its soldiers think when the AI moves them.

export const CLASSES = [
  { id: 'standard', name: 'Standard-Bearer', glyph: '⚑', color: '#f2c14e', hp: 26, move: 4, range: 1, atk: 6, def: 3, spd: 5,
    desc: 'Carries the company banner. Plant it to ward the line.',
    abilities: ['plant-banner', 'rally-cry', 'banner-sweep'] },
  { id: 'spear', name: 'Spearward', glyph: '♟', color: '#7fb069', hp: 30, move: 4, range: 1, atk: 8, def: 4, spd: 4,
    desc: 'Braced spears punish anything that charges the ward.',
    abilities: ['brace', 'spear-thrust', 'shieldwall'] },
  { id: 'blade', name: 'Oathblade', glyph: '♞', color: '#e07a5f', hp: 28, move: 5, range: 1, atk: 10, def: 3, spd: 7,
    desc: 'Duelist of the river courts; crits broken enemies.',
    abilities: ['riposte', 'flank-step', 'oath-strike'] },
  { id: 'bow', name: 'Longbow', glyph: '➶', color: '#81b29a', hp: 20, move: 4, range: 4, atk: 8, def: 1, spd: 6,
    desc: 'High ground stretches the bow to a fifth tile.',
    abilities: ['volley', 'pinning-shot', 'sky-rain'] },
  { id: 'crossbow', name: 'Crossbow', glyph: '✛', color: '#bc6c25', hp: 22, move: 3, range: 3, atk: 11, def: 2, spd: 3,
    desc: 'Slow to crank, pierces armour and shieldwalls.',
    abilities: ['piercing-bolt', 'overwatch', 'siege-bolt'] },
  { id: 'cavalry', name: 'Banner Rider', glyph: '♜', color: '#9d4edd', hp: 30, move: 7, range: 1, atk: 9, def: 3, spd: 9,
    desc: 'Charge damage grows with every tile ridden straight.',
    abilities: ['charge', 'wheel-about', 'trample'] },
  { id: 'skirmish', name: 'River Skirmisher', glyph: '≋', color: '#4cc9f0', hp: 21, move: 6, range: 2, atk: 7, def: 2, spd: 8,
    desc: 'Throws javelins from fords and reed beds, then slips away.',
    abilities: ['javelin', 'slip-away', 'reed-ambush'] },
  { id: 'medic', name: 'Field Chirurgeon', glyph: '✚', color: '#f4f1de', hp: 20, move: 4, range: 2, atk: 4, def: 2, spd: 5,
    desc: 'Stitches wounds and talks routed allies back to the line.',
    abilities: ['field-dressing', 'steady-voice', 'miracle-suture'] },
  { id: 'engineer', name: 'Siege Engineer', glyph: '⚙', color: '#dda15e', hp: 23, move: 3, range: 3, atk: 7, def: 2, spd: 4,
    desc: 'Lays caltrops, lights powder kegs, mends gates.',
    abilities: ['caltrops', 'powder-keg', 'field-repair'] },
  { id: 'warden', name: 'Shrine Warden', glyph: '☀', color: '#ffd60a', hp: 25, move: 4, range: 2, atk: 7, def: 3, spd: 5,
    desc: 'Sun-shrine keeper; her light burns cult resolve.',
    abilities: ['sun-lance', 'warding-light', 'dawn-bell'] },
  { id: 'scout', name: 'Marsh Scout', glyph: '◎', color: '#90e0a8', hp: 19, move: 6, range: 3, atk: 6, def: 1, spd: 9,
    desc: 'Marks targets so the whole company hits them harder.',
    abilities: ['mark-target', 'smoke-pot', 'silent-knife'] },
  { id: 'captain', name: 'Company Captain', glyph: '★', color: '#ef476f', hp: 32, move: 5, range: 1, atk: 10, def: 4, spd: 6,
    desc: 'Orders are a weapon: move an ally, then strike yourself.',
    abilities: ['order-advance', 'inspiring-presence', 'final-order'] },
];

export const FACTIONS = [
  { id: 'company', name: 'Bannerward Company', color: '#f2c14e', doctrine: 'ward-line',
    desc: 'Your company. Holds ground around the planted banner.',
    bonus: '+10 resolve inside the banner ward' },
  { id: 'levy', name: 'River Levy', color: '#7fb069', doctrine: 'shieldwall',
    desc: 'Militia spearmen who advance in a slow wall and brace.',
    bonus: '+2 defence while adjacent to an ally' },
  { id: 'reavers', name: 'Reed Reavers', color: '#4cc9f0', doctrine: 'skirmish-kite',
    desc: 'Marsh raiders who throw, retreat, and never hold a tile.',
    bonus: 'Free slip-away after attacking' },
  { id: 'knights', name: 'Ashen Knights', color: '#9d4edd', doctrine: 'cavalry-flank',
    desc: 'Disgraced cavalry hunting the banner itself for honour.',
    bonus: '+3 charge damage against the standard-bearer' },
  { id: 'siege', name: 'Cinder Siege Guild', color: '#bc6c25', doctrine: 'bombard',
    desc: 'Guild engineers who shell the densest cluster they can see.',
    bonus: 'Splash damage on crossbow and keg hits' },
  { id: 'cult', name: 'Drowned Cult', color: '#4361ee', doctrine: 'rush',
    desc: 'River cultists who charge the nearest living thing, singing.',
    bonus: 'Never routs; resolve loss becomes attack' },
  { id: 'mercs', name: 'Coinsworn Mercenaries', color: '#adb5bd', doctrine: 'opportunist',
    desc: 'Professionals who finish wounded targets and guard supply.',
    bonus: '+4 attack against targets below half health' },
];

export const HEROES = [
  { name: 'Mara Voss', classId: 'captain', faction: 'company', trait: 'Iron Voice',
    traitDesc: 'Orders cost no resolve once per battle.',
    quote: 'The line is where I say it is.' },
  { name: 'Tomas Reed', classId: 'standard', faction: 'company', trait: 'Never Kneels',
    traitDesc: 'The banner cannot be dropped while Tomas stands.',
    quote: 'Plant it here. We are not moving.' },
  { name: 'Ilya Marsh', classId: 'scout', faction: 'reavers', trait: 'Reed Ghost',
    traitDesc: 'Invisible in forest and reed beds until she strikes.',
    quote: 'You saw the reeds move. That was the warning.' },
  { name: 'Bram Holt', classId: 'spear', faction: 'levy', trait: 'Wall of One',
    traitDesc: 'Braced spear also guards both neighbouring tiles.',
    quote: 'Come on, then. The river is behind me.' },
  { name: 'Sera Quill', classId: 'bow', faction: 'company', trait: 'Wind Reader',
    traitDesc: 'Volleys ignore the first point of cover.',
    quote: 'The wind owes me a favour. I collect.' },
  { name: 'Dain Kett', classId: 'crossbow', faction: 'siege', trait: 'Guild Hand',
    traitDesc: 'Overwatch fires twice at cavalry.',
    quote: 'Crank, aim, invoice.' },
  { name: 'Yara Flint', classId: 'blade', faction: 'company', trait: 'Oathbound',
    traitDesc: '+25% crit against enemies who wounded an ally.',
    quote: 'I keep a list. You are on it now.' },
  { name: 'Piotr Vale', classId: 'cavalry', faction: 'knights', trait: 'Ashen Honour',
    traitDesc: 'Charge ignores mud and ford slow.',
    quote: 'Honour is a straight line at full gallop.' },
  { name: 'Nix Alder', classId: 'skirmish', faction: 'reavers', trait: 'Wet Feet',
    traitDesc: 'Fords and shallows cost Nix no movement.',
    quote: 'Dry boots are for people who lose.' },
  { name: 'Odette Sun', classId: 'warden', faction: 'company', trait: 'Dawn Keeper',
    traitDesc: 'Shrines heal double inside her light.',
    quote: 'The sun rises on whoever is still standing.' },
  { name: 'Rurik Fen', classId: 'engineer', faction: 'siege', trait: 'Powder Nose',
    traitDesc: 'Kegs Rurik lights chain one tile farther.',
    quote: 'Stand back. No — further back.' },
  { name: 'Lena Moss', classId: 'medic', faction: 'levy', trait: 'Steady Hands',
    traitDesc: 'Field dressing also restores 15 resolve.',
    quote: 'Hold still. Panic later, on your own time.' },
];

export const ENEMY_NAMES = {
  levy: ['Levy Spearman', 'Levy Shieldman', 'Levy Archer', 'Levy Sergeant'],
  reavers: ['Reed Raider', 'Marsh Thrower', 'Ford Runner', 'Reed Ambusher'],
  knights: ['Ashen Lancer', 'Ashen Rider', 'Ashen Herald', 'Ashen Champion'],
  siege: ['Guild Crossbow', 'Guild Sapper', 'Guild Bombardier', 'Guild Master'],
  cult: ['Drowned Acolyte', 'Drowned Singer', 'Drowned Brute', 'Drowned Prophet'],
  mercs: ['Coinsworn Blade', 'Coinsworn Bow', 'Coinsworn Pike', 'Coinsworn Captain'],
};

export const RANKS = [
  'Recruit', 'Mustered', 'Banner-Sworn', 'Line-Holder', 'Ward-Keeper',
  'Chapter Captain', 'River Marshal', 'Bannerward Legend',
];

export function classById(id) {
  return CLASSES.find((c) => c.id === id) || CLASSES[0];
}

export function factionById(id) {
  return FACTIONS.find((f) => f.id === id) || FACTIONS[0];
}
