// BANNERWARD state: one game object, seeded RNG, derived counts for the
// spec footer, and small helpers every engine and renderer shares.

import { CLASSES, FACTIONS, HEROES } from './data-units.js';
import { LOCATIONS, MAPS, TERRAIN } from './data-maps.js';
import { ABILITIES, ITEMS, UPGRADES } from './data-abilities.js';
import { ENDINGS, MISSIONS, MODES, OBJECTIVES } from './data-missions.js';
import { countedLines } from './data-lines.js';

export const COLS = 12;
export const ROWS = 8;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function counts() {
  return {
    locations: LOCATIONS.length,
    maps: MAPS.length,
    missions: MISSIONS.length,
    abilities: ABILITIES.length,
    classes: CLASSES.length,
    factions: FACTIONS.length,
    heroes: HEROES.length,
    items: ITEMS.length,
    upgrades: UPGRADES.length,
    terrain: Object.keys(TERRAIN).length,
    objectives: OBJECTIVES.length,
    modes: MODES.length,
    endings: ENDINGS.length,
    interactables:
      ABILITIES.length + ITEMS.length + UPGRADES.length +
      Object.keys(TERRAIN).length + OBJECTIVES.length + LOCATIONS.length,
    lines: countedLines(),
  };
}

export function freshHeroes() {
  return HEROES.map((h, i) => {
    const cls = CLASSES.find((c) => c.id === h.classId);
    return {
      heroIndex: i,
      name: h.name,
      classId: h.classId,
      faction: h.faction,
      trait: h.trait,
      level: 1 + (i % 4),
      xp: 0,
      hp: cls.hp,
      maxHp: cls.hp,
      resolve: 70,
      item: null,
    };
  });
}

export function createGame(seed = 7) {
  const game = {
    seed,
    rng: makeRng(seed),
    screen: 'campaign',
    mode: 'campaign',
    chapter: 7,
    supply: 486,
    heroes: freshHeroes(),
    ownedItems: ['banner-silk', 'iron-rations', 'war-horn'],
    ownedUpgrades: ['up-0-0', 'up-1-0', 'up-1-1', 'up-3-0'],
    chapterResults: [],
    selectedMission: 6,
    selectedHero: 1,
    battle: null,
    log: [],
    stats: {
      battles: 18, wins: 15, routs: 63, defeats: 41, supplyEarned: 1240,
      counterstrikes: 27, kegChains: 4, heroesDown: 2, turnsPlayed: 132,
    },
    achievementsDone: 11,
    ending: null,
    tick: 0,
    message: '',
  };
  for (let ch = 1; ch <= 6; ch++) {
    game.chapterResults.push({
      chapter: ch,
      result: ch === 4 ? 'Won (costly)' : 'Won',
      routs: 6 + ch,
      supply: 90 + ch * 22,
      turns: 6 + (ch % 4),
    });
  }
  return game;
}

export function logLine(game, text, kind = 'info') {
  game.log.push({ text, kind, tick: game.tick });
  if (game.log.length > 80) game.log.splice(0, game.log.length - 80);
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function dist(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function key(x, y) {
  return `${x},${y}`;
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function fmt(n) {
  return n.toLocaleString('en-US');
}
