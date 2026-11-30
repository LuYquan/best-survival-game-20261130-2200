// render.js — draws the island, creatures, firelight and weather on canvas.
import { daylight, inPond, WORLD_W, WORLD_H } from './world.js';
const lightCanvas = document.createElement('canvas'); lightCanvas.width = 1280; lightCanvas.height = 720;
const lctx = lightCanvas.getContext('2d');
function clampCam(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }
export function drawGame(g, ctx){ const p = g.player; const sx = g.shake > 0 ? (Math.random() - 0.5) * g.shake : 0, sy = g.shake > 0 ? (Math.random() - 0.5) * g.shake : 0;
  const camX = clampCam(p.x - 640, 0, WORLD_W - 1280), camY = clampCam(p.y - 360, 0, WORLD_H - 720); g.camX = camX; g.camY = camY;
  ctx.save(); ctx.translate(-camX + sx, -camY + sy);
  drawWaterAndIsland(g, ctx); drawPond(g, ctx); drawGroundDetails(g, ctx); drawWorldObjects(g, ctx);
  drawPlayer(g, ctx, p); for (const w of g.wolves) drawWolf(g, ctx, w);
  drawParticles(g, ctx); drawFloats(g, ctx); ctx.restore(); drawLighting(g, ctx, camX, camY); }
