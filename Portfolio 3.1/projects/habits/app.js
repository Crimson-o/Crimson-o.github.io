const $ = (id) => document.getElementById(id);
let habits = [];
try { habits = JSON.parse(localStorage.getItem("habits")) || []; } catch {}

const day = (ago = 0) => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toLocaleDateString("en-CA"); };
function streak(days) {
  let count = 0, ago = days.includes(day()) ? 0 : 1;
  while (days.includes(day(ago + count))) count++;
  return count;
}
function save() {
  try { localStorage.setItem("habits", JSON.stringify(habits)); } catch {}
  render();
}
function render() {
  $("list").textContent = habits.length ? "" : "No habits yet. Add one above.";
  habits.forEach((h, i) => {
    const li = document.createElement("li"), text = document.createElement("span");
    const done = document.createElement("button"), del = document.createElement("button"), group = document.createElement("span");
    const week = [6, 5, 4, 3, 2, 1, 0].map(n => h.days.includes(day(n)) ? "●" : "○").join(" ");
    text.textContent = `${h.name} | streak: ${streak(h.days)} | ${week}`;
    done.textContent = h.days.includes(day()) ? "Undo today" : "Done today";
    done.onclick = () => {
      h.days = h.days.includes(day()) ? h.days.filter(d => d !== day()) : [...h.days, day()];
      save();
    };
    del.textContent = "Delete";
    del.onclick = () => { habits.splice(i, 1); save(); };
    group.className = "row";
    group.append(done, del);
    li.append(text, group);
    $("list").append(li);
  });
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  habits.push({ name: $("name").value.trim(), days: [] });
  e.target.reset();
  save();
};
render();
