// BANNERWARD panels: shared layout, top HUD, squad roster, battle log,
// ability bar and the spec footer strip with big live counts that appears
// on every screen (and therefore every screenshot).

import { classById, factionById } from './data-units.js';
import { counts, fmt } from './engine-state.js';

export const LAYOUT = {
  W: 1280, H: 480,
  hudH: 44,
  footerY: 434, footerH: 46,
  leftX: 8, leftW: 236,
  boardX: 254, boardY: 54, tileW: 62, tileH: 42,
  rightX: 1008, rightW: 264,
  panelY: 54, panelH: 372,
};

export const INK = '#f4f1de';
export const DIM = '#b8b29a';
export const GOLD = '#f2c14e';
export const RED = '#ff5964';
export const GREEN = '#8aff80';
export const BLUE = '#4cc9f0';

export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(24,26,34,0.92)';
  ctx.strokeStyle = 'rgba(242,193,78,0.55)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  if (title) {
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 10, y + 19);
    ctx.strokeStyle = 'rgba(242,193,78,0.35)';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 25);
    ctx.lineTo(x + w - 8, y + 25);
    ctx.stroke();
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size = 12, color = INK, bold = false, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function wrap(ctx, str, x, y, maxW, size = 12, color = INK, lineH = 15) {
  ctx.font = `${size}px Georgia, serif`;
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      text(ctx, line, x, yy, size, color);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) text(ctx, line, x, yy, size, color);
  return yy + lineH;
}

