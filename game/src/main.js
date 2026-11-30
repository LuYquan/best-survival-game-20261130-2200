// main.js — boot, game loop, state machine, screenshot staging.
import { createWorld, WORLD_W, WORLD_H, DAY_LEN, daylight, isNight, sproutAtDawn } from './world.js';
import { createInput } from './input.js';
import { createSfx } from './sfx.js';
import { createPlayer, updatePlayer, gatherNearest, eatFood, tryBuild, playerScore } from './player.js';
import { spawnWolves, updateWolves, attackWolves, clearWolvesAtDawn } from './wolves.js';
import { drawGame } from './render.js';
import { drawHUD, drawTitle, drawPaused, drawGameOver, drawBuildMenu } from './ui.js';
const canvas = document.getElementById('game'); const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search); const SEED = parseInt(params.get('seed') || '', 10) || ((Math.random() * 1e9) | 0);
const g = { state: 'title', time: 0, day: 1, dayT: 0.12, world: null, player: null, wolves: [], particles: [], floats: [], msg: '', msgT: 0, kills: 0, built: 0, gathered: 0, shake: 0, rain: false, overReason: '', best: 0, buildMenu: false, camX: 0, camY: 0, spawnT: 0, _prev: new Set() };
g.world = createWorld(SEED); g.player = createPlayer(1300, 950); g.input = createInput(canvas); g.sfx = createSfx(); window.__game = g;
function resetRun(){ g.world = createWorld((Math.random() * 1e9) | 0); g.player = createPlayer(1300, 950); g.wolves = []; g.particles = []; g.floats = []; g.day = 1; g.dayT = 0.12; g.kills = 0; g.built = 0; g.gathered = 0; g.rain = false; g.buildMenu = false; g.msg = 'Gather wood and stone before dark!'; g.msgT = 4; g.state = 'playing'; }
function edgeKey(name){ if (g.input.pressed.has(name)) { g.input.pressed.delete(name); return true; } return false; }
function stageShot(name){ g.state = 'playing'; g.buildMenu = false; const p = g.player;
  if (name === 'cover') { g.day = 2; g.dayT = 0.25; g.built = 2; p.inv.wood = 12; p.inv.stone = 8; p.inv.berry = 6; p.inv.meat = 2; g.world.buildings.push({ type: 'campfire', x: p.x + 95, y: p.y + 70, t: 0 }); g.world.buildings.push({ type: 'shelter', x: p.x - 170, y: p.y + 95, t: 0 }); g.wolves.push({ x: p.x + 330, y: p.y - 130, hp: 60, spd: 100, bite: 0 }); g.msg = 'Day 2 — camp built, wolves near!'; g.msgT = 99; }
  else if (name === 'night') { g.day = 2; g.dayT = 0.78; g.built = 2; p.inv.wood = 9; p.inv.stone = 5; p.inv.berry = 4; p.inv.meat = 1; g.world.buildings.push({ type: 'campfire', x: p.x + 80, y: p.y + 60, t: 0 }); g.world.buildings.push({ type: 'shelter', x: p.x - 160, y: p.y + 80, t: 0 }); g.wolves.push({ x: p.x + 180, y: p.y - 120, hp: 60, spd: 100, bite: 0 }); g.wolves.push({ x: p.x - 220, y: p.y - 60, hp: 60, spd: 105, bite: 0 }); g.wolves.push({ x: p.x + 260, y: p.y + 140, hp: 45, spd: 110, bite: 0 }); g.msg = 'Wolves circle the firelight — axe ready!'; g.msgT = 99; }
  else if (name === 'gather') { g.day = 1; g.dayT = 0.3; const t = g.world.trees.find(t => t.x > 900 && t.x < 1700 && t.y > 600 && t.y < 1300) || g.world.trees[0]; p.x = t.x + 55; p.y = t.y + 45; p.inv.wood = 4; p.inv.stone = 2; p.inv.berry = 3; p.swingT = 0.28; g.floats.push({ x: t.x, y: t.y - 30, txt: '+1 WOOD', c: '#ffcf8a', t: 0 }); g.msg = 'Click a tree to gather wood!'; g.msgT = 99; }
  else if (name === 'low') { g.day = 3; g.dayT = 0.58; p.hp = 18; p.hunger = 12; p.inv.wood = 1; p.inv.stone = 0; p.inv.berry = 0; p.inv.meat = 0; g.wolves.push({ x: p.x + 320, y: p.y - 140, hp: 60, spd: 110, bite: 0 }); g.msg = 'HUNGER LOW — eat berries (F) or starve!'; g.msgT = 99; } }
