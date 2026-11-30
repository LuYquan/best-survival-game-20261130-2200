// ui.js — HUD, build menu, title / pause / game-over screens.
import { clockLabel, daylight, isNight } from './world.js';
import { BUILDINGS, playerScore } from './player.js';
function rr(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function panel(ctx, x, y, w, h){ ctx.fillStyle = 'rgba(12,26,16,0.72)'; rr(ctx, x, y, w, h, 12); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.stroke(); }
function bar(ctx, x, y, w, h, frac, fill, label, val){ ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(ctx, x, y, w, h, 8); ctx.fill(); ctx.fillStyle = fill; if (frac > 0) { rr(ctx, x + 2, y + 2, (w - 4) * frac, h - 4, 6); ctx.fill(); } ctx.fillStyle = '#fff'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label + '  ' + Math.ceil(val), x + 10, y + h / 2 + 1); }
export function drawHUD(g, ctx){ const p = g.player; ctx.textBaseline = 'alphabetic';
  panel(ctx, 14, 12, 300, 100);
  bar(ctx, 28, 26, 272, 26, p.hp / 100, p.hp < 30 ? '#ff5252' : '#e5484d', 'HEALTH', p.hp);
  bar(ctx, 28, 66, 272, 26, p.hunger / 100, p.hunger < 25 ? '#ff9800' : '#f5a623', 'HUNGER', p.hunger); ctx.textBaseline = 'alphabetic';
  panel(ctx, 490, 12, 300, 64); ctx.fillStyle = '#fff'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('DAY ' + g.day, 640, 40);
  ctx.font = 'bold 22px sans-serif'; ctx.fillText(clockLabel(g.dayT), 640, 66);
  drawSunMoon(ctx, g.dayT);
  panel(ctx, 966, 12, 300, 100); ctx.textAlign = 'left'; ctx.fillStyle = '#ffd54a'; ctx.font = 'bold 28px sans-serif'; ctx.fillText('SCORE  ' + playerScore(g), 984, 44);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('WOLVES SLAIN  ' + g.kills, 984, 74); ctx.fillText('BUILT  ' + g.built, 984, 100);
  drawInventory(g, ctx);
  ctx.fillStyle = 'rgba(12,26,16,0.72)'; ctx.fillRect(800, 668, 466, 38); ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('WASD move · CLICK gather/attack · F eat · B build · P pause', 810, 692);
  if (g.msgT > 0) { ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(12,26,16,0.8)'; const w = ctx.measureText(g.msg).width + 36; ctx.fillRect(640 - w / 2, 96, w, 38); ctx.fillStyle = '#ffe082'; ctx.fillText(g.msg, 640, 122); }
  if (p.hp < 30) { ctx.strokeStyle = 'rgba(255,40,40,' + (0.35 + 0.3 * Math.sin(g.time * 6)) + ')'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, 1270, 710); }
  if (isNight(g.dayT)) { ctx.fillStyle = '#ffd54a'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('NIGHT — wolves hunt! Stay by the fire.', 640, 150); } }
function drawSunMoon(ctx, dayT){ const night = daylight(dayT) < 0.5; ctx.fillStyle = night ? '#f5f3ce' : '#ffd54a'; ctx.beginPath(); ctx.arc(756, 42, 15, 0, 6.283); ctx.fill(); if (night) { ctx.fillStyle = '#c9c7a3'; ctx.beginPath(); ctx.arc(751, 39, 4, 0, 6.283); ctx.arc(760, 46, 3, 0, 6.283); ctx.fill(); } }
function drawInventory(g, ctx){ const slots = [['WOOD', g.player.inv.wood], ['STONE', g.player.inv.stone], ['BERRY', g.player.inv.berry], ['MEAT', g.player.inv.meat]]; const x0 = 640 - 2 * 92; const y0 = 720 - 104;
  ctx.textAlign = 'center'; for (let i = 0; i < 4; i++) { const x = x0 + i * 92; panel(ctx, x, y0, 84, 92); drawSlotIcon(ctx, slots[i][0], x + 42, y0 + 34); ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.fillText(slots[i][0], x + 42, y0 + 62); ctx.font = 'bold 26px sans-serif'; ctx.fillText(String(slots[i][1]), x + 42, y0 + 86); } }
