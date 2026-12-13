// BANNERWARD campaign data: 12 objective kinds, 192 playable named battles
// (16 chapters + 176 contracts), 4 modes, 4 endings, 30 achievements.
// Every mission names its map, enemy faction doctrine, objective and reward,
// and can be launched from the campaign board.

import { LOCATIONS, MAPS } from './data-maps.js';

export const OBJECTIVES = [
  { id: 'rout', name: 'Rout the Enemy', desc: 'Break every enemy unit: rout or defeat them all.' },
  { id: 'hold', name: 'Hold the Ward', desc: 'Keep the banner planted on the shrine for 6 turns.' },
  { id: 'escort', name: 'Escort the Cart', desc: 'Bring the supply cart to the far gate alive.' },
  { id: 'seize', name: 'Seize the Gate', desc: 'End a turn with a hero on the gate tile.' },
  { id: 'survive', name: 'Survive the Tide', desc: 'Last 8 turns against waves from the river.' },
  { id: 'hunt', name: 'Hunt the Herald', desc: 'Defeat the enemy champion before turn 10.' },
  { id: 'rescue', name: 'Rescue the Levy', desc: 'Reach the trapped levy and escort them out.' },
  { id: 'burn', name: 'Burn the Powder', desc: 'Detonate every powder keg on the field.' },
  { id: 'cross', name: 'Force the Crossing', desc: 'Get 4 heroes across the river.' },
  { id: 'defend', name: 'Defend the Village', desc: 'No village tile may fall to the enemy.' },
  { id: 'duel', name: 'Champion\'s Duel', desc: 'Your captain duels theirs; the companies watch.' },
  { id: 'banner', name: 'Raise the Banner', desc: 'Plant the banner on the high ground and hold 3 turns.' },
];

export const MODES = [
  { id: 'campaign', name: 'Campaign', desc: '16 chapters, wounds and supply persist.' },
  { id: 'skirmish', name: 'Skirmish', desc: 'Any map, any doctrine, instant battle.' },
  { id: 'iron', name: 'Iron Banner', desc: 'Heroes who fall are gone for the campaign.' },
  { id: 'muster', name: 'Daily Muster', desc: 'One seeded contract a day, same for everyone.' },
];

export const ENDINGS = [
  { id: 'bannerfall', name: 'The Banner Falls', desc: 'The company scatters; the river keeps its secrets.' },
  { id: 'river-peace', name: 'Peace of the River', desc: 'Factions lay down arms under the planted banner.' },
  { id: 'marshal', name: 'Marshal of the Ford', desc: 'You hold every crossing and tax every barge.' },
  { id: 'legend', name: 'The Bannerward Legend', desc: 'Songs name all twelve heroes; the ward never fell.' },
];

export const ACHIEVEMENTS = [
  'First Rout', 'Banner Planted', 'Ward Held', 'No Hero Down', 'Keg Chain x3',
  'Charge of Ten Tiles', 'Counterstrike Kill', 'Village Saved', 'Gate Seized',
  'Cult Silenced', 'Knights Humbled', 'Guild Outshot', 'Mercs Outbid',
  'Levy Freed', 'Cart Delivered', 'Duel Won', 'Crossing Forced', 'Shrine Lit',
  'Six Routs in a Day', 'Supply Baron', 'Full Barracks', 'Iron Chapter',
  'Daily Muster x7', 'Chapter 8 Cleared', 'Chapter 16 Cleared', 'Legend Ending',
  'Resolve 100', 'Mark and Kill', 'Smoke Escape', 'Final Order Finish',
].map((name, i) => ({ id: i, name, done: i < 11 }));

const CHAPTER_TITLES = [
  'The Muster', 'Reeds and Spears', 'Bells at Dawn', 'Pine Ambush',
  'The Broken Bridge', 'Herald of Ashes', 'Mud and Resolve', 'Shrine Hill',
  'Gate of Cinders', 'Ruins of the Court', 'Caltrop Fields', 'Two Rivers',
  'The Powder Yard', 'High Pasture War', 'The Drowned Chapel', 'Bannerfall',
];

const ENEMY_CYCLE = ['levy', 'reavers', 'knights', 'siege', 'cult', 'mercs'];
const CONTRACT_WORDS = [
  'Contract', 'Errand', 'Watch', 'Escort', 'Patrol', 'Reckoning',
  'Toll', 'Rescue', 'Ambush', 'Muster', 'Vigil', 'Survey',
];

export const MISSIONS = [];
for (let chapter = 1; chapter <= 16; chapter++) {
  const loc = LOCATIONS[(chapter - 1) * 3];
  MISSIONS.push({
    id: `ch${chapter}`,
    chapter,
    name: `Chapter ${chapter}: ${CHAPTER_TITLES[chapter - 1]}`,
    location: loc.name,
    map: (chapter - 1) % MAPS.length,
    enemy: ENEMY_CYCLE[(chapter - 1) % ENEMY_CYCLE.length],
    objective: OBJECTIVES[(chapter - 1) % OBJECTIVES.length].id,
    foes: 5 + Math.ceil(chapter / 2),
    reward: 40 + chapter * 12,
    turns: 8 + (chapter % 5),
    main: true,
  });
}
const CONTRACT_EPITHETS = ['', ' at Dawn', ' by Night', ' in the Reeds', ' under Smoke'];
for (let i = 0; i < 176; i++) {
  const loc = LOCATIONS[i % LOCATIONS.length];
  const chapter = 1 + (i % 16);
  MISSIONS.push({
    id: `side${i + 1}`,
    chapter,
    name: `${loc.name} ${CONTRACT_WORDS[i % CONTRACT_WORDS.length]}${CONTRACT_EPITHETS[Math.floor(i / 48) % CONTRACT_EPITHETS.length]}`,
    location: loc.name,
    map: loc.map,
    enemy: ENEMY_CYCLE[(i + 2) % ENEMY_CYCLE.length],
    objective: OBJECTIVES[(i + 3) % OBJECTIVES.length].id,
    foes: 4 + (i % 7),
    reward: 25 + (i % 9) * 9,
    turns: 7 + (i % 6),
    main: false,
  });
}

export function objectiveById(id) {
  return OBJECTIVES.find((o) => o.id === id) || OBJECTIVES[0];
}

export function chapterMissions(chapter) {
  return MISSIONS.filter((m) => m.chapter === chapter);
}
