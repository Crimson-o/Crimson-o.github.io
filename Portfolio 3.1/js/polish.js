// Finishing touches: theme origin, magnetic buttons, section light, counting numbers
(() => {
"use strict";

addEventListener("pointerdown", (e) => {
  document.documentElement.style.setProperty("--x", `${e.clientX}px`);
  document.documentElement.style.setProperty("--y", `${e.clientY}px`);
}, true);

if (matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
  $$(".btn").forEach((button) => {
    button.addEventListener("pointermove", (e) => {
      const box = button.getBoundingClientRect();
      const x = e.clientX - box.left - box.width / 2;
      const y = e.clientY - box.top - box.height / 2;
      button.style.translate = `${x * 0.18}px ${y * 0.25}px`;
    });
    button.addEventListener("pointerleave", () => (button.style.translate = ""));
  });
}

$$(".feature, .arcade").forEach((section) => {
  section.addEventListener("pointermove", (e) => {
    const box = section.getBoundingClientRect();
    section.style.setProperty("--mx", `${e.clientX - box.left}px`);
    section.style.setProperty("--my", `${e.clientY - box.top}px`);
  });
});

// Count up when the language tiles come into view
if (!calm) {
  const counter = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    counter.unobserve(target);
    const final = target.textContent;
    const began = performance.now();
    (function tick(now) {
      const progress = Math.min(1, Math.max(0, (now - began) / 1200));
      target.textContent = final.replace(/\d+/g, (n) => Math.round(n * progress));
      if (progress < 1) requestAnimationFrame(tick);
    })(began);
  }));
  $$(".tool span").forEach((span) => counter.observe(span));
}
})();
