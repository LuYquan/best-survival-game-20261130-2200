// player.js — movement, gathering, eating, building, health and hunger.
import { nearestNode, inPond, WORLD_W, WORLD_H } from './world.js';
import { axis } from './input.js';
export const BUILDINGS = {
  campfire: { name: 'Campfire', wood: 5, stone: 3, desc: 'Light + warmth. Wolves keep away. Heals you nearby.' },
  shelter: { name: 'Shelter', wood: 8, stone: 4, desc: 'A roof of branches. Heals you faster. Worth 2 score.' } };
export function createPlayer(x, y){ return { x, y, r: 16, hp: 100, hunger: 100, inv: { wood: 0, stone: 0, berry: 0, meat: 0 }, facing: 1, swing: 0, swingT: 0, hurtT: 0, moving: false }; }
export function updatePlayer(g, dt){ const p = g.player, a = axis(g.input); p.moving = !!(a.x || a.y); const sp = 205;
  p.x += a.x * sp * dt; p.y += a.y * sp * dt; if (a.x) p.facing = a.x > 0 ? 1 : -1;
  p.x = Math.max(40, Math.min(WORLD_W - 40, p.x)); p.y = Math.max(40, Math.min(WORLD_H - 40, p.y));
  if (inPond(g.world, p.x, p.y, -10)) { p.x -= a.x * sp * dt * 0.9; p.y -= a.y * sp * dt * 0.9; }
  const solids = []; for (const t of g.world.trees) solids.push({ x: t.x, y: t.y, r: 14 }); for (const r of g.world.rocks) solids.push({ x: r.x, y: r.y, r: 16 * r.s }); for (const b of g.world.buildings) solids.push({ x: b.x, y: b.y, r: b.type === 'shelter' ? 34 : 20 });
  for (const s of solids) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy), min = s.r + p.r - 2; if (d > 0.01 && d < min) { p.x = s.x + dx / d * min; p.y = s.y + dy / d * min; } }
  if (p.swingT > 0) p.swingT -= dt; if (p.hurtT > 0) p.hurtT -= dt;
  p.hunger = Math.max(0, p.hunger - dt * 0.45);
  if (p.hunger <= 0) p.hp -= dt * 2.2;
  let regen = 0; for (const b of g.world.buildings) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (b.type === 'campfire' && d < 170) regen = Math.max(regen, 1.6); if (b.type === 'shelter' && d < 130) regen = Math.max(regen, 2.4); }
  if (regen && p.hp > 0) p.hp = Math.min(100, p.hp + regen * dt);
  if (p.hp <= 0) { p.hp = 0; g.state = 'over'; g.overReason = p.hunger <= 0 ? 'starved' : 'slain'; } }
export function gatherNearest(g){ const p = g.player; const hit = nearestNode(g.world, p.x, p.y, 130); if (!hit) return false;
  p.swing = 1; p.swingT = 0.28; const n = hit.node;
  if (hit.kind === 'tree') { n.wood--; p.inv.wood++; g.floats.push({ x: n.x, y: n.y - 30, txt: '+1 WOOD', c: '#ffcf8a', t: 0 }); g.sfx.chop(); if (n.wood <= 0) g.world.trees.splice(g.world.trees.indexOf(n), 1); }
  else if (hit.kind === 'rock') { n.stone--; p.inv.stone++; g.floats.push({ x: n.x, y: n.y - 30, txt: '+1 STONE', c: '#cfd6dd', t: 0 }); g.sfx.chop(); if (n.stone <= 0) g.world.rocks.splice(g.world.rocks.indexOf(n), 1); }
  else { n.berries--; p.inv.berry++; g.floats.push({ x: n.x, y: n.y - 30, txt: '+1 BERRY', c: '#ff6b81', t: 0 }); g.sfx.pickup(); }
  g.gathered++; return true; }
export function eatFood(g){ const p = g.player;
  if (p.inv.meat > 0) { p.inv.meat--; p.hunger = Math.min(100, p.hunger + 35); p.hp = Math.min(100, p.hp + 6); g.msg = 'Ate cooked meat  +35 hunger'; g.msgT = 2.5; g.sfx.eat(); return true; }
  if (p.inv.berry > 0) { p.inv.berry--; p.hunger = Math.min(100, p.hunger + 18); g.msg = 'Ate berries  +18 hunger'; g.msgT = 2.5; g.sfx.eat(); return true; }
  g.msg = 'No food! Gather berries from bushes.'; g.msgT = 2.5; return false; }
export function tryBuild(g, type){ const def = BUILDINGS[type]; const p = g.player; if (!def) return false;
  if (p.inv.wood < def.wood || p.inv.stone < def.stone) { g.msg = 'Need ' + def.wood + ' wood + ' + def.stone + ' stone for ' + def.name; g.msgT = 2.5; return false; }
  const bx = p.x + p.facing * 56, by = p.y + 34;
  if (inPond(g.world, bx, by, 30)) { g.msg = 'Too wet here — build on dry ground.'; g.msgT = 2.5; return false; }
  p.inv.wood -= def.wood; p.inv.stone -= def.stone; g.world.buildings.push({ type, x: bx, y: by, t: 0 }); g.built++;
  g.msg = 'Built a ' + def.name + '!  (+2 score)'; g.msgT = 3; g.sfx.build(); return true; }
export function playerScore(g){ return Math.max(0, g.day - 1) + g.built * 2 + g.kills; }
