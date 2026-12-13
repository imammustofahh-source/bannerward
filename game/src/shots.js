// BANNERWARD screenshot states: ?shot=1..4 builds a deterministic, dense
// demo moment for each of the four contact-sheet screenshots. These use the
// real engines and data — nothing here is a mock-up.

import { MISSIONS } from './data-missions.js';
import { reachableTiles, selectUnit, startBattle, useAbility } from './engine-battle.js';
import { logLine } from './engine-state.js';

function seedCampaign(game) {
  game.chapter = 7;
  game.supply = 486;
  game.selectedMission = MISSIONS.findIndex((m) => m.id === 'ch7');
  game.selectedHero = 1;
  game.heroes.forEach((hero, i) => {
    hero.level = 2 + (i % 4);
    hero.hp = hero.maxHp - (i % 3) * 3;
  });
}

function seedBattle(game) {
  seedCampaign(game);
  game.chapter = 9;
  const mission = MISSIONS.find((m) => m.id === 'ch9');
  const battle = startBattle(game, mission);
  const players = battle.units.filter((u) => u.side === 'player');
  const foes = battle.units.filter((u) => u.side === 'enemy');
  // Advance the company into contact, plant the banner mid-field.
  const spots = [[4, 3], [5, 4], [3, 1], [4, 6], [3, 2], [3, 5], [5, 5], [4, 4]];
  players.forEach((u, i) => {
    u.x = spots[i][0];
    u.y = spots[i][1];
    u.resolve = 58 + ((i * 7) % 40);
  });
  const foeSpots = [[7, 3], [8, 4], [7, 2], [8, 5], [7, 5], [9, 3], [8, 2], [9, 5]];
  foes.forEach((u, i) => {
    if (foeSpots[i]) { u.x = foeSpots[i][0]; u.y = foeSpots[i][1]; }
    u.hp = Math.max(6, u.maxHp - (i * 4) % 16);
    u.resolve = 30 + ((i * 11) % 45);
  });
  if (foes[2]) foes[2].marked = 2;
  if (players[1]) players[1].braced = true;
  const bearer = players.find((u) => u.classId === 'standard') || players[1];
  bearer.x = 5;
  bearer.y = 3;
  useAbility(game, bearer, 'plant-banner', null);
  bearer.acted = false;
  battle.turn = 4;
  battle.routs = 2;
  battle.defeats = 1;
  battle.supplyWon = 34;
  battle.floaters = [
    { x: 7, y: 3, text: '-11', color: '#ff5964', life: 34 },
    { x: 5, y: 4, text: '+10', color: '#8aff80', life: 30 },
    { x: 8, y: 4, text: 'ROUT!', color: '#4cc9f0', life: 36 },
  ];
  logLine(game, 'Near-miss inside the ward: Tomas Reed counterstrikes for 6!', 'counter');
  logLine(game, 'Sera Quill volleys the ford: 3 enemies hit.', 'hit');
  logLine(game, 'An Ashen Lancer breaks and runs, dropping supply! +14 supply.', 'rout');
  logLine(game, 'Lena Moss: Field Dressing on Bram Holt, +10 health.', 'heal');
  const captain = players[0];
  captain.moved = false;
  captain.acted = false;
  selectUnit(game, captain);
  battle.reachable = reachableTiles(battle, captain);
  return battle;
}

export function applyShot(game, shot) {
  if (shot === 1) {
    seedCampaign(game);
    game.screen = 'campaign';
    logLine(game, 'Chapter 7: Mud and Resolve awaits.', 'herald');
  } else if (shot === 2) {
    const battle = seedBattle(game);
    game.screen = 'battle';
    return battle;
  } else if (shot === 3) {
    seedCampaign(game);
    game.screen = 'barracks';
    game.selectedHero = 1;
  } else if (shot === 4) {
    seedCampaign(game);
    const mission = MISSIONS.find((m) => m.id === 'ch12');
    const battle = startBattle(game, mission);
    battle.won = true;
    battle.over = true;
    battle.routs = 6;
    battle.defeats = 3;
    battle.supplyWon = 118;
    battle.turn = 8;
    game.chapter = 13;
    game.chapterResults = [];
    for (let ch = 1; ch <= 12; ch++) {
      game.chapterResults.push({
        chapter: ch,
        result: ch % 3 === 0 ? 'Won (rout)' : 'Won',
        routs: 4 + (ch % 5),
        supply: 80 + ch * 18,
        turns: 6 + (ch % 4),
      });
    }
    game.stats = {
      battles: 31, wins: 27, routs: 96, defeats: 58, supplyEarned: 2214,
      counterstrikes: 41, kegChains: 6, heroesDown: 2, turnsPlayed: 214,
    };
    game.achievementsDone = 19;
    game.screen = 'victory';
  }
  return null;
}
