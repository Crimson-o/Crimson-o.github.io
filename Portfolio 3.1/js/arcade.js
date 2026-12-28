// Neon Snake
(() => {
"use strict";

// Arcade snake
const board = $("#snake"), g = board.getContext("2d"), start = $("#start"), N = 20, C = 24;
const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
let snake, dir, next, food, score, best = 0, playing = false, dead = false, visible = false, last = 0, sparks = [];
try { best = Number(localStorage.snakeBest) || 0; } catch {}
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function place() { let p; do p = [Math.random() * N | 0, Math.random() * N | 0]; while (snake.some(c => same(c, p))); return p; }
function show() { $("#score").textContent = score; $("#best").textContent = best; }
function reset() { snake = [[6, 10], [5, 10], [4, 10]]; dir = next = [1, 0]; score = 0; dead = false; food = place(); show(); }
function turn([x, y]) { if (x !== -dir[0] || y !== -dir[1]) next = [x, y]; }
function step() {
  dir = next;
  const head = [snake[0][0] + dir[0], snake[0][1] + dir[1]], eats = same(head, food);
  if (head.some(v => v < 0 || v >= N) || (eats ? snake : snake.slice(0, -1)).some(c => same(c, head))) {
    playing = false; dead = true; start.textContent = "Play again"; return;
  }
  snake.unshift(head);
  if (!eats) return snake.pop();
  score++; best = Math.max(best, score);
  try { localStorage.snakeBest = best; } catch {}
  for (let i = 0; i < 16; i++) sparks.push({ x: head[0] * C + 12, y: head[1] * C + 12, vx: Math.cos(i) * 4, vy: Math.sin(i) * 4, life: 28 });
  food = place(); show();
}
function dot(x, y, r, color) { g.fillStyle = g.shadowColor = color; g.shadowBlur = 18; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function frame(time) {
  requestAnimationFrame(frame);
  if (!visible) return;
  if (playing && time - last > Math.max(70, 130 - score * 3)) { step(); last = time; }
  g.shadowBlur = 0; g.fillStyle = "#12060a"; g.fillRect(0, 0, 480, 480);
  g.fillStyle = "#ffffff14";
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) g.fillRect(x * C + 11, y * C + 11, 2, 2);
  dot(food[0] * C + 12, food[1] * C + 12, 7 + Math.sin(time / 150) * 2, "#ffd23f");
  snake.forEach(([x, y], i) => dot(x * C + 12, y * C + 12, i ? 10 : 12, i ? `hsl(${345 + i * 4},90%,${64 - Math.min(i, 24)}%)` : "#fff"));
  sparks = sparks.filter(p => { p.x += p.vx; p.y += p.vy; dot(p.x, p.y, p.life / 9, "#ffd23f"); return --p.life > 0; });
}
reset(); requestAnimationFrame(frame);
new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(board);
start.onclick = () => { reset(); playing = true; start.textContent = "Restart"; board.focus({ preventScroll: true }); };
board.onkeydown = e => {
  const key = keys[e.key];
  if (key) { e.preventDefault(); turn(key); }
  if (e.key === " ") { e.preventDefault(); if (!dead) playing = !playing; }
};
$$(".pad button").forEach(b => b.onclick = () => turn(keys[b.dataset.key]));
let touch;
board.ontouchstart = e => touch = e.touches[0];
board.ontouchend = e => {
  const t = e.changedTouches[0], x = t.clientX - touch.clientX, y = t.clientY - touch.clientY;
  if (Math.abs(x) + Math.abs(y) > 20) turn(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]);
};
})();
