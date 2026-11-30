// world.js — island generation, day/night clock, resource nodes.
export const WORLD_W = 2600, WORLD_H = 1900, DAY_LEN = 75;
export function mulberry32(seed){ let a = seed >>> 0; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function createWorld(seed){
  const rnd = mulberry32(seed);
  const w = { seed, trees: [], rocks: [], bushes: [], buildings: [], pond: { x: 1980, y: 470, rx: 230, ry: 150 }, patches: [] };
  for (let i = 0; i < 90; i++) w.patches.push({ x: 80 + rnd() * (WORLD_W - 160), y: 80 + rnd() * (WORLD_H - 160), r: 30 + rnd() * 90, c: rnd() < 0.5 ? 0 : 1 });
  const place = (list, n, minD) => { let tries = 0;
    while (list.length < n && tries++ < 900) { const x = 120 + rnd() * (WORLD_W - 240), y = 120 + rnd() * (WORLD_H - 240);
      if (inPond(w, x, y, 60)) continue; if (list.some(o => (o.x - x) ** 2 + (o.y - y) ** 2 < minD * minD)) continue; list.push({ x, y }); } };
  place(w.trees, 64, 90); place(w.rocks, 26, 110); place(w.bushes, 22, 110);
  w.trees.forEach(t => { t.wood = 3; t.sway = rnd() * 6.28; });
  w.rocks.forEach(r => { r.stone = 3; r.s = 0.8 + rnd() * 0.5; });
  w.bushes.forEach(b => { b.berries = 3; });
  return w;
}
export function inPond(w, x, y, pad){ const dx = (x - w.pond.x) / (w.pond.rx + (pad || 0)), dy = (y - w.pond.y) / (w.pond.ry + (pad || 0)); return dx * dx + dy * dy < 1; }
export function nearestNode(w, x, y, maxD){ let best = null, bd = maxD * maxD;
  const scan = (list, kind) => { for (const o of list) { const amt = kind === 'tree' ? o.wood : kind === 'rock' ? o.stone : o.berries;
    if (amt <= 0) continue; const d = (o.x - x) ** 2 + (o.y - y) ** 2; if (d < bd) { bd = d; best = { kind, node: o }; } } };
  scan(w.trees, 'tree'); scan(w.rocks, 'rock'); scan(w.bushes, 'bush'); return best; }
export function sproutAtDawn(w, rnd){ w.bushes.forEach(b => { b.berries = 3; });
  const add = (list, n, amt, key) => { for (let i = 0; i < n; i++) { const x = 120 + rnd() * (WORLD_W - 240), y = 120 + rnd() * (WORLD_H - 240);
    if (inPond(w, x, y, 60)) continue; const o = { x, y }; o[key] = amt; if (key === 'wood') o.sway = rnd() * 6.28; if (key === 'stone') o.s = 0.8 + rnd() * 0.5; list.push(o); } };
  add(w.trees, 3, 3, 'wood'); add(w.rocks, 1, 3, 'stone'); }
export function daylight(dayT){ if (dayT < 0.55) return 1; if (dayT < 0.65) return 1 - (dayT - 0.55) / 0.1; if (dayT < 0.92) return 0; return (dayT - 0.92) / 0.08; }
export function isNight(dayT){ return daylight(dayT) < 0.35; }
export function clockLabel(dayT){ const mins = Math.floor((360 + dayT * 1440) % 1440); return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); }
