// input.js — keyboard and mouse input, canvas-relative.
export function createInput(canvas){
  const inp = { keys: new Set(), pressed: new Set(), mx: 0, my: 0, clicked: false, clickX: 0, clickY: 0, anyKey: false };
  const norm = k => k.length === 1 ? k.toLowerCase() : k;
  window.addEventListener('keydown', e => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault(); inp.keys.add(norm(e.key)); if (!e.repeat) inp.pressed.add(norm(e.key)); inp.anyKey = true; });
  window.addEventListener('keyup', e => { inp.keys.delete(norm(e.key)); });
  const mv = e => { const r = canvas.getBoundingClientRect(); inp.mx = (e.clientX - r.left) * (canvas.width / r.width); inp.my = (e.clientY - r.top) * (canvas.height / r.height); };
  canvas.addEventListener('mousemove', mv);
  canvas.addEventListener('mousedown', e => { mv(e); inp.clicked = true; inp.clickX = inp.mx; inp.clickY = inp.my; });
  return inp;
}
export function axis(inp){ let x = 0, y = 0; if (inp.keys.has('a') || inp.keys.has('ArrowLeft')) x -= 1; if (inp.keys.has('d') || inp.keys.has('ArrowRight')) x += 1; if (inp.keys.has('w') || inp.keys.has('ArrowUp')) y -= 1; if (inp.keys.has('s') || inp.keys.has('ArrowDown')) y += 1; if (x && y) { x *= 0.7071; y *= 0.7071; } return { x, y }; }
export function pressed(inp, ...names){ for (const n of names) if (inp.keys.has(n)) return true; return false; }
