// wolves.js — night wolves: spawn, stalk, bite, flee from fire and dawn.
export function spawnWolves(g){ const n = Math.min(2 + g.day, 6); let tries = 0;
  while (g.wolves.length < n && tries++ < 20) { const a = Math.random() * 6.283; const d = 520 + Math.random() * 260; const x = g.player.x + Math.cos(a) * d, y = g.player.y + Math.sin(a) * d;
    if (x < 60 || y < 60 || x > 2540 || y > 1840) continue; g.wolves.push({ x, y, hp: 60, spd: 95 + Math.random() * 30 + g.day * 4, bite: 0 }); } }
export function updateWolves(g, dt){ const p = g.player;
  for (const w of g.wolves) { if (w.bite > 0) w.bite -= dt; const dx = p.x - w.x, dy = p.y - w.y, d = Math.hypot(dx, dy) || 1; let sp = w.spd;
    let nearFire = false; for (const b of g.world.buildings) { if (b.type === 'campfire' && Math.hypot(b.x - w.x, b.y - w.y) < 190) { nearFire = true; break; } }
    if (nearFire && d > 130) sp *= 0.35; if (d > 520) sp *= 1.6;
    w.x += dx / d * sp * dt; w.y += dy / d * sp * dt;
    if (d < 40 && w.bite <= 0) { w.bite = 1.25; p.hp -= 8; p.hurtT = 0.5; g.shake = 7; g.sfx.hurt(); g.floats.push({ x: p.x, y: p.y - 34, txt: '-8 HP', c: '#ff5252', t: 0 }); if (p.hp <= 0) { p.hp = 0; g.state = 'over'; g.overReason = 'slain'; } } }
  g.wolves = g.wolves.filter(w => w.hp > 0);
}
export function attackWolves(g){ const p = g.player; let hitAny = false;
  for (const w of g.wolves) { const d = Math.hypot(w.x - p.x, w.y - p.y); if (d < 95) { w.hp -= 34; w.x += (w.x - p.x) / (d || 1) * 26; w.y += (w.y - p.y) / (d || 1) * 26; hitAny = true; g.floats.push({ x: w.x, y: w.y - 26, txt: 'HIT!', c: '#ffd54a', t: 0 });
    if (w.hp <= 0) { g.kills++; p.inv.meat += 2; g.floats.push({ x: w.x, y: w.y - 44, txt: '+2 MEAT', c: '#ff8a65', t: 0 }); g.sfx.die(); } } }
  if (hitAny) { p.swing = 1; p.swingT = 0.28; g.sfx.chop(); } return hitAny; }
export function clearWolvesAtDawn(g){ g.wolves.length = 0; }