function roundRectPath(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawWaterAndIsland(g, ctx){ ctx.fillStyle = '#2e6d8c'; ctx.fillRect(g.camX - 20, g.camY - 20, 1320, 760);
  ctx.fillStyle = '#3a7d9e'; for (let i = 0; i < 8; i++) { const wy = g.camY + ((i * 173 + 40 + g.time * 12) % 760); ctx.fillRect(g.camX - 20, wy, 1320, 3); }
  ctx.fillStyle = '#e0c98f'; roundRectPath(ctx, 0, 0, WORLD_W, WORLD_H, 90); ctx.fill();
  ctx.fillStyle = '#67ad4e'; roundRectPath(ctx, 55, 55, WORLD_W - 110, WORLD_H - 110, 70); ctx.fill(); }
function drawPond(g, ctx){ const pd = g.world.pond; ctx.fillStyle = '#4aa3c7'; ctx.beginPath(); ctx.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#6fc0dd'; ctx.beginPath(); ctx.ellipse(pd.x - 30, pd.y - 20, pd.rx * 0.6, pd.ry * 0.5, 0, 0, 6.283); ctx.fill(); }
function drawGroundDetails(g, ctx){ for (const pt of g.world.patches) { ctx.fillStyle = pt.c ? 'rgba(90,160,70,0.5)' : 'rgba(120,190,90,0.45)'; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 6.283); ctx.fill(); } }
function drawWorldObjects(g, ctx){ const items = [];
  for (const t of g.world.trees) items.push({ y: t.y, f: () => drawTree(g, ctx, t) }); for (const r of g.world.rocks) items.push({ y: r.y, f: () => drawRock(ctx, r) }); for (const b of g.world.bushes) items.push({ y: b.y, f: () => drawBush(ctx, b) });
  for (const b of g.world.buildings) items.push({ y: b.y, f: () => drawBuilding(g, ctx, b) }); items.sort((a, b) => a.y - b.y); for (const it of items) it.f(); }
function drawTree(g, ctx, t){ const sway = Math.sin(g.time * 1.2 + t.sway) * 2; ctx.fillStyle = '#6b4423'; ctx.fillRect(t.x - 5, t.y - 6, 10, 26);
  ctx.fillStyle = '#2e7d32'; ctx.beginPath(); ctx.arc(t.x + sway, t.y - 26, 26, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#43a047'; ctx.beginPath(); ctx.arc(t.x + sway - 10, t.y - 38, 20, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(t.x + sway + 11, t.y - 36, 18, 0, 6.283); ctx.fill();
  if (t.wood < 3) { ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t.wood + '/3', t.x, t.y - 52); } }
function drawRock(ctx, r){ ctx.fillStyle = '#8d99a5'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 22 * r.s, 16 * r.s, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#aeb8c2'; ctx.beginPath(); ctx.ellipse(r.x - 5 * r.s, r.y - 5 * r.s, 12 * r.s, 8 * r.s, 0, 0, 6.283); ctx.fill(); }
function drawBush(ctx, b){ ctx.fillStyle = '#2f6b2f'; ctx.beginPath(); ctx.arc(b.x, b.y, 20, 0, 6.283); ctx.fill(); ctx.fillStyle = '#3f8f3f'; ctx.beginPath(); ctx.arc(b.x - 9, b.y - 6, 13, 0, 6.283); ctx.arc(b.x + 10, b.y - 4, 12, 0, 6.283); ctx.fill();
  for (let i = 0; i < b.berries; i++) { ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(b.x - 10 + i * 10, b.y + 2 - (i % 2) * 6, 4.5, 0, 6.283); ctx.fill(); } }
function drawBuilding(g, ctx, b){ if (b.type === 'campfire') drawCampfire(g, ctx, b); else drawShelter(ctx, b); }
function drawCampfire(g, ctx, b){ b.t = (b.t || 0) + 0.016; const fl = 1 + Math.sin(b.t * 9) * 0.15 + Math.sin(b.t * 23) * 0.08;
  ctx.fillStyle = '#7d8a94'; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * 22, b.y + Math.sin(a) * 12, 6, 0, 6.283); ctx.fill(); }
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(b.x - 14, b.y + 6); ctx.lineTo(b.x + 14, b.y - 4); ctx.moveTo(b.x + 14, b.y + 6); ctx.lineTo(b.x - 14, b.y - 4); ctx.stroke();
  ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(b.x, b.y - 34 * fl); ctx.lineTo(b.x - 12, b.y + 2); ctx.lineTo(b.x + 12, b.y + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd54a'; ctx.beginPath(); ctx.moveTo(b.x, b.y - 22 * fl); ctx.lineTo(b.x - 7, b.y + 2); ctx.lineTo(b.x + 7, b.y + 2); ctx.closePath(); ctx.fill(); }
function drawShelter(ctx, b){ ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.moveTo(b.x - 40, b.y + 18); ctx.lineTo(b.x, b.y - 34); ctx.lineTo(b.x + 40, b.y + 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a9743f'; ctx.beginPath(); ctx.moveTo(b.x - 26, b.y + 18); ctx.lineTo(b.x, b.y - 20); ctx.lineTo(b.x + 26, b.y + 18); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5d3a1a'; ctx.fillRect(b.x - 4, b.y - 2, 8, 20); }
function drawPlayer(g, ctx, p){ ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 16, 16, 6, 0, 0, 6.283); ctx.fill();
  const bob = p.moving ? Math.sin(g.time * 10) * 2 : 0; const hurt = p.hurtT > 0 ? '#ff8a80' : '#2f9e8f';
  ctx.fillStyle = hurt; ctx.beginPath(); ctx.arc(p.x, p.y + bob * 0.3, 15, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#f2c89b'; ctx.beginPath(); ctx.arc(p.x, p.y - 16 + bob * 0.3, 11, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#5d3a1a'; ctx.beginPath(); ctx.arc(p.x, p.y - 20 + bob * 0.3, 11, 3.4, 6.0); ctx.fill();
  ctx.fillStyle = '#ffd54a'; ctx.beginPath(); ctx.arc(p.x + p.facing * 5, p.y - 18 + bob * 0.3, 2, 0, 6.283); ctx.fill();
  if (p.swingT > 0) { const a = -0.9 + (0.28 - p.swingT) / 0.28 * 1.8; ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p.x + p.facing * 12, p.y); ctx.lineTo(p.x + p.facing * 12 + Math.cos(a) * 26, p.y + Math.sin(a) * 26); ctx.stroke(); ctx.fillStyle = '#b0bec5'; ctx.beginPath(); ctx.arc(p.x + p.facing * 12 + Math.cos(a) * 30, p.y + Math.sin(a) * 30, 6, 0, 6.283); ctx.fill(); } }
function drawWolf(g, ctx, w){ ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(w.x, w.y + 12, 20, 6, 0, 0, 6.283); ctx.fill();
  const dir = w.x < g.player.x ? 1 : -1; ctx.fillStyle = '#6e7b8a'; ctx.beginPath(); ctx.ellipse(w.x, w.y, 22, 12, 0, 0, 6.283); ctx.fill();
  ctx.beginPath(); ctx.arc(w.x + dir * 20, w.y - 8, 10, 0, 6.283); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w.x + dir * 14, w.y - 16); ctx.lineTo(w.x + dir * 17, w.y - 26); ctx.lineTo(w.x + dir * 21, w.y - 15); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6e7b8a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w.x - dir * 20, w.y - 2); ctx.lineTo(w.x - dir * 32, w.y - 10); ctx.stroke();
  ctx.fillStyle = '#ff3d00'; ctx.beginPath(); ctx.arc(w.x + dir * 24, w.y - 10, 2.2, 0, 6.283); ctx.fill();
  if (w.hp < 60) { ctx.fillStyle = '#c62828'; ctx.fillRect(w.x - 18, w.y - 30, 36, 5); ctx.fillStyle = '#ef5350'; ctx.fillRect(w.x - 18, w.y - 30, 36 * w.hp / 60, 5); } }
