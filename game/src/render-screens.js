// BANNERWARD screens beyond the battlefield: the campaign board with 48
// named locations, the barracks (hero cards, 36 upgrades, 24-item shop)
// and the victory ledger that proves the campaign is complete.

import { classById, factionById } from './data-units.js';
import { LOCATIONS, MAPS } from './data-maps.js';
import { ITEMS, UPGRADES } from './data-abilities.js';
import { ACHIEVEMENTS, ENDINGS, MISSIONS, MODES, objectiveById } from './data-missions.js';
import { counts, fmt } from './engine-state.js';
import {
  BLUE, DIM, GOLD, GREEN, INK, LAYOUT, RED, bar, panel, roundRect, text, wrap,
} from './render-panels.js';

const CX = LAYOUT.boardX;
const CW = COLS_W();
function COLS_W() { return 12 * LAYOUT.tileW; }

export function drawCampaign(ctx, game) {
  panel(ctx, CX, LAYOUT.panelY, CW, LAYOUT.panelH,
    `CAMPAIGN BOARD — 48 LOCATIONS · ${MISSIONS.length} NAMED BATTLES`);
  const mapX = CX + 16;
  const mapY = LAYOUT.panelY + 40;
  const mapW = CW - 32;
  const mapH = 252;
  // river kingdom backdrop
  const grad = ctx.createLinearGradient(mapX, mapY, mapX, mapY + mapH);
  grad.addColorStop(0, '#2c4a3a');
  grad.addColorStop(0.55, '#33592c');
  grad.addColorStop(1, '#274435');
  ctx.fillStyle = grad;
  roundRect(ctx, mapX, mapY, mapW, mapH, 10);
  ctx.fill();
  // the great river
  ctx.strokeStyle = 'rgba(76,201,240,0.85)';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(mapX + 30, mapY + mapH - 8);
  ctx.bezierCurveTo(mapX + mapW * 0.3, mapY + mapH * 0.62,
    mapX + mapW * 0.42, mapY + mapH * 0.4,
    mapX + mapW * 0.62, mapY + mapH * 0.42);
  ctx.bezierCurveTo(mapX + mapW * 0.8, mapY + mapH * 0.44,
    mapX + mapW * 0.86, mapY + mapH * 0.3,
    mapX + mapW - 24, mapY + mapH * 0.34);
  ctx.stroke();
  ctx.lineWidth = 1;
  const nodePos = LOCATIONS.map((loc) => ({
    x: mapX + (loc.x / 100) * mapW,
    y: mapY + ((100 - loc.y) / 100) * mapH,
    loc,
  }));
  // routes between chapter anchors
  ctx.strokeStyle = 'rgba(242,193,78,0.5)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let ch = 0; ch < 16; ch++) {
    const p = nodePos[ch * 3];
    if (ch === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  const mission = MISSIONS[game.selectedMission] || MISSIONS[0];
  for (const { x, y, loc } of nodePos) {
    const cleared = loc.chapter < game.chapter;
    const current = loc.chapter === game.chapter;
    ctx.fillStyle = current ? GOLD : cleared ? GREEN : '#8a8f7a';
    ctx.strokeStyle = '#14161f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, current ? 8 : 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (loc.id % 3 === 0) {
      text(ctx, loc.name, x, y - 11, 9.5, current ? GOLD : INK, current, 'center');
    }
    if (loc.name === mission.location) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 13 + Math.sin(game.tick / 10) * 2, 0, Math.PI * 2);
      ctx.stroke();
      text(ctx, '⚑', x, y - 18, 16, GOLD, true, 'center');
    }
  }
  // mission strip under the map
  const stripY = mapY + mapH + 12;
  const chapters = MISSIONS.filter((m) => m.main);
  chapters.forEach((m, i) => {
    const x = CX + 14 + (i % 8) * 90;
    const y = stripY + Math.floor(i / 8) * 34;
    const done = game.chapterResults.some((r) => r.chapter === m.chapter);
    const isSel = MISSIONS[game.selectedMission] === m;
    ctx.fillStyle = isSel ? '#7a5a16' : done ? 'rgba(90,140,80,0.35)' : 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = isSel ? '#ffffff' : 'rgba(242,193,78,0.4)';
    roundRect(ctx, x, y, 84, 28, 6);
    ctx.fill();
    ctx.stroke();
    text(ctx, `Ch ${m.chapter}${done ? ' ✓' : ''}`, x + 42, y + 18, 12,
      done ? GREEN : INK, true, 'center');
  });
}