function spawnAmbient(dt){ const p = g.player; const dl = daylight(g.dayT);
  if (dl > 0.6 && Math.random() < dt * 2) g.particles.push({ kind: 'leaf', x: p.x - 640 + Math.random() * 1280, y: p.y - 360, vx: 20 + Math.random() * 30, vy: 40 + Math.random() * 30, t: Math.random() * 6, life: 6 });
  if (dl < 0.3 && Math.random() < dt * 3) g.particles.push({ kind: 'fly', x: p.x + (Math.random() - 0.5) * 900, y: p.y + (Math.random() - 0.5) * 600, vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 24, t: Math.random() * 6, life: 8 });
  if (g.rain && Math.random() < dt * 30) g.particles.push({ kind: 'rain', x: p.x - 640 + Math.random() * 1280, y: p.y - 360, vx: -30, vy: 500, t: 0, life: 1.4 });
  for (const b of g.world.buildings) if (b.type === 'campfire' && Math.random() < dt * 8) g.particles.push({ kind: 'ember', x: b.x + (Math.random() - 0.5) * 16, y: b.y - 10, vx: (Math.random() - 0.5) * 10, vy: -34 - Math.random() * 20, t: 0, life: 1.2 }); }
function updateParticles(dt){ for (const pt of g.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.t += dt; pt.life -= dt; } g.particles = g.particles.filter(pt => pt.life > 0);
  for (const f of g.floats) f.t += dt; g.floats = g.floats.filter(f => f.t < 1.1); }
function update(dt){ g.time += dt; if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 22); if (g.msgT > 0) g.msgT -= dt; handleClick();
  if (g.state === 'over' && edgeKey('r')) { resetRun(); return; }
  if (g.state === 'paused' && (edgeKey('p') || edgeKey('escape'))) { g.state = 'playing'; return; }
  if (g.state === 'title' || g.state === 'over' || g.state === 'paused') { updateParticles(dt); return; }
  g.dayT += dt / DAY_LEN;
  if (g.dayT >= 1) { g.dayT -= 1; g.day++; sproutAtDawn(g.world, Math.random); clearWolvesAtDawn(g); g.rain = Math.random() < 0.3; g.msg = 'Day ' + g.day + ' — the island wakes. Bushes regrew!'; g.msgT = 4; if (g.day - 1 > g.best) g.best = g.day - 1; }
  if (isNight(g.dayT)) { g.spawnT -= dt; if (g.spawnT <= 0) { g.spawnT = 6; spawnWolves(g); if (g.wolves.length > 0 && Math.random() < 0.5) g.sfx.wolf(); } }
  updatePlayer(g, dt); if (g.state !== 'playing') { if (g.day - 1 > g.best) g.best = g.day - 1; return; }
  updateWolves(g, dt); if (g.state !== 'playing') { if (g.day - 1 > g.best) g.best = g.day - 1; return; }
  spawnAmbient(dt); updateParticles(dt);
  if (edgeKey('f')) eatFood(g);
  if (edgeKey('b')) g.buildMenu = !g.buildMenu;
  if (g.buildMenu) { if (edgeKey('1')) tryBuild(g, 'campfire'); if (edgeKey('2')) tryBuild(g, 'shelter'); if (edgeKey('escape')) g.buildMenu = false; }
  if (edgeKey('p') || edgeKey('escape')) { if (g.buildMenu) g.buildMenu = false; else g.state = 'paused'; } }
function handleClick(){ if (!g.input.clicked) return; g.input.clicked = false;
  if (g.state === 'title') { g.state = 'playing'; g.msg = 'Gather wood and stone before dark!'; g.msgT = 4; return; }
  if (g.state === 'over') { resetRun(); return; }
  if (g.state === 'paused') { g.state = 'playing'; return; }
  if (g.buildMenu) { const cx = g.input.clickX, cy = g.input.clickY; if (cy > 230 && cy < 440) { if (cx > 370 && cx < 630) tryBuild(g, 'campfire'); else if (cx > 660 && cx < 920) tryBuild(g, 'shelter'); } return; }
  if (!attackWolves(g)) gatherNearest(g); }
function draw(){ if (g.state === 'title') { drawGame(g, ctx); drawTitle(g, ctx); } else if (g.state === 'over') { drawGame(g, ctx); drawHUD(g, ctx); drawGameOver(g, ctx); } else { drawGame(g, ctx); drawHUD(g, ctx); if (g.buildMenu) drawBuildMenu(g, ctx); if (g.state === 'paused') drawPaused(g, ctx); } }
let last = 0; function loop(ts){ const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; update(dt); draw(); requestAnimationFrame(loop); }
if (params.get('shot')) stageShot(params.get('shot'));
requestAnimationFrame(loop);
