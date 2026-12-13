// BANNERWARD battle engine: deployment, movement BFS over terrain costs,
// banner ward + resolve/rout, abilities, and faction-doctrine enemy AI.

import { CLASSES, ENEMY_NAMES, classById, factionById } from './data-units.js';
import { MAPS, TERRAIN, WEATHERS } from './data-maps.js';
import { abilityById } from './data-abilities.js';
import { objectiveById } from './data-missions.js';
import {
  COUNTER_LINES, DOCTRINE_PHRASES, ENEMY_LINES, FALL_LINES, HIT_LINES,
  LOG_OPENERS, MISS_LINES, RESOLVE_LINES, ROUT_LINES, fill,
} from './data-lines.js';
import { COLS, ROWS, clamp, dist, key, logLine, pick } from './engine-state.js';

let nextUnitId = 1;

export function terrainAt(battle, x, y) {
  const ch = battle.grid[y][x];
  return { ch, ...TERRAIN[ch] };
}

export function unitAt(battle, x, y) {
  return battle.units.find((u) => u.alive && !u.routed && u.x === x && u.y === y);
}

export function makeUnit(game, side, classId, name, faction, x, y, level = 1) {
  const cls = classById(classId);
  const scale = 1 + (level - 1) * 0.12;
  return {
    id: nextUnitId++,
    side, classId, name, faction, x, y, level,
    hp: Math.round(cls.hp * scale),
    maxHp: Math.round(cls.hp * scale),
    resolve: side === 'player' ? 72 : 62,
    atk: cls.atk + Math.floor(level / 2),
    def: cls.def,
    move: cls.move,
    range: cls.range,
    spd: cls.spd,
    acted: false, moved: false, alive: true, routed: false,
    cooldowns: {}, marked: 0, slowed: 0, braced: false, overwatch: false,
    heroIndex: -1, straight: 0,
  };
}

export function startBattle(game, mission) {
  const map = MAPS[mission.map];
  const grid = map.rows.map((row) => row.split(''));
  const battle = {
    mission, map, grid, units: [], turn: 1, phase: 'player',
    banner: null, selected: null, reachable: new Map(),
    pendingAbility: null, over: false, won: false, supplyWon: 0,
    routs: 0, defeats: 0, objective: objectiveById(mission.objective),
    floaters: [], shake: 0,
    weather: WEATHERS[(mission.chapter * 3 + mission.map) % WEATHERS.length],
  };
  const deploy = [
    [1, 3], [1, 4], [2, 2], [2, 5], [1, 2], [1, 5],
    [2, 3], [2, 4], [0, 3], [0, 4], [2, 1], [2, 6],
  ];
  game.heroes.slice(0, 8).forEach((hero, i) => {
    const [x, y] = deploy[i];
    const u = makeUnit(game, 'player', hero.classId, hero.name, 'company', x, y, hero.level);
    u.heroIndex = hero.heroIndex;
    u.hp = Math.min(hero.hp, u.maxHp);
    battle.units.push(u);
  });
  const enemyClasses = {
    levy: ['spear', 'spear', 'bow', 'captain'],
    reavers: ['skirmish', 'skirmish', 'scout', 'blade'],
    knights: ['cavalry', 'cavalry', 'blade', 'standard'],
    siege: ['crossbow', 'engineer', 'crossbow', 'captain'],
    cult: ['blade', 'skirmish', 'warden', 'captain'],
    mercs: ['blade', 'bow', 'spear', 'captain'],
  }[mission.enemy] || ['spear', 'bow', 'blade', 'captain'];
  const names = ENEMY_NAMES[mission.enemy] || ENEMY_NAMES.levy;
  for (let i = 0; i < mission.foes; i++) {
    const x = 9 + (i % 3);
    const y = clamp(1 + ((i * 2) % 6), 0, ROWS - 1);
    let yy = y;
    while (unitAt(battle, x, yy) && yy < ROWS - 1) yy++;
    const cls = enemyClasses[i % enemyClasses.length];
    const u = makeUnit(game, 'enemy', cls, names[i % names.length],
      mission.enemy, x, yy, 1 + Math.floor(mission.chapter / 4));
    battle.units.push(u);
  }
  game.battle = battle;
  game.screen = 'battle';
  game.log = [];
  logLine(game, pick(game.rng, LOG_OPENERS), 'herald');
  logLine(game, `${mission.name} — ${battle.objective.name}.`, 'herald');
  logLine(game, fill(pick(game.rng, ENEMY_LINES), {
    d: DOCTRINE_PHRASES[factionById(mission.enemy).doctrine],
  }), 'enemy');
  logLine(game, `Weather: ${battle.weather.name} — ${battle.weather.desc}`, 'herald');
  logLine(game, 'Plant the banner: the ward steadies everyone inside it.', 'info');
  return battle;
}