export function drawMissionCard(ctx, game) {
  const { rightX, rightW, panelY, panelH } = LAYOUT;
  const mission = MISSIONS[game.selectedMission] || MISSIONS[0];
  const obj = objectiveById(mission.objective);
  const fac = factionById(mission.enemy);
  panel(ctx, rightX, panelY, rightW, panelH, 'NEXT BATTLE');
  let y = panelY + 48;
  y = wrap(ctx, mission.name, rightX + 12, y, rightW - 24, 17, GOLD, 20);
  y += 2;
  const rows = [
    ['Location', mission.location],
    ['Map', MAPS[mission.map].name],
    ['Enemy', fac.name],
    ['Doctrine', fac.doctrine],
    ['Objective', obj.name],
    ['Foes', String(mission.foes)],
    ['Reward', `${mission.reward} supply + routs`],
    ['Par turns', String(mission.turns)],
  ];
  for (const [label, value] of rows) {
    text(ctx, label.toUpperCase(), rightX + 12, y, 10, DIM, true);
    text(ctx, value, rightX + rightW - 12, y, 12.5, INK, true, 'right');
    y += 21;
  }
  y += 4;
  y = wrap(ctx, obj.desc, rightX + 12, y, rightW - 24, 12, DIM, 16);
  y = wrap(ctx, fac.desc, rightX + 12, y + 2, rightW - 24, 12, DIM, 16);
  // deploy button
  const by = panelY + panelH - 52;
  ctx.fillStyle = '#7a5a16';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  roundRect(ctx, rightX + 12, by, rightW - 24, 40, 8);
  ctx.fill();
  ctx.stroke();
  text(ctx, '⚑  DEPLOY COMPANY  (Enter)', rightX + rightW / 2, by + 26, 15, INK, true, 'center');
  text(ctx, '←/→ choose battle · B barracks', rightX + rightW / 2, by - 10, 11, DIM, false, 'center');
}

export function drawBarracks(ctx, game) {
  panel(ctx, CX, LAYOUT.panelY, CW, LAYOUT.panelH,
    `BARRACKS — 36 UPGRADES · ${game.ownedUpgrades.length} DRILLED · SUPPLY ${fmt(game.supply)}`);
  const hero = game.heroes[game.selectedHero];
  const cls = classById(hero.classId);
  // hero detail banner
  const hy = LAYOUT.panelY + 36;
  ctx.fillStyle = 'rgba(242,193,78,0.10)';
  roundRect(ctx, CX + 12, hy, CW - 24, 58, 8);
  ctx.fill();
  ctx.fillStyle = cls.color;
  ctx.beginPath();
  ctx.arc(CX + 42, hy + 29, 21, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, cls.glyph, CX + 42, hy + 37, 22, '#14161f', true, 'center');
  text(ctx, `${hero.name} — ${cls.name} · Level ${hero.level}`, CX + 74, hy + 24, 16, INK, true);
  text(ctx, `Trait: ${hero.trait} · HP ${hero.hp}/${hero.maxHp} · XP ${hero.xp}/${hero.level * 100}`,
    CX + 74, hy + 44, 12, DIM);
  bar(ctx, CX + 470, hy + 16, 180, 10, hero.hp / hero.maxHp, GREEN);
  bar(ctx, CX + 470, hy + 34, 180, 8, hero.xp / (hero.level * 100), GOLD);
  text(ctx, 'HP / XP', CX + 660, hy + 40, 11, DIM, true);
  // upgrade lanes: 6 lanes x 6 tiers
  const lanes = [...new Set(UPGRADES.map((u) => u.lane))];
  lanes.forEach((lane, li) => {
    const x = CX + 12 + li * 122;
    let y = hy + 82;
    text(ctx, lane.toUpperCase(), x + 56, y, 12, GOLD, true, 'center');
    y += 10;
    UPGRADES.filter((u) => u.lane === lane).forEach((up) => {
      const owned = game.ownedUpgrades.includes(up.id);
      const afford = game.supply >= up.price;
      ctx.fillStyle = owned ? 'rgba(90,140,80,0.4)' : 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = owned ? GREEN : afford ? 'rgba(242,193,78,0.55)' : 'rgba(255,255,255,0.15)';
      roundRect(ctx, x, y, 112, 36, 6);
      ctx.fill();
      ctx.stroke();
      wrap(ctx, up.name, x + 7, y + 15, 98, 10.5, owned ? GREEN : INK, 12);
      text(ctx, owned ? 'DRILLED ✓' : `${up.price} supply`, x + 7, y + 31, 10,
        owned ? GREEN : afford ? GOLD : RED, true);
      y += 41;
    });
  });
}

export function drawShop(ctx, game) {
  const { rightX, rightW, panelY, panelH } = LAYOUT;
  panel(ctx, rightX, panelY, rightW, panelH, `CAMP SHOP — 24 ITEMS`);
  ITEMS.forEach((item, i) => {
    const col = Math.floor(i / 12);
    const row = i % 12;
    const x = rightX + 10 + col * 128;
    const y = panelY + 46 + row * 27;
    const owned = game.ownedItems.includes(item.id);
    ctx.fillStyle = owned ? 'rgba(90,140,80,0.25)' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, x - 4, y - 13, 122, 24, 5);
    ctx.fill();
    wrap(ctx, item.name, x, y - 1, 84, 10.5, owned ? GREEN : INK, 11);
    text(ctx, owned ? '✓' : `${item.price}`, x + 114, y + 2, 11,
      owned ? GREEN : GOLD, true, 'right');
  });
  text(ctx, 'Click item/upgrade to buy · C campaign', rightX + 12, panelY + panelH - 12, 11, DIM);
}

