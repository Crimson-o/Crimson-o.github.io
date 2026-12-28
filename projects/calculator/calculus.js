// Numerical methods: answers are close approximations.
const field = (id) => document.getElementById(id);
const f = (x) => { try { return calculate(field("fx").value, false, x); } catch { return NaN; } };

const slope = (x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

function integrate(a, b, n = 1000) { // Simpson's rule
  const h = (b - a) / n;
  let sum = f(a) + f(b);
  for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 ? 4 : 2);
  return sum * h / 3;
}

function roots(a, b, steps = 2000) { // scan for sign changes, then bisect
  const found = [], h = (b - a) / steps;
  for (let i = 0; i <= steps; i++) {
    let lo = a + i * h, hi = lo + h;
    if (Math.abs(f(lo)) < 1e-9) { found.push(lo); continue; }
    if (!(f(lo) * f(hi) < 0)) continue;
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid;
    }
    if (Math.abs(f(lo)) < 1e-6) found.push(lo);
  }
  return [...new Set(found.map(r => +r.toFixed(6)))];
}

function plot(a, b) {
  const c = field("graph"), g = c.getContext("2d");
  const points = Array.from({ length: c.width }, (_, i) => f(a + (b - a) * i / (c.width - 1)));
  const top = Math.min(Math.max(...points.filter(Number.isFinite).map(Math.abs), 1), 100);
  const y = (v) => c.height / 2 - v / top * (c.height / 2 - 10);
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = "#666";
  g.fillRect(0, c.height / 2, c.width, 1);
  if (a < 0 && b > 0) g.fillRect(-a / (b - a) * c.width, 0, 1, c.height);
  g.strokeStyle = "#ff4d6d";
  g.lineWidth = 2;
  g.beginPath();
  let pen = false;
  points.forEach((v, i) => {
    if (!Number.isFinite(v) || Math.abs(v) > top * 1.2) { pen = false; return; }
    pen ? g.lineTo(i, y(v)) : g.moveTo(i, y(v));
    pen = true;
  });
  g.stroke();
}

for (const [id, action] of Object.entries({
  plot: () => "Graph drawn.",
  solve: (a, b) => { const r = roots(a, b); return r.length ? "Roots found: x = " + r.slice(0, 10).join(", ") : "No roots found in this range."; },
  slope: (a) => `f'(${a}) ≈ ${+slope(a).toFixed(6)}`,
  area: (a, b) => { const v = integrate(a, b); return Number.isFinite(v) ? `Integral ≈ ${+v.toFixed(6)}` : "f(x) is undefined in this range."; }
})) {
  field(id).onclick = () => {
    const a = Number(field("a").value), b = Number(field("b").value);
    if (!(a < b)) return field("answer").textContent = "“From” must be smaller than “To”.";
    field("answer").textContent = action(a, b);
    plot(a, b);
  };
}
plot(-10, 10);
