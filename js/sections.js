// Accent colours, screenshot carousel, toolbox, terminal and copy buttons
(() => {
"use strict";

// Accent picker
const swatches = $$(".swatches button");
function setAccent(name) {
  const swatch = swatches.find((b) => b.dataset.name === name);
  if (!swatch) return false;
  document.documentElement.style.setProperty("--red", swatch.style.getPropertyValue("--c"));
  swatches.forEach((b) => b.setAttribute("aria-pressed", b === swatch));
  try { localStorage.accent = name; } catch {}
  return true;
}
swatches.forEach((b) => (b.onclick = () => setAccent(b.dataset.name)));
let saved;
try { saved = localStorage.accent; } catch {}
setAccent(saved || "crimson");

// Carousel: drag, buttons, and focus on the middle slide
const rail = $(".rail"), figures = $$(".rail figure"), progress = $(".railbar b");
let drag = null;
function highlight() {
  const box = rail.getBoundingClientRect();
  figures.forEach((figure) => {
    const r = figure.getBoundingClientRect();
    const far = Math.min(1, Math.abs(r.left + r.width / 2 - box.left - box.width / 2) / box.width);
    figure.style.scale = 1 - far * 0.18;
    figure.style.opacity = 1 - far * 0.55;
  });
  progress.style.width = `${(rail.scrollLeft / (rail.scrollWidth - rail.clientWidth)) * 100}%`;
}
rail.addEventListener("scroll", highlight, { passive: true });
addEventListener("resize", highlight);
rail.onpointerdown = (e) => {
  if (e.pointerType !== "mouse") return;
  drag = { x: e.clientX, left: rail.scrollLeft };
  rail.setPointerCapture(e.pointerId);
  rail.classList.add("drag");
};
rail.onpointermove = (e) => { if (drag) rail.scrollLeft = drag.left - (e.clientX - drag.x); };
rail.onpointerup = rail.onpointercancel = () => { drag = null; rail.classList.remove("drag"); };
$$(".railctl button").forEach((b) => (b.onclick = () => {
  rail.scrollBy({ left: b.dataset.dir * (figures[0].offsetWidth + 10), behavior: calm ? "auto" : "smooth" });
}));
highlight();

// Toolbox: highlight the projects that use a tool
const chips = $$(".chips button"), uses = $$(".uses li");
chips.forEach((chip) => (chip.onclick = () => {
  const active = chip.getAttribute("aria-pressed") !== "true";
  chips.forEach((c) => c.setAttribute("aria-pressed", active && c === chip));
  uses.forEach((item) => {
    const match = item.dataset.tools.split(",").includes(chip.textContent);
    item.classList.toggle("on", active && match);
    item.classList.toggle("off", active && !match);
  });
}));

// Terminal
const out = $("#out"), line = $("#line"), past = [];
let at = 0;
const links = Object.fromEntries($$(".grid .card").map((c) => [c.querySelector("h3").textContent.toLowerCase(), c.querySelector("a").getAttribute("href")]));
links["flow board"] = "projects/board/index.html";
const commands = {
  help: () => "help, about, projects, open <name>, play, theme, accent <colour>, date, clear",
  about: () => "Crimson, 16, still in school. Apps and games in JavaScript, Python and Java.",
  projects: () => uses.map((item) => `- ${item.textContent}`).join("\n"),
  date: () => new Date().toDateString(),
  theme: () => { $("header .theme").click(); return "Theme switched."; },
  accent: (colour) => (setAccent(colour) ? `Accent is now ${colour}.` : `Try: ${swatches.map((b) => b.dataset.name).join(", ")}`),
  play: () => { $("#arcade").scrollIntoView(); $("#start").click(); return "Snake started."; },
  open: (name) => {
    const found = name && Object.keys(links).find((n) => n.includes(name));
    if (!found) return "No project by that name. Type projects to see them.";
    location.href = links[found];
    return `Opening ${found}...`;
  },
  clear: () => { out.textContent = ""; },
};
function print(text) {
  out.textContent += `${text}\n`;
  out.scrollTop = out.scrollHeight;
}
$("#cmd").onsubmit = (e) => {
  e.preventDefault();
  const text = line.value.trim();
  line.value = "";
  if (!text) return;
  at = past.push(text);
  print(`$ ${text}`);
  const [name, ...rest] = text.toLowerCase().split(/\s+/);
  const reply = Object.hasOwn(commands, name) ? commands[name](rest.join(" ")) : `Unknown command: ${name}. Type help.`;
  if (reply) print(reply);
};
line.onkeydown = (e) => {
  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();
    at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1)));
    line.value = past[at] || "";
  }
  const match = Object.keys(commands).find((c) => c.startsWith(line.value));
  if (e.key === "Tab" && line.value && match && match !== line.value) {
    e.preventDefault();
    line.value = match;
  }
};
print("Welcome. Type help to see what you can do.");

// Copy buttons
$$(".run button").forEach((b) => (b.onclick = async () => {
  try { await navigator.clipboard.writeText(b.previousElementSibling.textContent); b.textContent = "Copied"; }
  catch { b.textContent = "Select and copy"; }
  setTimeout(() => (b.textContent = "Copy"), 1500);
}));
})();
