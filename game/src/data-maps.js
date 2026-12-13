// BANNERWARD geography: 18 terrain kinds, 16 battle maps (12x8 grids of
// terrain letters), 48 named campaign locations on the river-kingdom board.

export const TERRAIN = {
  '.': { name: 'Meadow', color: '#3d6b35', dark: '#33592c', move: 1, def: 0, range: 0, blocks: false, desc: 'Open grass. No cover, no excuses.' },
  'r': { name: 'Road', color: '#8a7355', dark: '#79644a', move: 1, def: 0, range: 0, blocks: false, desc: 'Fast ground; cavalry charges love roads.' },
  'f': { name: 'Forest', color: '#24512e', dark: '#1c4225', move: 2, def: 2, range: 0, blocks: true, desc: '+2 defence, breaks line of sight.' },
  'p': { name: 'Pine Stand', color: '#1d4638', dark: '#17382c', move: 2, def: 2, range: 0, blocks: true, desc: 'Dark pines. Scouts vanish here.' },
  '^': { name: 'High Ground', color: '#7a6a4f', dark: '#695a42', move: 2, def: 1, range: 1, blocks: false, desc: '+1 range and +1 defence for whoever holds it.' },
  'M': { name: 'Crag', color: '#5c5c66', dark: '#4c4c55', move: 3, def: 2, range: 1, blocks: true, desc: 'Broken rock. Slow, safe, commanding.' },
  '~': { name: 'River', color: '#1d5f7a', dark: '#184f66', move: 99, def: 0, range: 0, blocks: false, desc: 'Deep water. Nobody crosses except at a ford.' },
  'w': { name: 'Ford', color: '#3e8ea6', dark: '#357a8f', move: 2, def: -1, range: 0, blocks: false, desc: 'Shallow crossing; -1 defence while wading.' },
  'm': { name: 'Mudflat', color: '#5f4b32', dark: '#504027', move: 3, def: 0, range: 0, blocks: false, desc: 'Mud steals movement and charge momentum.' },
  's': { name: 'Reed Bed', color: '#4a7c59', dark: '#3e6a4c', move: 2, def: 1, range: 0, blocks: false, desc: 'Reeds hide skirmishers; +1 defence.' },
  'h': { name: 'Shrine', color: '#c9a227', dark: '#ad8b20', move: 1, def: 1, range: 0, blocks: false, desc: 'Sun-shrine. Heals the unit standing on it each turn.' },
  'v': { name: 'Village', color: '#96613f', dark: '#7f5234', move: 1, def: 2, range: 0, blocks: true, desc: 'Houses: +2 defence, blocks sight, worth supply.' },
  'G': { name: 'Gate', color: '#6e6259', dark: '#5d534c', move: 1, def: 3, range: 0, blocks: false, desc: 'A held gate is a wall with a door. +3 defence.' },
  '#': { name: 'Wall', color: '#55565e', dark: '#46474f', move: 99, def: 0, range: 0, blocks: true, desc: 'Stone wall. Impassable, blocks sight.' },
  'k': { name: 'Powder Keg', color: '#8c3b2e', dark: '#763124', move: 1, def: 0, range: 0, blocks: false, desc: 'Shoot it and everything adjacent burns. Chains.' },
  'b': { name: 'Bridge', color: '#7d5a3c', dark: '#6b4c32', move: 1, def: 0, range: 0, blocks: false, desc: 'A bridge is a road the river cannot argue with.' },
  'c': { name: 'Caltrop Field', color: '#6b6f4e', dark: '#5a5e41', move: 2, def: 0, range: 0, blocks: false, desc: 'Cavalry takes damage crossing caltrops.' },
  'x': { name: 'Ruins', color: '#71665a', dark: '#60564c', move: 2, def: 2, range: 0, blocks: true, desc: 'Fallen halls: +2 defence, broken sight lines.' },
};

