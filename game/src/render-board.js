// BANNERWARD battlefield rendering: terrain tiles with drawn detail, the
// banner ward ring, movement highlights, unit figures with HP/resolve bars,
// floating damage numbers and the ability bar under the board.

import { classById, factionById } from './data-units.js';
import { TERRAIN, THEMES } from './data-maps.js';
import { abilityById } from './data-abilities.js';
import { inWard, terrainAt } from './engine-battle.js';
import { COLS, ROWS, key } from './engine-state.js';
import { DIM, GOLD, GREEN, INK, LAYOUT, RED, bar, panel, roundRect, text } from './render-panels.js';

export function tileCenter(x, y) {
  return {
    cx: LAYOUT.boardX + x * LAYOUT.tileW + LAYOUT.tileW / 2,
    cy: LAYOUT.boardY + y * LAYOUT.tileH + LAYOUT.tileH / 2,
  };
}

function drawTerrainDetail(ctx, ch, px, py, w, h, seed) {
  const cx = px + w / 2;
  const cy = py + h / 2;
  ctx.save();
  if (ch === 'f' || ch === 'p') {
    for (let i = 0; i < 3; i++) {
      const tx = px + 14 + i * 17 + ((seed + i * 7) % 5);
      const ty = py + h - 8;
      ctx.fillStyle = ch === 'f' ? '#2e6b3e' : '#265c46';
      ctx.beginPath();
      ctx.moveTo(tx, ty - 24);
      ctx.lineTo(tx - 9, ty);
      ctx.lineTo(tx + 9, ty);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a4030';
      ctx.fillRect(tx - 1.5, ty - 2, 3, 5);
    }
  } else if (ch === '^' || ch === 'M') {
    ctx.fillStyle = ch === '^' ? '#97835f' : '#76767f';
    ctx.beginPath();
    ctx.moveTo(cx - 20, py + h - 6);
    ctx.lineTo(cx - 4, py + 8);
    ctx.lineTo(cx + 8, py + h - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e4d8';
    ctx.beginPath();
    ctx.moveTo(cx - 9, py + 15);
    ctx.lineTo(cx - 4, py + 8);
    ctx.lineTo(cx + 1, py + 15);
    ctx.closePath();
    ctx.fill();
  } else if (ch === '~' || ch === 'w') {
    ctx.strokeStyle = 'rgba(200,240,255,0.65)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      const wy = py + 13 + i * 15;
      ctx.moveTo(px + 8, wy);
      ctx.quadraticCurveTo(px + w / 2, wy - 6, px + w - 8, wy);
      ctx.stroke();
    }
    if (ch === 'w') text(ctx, 'FORD', cx, py + h - 4, 8, '#dff6ff', true, 'center');
  } else if (ch === 'v') {
    ctx.fillStyle = '#c8a165';
    ctx.fillRect(cx - 14, cy - 4, 28, 16);
    ctx.fillStyle = '#7a3b2e';
    ctx.beginPath();
    ctx.moveTo(cx - 17, cy - 4);
    ctx.lineTo(cx, cy - 17);
    ctx.lineTo(cx + 17, cy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd60a';
    ctx.fillRect(cx - 3, cy + 2, 6, 8);
  } else if (ch === 'h') {
    ctx.fillStyle = '#ffe8b0';
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 12, cy - 4 + Math.sin(a) * 12);
      ctx.lineTo(cx + Math.cos(a) * 16, cy - 4 + Math.sin(a) * 16);
      ctx.stroke();
    }
    text(ctx, 'SHRINE', cx, py + h - 4, 8, '#ffe8b0', true, 'center');
  } else if (ch === 'G' || ch === '#') {
    ctx.fillStyle = ch === 'G' ? '#8a7a68' : '#66676f';
    ctx.fillRect(px + 6, py + 6, w - 12, h - 12);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(px + 6, py + 6 + i * ((h - 12) / 3));
      ctx.lineTo(px + w - 6, py + 6 + i * ((h - 12) / 3));
      ctx.stroke();
    }
    if (ch === 'G') text(ctx, 'GATE', cx, cy + 4, 10, INK, true, 'center');
  } else if (ch === 'k') {
    ctx.fillStyle = '#a34a38';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a3d4a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 3);
    ctx.lineTo(cx + 11, cy - 3);
    ctx.moveTo(cx - 11, cy + 8);
    ctx.lineTo(cx + 11, cy + 8);
    ctx.stroke();
    text(ctx, '✹', cx, cy + 3, 13, '#ffd60a', true, 'center');
  } else if (ch === 's') {
    ctx.strokeStyle = '#7fb069';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const rx = px + 10 + i * 11;
      ctx.beginPath();
      ctx.moveTo(rx, py + h - 6);
      ctx.quadraticCurveTo(rx + 3, py + 16, rx + ((seed + i) % 7) - 3, py + 8);
      ctx.stroke();
    }
  } else if (ch === 'x') {
    ctx.fillStyle = '#8d8073';
    ctx.fillRect(px + 10, py + 12, 8, h - 18);
    ctx.fillRect(px + w - 18, py + 8, 8, h - 14);
    ctx.fillRect(px + 8, py + 8, w - 16, 6);
  } else if (ch === 'b') {
    ctx.strokeStyle = 'rgba(60,40,24,0.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(px + 8 + i * 15, py + 4);
      ctx.lineTo(px + 8 + i * 15, py + h - 4);
      ctx.stroke();
    }
  } else if (ch === 'c') {
    ctx.fillStyle = '#d8d8c8';
    for (let i = 0; i < 6; i++) {
      const sx = px + 10 + ((seed * 13 + i * 17) % (w - 20));
      const sy = py + 9 + ((seed * 7 + i * 11) % (h - 18));
      text(ctx, '✦', sx, sy, 10, '#d8d8c8', true, 'center');
    }
  } else if (ch === 'm') {
    ctx.fillStyle = 'rgba(40,30,20,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy, 13, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, cy + 8, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (ch === 'r') {
    ctx.strokeStyle = 'rgba(240,225,190,0.5)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px + w, cy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function drawUnit(ctx, game, unit, tick) {
  const { cx, cy } = tileCenter(unit.x, unit.y);
  const cls = classById(unit.classId);
  const bob = Math.sin(tick / 18 + unit.id) * 1.2;
  const enemy = unit.side === 'enemy';
  ctx.save();
  if (unit.routed) ctx.globalAlpha = 0.45;
  // shadow + team ring
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 15, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = enemy ? RED : GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 15, 16, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  // cloak body
  ctx.fillStyle = enemy ? factionById(unit.faction).color : cls.color;
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy + 15);
  ctx.quadraticCurveTo(cx - 9, cy - 8 + bob, cx, cy - 10 + bob);
  ctx.quadraticCurveTo(cx + 9, cy - 8 + bob, cx + 11, cy + 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // head + helm
  ctx.fillStyle = '#e8c39e';
  ctx.beginPath();
  ctx.arc(cx, cy - 14 + bob, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = enemy ? '#6e3a5c' : '#3a3d4a';
  ctx.beginPath();
  ctx.arc(cx, cy - 16 + bob, 7.5, Math.PI, Math.PI * 2);
  ctx.fill();
  // weapon / glyph
  text(ctx, cls.glyph, cx + 13, cy + 4 + bob, 15, enemy ? '#ffb3c1' : '#ffffff', true, 'center');
  if (unit.classId === 'standard') {
    ctx.strokeStyle = '#5a4030';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 14);
    ctx.lineTo(cx - 12, cy - 26 + bob);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 26 + bob);
    ctx.lineTo(cx + 4, cy - 21 + bob);
    ctx.lineTo(cx - 12, cy - 15 + bob);
    ctx.closePath();
    ctx.fill();
  }
  if (unit.marked > 0) text(ctx, '◎', cx - 14, cy - 16, 14, RED, true, 'center');
  if (unit.braced) text(ctx, '⛨', cx - 14, cy + 6, 12, '#b8f1ff', true, 'center');
  ctx.restore();
  // HP + resolve bars
  bar(ctx, cx - 17, cy + 19, 34, 5, unit.hp / unit.maxHp,
    unit.hp > unit.maxHp / 2 ? GREEN : RED);
  bar(ctx, cx - 17, cy + 25, 34, 3.5, unit.resolve / 100, GOLD);
  if (game.battle && game.battle.selected === unit) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(cx - LAYOUT.tileW / 2 + 2, cy - LAYOUT.tileH / 2 + 2,
      LAYOUT.tileW - 4, LAYOUT.tileH - 4);
    ctx.setLineDash([]);
  }
}