function drawSlotIcon(ctx, kind, x, y){ if (kind === 'WOOD') { ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 14, y - 6, 28, 12); ctx.fillStyle = '#c98f4e'; ctx.beginPath(); ctx.arc(x + 14, y, 6, 0, 6.283); ctx.fill(); } else if (kind === 'STONE') { ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.ellipse(x, y, 15, 11, 0, 0, 6.283); ctx.fill(); } else if (kind === 'BERRY') { ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(x - 6, y + 2, 6, 0, 6.283); ctx.arc(x + 6, y - 2, 6, 0, 6.283); ctx.fill(); } else { ctx.fillStyle = '#ff8a65'; ctx.beginPath(); ctx.ellipse(x, y, 15, 9, 0.3, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x + 8, y - 8, 3, 8); } }
function wrapText(ctx, text, cx, y, maxW, lh){ const words = text.split(' '); let line = '', yy = y; for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, cx, yy); line = w; yy += lh; } else line = t; } ctx.fillText(line, cx, yy); }
export function drawBuildMenu(g, ctx){ ctx.fillStyle = 'rgba(5,10,8,0.6)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 340, 150, 600, 330); ctx.fillStyle = '#fff'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BUILD  (B to close)', 640, 200);
  const cards = [['1', 'campfire'], ['2', 'shelter']]; for (let i = 0; i < 2; i++) { const x = 370 + i * 290, def = BUILDINGS[cards[i][1]]; const afford = g.player.inv.wood >= def.wood && g.player.inv.stone >= def.stone; panel(ctx, x, 230, 260, 210);
    ctx.fillStyle = afford ? '#ffd54a' : '#ff8a80'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('[' + cards[i][0] + ']  ' + def.name, x + 130, 268); ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.fillText(def.wood + ' WOOD + ' + def.stone + ' STONE', x + 130, 302); ctx.font = '19px sans-serif'; wrapText(ctx, def.desc, x + 130, 332, 230, 24); } }
export function drawTitle(g, ctx){ const gr = ctx.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#1d4a2a'); gr.addColorStop(1, '#0c2416'); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#67ad4e'; for (let i = 0; i < 14; i++) { const tx = (i * 173) % 1280, ty = 120 + (i * 97) % 480; ctx.beginPath(); ctx.arc(tx, ty, 26, 0, 6.283); ctx.fill(); ctx.fillStyle = '#6b4423'; ctx.fillRect(tx - 4, ty + 10, 8, 22); ctx.fillStyle = '#67ad4e'; }
  ctx.fillStyle = '#ffd54a'; ctx.font = 'bold 92px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('EMBER ISLE', 640, 210);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px sans-serif'; ctx.fillText('Survive the wild — gather, build, outlast the night', 640, 262);
  ctx.font = '22px sans-serif'; ctx.fillStyle = '#ffe082'; ctx.fillText('WASD / Arrows — move      CLICK — gather wood, stone, berries / fight wolves', 640, 330); ctx.fillText('F — eat      B — build campfire & shelter      P — pause', 640, 366);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('Hunger drains. Wolves hunt at night. Fire keeps them back.', 640, 420);
  const pulse = 0.7 + 0.3 * Math.sin(g.time * 4); ctx.fillStyle = 'rgba(255,213,74,' + pulse + ')'; ctx.font = 'bold 34px sans-serif'; ctx.fillText('— CLICK TO START —', 640, 500);
  if (g.best > 0) { ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('Best run: ' + g.best + ' day' + (g.best > 1 ? 's' : ''), 640, 556); } }
export function drawPaused(g, ctx){ ctx.fillStyle = 'rgba(5,10,8,0.65)'; ctx.fillRect(0, 0, 1280, 720); ctx.fillStyle = '#fff'; ctx.font = 'bold 64px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('PAUSED', 640, 330); ctx.font = 'bold 26px sans-serif'; ctx.fillText('Press P or click to keep surviving', 640, 390); }
export function drawGameOver(g, ctx){ ctx.fillStyle = 'rgba(10,4,4,0.78)'; ctx.fillRect(0, 0, 1280, 720); ctx.fillStyle = '#ff5252'; ctx.font = 'bold 58px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('YOU DID NOT SURVIVE', 640, 260);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif'; ctx.fillText(g.overReason === 'starved' ? 'Hunger took you on day ' + g.day + '.' : 'The wolves took you on day ' + g.day + '.', 640, 320);
  ctx.fillStyle = '#ffd54a'; ctx.font = 'bold 30px sans-serif'; ctx.fillText('SCORE  ' + playerScore(g) + '     ·     DAYS  ' + g.day + '     ·     BUILT  ' + g.built + '     ·     WOLVES SLAIN  ' + g.kills, 640, 380);
  const pulse = 0.7 + 0.3 * Math.sin(g.time * 4); ctx.fillStyle = 'rgba(255,255,255,' + pulse + ')'; ctx.font = 'bold 30px sans-serif'; ctx.fillText('Press R or CLICK to try again', 640, 460); }
