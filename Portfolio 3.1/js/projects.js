// Filters, previews, live apps and code tabs
(() => {
"use strict";

const cards = [...document.querySelectorAll(".grid .card")];
const filters = [...document.querySelectorAll(".filters button")];
filters.forEach(button => button.onclick = () => {
  filters.forEach(b => b.setAttribute("aria-pressed", b === button));
  cards.forEach(c => c.hidden = button.textContent !== "All" && c.dataset.lang !== button.textContent);
});

// Click a preview to see it large
const dialog = document.querySelector("dialog");
cards.forEach(card => card.querySelector("button.win").onclick = () => {
  dialog.querySelector(".card").innerHTML = card.innerHTML;
  dialog.showModal();
});
dialog.onclick = (e) => { if (e.target === dialog || e.target.closest(".close")) dialog.close(); };

// Live app tabs
const stage = document.getElementById("stage"), tabs = [...document.querySelectorAll(".tabs button")];
tabs.forEach(tab => tab.onclick = () => {
  tabs.forEach(t => t.setAttribute("aria-pressed", t === tab));
  const url = new URL(`projects/${tab.dataset.app}/index.html`, location.href).href;
  stage.contentWindow.location.replace(url);
  document.getElementById("full").href = url;
  document.getElementById("apptext").textContent = tab.dataset.text;
});

// Code viewer
const codeTabs = $$(".etabs button"), blocks = $$(".editor pre");
codeTabs.forEach((tab, i) => tab.onclick = () => {
  codeTabs.forEach((t, j) => t.setAttribute("aria-pressed", i === j));
  blocks.forEach((block, j) => block.hidden = i !== j);
});
})();
