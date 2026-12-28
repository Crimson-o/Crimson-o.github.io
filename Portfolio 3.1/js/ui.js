// Reveal, email, top bar, theme and search
(() => {
"use strict";

const watcher = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); watcher.unobserve(e.target); }
}));
document.querySelectorAll("section h2, .grid .card, .stats").forEach(el => { el.classList.add("reveal"); watcher.observe(el); });

document.getElementById("copy").onclick = async (e) => {
  try { await navigator.clipboard.writeText("you@example.com"); e.target.textContent = "Copied"; }
  catch { e.target.textContent = "Select the address to copy"; }
};

// Top bar: appears on scroll, shows progress and the current section
const bar = document.querySelector(".topbar"), links = [...bar.querySelectorAll("a")];
function onScroll() {
  bar.classList.toggle("show", scrollY > innerHeight * 0.7);
  bar.style.setProperty("--p", scrollY / (document.documentElement.scrollHeight - innerHeight));
  const current = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top < innerHeight / 2).pop();
  links.forEach(a => a.classList.toggle("on", a === current));
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Light and dark mode
const themeButtons = [...document.querySelectorAll(".theme")];
let dark = matchMedia("(prefers-color-scheme: dark)").matches;
try { if (localStorage.theme) dark = localStorage.theme === "dark"; } catch {}
function paint() {
  document.documentElement.classList.toggle("dark", dark);
  themeButtons.forEach(b => b.textContent = dark ? "Light mode" : "Dark mode");
}
themeButtons.forEach(b => b.onclick = () => {
  dark = !dark;
  try { localStorage.theme = dark ? "dark" : "light"; } catch {}
  if (document.startViewTransition) document.startViewTransition(paint);
  else paint();
});
paint();

// Quick search (Ctrl+K)
const palette = $("#palette"), query = palette.querySelector("input"), list = palette.querySelector("ul");
const entries = [["Play with the apps", "#play"], ["Arcade", "#arcade"], ["All work", "#work"], ["Code", "#code"], ["Screens", "#screens"], ["Toolbox", "#toolbox"], ["Terminal", "#terminal"], ["Run it yourself", "#run"], ["About", "#about"], ["Contact", "#contact"],
  ...$$(".grid .card").map(c => [c.querySelector("h3").textContent, c.querySelector("a").getAttribute("href")])];
function filter() {
  list.innerHTML = entries.filter(([name]) => name.toLowerCase().includes(query.value.toLowerCase()))
    .map(([name, link]) => `<li><a href="${link}">${name}</a></li>`).join("");
}
function open() { query.value = ""; filter(); palette.showModal(); }
query.oninput = filter;
query.onkeydown = e => { if (e.key === "Enter") list.querySelector("a")?.click(); };
palette.onclick = e => { if (e.target === palette || e.target.closest("a")) palette.close(); };
$(".find").onclick = open;
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); } });
})();
