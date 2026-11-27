// Verlet integration with distance constraints: ropes, cloth and anything made of points and sticks.
export function createWorld({ gravity = 900, damping = 0.995, iterations = 8, width = 800, height = 500 } = {}) {
  return { gravity, damping, iterations, width, height, points: [], sticks: [] };
}

export function addPoint(w, x, y, pinned = false) {
  w.points.push({ x, y, px: x, py: y, pinned });
  return w.points.length - 1;
}

export function addStick(w, a, b, length) {
  const A = w.points[a], B = w.points[b];
  w.sticks.push({ a, b, length: length ?? Math.hypot(A.x - B.x, A.y - B.y), broken: false });
  return w.sticks.length - 1;
}

export function step(w, dt = 1 / 60) {
  for (const p of w.points) {
    if (p.pinned) continue;
    const vx = (p.x - p.px) * w.damping, vy = (p.y - p.py) * w.damping;
    p.px = p.x; p.py = p.y;
    p.x += vx; p.y += vy + w.gravity * dt * dt;
  }
  for (let i = 0; i < w.iterations; i++) {
    for (const s of w.sticks) {
      if (s.broken) continue;
      const A = w.points[s.a], B = w.points[s.b];
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-9, diff = (d - s.length) / d;
      const wa = A.pinned ? 0 : 1, wb = B.pinned ? 0 : 1, tot = wa + wb;
      if (!tot) continue;
      A.x += dx * diff * (wa / tot); A.y += dy * diff * (wa / tot);
      B.x -= dx * diff * (wb / tot); B.y -= dy * diff * (wb / tot);
    }
    for (const p of w.points) {
      if (p.pinned) continue;
      if (p.y > w.height) { p.y = w.height; p.px = p.x; }
      if (p.x < 0) p.x = 0; else if (p.x > w.width) p.x = w.width;
    }
  }
}

export function rope(w, x0, y0, x1, y1, segments) {
  const ids = [];
  for (let i = 0; i <= segments; i++) ids.push(addPoint(w, x0 + ((x1 - x0) * i) / segments, y0 + ((y1 - y0) * i) / segments, i === 0));
  for (let i = 0; i < segments; i++) addStick(w, ids[i], ids[i + 1]);
  return ids;
}

export function cloth(w, x, y, cols, rows, spacing, pinEvery = 3) {
  const id = (c, r) => r * cols + c, base = w.points.length;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) addPoint(w, x + c * spacing, y + r * spacing, r === 0 && c % pinEvery === 0);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (c < cols - 1) addStick(w, base + id(c, r), base + id(c + 1, r));
    if (r < rows - 1) addStick(w, base + id(c, r), base + id(c, r + 1));
  }
  return base;
}

export function nearestPoint(w, x, y, maxDist = 30) {
  let best = -1, bd = maxDist;
  w.points.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } });
  return best;
}

// Cut every stick that a segment from (x0, y0) to (x1, y1) crosses.
export function cut(w, x0, y0, x1, y1) {
  let n = 0;
  for (const s of w.sticks) {
    if (s.broken) continue;
    const A = w.points[s.a], B = w.points[s.b];
    if (segmentsCross(x0, y0, x1, y1, A.x, A.y, B.x, B.y)) { s.broken = true; n++; }
  }
  return n;
}

function segmentsCross(ax, ay, bx, by, cx, cy, dx, dy) {
  const o = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
  return o(ax, ay, bx, by, cx, cy) !== o(ax, ay, bx, by, dx, dy) && o(cx, cy, dx, dy, ax, ay) !== o(cx, cy, dx, dy, bx, by);
}

export function totalStretch(w) {
  let sum = 0, n = 0;
  for (const s of w.sticks) { if (s.broken) continue; const A = w.points[s.a], B = w.points[s.b]; sum += Math.abs(Math.hypot(A.x - B.x, A.y - B.y) - s.length) / s.length; n++; }
  return n ? sum / n : 0;
}