export const MAPS = [
  { name: 'Muster Meadow', theme: 'dawn', rows: [
    '....ff......', '..f....^^...', '....r.......', '.s..r..f....',
    '....r....k..', '..^^r.......', '....r..ff...', '......h.....'] },
  { name: 'Ford of Reeds', theme: 'river', rows: [
    '...s~~s.....', '..f.~~..f...', '....ww......', '.s..ww..s...',
    '....~~..^^..', '..f.~~......', '....ww..f...', '.s..~~...h..'] },
  { name: 'Village of Bells', theme: 'dawn', rows: [
    '..v....v....', '....rr......', '.v..rr..v...', '....rr..k...',
    '..f.rr......', '....rr..f...', '.v..rr..v...', '....h.......'] },
  { name: 'Pine Ambush', theme: 'dusk', rows: [
    'pp....pp....', 'p..^^...p...', '....rr......', 'pp..rr..pp..',
    '....rr......', '.p..rr...p..', '....rr..k...', 'pp..h...pp..'] },
  { name: 'The Broken Bridge', theme: 'river', rows: [
    '....~~......', '..f.~~..^^..', '....bb......', '.s..bb..s...',
    '....~~......', '..^^~~..f...', '....~~..k...', '....~~...h..'] },
  { name: 'Crag of the Herald', theme: 'dusk', rows: [
    '..MM....^^..', '.M....M.....', '....rr......', '..^^rr..MM..',
    '....rr......', '.M..rr...M..', '....rr..k...', '..h....^^...'] },
  { name: 'Mudflat Muster', theme: 'river', rows: [
    '.mm....mm...', '...s..s.....', '..mm..mm....', '....ww......',
    '.s..ww..s...', '..mm..mm....', '....h.......', '.mm....mm...'] },
  { name: 'Shrine Hill', theme: 'dawn', rows: [
    '....^^......', '..f.^^..f...', '....hh......', '.^^.hh..^^..',
    '....rr......', '..f.rr..f...', '....rr..k...', '......h.....'] },
  { name: 'Gate of Cinders', theme: 'siege', rows: [
    '....##......', '..f.##..f...', '....GG......', '.k..rr..k...',
    '....rr......', '..^^rr..^^..', '....rr......', '..h....h....'] },
  { name: 'Ruins of the Court', theme: 'dusk', rows: [
    '.xx....xx...', '....rr......', '..x.rr..x...', '....rr..k...',
    '.f..rr......', '....rr..f...', '.xx.rr..xx..', '....h.......'] },
  { name: 'Caltrop Fields', theme: 'siege', rows: [
    '....cc......', '..f.cc..f...', '....rr......', '.c..rr..c...',
    '....rr..k...', '..^^rr..^^..', '....cc......', '....h.......'] },
  { name: 'Two Rivers', theme: 'river', rows: [
    '..~~....~~..', '..~~.f..~~..', '..ww....ww..', '..~~.^^.~~..',
    '..~~....~~..', '..bb....bb..', '..~~.k..~~..', '..~~..h.~~..'] },
  { name: 'Powder Yard', theme: 'siege', rows: [
    '.k....k.....', '....vv......', '..k.rr..k...', '....rr......',
    '.v..rr..v...', '..k.rr..k...', '....rr......', '....h....k..'] },
  { name: 'High Pasture', theme: 'dawn', rows: [
    '.^^....^^...', '....ff......', '..^^..^^....', '....rr......',
    '.f..rr..f...', '....rr..^^..', '..^^rr......', '....h.......'] },
  { name: 'The Drowned Chapel', theme: 'river', rows: [
    '..s.~~.s....', '....ww......', '.x..xx..x...', '....hh......',
    '.s..ww..s...', '....~~......', '..f.~~..f...', '....ww...h..'] },
  { name: 'Bannerfall Field', theme: 'dusk', rows: [
    '^^..ff..^^..', '....rr......', '.v..rr..v.k.', '....GG......',
    '.k..rr......', '..^^rr..^^..', '.f..rr..f...', '....h....h..'] },
];