export function drawBoard(ctx, game) {
  const battle = game.battle;
  const { boardX, boardY, tileW, tileH } = LAYOUT;
  const theme = THEMES[battle.map.theme] || THEMES.dawn;
  // board frame + theme glow
  ctx.fillStyle = '#1b1e28';
  roundRect(ctx, boardX - 6, boardY - 6, COLS * tileW + 12, ROWS * tileH + 12, 10);
  ctx.fill();
  ctx.strokeStyle = theme.sky;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const ch = battle.grid[y][x];
      const t = TERRAIN[ch];
      const px = boardX + x * tileW;
      const py = boardY + y * tileH;
      ctx.fillStyle = (x + y) % 2 ? t.color : t.dark;
      ctx.fillRect(px, py, tileW, tileH);
      drawTerrainDetail(ctx, ch, px, py, tileW, tileH, x * 31 + y * 17);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, tileW - 1, tileH - 1);
    }
  }
  // banner ward ring
  if (battle.banner) {
    const { cx, cy } = tileCenter(battle.banner.x, battle.banner.y);
    const pulse = 1 + Math.sin(game.tick / 14) * 0.03;
    ctx.strokeStyle = 'rgba(242,193,78,0.95)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, tileW * 2.05 * pulse, tileH * 2.05 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(242,193,78,0.10)';
    ctx.fill();
    text(ctx, '⚑ WARD', cx, cy - tileH * 2.05 - 5, 12, GOLD, true, 'center');
  }
  // movement highlights
  if (battle.selected && battle.reachable.size) {
    for (const k of battle.reachable.keys()) {
      const [x, y] = k.split(',').map(Number);
      ctx.fillStyle = 'rgba(140,220,255,0.30)';
      ctx.fillRect(boardX + x * tileW + 2, boardY + y * tileH + 2, tileW - 4, tileH - 4);
      ctx.strokeStyle = 'rgba(180,240,255,0.8)';
      ctx.strokeRect(boardX + x * tileW + 2.5, boardY + y * tileH + 2.5, tileW - 5, tileH - 5);
    }
  }
  // attackable enemies glow
  const sel = battle.selected;
  if (sel && sel.side === 'player' && !sel.acted) {
    for (const u of battle.units) {
      if (u.side === 'enemy' && u.alive && !u.routed &&
          Math.abs(u.x - sel.x) + Math.abs(u.y - sel.y) <= sel.range + 1) {
        const { cx, cy } = tileCenter(u.x, u.y);
        ctx.strokeStyle = RED;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 21, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  const sorted = [...battle.units].filter((u) => u.alive).sort((a, b) => a.y - b.y);
  for (const unit of sorted) drawUnit(ctx, game, unit, game.tick);
  // floaters
  for (const f of battle.floaters) {
    const { cx, cy } = tileCenter(f.x, f.y);
    text(ctx, f.text, cx, cy - 26 - (40 - f.life) * 0.5, 17, f.color, true, 'center');
  }
  // objective ribbon
  ctx.fillStyle = 'rgba(16,18,24,0.88)';
  roundRect(ctx, boardX, boardY - 2, 430, 24, 6);
  ctx.fill();
  text(ctx, `⚑ ${battle.objective.name} · Turn ${battle.turn} · ${battle.phase === 'player' ? 'YOUR MOVE' : 'ENEMY'}`,
    boardX + 10, boardY + 15, 12.5, GOLD, true);
  const foes = battle.units.filter((u) => u.side === 'enemy' && u.alive && !u.routed).length;
  text(ctx, `${battle.weather.name} · Foes: ${foes} · Routed: ${battle.routs} · +${battle.supplyWon} supply`,
    boardX + COLS * tileW - 10, boardY + 15, 12, INK, true, 'right');
}

export const ABILITY_BAR = { x: LAYOUT.boardX, y: 398, w: COLS * LAYOUT.tileW, h: 30 };

export function abilityButtons(game) {
  const sel = game.battle && game.battle.selected;
  const buttons = [];
  if (sel && sel.side === 'player') {
    const cls = classById(sel.classId);
    cls.abilities.forEach((id, i) => {
      buttons.push({
        id, ability: abilityById(id),
        x: ABILITY_BAR.x + i * 196, y: ABILITY_BAR.y, w: 188, h: ABILITY_BAR.h,
      });
    });
  }
  buttons.push({
    id: 'end-turn', ability: { name: 'End Turn ⏎', cd: 0, resolve: 0 },
    x: ABILITY_BAR.x + 3 * 196, y: ABILITY_BAR.y, w: 156, h: ABILITY_BAR.h,
  });
  return buttons;
}

export function drawAbilityBar(ctx, game) {
  const sel = game.battle && game.battle.selected;
  for (const b of abilityButtons(game)) {
    const isEnd = b.id === 'end-turn';
    const cd = sel ? (sel.cooldowns[b.id] || 0) : 0;
    const afford = sel ? sel.resolve >= (b.ability.resolve || 0) : true;
    const active = game.battle && game.battle.pendingAbility === b.id;
    ctx.fillStyle = active ? '#7a5a16' : isEnd ? '#5c2e35' : 'rgba(24,26,34,0.95)';
    ctx.strokeStyle = active ? '#ffffff' : GOLD;
    ctx.lineWidth = active ? 2.5 : 1.5;
    roundRect(ctx, b.x, b.y, b.w, b.h, 7);
    ctx.fill();
    ctx.stroke();
    const label = isEnd ? b.ability.name :
      `${b.ability.name}${cd ? ` (${cd})` : ''}`;
    text(ctx, label, b.x + 10, b.y + 20, 13.5,
      cd || !afford ? DIM : INK, true);
    if (!isEnd) {
      text(ctx, `${b.ability.resolve} res`, b.x + b.w - 8, b.y + 20, 11, GOLD, true, 'right');
    }
  }
  if (!sel) {
    text(ctx, 'Select a hero to see abilities', ABILITY_BAR.x + 8, ABILITY_BAR.y + 20, 12.5, DIM);
  }
}

export function terrainNameAt(battle, x, y) {
  return terrainAt(battle, x, y).name;
}

export { inWard, key };