export function inWard(battle, unit) {
  if (!battle.banner) return false;
  return Math.abs(unit.x - battle.banner.x) + Math.abs(unit.y - battle.banner.y) <= 2;
}

export function effectiveRange(battle, unit) {
  const t = terrainAt(battle, unit.x, unit.y);
  return unit.range + (t.range || 0);
}

export function reachableTiles(battle, unit) {
  const budget = Math.max(1, unit.move - (unit.slowed > 0 ? 2 : 0));
  const seen = new Map([[key(unit.x, unit.y), 0]]);
  const queue = [[unit.x, unit.y, 0]];
  while (queue.length) {
    const [x, y, cost] = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const t = terrainAt(battle, nx, ny);
      if (t.move >= 99) continue;
      const occ = unitAt(battle, nx, ny);
      if (occ && occ.id !== unit.id) continue;
      const nc = cost + t.move;
      if (nc > budget) continue;
      const k = key(nx, ny);
      if (seen.has(k) && seen.get(k) <= nc) continue;
      seen.set(k, nc);
      queue.push([nx, ny, nc]);
    }
  }
  return seen;
}

export function selectUnit(game, unit) {
  const battle = game.battle;
  battle.selected = unit;
  battle.pendingAbility = null;
  battle.reachable = unit && !unit.moved ? reachableTiles(battle, unit) : new Map();
}

export function moveUnit(game, unit, x, y) {
  const battle = game.battle;
  unit.straight = Math.abs(x - unit.x) + Math.abs(y - unit.y);
  unit.x = x;
  unit.y = y;
  unit.moved = true;
  battle.reachable = new Map();
  const t = terrainAt(battle, x, y);
  if (t.ch === 'c' && unit.classId === 'cavalry') {
    damageUnit(game, unit, 4, null, 'Caltrops tear at the horse');
  }
  if (t.ch === 'h') {
    unit.hp = clamp(unit.hp + 4, 0, unit.maxHp);
    logLine(game, `${unit.name} rests at the shrine: +4 health.`, 'heal');
  }
  logLine(game, `${unit.name} moves to ${t.name}.`, 'info');
  return true;
}

export function hitChance(game, attacker, defender) {
  const battle = game.battle;
  let chance = 78 + (attacker.spd - defender.spd) * 2 + (battle.weather.hit || 0);
  const cover = terrainAt(battle, defender.x, defender.y);
  chance -= cover.def * 6;
  if (inWard(battle, attacker) && attacker.side === 'player') chance += 10;
  if (defender.marked > 0) chance += 8;
  return clamp(chance, 35, 97);
}

export function damageUnit(game, unit, amount, source, label) {
  const battle = game.battle;
  unit.hp -= amount;
  battle.floaters.push({
    x: unit.x, y: unit.y, text: `-${amount}`, color: '#ff5964', life: 40,
  });
  if (label) logLine(game, `${label}: ${unit.name} takes ${amount}.`, 'hit');
  unit.resolve = clamp(unit.resolve - Math.round(amount * 1.6), 0, 100);
  if (unit.hp <= 0 && unit.alive) {
    unit.alive = false;
    unit.hp = 0;
    logLine(game, fill(pick(game.rng, FALL_LINES), { b: unit.name }), 'fall');
    if (unit.side === 'enemy') battle.defeats++;
    game.stats.heroesDown += unit.side === 'player' ? 1 : 0;
  } else if (unit.resolve <= 12 && unit.alive && !unit.routed &&
             unit.faction !== 'cult' && unit.classId !== 'standard') {
    unit.routed = true;
    const supply = 8 + Math.floor(game.rng() * 14);
    if (unit.side === 'enemy') {
      battle.routs++;
      battle.supplyWon += supply;
      logLine(game, fill(pick(game.rng, ROUT_LINES), { b: unit.name }) +
        ` +${supply} supply.`, 'rout');
    } else {
      logLine(game, `${unit.name} breaks from the line! Rally them back.`, 'rout');
    }
  }
  checkBattleEnd(game);
}

