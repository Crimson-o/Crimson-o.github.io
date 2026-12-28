const $ = (id) => document.getElementById(id);
const columns = ["To do", "Doing", "Done"], colors = { High: "#ff4d6d", Medium: "#ffd23f", Low: "#4cc9f0" };
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem("board")) || []; } catch {}

const el = (tag, text = "") => Object.assign(document.createElement(tag), { textContent: text });
function button(label, action) {
  const b = el("button", label);
  b.onclick = action;
  return b;
}
function save() {
  try { localStorage.setItem("board", JSON.stringify(tasks)); } catch {}
  render();
}
function move(task, column) { task.column = column; save(); }

function render() {
  const query = $("search").value.toLowerCase();
  $("board").textContent = "";
  columns.forEach((name, c) => {
    const box = el("section");
    box.className = "card column";
    const shown = tasks.filter(t => t.column === c && t.title.toLowerCase().includes(query));
    box.append(el("h2", `${name} (${shown.length})`));
    box.ondragover = (e) => { e.preventDefault(); box.classList.add("over"); };
    box.ondragleave = () => box.classList.remove("over");
    box.ondrop = (e) => {
      e.preventDefault();
      const task = tasks.find(t => t.id === e.dataTransfer.getData("text/plain"));
      if (task) move(task, c);
    };
    for (const t of shown) {
      const card = el("article"), row = el("div");
      card.className = "task";
      card.draggable = true;
      card.style.borderColor = colors[t.priority];
      card.ondragstart = (e) => e.dataTransfer.setData("text/plain", t.id);
      row.className = "row";
      if (c > 0) row.append(button("←", () => move(t, c - 1)));
      if (c < 2) row.append(button("→", () => move(t, c + 1)));
      row.append(button("Delete", () => { tasks = tasks.filter(x => x !== t); save(); }));
      card.append(el("b", t.title), el("p", `${t.priority} priority${t.due ? ", due " + t.due : ""}`), row);
      box.append(card);
    }
    $("board").append(box);
  });
  const done = tasks.filter(t => t.column === 2).length;
  $("summary").textContent = tasks.length ? `${done} of ${tasks.length} tasks done` : "Add your first task, then drag it across the board.";
  $("progress").value = tasks.length ? done / tasks.length : 0;
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  const title = $("title").value.trim();
  if (!title) return;
  tasks.push({ id: String(Date.now()), title, priority: $("priority").value, due: $("due").value, column: 0 });
  e.target.reset();
  save();
};
$("search").oninput = render;
render();
