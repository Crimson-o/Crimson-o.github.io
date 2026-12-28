// Name, constellation and pointer effects
(() => {
"use strict";

// Make the name exactly as wide as the page
const title = document.querySelector("h1"), word = title.firstElementChild;
function fit() {
  title.style.fontSize = "100px";
  title.style.fontSize = (100 * title.clientWidth / word.offsetWidth) + "px";
}
fit();
document.fonts.ready.then(fit);
addEventListener("resize", fit);

// Letters of the name rise in one by one
title.setAttribute("aria-label", word.textContent);
word.innerHTML = [...word.textContent].map((c, i) => `<b aria-hidden="true" style="animation-delay:${i * 70}ms">${c}</b>`).join("");
fit();

// Screenshots follow the mouse, project previews tilt
if (matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  const fan = document.querySelector(".fan");
  document.querySelector("header").onpointermove = (e) => {
    fan.style.translate = `${(e.clientX / innerWidth - 0.5) * 30}px ${(e.clientY / innerHeight - 0.5) * 20}px`;
  };
  document.querySelectorAll(".grid button.win").forEach(win => {
    win.onpointermove = (e) => {
      const r = win.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      win.style.transform = `perspective(700px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
    };
    win.onpointerleave = () => win.style.transform = "";
  });
}

// Hero: drifting constellation that moves away from the mouse
const sky = $("#sky"), s = sky.getContext("2d");
let W, H, points, mx = -999, my = -999;
function size() {
  W = sky.width = sky.offsetWidth; H = sky.height = sky.offsetHeight;
  points = Array.from({ length: Math.min(90, W / 14 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: Math.random() * .5 - .25, vy: Math.random() * .5 - .25 }));
}
function drift() {
  s.clearRect(0, 0, W, H);
  points.forEach((p, i) => {
    p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
    const d = Math.hypot(p.x - mx, p.y - my);
    if (d && d < 130) { p.x += (p.x - mx) / d * 1.5; p.y += (p.y - my) / d * 1.5; }
    s.fillStyle = "#ffd23fcc"; s.fillRect(p.x, p.y, 3, 3);
    for (const q of points.slice(i + 1)) {
      const l = Math.hypot(p.x - q.x, p.y - q.y);
      if (l < 110) { s.strokeStyle = `rgba(255,255,255,${(1 - l / 110) * .3})`; s.beginPath(); s.moveTo(p.x, p.y); s.lineTo(q.x, q.y); s.stroke(); }
    }
  });
  if (!calm) requestAnimationFrame(drift);
}
size(); drift();
addEventListener("resize", () => { size(); if (calm) drift(); });
$("header").addEventListener("pointermove", e => { const r = sky.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
})();