export function attackUnit(game, attacker, defender, bonusPower = 0) {
  const battle = game.battle;
  const cover = terrainAt(battle, defender.x, defender.y);
  const roll = game.rng() * 100;
  if (roll > hitChance(game, attacker, defender)) {
    logLine(game, fill(pick(game.rng, MISS_LINES),
      { a: attacker.name, b: defender.name }), 'miss');
    // Signature: a near-miss inside the banner ward becomes a counterstrike.
    if (defender.side === 'player' && inWard(battle, defender) &&
        dist(attacker, defender) <= effectiveRange(battle, defender)) {
      const dmg = Math.max(1, Math.round(defender.atk * 0.7));
      logLine(game, fill(pick(game.rng, COUNTER_LINES),
        { a: defender.name, b: attacker.name, n: dmg }), 'counter');
      game.stats.counterstrikes++;
      damageUnit(game, attacker, dmg, defender, null);
    }
    return false;
  }
  let dmg = attacker.atk + bonusPower - defender.def - Math.max(0, cover.def);
  if (defender.marked > 0) dmg += 3;
  if (attacker.classId === 'cavalry') dmg += attacker.straight * 1;
  if (attacker.faction === 'mercs' && defender.hp < defender.maxHp / 2) dmg += 4;
  if (defender.braced && attacker.classId === 'cavalry') {
    damageUnit(game, attacker, 5, defender, 'Braced spears punish the charge');
  }
  dmg = Math.max(1, Math.round(dmg * (0.85 + game.rng() * 0.4)));
  logLine(game, fill(pick(game.rng, HIT_LINES),
    { a: attacker.name, b: defender.name, n: dmg }), 'hit');
  damageUnit(game, defender, dmg, attacker, null);
  return true;
}

export function useAbility(game, unit, abilityId, target) {
  const battle = game.battle;
  const ab = abilityById(abilityId);
  if ((unit.cooldowns[abilityId] || 0) > 0) return false;
  if (unit.resolve < ab.resolve) {
    logLine(game, `${unit.name} lacks the resolve for ${ab.name}.`, 'info');
    return false;
  }
  unit.resolve -= ab.resolve;
  unit.cooldowns[abilityId] = ab.cd;
  const allies = battle.units.filter((u) => u.alive && u.side === unit.side);
  const foes = battle.units.filter((u) => u.alive && !u.routed && u.side !== unit.side);
  switch (ab.kind) {
    case 'banner':
      battle.banner = { x: unit.x, y: unit.y };
      logLine(game, `⚑ ${unit.name} plants the banner! The ward holds radius 2.`, 'banner');
      for (const a of allies) if (inWard(battle, a)) a.resolve = clamp(a.resolve + 12, 0, 100);
      logLine(game, pick(game.rng, RESOLVE_LINES), 'banner');
      break;
    case 'rally':
      for (const a of allies) {
        if (dist(unit, a) <= ab.range) {
          a.resolve = clamp(a.resolve + ab.power, 0, 100);
          if (a.routed && a.resolve > 30) {
            a.routed = false;
            logLine(game, `${a.name} returns to the line!`, 'banner');
          }
        }
      }
      logLine(game, `${unit.name}: ${ab.name}! Resolve +${ab.power}.`, 'banner');
      break;
    case 'heal':
      if (target) {
        target.hp = clamp(target.hp + ab.power, 0, target.maxHp);
        target.slowed = 0;
        battle.floaters.push({ x: target.x, y: target.y, text: `+${ab.power}`, color: '#8aff80', life: 40 });
        logLine(game, `${unit.name} uses ${ab.name} on ${target.name}: +${ab.power} health.`, 'heal');
      }
      break;
    case 'guard':
      unit.braced = true;
      if (abilityId === 'overwatch') unit.overwatch = true;
      logLine(game, `${unit.name}: ${ab.name}. The line braces.`, 'info');
      break;
    case 'mark':
      if (target) {
        target.marked = 2;
        logLine(game, `${unit.name} marks ${target.name}: company +3 damage.`, 'info');
      }
      break;
    case 'area': {
      const cx = target ? target.x : unit.x;
      const cy = target ? target.y : unit.y;
      let hit = 0;
      for (const f of foes) {
        if (Math.abs(f.x - cx) + Math.abs(f.y - cy) <= 1) {
          damageUnit(game, f, Math.max(1, ab.power - f.def), unit, ab.name);
          hit++;
        }
      }
      battle.shake = 6;
      logLine(game, `${unit.name}: ${ab.name} hits ${hit} enemies!`, 'hit');
      break;
    }
    case 'terrain':
      if (target) {
        battle.grid[target.y][target.x] = abilityId === 'caltrops' ? 'c' : 'f';
        logLine(game, `${unit.name}: ${ab.name} at ${target.x + 1},${target.y + 1}.`, 'info');
      }
      break;
    case 'order':
      for (const a of allies) if (a.id !== unit.id) { a.acted = false; a.moved = false; }
      logLine(game, `${unit.name}: ${ab.name}! The company acts again.`, 'banner');
      break;
    case 'move':
      unit.moved = false;
      battle.reachable = reachableTiles(battle, unit);
      logLine(game, `${unit.name}: ${ab.name}. Move again.`, 'info');
      return true;
    default: // strike
      if (target) {
        logLine(game, `${unit.name}: ${ab.name}!`, 'hit');
        attackUnit(game, unit, target, ab.power - unit.atk);
        if (abilityId === 'pinning-shot') target.slowed = 2;
      }
  }
  unit.acted = true;
  battle.pendingAbility = null;
  checkBattleEnd(game);
  return true;
}

