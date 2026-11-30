// sfx.js — tiny WebAudio bleeps, no audio assets.
export function createSfx(){ let ctx = null;
  const ac = () => { try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch (e) { return null; } };
  function tone(f0, f1, dur, type, vol){ const c = ac(); if (!c) return; try { const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, c.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), c.currentTime + dur); g.gain.setValueAtTime(vol || 0.12, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur); } catch (e) {} }
  return { chop(){ tone(180, 90, 0.09, 'triangle', 0.15); }, pickup(){ tone(520, 780, 0.1, 'sine', 0.12); }, eat(){ tone(300, 520, 0.12, 'sine', 0.12); }, hurt(){ tone(220, 60, 0.25, 'sawtooth', 0.14); }, build(){ tone(140, 320, 0.18, 'triangle', 0.15); }, wolf(){ tone(600, 240, 0.5, 'sawtooth', 0.05); }, die(){ tone(320, 50, 0.6, 'sawtooth', 0.14); } };
}
