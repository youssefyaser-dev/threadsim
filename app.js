import { createWorld, cloth, rope, nearestPoint, cut, step } from './src/verlet.js';

const $ = (id) => document.getElementById(id), cv = $('cv'), ctx = cv.getContext('2d');
let w, mode = 'cloth', held = -1, last = null;
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

function build() {
  w = createWorld({ gravity: +$('g').value, iterations: +$('it').value, width: 800, height: 500 });
  if (mode === 'cloth') cloth(w, 220, 40, 22, 14, 16, 3);
  else for (let i = 0; i < 5; i++) { const x = 140 + i * 130; rope(w, x, 30, x + 60, 30, 18).forEach((id, k) => { if (k) { /* free */ } }); }
  if (mode === 'rope') w.sticks.forEach((s) => { s.length = 14; });
  for (let i = 0; i < 40; i++) step(w);
}
function draw() {
  ctx.clearRect(0, 0, 800, 500);
  ctx.strokeStyle = css('--stick'); ctx.lineWidth = 1.4; ctx.beginPath();
  for (const s of w.sticks) if (!s.broken) { const A = w.points[s.a], B = w.points[s.b]; ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); }
  ctx.stroke(); ctx.fillStyle = css('--pt');
  for (const p of w.points) if (p.pinned) { ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, 7); ctx.fill(); }
}
function loop() { step(w); if (held >= 0 && last) { const p = w.points[held]; p.x = last[0]; p.y = last[1]; } draw(); requestAnimationFrame(loop); }
const pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 800, ((e.clientY - r.top) / r.height) * 500]; };
cv.onpointerdown = (e) => { last = pos(e); cv.setPointerCapture(e.pointerId); if (e.shiftKey) { held = -2; } else held = nearestPoint(w, last[0], last[1], 40); };
cv.onpointermove = (e) => { if (held === -1 || !last) return; const p = pos(e); if (held === -2) cut(w, last[0], last[1], p[0], p[1]); last = p; };
cv.onpointerup = () => { held = -1; last = null; };
const setMode = (m) => { mode = m; $('mk-cloth').classList.toggle('on', m === 'cloth'); $('mk-rope').classList.toggle('on', m === 'rope'); build(); };
$('mk-cloth').onclick = () => setMode('cloth'); $('mk-rope').onclick = () => setMode('rope'); $('reset').onclick = build;
$('g').oninput = () => { w.gravity = +$('g').value; }; $('it').oninput = () => { w.iterations = +$('it').value; };
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; };
build(); loop(); window.__ready = true;
window.__cutDemo = () => { cut(w, 388, 90, 388, 220); };