export function endPlayerTurn(game) {
  const battle = game.battle;
  if (battle.over) return;
  battle.phase = 'enemy';
  logLine(game, `— Enemy turn ${battle.turn}: ${factionById(battle.mission.enemy).name} —`, 'enemy');
  enemyTurn(game);
  battle.turn++;
  battle.phase = 'player';
  for (const u of battle.units) {
    u.acted = false;
    u.moved = false;
    u.braced = false;
    if (u.slowed > 0) u.slowed--;
    if (u.marked > 0) u.marked--;
    for (const k of Object.keys(u.cooldowns)) {
      if (u.cooldowns[k] > 0) u.cooldowns[k]--;
    }
    if (u.alive && !u.routed && u.side === 'player' && inWard(battle, u)) {
      u.resolve = clamp(u.resolve + 6, 0, 100);
    }
  }
  game.stats.turnsPlayed++;
  logLine(game, `— Your turn ${battle.turn}. The ward holds. —`, 'banner');
  checkBattleEnd(game);
}

function aiTarget(game, unit, players) {
  const doctrine = factionById(unit.faction).doctrine;
  const sorted = [...players].sort((a, b) => dist(unit, a) - dist(unit, b));
  if (doctrine === 'cavalry-flank') {
    const bearer = players.find((p) => p.classId === 'standard');
    if (bearer) return bearer;
  }
  if (doctrine === 'opportunist') {
    const wounded = [...players].sort((a, b) => a.hp - b.hp)[0];
    if (wounded && wounded.hp < wounded.maxHp / 2) return wounded;
  }
  if (doctrine === 'bombard') {
    let best = sorted[0];
    let bestScore = -1;
    for (const p of players) {
      const cluster = players.filter((q) => dist(p, q) <= 1).length;
      if (cluster > bestScore) { bestScore = cluster; best = p; }
    }
    return best;
  }
  return sorted[0];
}

export function enemyTurn(game) {
  const battle = game.battle;
  const foes = battle.units.filter((u) => u.alive && !u.routed && u.side === 'enemy');
  for (const unit of foes) {
    if (battle.over) break;
    const players = battle.units.filter((u) => u.alive && !u.routed && u.side === 'player');
    if (!players.length) break;
    const target = aiTarget(game, unit, players);
    const doctrine = factionById(unit.faction).doctrine;
    if (dist(unit, target) > effectiveRange(battle, unit)) {
      const reach = reachableTiles(battle, unit);
      let bestTile = null;
      let bestScore = Infinity;
      for (const k of reach.keys()) {
        const [x, y] = k.split(',').map(Number);
        let score = Math.abs(x - target.x) + Math.abs(y - target.y);
        if (doctrine === 'skirmish-kite') score = Math.abs(score - unit.range);
        if (doctrine === 'shieldwall') score += terrainAt(battle, x, y).def * -0.5;
        if (score < bestScore) { bestScore = score; bestTile = { x, y }; }
      }
      if (bestTile && (bestTile.x !== unit.x || bestTile.y !== unit.y)) {
        unit.straight = Math.abs(bestTile.x - unit.x) + Math.abs(bestTile.y - unit.y);
        unit.x = bestTile.x;
        unit.y = bestTile.y;
      }
    }
    const inRange = players.filter((p) => dist(unit, p) <= effectiveRange(battle, unit));
    if (inRange.length) {
      const victim = aiTarget(game, unit, inRange);
      attackUnit(game, unit, victim);
      if (doctrine === 'skirmish-kite' && unit.alive) {
        const reach = reachableTiles(battle, unit);
        let far = null;
        let farD = -1;
        for (const k of reach.keys()) {
          const [x, y] = k.split(',').map(Number);
          const d = Math.abs(x - victim.x) + Math.abs(y - victim.y);
          if (d > farD && d <= 4) { farD = d; far = { x, y }; }
        }
        if (far) { unit.x = far.x; unit.y = far.y; }
      }
    }
  }
}

export function checkBattleEnd(game) {
  const battle = game.battle;
  if (!battle || battle.over) return;
  const foesLeft = battle.units.some((u) => u.side === 'enemy' && u.alive && !u.routed);
  const heroesLeft = battle.units.some((u) => u.side === 'player' && u.alive && !u.routed);
  if (!foesLeft) {
    battle.over = true;
    battle.won = true;
    logLine(game, '⚑ Victory! The banner stands over the field.', 'banner');
  } else if (!heroesLeft) {
    battle.over = true;
    battle.won = false;
    logLine(game, 'The company breaks. The banner is carried away.', 'fall');
  }
}

export function classGlyph(classId) {
  return classById(classId).glyph;
}

export { CLASSES };