function drawParticles(g, ctx){ for (const pt of g.particles) { if (pt.kind === 'leaf') { ctx.fillStyle = 'rgba(255,213,74,0.85)'; ctx.fillRect(pt.x, pt.y, 5, 3); }
    else if (pt.kind === 'fly') { ctx.fillStyle = 'rgba(255,241,118,' + (0.5 + 0.5 * Math.sin(g.time * 3 + pt.t)) + ')'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.5, 0, 6.283); ctx.fill(); }
    else if (pt.kind === 'ember') { ctx.fillStyle = 'rgba(255,122,26,0.9)'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 2, 0, 6.283); ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(174,194,224,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x - 3, pt.y + 12); ctx.stroke(); } } }
function drawFloats(g, ctx){ ctx.textAlign = 'center'; ctx.font = 'bold 19px sans-serif'; for (const f of g.floats) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.1); ctx.fillStyle = f.c; ctx.fillText(f.txt, f.x, f.y - f.t * 34); } ctx.globalAlpha = 1; }
function drawLighting(g, ctx, camX, camY){ const dl = daylight(g.dayT); const dark = (1 - dl) * 0.85; if (dark <= 0.02) return;
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, 1280, 720); lctx.fillStyle = 'rgba(5,8,26,' + dark + ')'; lctx.fillRect(0, 0, 1280, 720);
  lctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => { const gr = lctx.createRadialGradient(x, y, 8, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); lctx.fillStyle = gr; lctx.beginPath(); lctx.arc(x, y, r, 0, 6.283); lctx.fill(); };
  hole(g.player.x - camX, g.player.y - camY, 170);
  for (const b of g.world.buildings) if (b.type === 'campfire') hole(b.x - camX, b.y - camY, 250 + Math.sin(g.time * 9) * 14);
  ctx.drawImage(lightCanvas, 0, 0);
  if (dark > 0.1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const b of g.world.buildings) if (b.type === 'campfire') { const gr = ctx.createRadialGradient(b.x - camX, b.y - camY, 6, b.x - camX, b.y - camY, 120); gr.addColorStop(0, 'rgba(255,150,40,0.20)'); gr.addColorStop(1, 'rgba(255,150,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(b.x - camX, b.y - camY, 120, 0, 6.283); ctx.fill(); } ctx.restore(); } }