export function bar(ctx, x, y, w, h, frac, color, bg = '#3a3d4a') {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

export function drawHud(ctx, game, subtitle) {
  ctx.fillStyle = '#14161f';
  ctx.fillRect(0, 0, LAYOUT.W, LAYOUT.hudH);
  ctx.strokeStyle = 'rgba(242,193,78,0.6)';
  ctx.beginPath();
  ctx.moveTo(0, LAYOUT.hudH);
  ctx.lineTo(LAYOUT.W, LAYOUT.hudH);
  ctx.stroke();
  text(ctx, '⚑ BANNERWARD', 12, 29, 22, GOLD, true);
  text(ctx, subtitle, 205, 28, 14, INK, false);
  const chips = [
    ['Chapter', `${game.chapter} / 16`],
    ['Supply', fmt(game.supply)],
    ['Routs', fmt(game.stats.routs)],
    ['Wins', `${game.stats.wins}/${game.stats.battles}`],
    ['Mode', game.mode === 'iron' ? 'Iron Banner' : 'Campaign'],
  ];
  let x = 640;
  for (const [label, value] of chips) {
    ctx.fillStyle = 'rgba(242,193,78,0.12)';
    roundRect(ctx, x, 8, 118, 28, 6);
    ctx.fill();
    text(ctx, label.toUpperCase(), x + 8, 20, 9, DIM, true);
    text(ctx, value, x + 8, 33, 14, INK, true);
    x += 126;
  }
}

export function drawFooter(ctx, game) {
  const c = counts();
  const y = LAYOUT.footerY;
  ctx.fillStyle = '#101218';
  ctx.fillRect(0, y, LAYOUT.W, LAYOUT.footerH);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(LAYOUT.W, y);
  ctx.stroke();
  const cells = [
    [fmt(c.missions), 'NAMED BATTLES'],
    [fmt(c.locations), 'LOCATIONS'],
    [fmt(c.classes + c.abilities + c.items + c.upgrades), 'UNIT TYPES'],
    [fmt(c.abilities), 'ABILITIES'],
    [fmt(c.maps), 'MAPS'],
    [fmt(c.factions), 'FACTIONS'],
    [fmt(c.interactables), 'INTERACTABLES'],
    [fmt(c.lines), 'LOG LINES'],
    [fmt(c.endings), 'ENDINGS'],
  ];
  const cellW = LAYOUT.W / cells.length;
  cells.forEach(([num, label], i) => {
    const cx = i * cellW + cellW / 2;
    text(ctx, num, cx, y + 24, 21, GOLD, true, 'center');
    text(ctx, label, cx, y + 39, 9, DIM, true, 'center');
    if (i > 0) {
      ctx.strokeStyle = 'rgba(242,193,78,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(i * cellW, y + 6);
      ctx.lineTo(i * cellW, y + LAYOUT.footerH - 6);
      ctx.stroke();
    }
  });
}

export function drawRoster(ctx, game, title = 'SQUAD — 12 HEROES') {
  const { leftX, leftW, panelY, panelH } = LAYOUT;
  panel(ctx, leftX, panelY, leftW, panelH, title);
  let y = panelY + 40;
  game.heroes.forEach((hero, i) => {
    const cls = classById(hero.classId);
    const selected = game.selectedHero === i;
    if (selected) {
      ctx.fillStyle = 'rgba(242,193,78,0.16)';
      roundRect(ctx, leftX + 6, y - 13, leftW - 12, 27, 5);
      ctx.fill();
    }
    ctx.fillStyle = cls.color;
    ctx.beginPath();
    ctx.arc(leftX + 20, y - 3, 10, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, cls.glyph, leftX + 20, y + 2, 12, '#14161f', true, 'center');
    text(ctx, hero.name, leftX + 36, y - 2, 12.5, INK, true);
    text(ctx, `${cls.name} · Lv ${hero.level}`, leftX + 36, y + 10, 10, DIM);
    bar(ctx, leftX + 150, y - 9, 52, 6, hero.hp / hero.maxHp,
      hero.hp > hero.maxHp / 2 ? GREEN : RED);
    text(ctx, `${hero.hp}/${hero.maxHp}`, leftX + 206, y - 3, 10, DIM);
    y += 27;
  });
  text(ctx, 'Click a hero · B barracks · C campaign', leftX + 10, panelY + panelH - 10, 10.5, DIM);
}

export function drawLog(ctx, game, title = 'BATTLE LOG') {
  const { rightX, rightW, panelY } = LAYOUT;
  panel(ctx, rightX, panelY, rightW, 196, title);
  const colors = {
    herald: GOLD, banner: GOLD, hit: '#ffb59e', miss: DIM, counter: GREEN,
    rout: BLUE, fall: RED, heal: GREEN, enemy: '#c77dff', info: INK,
  };
  const lines = game.log.slice(-11);
  let y = panelY + 44;
  for (const entry of lines) {
    y = wrap(ctx, entry.text, rightX + 10, y, rightW - 20, 11,
      colors[entry.kind] || INK, 13);
    if (y > panelY + 188) break;
  }
}

export function drawUnitCard(ctx, game, unit) {
  const { rightX, rightW } = LAYOUT;
  const y0 = LAYOUT.panelY + 204;
  panel(ctx, rightX, y0, rightW, 168, unit ? unit.name.toUpperCase() : 'NO UNIT SELECTED');
  if (!unit) {
    wrap(ctx, 'Click a hero on the field. Move inside the lit tiles, then strike an enemy in range or use an ability below the board.',
      rightX + 10, y0 + 48, rightW - 20, 12, DIM, 16);
    return;
  }
  const cls = classById(unit.classId);
  const fac = factionById(unit.faction);
  text(ctx, `${cls.name} · ${fac.name}`, rightX + 10, y0 + 44, 12, cls.color, true);
  text(ctx, `HP ${unit.hp}/${unit.maxHp}`, rightX + 10, y0 + 64, 12, INK, true);
  bar(ctx, rightX + 96, y0 + 55, 120, 9, unit.hp / unit.maxHp, GREEN);
  text(ctx, `Resolve ${Math.round(unit.resolve)}`, rightX + 10, y0 + 84, 12, INK, true);
  bar(ctx, rightX + 96, y0 + 75, 120, 9, unit.resolve / 100,
    unit.resolve > 40 ? GOLD : RED);
  const stats = [
    ['ATK', unit.atk], ['DEF', unit.def], ['MOVE', unit.move],
    ['RANGE', unit.range], ['SPD', unit.spd], ['LEVEL', unit.level],
  ];
  stats.forEach(([label, value], i) => {
    const x = rightX + 10 + (i % 3) * 84;
    const y = y0 + 108 + Math.floor(i / 3) * 26;
    ctx.fillStyle = 'rgba(242,193,78,0.10)';
    roundRect(ctx, x, y - 14, 76, 22, 4);
    ctx.fill();
    text(ctx, label, x + 6, y + 1, 10, DIM, true);
    text(ctx, String(value), x + 66, y + 1, 13, INK, true, 'right');
  });
  const state = unit.routed ? 'ROUTED — rally them!' :
    unit.acted ? 'Has acted' : unit.moved ? 'Moved — strike or ability' : 'Ready';
  text(ctx, state, rightX + 10, y0 + 160, 11.5, unit.routed ? RED : DIM, true);
}
