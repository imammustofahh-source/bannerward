// BANNERWARD entry: canvas loop, screen routing, mouse + keyboard input.
// Screens: campaign board, battle, barracks, victory ledger. The spec
// footer strip and HUD are drawn on every screen.

import { MISSIONS } from './data-missions.js';
import { ITEMS, UPGRADES } from './data-abilities.js';
import {
  attackUnit, endPlayerTurn, moveUnit, selectUnit, startBattle,
  unitAt, useAbility,
} from './engine-battle.js';
import { buyItem, buyUpgrade, completeBattle } from './engine-campaign.js';
import { COLS, ROWS, createGame, dist, key, logLine } from './engine-state.js';
import { abilityButtons, drawAbilityBar, drawBoard } from './render-board.js';
import {
  LAYOUT, drawFooter, drawHud, drawLog, drawRoster, drawUnitCard,
} from './render-panels.js';
import {
  drawBarracks, drawCampaign, drawEndings, drawMissionCard, drawShop,
  drawVictory,
} from './render-screens.js';
import { burstAtTile, drawParticles, spawn, updateParticles } from './particles.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const game = createGame(seed);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) applyShot(game, shot);

const SUBTITLES = {
  campaign: 'plant the banner → hold the line → rout them for supply',
  battle: 'the ward turns near-misses into counterstrikes',
  barracks: 'routed foes fund the next upgrade',
  victory: 'the banner stands; the ledger proves it',
};

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, LAYOUT.H);
  grad.addColorStop(0, '#1c2433');
  grad.addColorStop(0.6, '#232b3a');
  grad.addColorStop(1, '#14161f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LAYOUT.W, LAYOUT.H);
  // distant hills + river glint behind the panels
  ctx.fillStyle = 'rgba(61,107,53,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(320, 330, 640, 405);
  ctx.quadraticCurveTo(960, 470, 1280, 380);
  ctx.lineTo(1280, 480);
  ctx.lineTo(0, 480);
  ctx.closePath();
  ctx.fill();
}

function draw() {
  game.tick++;
  drawBackground();
  drawHud(ctx, game, SUBTITLES[game.screen] || SUBTITLES.campaign);
  drawRoster(ctx, game);
  if (game.screen === 'campaign') {
    drawCampaign(ctx, game);
    drawMissionCard(ctx, game);
  } else if (game.screen === 'battle' && game.battle) {
    drawBoard(ctx, game);
    drawAbilityBar(ctx, game);
    drawLog(ctx, game);
    drawUnitCard(ctx, game, game.battle.selected);
    if (game.battle.over) drawBattleOver();
  } else if (game.screen === 'barracks') {
    drawBarracks(ctx, game);
    drawShop(ctx, game);
  } else if (game.screen === 'victory') {
    drawVictory(ctx, game);
    drawEndings(ctx, game);
  }
  updateParticles();
  drawParticles(ctx);
  drawFooter(ctx, game);
  requestAnimationFrame(draw);
}

function drawBattleOver() {
  const battle = game.battle;
  ctx.fillStyle = 'rgba(10,10,16,0.72)';
  ctx.fillRect(LAYOUT.boardX, LAYOUT.panelY, COLS * LAYOUT.tileW, LAYOUT.panelH);
  ctx.fillStyle = battle.won ? '#f2c14e' : '#ff5964';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(battle.won ? '⚑ VICTORY' : 'THE LINE BREAKS',
    LAYOUT.boardX + COLS * LAYOUT.tileW / 2, 220);
  ctx.fillStyle = '#f4f1de';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`${battle.routs} routed · ${battle.defeats} defeated · +${battle.supplyWon} rout supply`,
    LAYOUT.boardX + COLS * LAYOUT.tileW / 2, 252);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Press Enter for the campaign ledger',
    LAYOUT.boardX + COLS * LAYOUT.tileW / 2, 282);
}

function deploy() {
  const mission = MISSIONS[game.selectedMission] || MISSIONS[0];
  startBattle(game, mission);
  sfx.horn();
  spawn(640, 200, 'mote', 24);
}

function finishBattle() {
  const result = completeBattle(game);
  if (result && result.won) sfx.victory();
  else sfx.defeat();
  game.screen = 'victory';
}

function tileFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (LAYOUT.W / rect.width);
  const my = (e.clientY - rect.top) * (LAYOUT.H / rect.height);
  const tx = Math.floor((mx - LAYOUT.boardX) / LAYOUT.tileW);
  const ty = Math.floor((my - LAYOUT.boardY) / LAYOUT.tileH);
  return { mx, my, tx, ty, inBoard: tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS };
}