export function drawVictory(ctx, game) {
  const battle = game.battle;
  const won = battle ? battle.won : true;
  panel(ctx, CX, LAYOUT.panelY, CW, LAYOUT.panelH,
    won ? '⚑ VICTORY — CAMPAIGN LEDGER' : 'THE BANNER IS CARRIED AWAY');
  // big banner ribbon
  const ry = LAYOUT.panelY + 36;
  ctx.fillStyle = won ? '#7a5a16' : '#5c2e35';
  roundRect(ctx, CX + 12, ry, CW - 24, 52, 8);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  const headline = battle
    ? `${battle.mission.name} — ${battle.routs} routed, ${battle.defeats} defeated, +${battle.supplyWon} rout supply`
    : 'The campaign ledger stands complete.';
  text(ctx, headline, CX + CW / 2, ry + 24, 15, INK, true, 'center');
  text(ctx, 'Routed foes fund the next upgrade. The ward held.',
    CX + CW / 2, ry + 43, 12.5, GOLD, false, 'center');
  // 16-chapter results table
  const tx = CX + 16;
  let ty = ry + 72;
  const cols = [90, 210, 90, 110, 90];
  const heads = ['Chapter', 'Result', 'Routs', 'Supply', 'Turns'];
  let hx = tx;
  heads.forEach((h, i) => {
    text(ctx, h.toUpperCase(), hx, ty, 11, GOLD, true);
    hx += cols[i];
  });
  ty += 8;
  ctx.strokeStyle = 'rgba(242,193,78,0.4)';
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx + cols.reduce((a, b) => a + b, 0), ty);
  ctx.stroke();
  for (let ch = 1; ch <= 16; ch++) {
    ty += 12.8;
    const row = game.chapterResults.find((r) => r.chapter === ch);
    const vals = row
      ? [`Ch ${ch}`, row.result, String(row.routs), `+${row.supply}`, String(row.turns)]
      : [`Ch ${ch}`, ch === game.chapter ? 'Next battle →' : '—', '—', '—', '—'];
    let vx = tx;
    vals.forEach((v, i) => {
      text(ctx, v, vx, ty, 11.5, row ? INK : DIM, i === 1 && !!row);
      vx += cols[i];
    });
    if (ch % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(tx - 4, ty - 11, cols.reduce((a, b) => a + b, 0) + 8, 13.5);
    }
  }
  // stats strip
  const sy = LAYOUT.panelY + LAYOUT.panelH - 34;
  const c = counts();
  const stats = [
    ['Battles', `${game.stats.wins}/${game.stats.battles} won`],
    ['Routs', fmt(game.stats.routs)],
    ['Counterstrikes', fmt(game.stats.counterstrikes)],
    ['Supply earned', fmt(game.stats.supplyEarned)],
    ['Battles in book', fmt(c.missions)],
  ];
  stats.forEach(([label, value], i) => {
    const x = CX + 16 + i * 146;
    text(ctx, label.toUpperCase(), x, sy, 9.5, DIM, true);
    text(ctx, value, x, sy + 17, 15, GOLD, true);
  });
}

export function drawEndings(ctx, game) {
  const { rightX, rightW, panelY, panelH } = LAYOUT;
  panel(ctx, rightX, panelY, rightW, panelH, 'ENDINGS & HONOURS');
  let y = panelY + 44;
  const ending = game.ending || ENDINGS[1];
  for (const e of ENDINGS) {
    const active = e.id === ending.id;
    ctx.fillStyle = active ? 'rgba(242,193,78,0.18)' : 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = active ? GOLD : 'rgba(255,255,255,0.12)';
    roundRect(ctx, rightX + 10, y - 13, rightW - 20, 38, 7);
    ctx.fill();
    ctx.stroke();
    text(ctx, `${active ? '⚑ ' : ''}${e.name}`, rightX + 20, y + 1, 12.5,
      active ? GOLD : INK, true);
    wrap(ctx, e.desc, rightX + 20, y + 16, rightW - 40, 10, DIM, 12);
    y += 44;
  }
  y += 4;
  text(ctx, `ACHIEVEMENTS ${game.achievementsDone}/30`, rightX + 12, y, 12, GOLD, true);
  y += 17;
  ACHIEVEMENTS.slice(0, 5).forEach((a) => {
    text(ctx, `${a.done ? '★' : '☆'} ${a.name}`, rightX + 14, y, 11.5,
      a.done ? GREEN : DIM);
    y += 16;
  });
  y += 2;
  text(ctx, 'MODES', rightX + 12, y, 12, GOLD, true);
  y += 16;
  MODES.forEach((m, i) => {
    text(ctx, `• ${m.name}`, rightX + 14 + (i % 2) * 128, y + Math.floor(i / 2) * 16, 11, INK, true);
  });
  text(ctx, 'Enter: campaign board', rightX + rightW - 12, panelY + panelH - 8, 10.5, DIM, false, 'right');
}

export { BLUE, RED };
