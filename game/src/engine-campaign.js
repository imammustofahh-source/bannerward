// BANNERWARD campaign engine: mission completion, supply economy, barracks
// purchases, hero levelling, chapter progression and ending calculation.

import { ITEMS, UPGRADES } from './data-abilities.js';
import { ENDINGS, MISSIONS } from './data-missions.js';
import { CAMP_EVENTS, CAMP_LINES, VICTORY_LINES } from './data-lines.js';
import { clamp, logLine, pick } from './engine-state.js';

export function completeBattle(game) {
  const battle = game.battle;
  if (!battle) return null;
  const mission = battle.mission;
  const reward = battle.won ? mission.reward + battle.supplyWon : battle.supplyWon;
  game.supply += reward;
  game.stats.battles++;
  game.stats.routs += battle.routs;
  game.stats.defeats += battle.defeats;
  game.stats.supplyEarned += reward;
  if (battle.won) game.stats.wins++;
  for (const u of battle.units) {
    if (u.side === 'player' && u.heroIndex >= 0) {
      const hero = game.heroes[u.heroIndex];
      hero.hp = u.alive ? Math.max(4, u.hp) : Math.round(hero.maxHp / 3);
      hero.xp += battle.won ? 40 : 15;
      if (hero.xp >= hero.level * 100) {
        hero.xp -= hero.level * 100;
        hero.level++;
        hero.maxHp += 3;
        hero.hp = hero.maxHp;
        logLine(game, `${hero.name} reaches level ${hero.level}!`, 'banner');
      }
    }
  }
  if (mission.main && battle.won) {
    const existing = game.chapterResults.find((r) => r.chapter === mission.chapter);
    const row = {
      chapter: mission.chapter,
      result: battle.routs >= 4 ? 'Won (rout)' : 'Won',
      routs: battle.routs,
      supply: reward,
      turns: battle.turn,
    };
    if (existing) Object.assign(existing, row);
    else game.chapterResults.push(row);
    game.chapter = clamp(mission.chapter + 1, 1, 16);
  }
  game.ending = calculateEnding(game);
  return { reward, won: battle.won, lines: pick(game.rng, VICTORY_LINES) };
}

export function calculateEnding(game) {
  const cleared = game.chapterResults.length;
  if (cleared < 8) return ENDINGS[0];
  if (game.stats.routs >= 90 && game.stats.heroesDown <= 2) return ENDINGS[3];
  if (game.supply >= 900) return ENDINGS[2];
  return ENDINGS[1];
}

export function buyItem(game, itemId) {
  const item = ITEMS.find((i) => i.id === itemId);
  if (!item || game.ownedItems.includes(itemId)) return false;
  if (game.supply < item.price) return false;
  game.supply -= item.price;
  game.ownedItems.push(itemId);
  logLine(game, `Bought ${item.name} for ${item.price} supply.`, 'info');
  return true;
}

export function buyUpgrade(game, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up || game.ownedUpgrades.includes(upgradeId)) return false;
  if (game.supply < up.price) return false;
  game.supply -= up.price;
  game.ownedUpgrades.push(upgradeId);
  logLine(game, `Upgrade drilled: ${up.name} (${up.lane} ${up.tier}).`, 'banner');
  return true;
}

export function restCamp(game) {
  for (const hero of game.heroes) {
    hero.hp = clamp(hero.hp + 6, 0, hero.maxHp);
    hero.resolve = clamp(hero.resolve + 10, 0, 100);
  }
  logLine(game, pick(game.rng, CAMP_LINES), 'info');
  logLine(game, pick(game.rng, CAMP_EVENTS), 'herald');
}

export function missionById(id) {
  return MISSIONS.find((m) => m.id === id) || MISSIONS[0];
}

export function nextMainMission(game) {
  return MISSIONS.find((m) => m.main && m.chapter === game.chapter) || MISSIONS[0];
}

export function campaignProgress(game) {
  return {
    chaptersCleared: game.chapterResults.length,
    chaptersTotal: 16,
    battlesAvailable: MISSIONS.length,
    supply: game.supply,
    winRate: game.stats.battles
      ? Math.round((game.stats.wins / game.stats.battles) * 100)
      : 0,
  };
}