const LOC = [
  ['Muster Meadow', 8, 78, 'camp'], ['Ford of Reeds', 16, 66, 'ford'],
  ['Bell Village', 24, 74, 'village'], ['Pinewood Watch', 18, 52, 'watch'],
  ['Broken Bridge', 30, 60, 'bridge'], ['Herald Crag', 38, 44, 'crag'],
  ['Mudflat Muster', 28, 84, 'marsh'], ['Shrine Hill', 44, 66, 'shrine'],
  ['Cinder Gate', 52, 52, 'gate'], ['Court Ruins', 46, 34, 'ruins'],
  ['Caltrop Fields', 58, 70, 'field'], ['Two Rivers', 62, 44, 'ford'],
  ['Powder Yard', 68, 60, 'yard'], ['High Pasture', 56, 24, 'pasture'],
  ['Drowned Chapel', 74, 36, 'chapel'], ['Bannerfall Field', 84, 48, 'field'],
  ['Lantern Ferry', 12, 88, 'ferry'], ['Old Tollhouse', 20, 40, 'toll'],
  ['Widow\'s Orchard', 34, 80, 'village'], ['Salt Steps', 40, 58, 'steps'],
  ['Crow Roost', 48, 80, 'watch'], ['Ember Mill', 54, 36, 'mill'],
  ['Frog Hollow', 36, 24, 'marsh'], ['Gallows Ford', 66, 82, 'ford'],
  ['Saint\'s Landing', 72, 24, 'shrine'], ['Ironwood Grove', 26, 28, 'forest'],
  ['Tinker\'s Yard', 60, 58, 'yard'], ['Mirror Lake', 78, 66, 'lake'],
  ['Ashen Stables', 82, 30, 'stable'], ['Coinsworn Camp', 88, 62, 'camp'],
  ['Reed Market', 14, 58, 'market'], ['Bell Tower', 32, 48, 'tower'],
  ['Sunken Road', 44, 88, 'road'], ['Oath Stone', 50, 18, 'stone'],
  ['Warden\'s Rest', 64, 30, 'shrine'], ['Siege Park', 70, 76, 'yard'],
  ['Cult Landing', 80, 82, 'chapel'], ['Knight\'s Hollow', 90, 38, 'crag'],
  ['Supply Depot', 22, 92, 'depot'], ['Night Ferry', 88, 88, 'ferry'],
  ['Granary Row', 38, 70, 'village'], ['Signal Hill', 58, 14, 'watch'],
  ['Drowned Gate', 76, 52, 'gate'], ['Last Bridge', 92, 56, 'bridge'],
  ['Banner Shrine', 94, 70, 'shrine'], ['War Council Tent', 10, 30, 'camp'],
  ['Flooded Vault', 68, 16, 'ruins'], ['Throne Ford', 96, 44, 'ford'],
];

export const LOCATIONS = LOC.map(([name, x, y, kind], i) => ({
  id: i, name, x, y, kind,
  chapter: Math.min(16, 1 + Math.floor(i / 3)),
  map: i % MAPS.length,
}));

// 12 weathers rotate by mission; each bends one rule of the battle.
export const WEATHERS = [
  { id: 'clear', name: 'Clear Dawn', desc: 'No modifier. Honest light, honest arrows.', hit: 0, move: 0, resolve: 0 },
  { id: 'rain', name: 'River Rain', desc: 'Bows -10 accuracy; mud spreads in spirit.', hit: -10, move: 0, resolve: 0 },
  { id: 'fog', name: 'Reed Fog', desc: 'Range over 3 tiles cannot target; scouts thrive.', hit: -6, move: 0, resolve: 0 },
  { id: 'wind', name: 'Banner Wind', desc: 'The ward sings: +8 resolve inside it each turn.', hit: 0, move: 0, resolve: 8 },
  { id: 'heat', name: 'Siege Heat', desc: 'Armour cooks: everyone -1 movement.', hit: 0, move: -1, resolve: 0 },
  { id: 'storm', name: 'Drowned Storm', desc: 'Cult resolve surges; the river rises.', hit: -4, move: 0, resolve: -4 },
  { id: 'frost', name: 'First Frost', desc: 'Fords freeze firm: no wading penalty.', hit: 2, move: 0, resolve: 2 },
  { id: 'smoke', name: 'Powder Smoke', desc: 'Cover counts double until the wind turns.', hit: -8, move: 0, resolve: 0 },
  { id: 'golden', name: 'Golden Hour', desc: 'Shrine light doubles; wardens glow.', hit: 4, move: 0, resolve: 4 },
  { id: 'night', name: 'Night Muster', desc: 'Lanterns mark the line; ambushes hit harder.', hit: -5, move: 0, resolve: 0 },
  { id: 'flood', name: 'Flood Season', desc: 'Bridges and fords are the whole war.', hit: 0, move: -1, resolve: 0 },
  { id: 'bells', name: 'Festival Bells', desc: 'Village bells steady every heart: +5 resolve.', hit: 2, move: 0, resolve: 5 },
];

export const THEMES = {
  dawn: { sky: '#f2c14e', glow: '#ffe8b0', name: 'Dawn' },
  dusk: { sky: '#7b4b94', glow: '#c77dff', name: 'Dusk' },
  river: { sky: '#4cc9f0', glow: '#b8f1ff', name: 'River mist' },
  siege: { sky: '#e07a5f', glow: '#ffb59e', name: 'Siege smoke' },
};