function onBattleClick(mx, my, tx, ty, inBoard) {
  const battle = game.battle;
  if (!battle || battle.over) return;
  for (const b of abilityButtons(game)) {
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
      if (b.id === 'end-turn') {
        sfx.horn();
        endPlayerTurn(game);
        return;
      }
      const sel = battle.selected;
      if (!sel || sel.acted) return;
      const kind = b.ability.kind;
      if (['banner', 'rally', 'guard', 'order', 'move'].includes(kind)) {
        if (useAbility(game, sel, b.id, null)) {
          if (b.id === 'plant-banner') {
            sfx.banner();
            burstAtTile(sel.x, sel.y, 'mote', LAYOUT, 26);
          } else sfx.select();
        }
      } else {
        battle.pendingAbility = b.id;
        logLine(game, `${sel.name} readies ${b.ability.name}: click a target.`, 'info');
        sfx.select();
      }
      return;
    }
  }
  if (!inBoard) return;
  const clicked = unitAt(battle, tx, ty);
  const sel = battle.selected;
  if (battle.pendingAbility && sel) {
    const target = clicked || { x: tx, y: ty };
    if (useAbility(game, sel, battle.pendingAbility, target)) {
      sfx.clash();
      burstAtTile(tx, ty, 'spark', LAYOUT, 16);
    }
    return;
  }
  if (clicked && clicked.side === 'player') {
    selectUnit(game, clicked);
    game.selectedHero = Math.max(0, clicked.heroIndex);
    sfx.select();
    return;
  }
  if (sel && clicked && clicked.side === 'enemy' && !sel.acted) {
    if (dist(sel, clicked) <= sel.range + 1) {
      attackUnit(game, sel, clicked);
      sel.acted = true;
      sfx.clash();
      burstAtTile(clicked.x, clicked.y, clicked.routed ? 'rout' : 'spark', LAYOUT, 16);
      if (clicked.routed) sfx.rout();
    } else {
      logLine(game, `${clicked.name} is out of ${sel.name}'s range.`, 'info');
    }
    return;
  }
  if (sel && !sel.moved && battle.reachable.has(key(tx, ty))) {
    moveUnit(game, sel, tx, ty);
    sfx.move();
    burstAtTile(tx, ty, 'dust', LAYOUT, 8);
  }
}

function onCampaignClick(mx, my) {
  const { rightX, rightW, panelY, panelH } = LAYOUT;
  const by = panelY + panelH - 52;
  if (mx >= rightX + 12 && mx <= rightX + rightW - 12 && my >= by && my <= by + 40) {
    deploy();
    return;
  }
  // chapter chips
  const stripY = LAYOUT.panelY + 40 + 252 + 12;
  MISSIONS.filter((m) => m.main).forEach((m, i) => {
    const x = LAYOUT.boardX + 14 + (i % 8) * 90;
    const y = stripY + Math.floor(i / 8) * 34;
    if (mx >= x && mx <= x + 84 && my >= y && my <= y + 28) {
      game.selectedMission = MISSIONS.indexOf(m);
      sfx.select();
    }
  });
}

function onBarracksClick(mx, my) {
  const lanes = [...new Set(UPGRADES.map((u) => u.lane))];
  lanes.forEach((lane, li) => {
    const x = LAYOUT.boardX + 12 + li * 122;
    let y = LAYOUT.panelY + 36 + 82 + 10;
    UPGRADES.filter((u) => u.lane === lane).forEach((up) => {
      if (mx >= x && mx <= x + 112 && my >= y && my <= y + 36) {
        if (buyUpgrade(game, up.id)) sfx.coin();
      }
      y += 41;
    });
  });
  const { rightX, panelY } = LAYOUT;
  ITEMS.forEach((item, i) => {
    const col = Math.floor(i / 12);
    const row = i % 12;
    const x = rightX + 6 + col * 128;
    const y = panelY + 46 + row * 27;
    if (mx >= x && mx <= x + 122 && my >= y - 13 && my <= y + 11) {
      if (buyItem(game, item.id)) sfx.coin();
    }
  });
}

canvas.addEventListener('click', (e) => {
  const { mx, my, tx, ty, inBoard } = tileFromEvent(e);
  // roster hero selection works on every screen
  if (mx >= LAYOUT.leftX && mx <= LAYOUT.leftX + LAYOUT.leftW) {
    const idx = Math.floor((my - (LAYOUT.panelY + 27)) / 27);
    if (idx >= 0 && idx < game.heroes.length) {
      game.selectedHero = idx;
      sfx.select();
      return;
    }
  }
  if (game.screen === 'battle') onBattleClick(mx, my, tx, ty, inBoard);
  else if (game.screen === 'campaign') onCampaignClick(mx, my);
  else if (game.screen === 'barracks') onBarracksClick(mx, my);
  else if (game.screen === 'victory') game.screen = 'campaign';
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'b') game.screen = 'barracks';
  else if (k === 'c') game.screen = 'campaign';
  else if (k === 'arrowright' && game.screen === 'campaign') {
    game.selectedMission = Math.min(MISSIONS.length - 1, game.selectedMission + 1);
  } else if (k === 'arrowleft' && game.screen === 'campaign') {
    game.selectedMission = Math.max(0, game.selectedMission - 1);
  } else if (k === 'enter') {
    if (game.screen === 'campaign') deploy();
    else if (game.screen === 'battle' && game.battle && game.battle.over) finishBattle();
    else if (game.screen === 'victory') game.screen = 'campaign';
  } else if (k === ' ' && game.screen === 'battle' && game.battle && !game.battle.over) {
    e.preventDefault();
    endPlayerTurn(game);
  } else if (k === 'escape' && game.battle) {
    game.battle.pendingAbility = null;
    selectUnit(game, null);
  }
});

// Ambient banner motes so the field feels alive in motion and in stills.
setInterval(() => {
  if (game.battle && game.battle.banner) {
    burstAtTile(game.battle.banner.x, game.battle.banner.y, 'mote', LAYOUT, 2);
  }
}, 700);

draw();
