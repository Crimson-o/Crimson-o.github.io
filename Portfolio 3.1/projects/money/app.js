const $ = (id) => document.getElementById(id);
const colors = { Food: "#ff4d6d", Travel: "#ffd23f", Study: "#4cc9f0", Fun: "#b388ff" };
const rupees = (n) => "₹" + n.toLocaleString("en-IN");
let items = [];
try { items = JSON.parse(localStorage.getItem("expenses")) || []; } catch {}

function render() {
  const total = items.reduce((sum, x) => sum + x.amount, 0);
  $("total").textContent = rupees(total);
  const g = $("chart").getContext("2d");
  g.clearRect(0, 0, 240, 240);
  g.lineWidth = 34;
  const ring = (from, to, color) => { g.strokeStyle = color; g.beginPath(); g.arc(120, 120, 95, from, to); g.stroke(); };
  ring(0, Math.PI * 2, "#8883");
  let angle = -Math.PI / 2;
  $("legend").textContent = "";
  for (const [category, color] of Object.entries(colors)) {
    const sum = items.filter(x => x.category === category).reduce((s, x) => s + x.amount, 0);
    if (!sum) continue;
    const next = angle + sum / total * Math.PI * 2;
    ring(angle, next, color);
    angle = next;
    const label = document.createElement("span");
    label.textContent = `● ${category} ${rupees(sum)}`;
    label.style.color = color;
    $("legend").append(label);
  }
  $("list").textContent = items.length ? "" : "No expenses yet. Add your first one.";
  items.forEach((x, i) => {
    const li = document.createElement("li"), text = document.createElement("span"), del = document.createElement("button");
    text.textContent = `${x.name} (${x.category}) ${rupees(x.amount)}`;
    del.textContent = "Delete";
    del.onclick = () => { items.splice(i, 1); save(); };
    li.append(text, del);
    $("list").append(li);
  });
}
function save() {
  try { localStorage.setItem("expenses", JSON.stringify(items)); } catch {}
  render();
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  items.unshift({ name: $("name").value.trim(), amount: Number($("amount").value), category: $("category").value });
  e.target.reset();
  save();
};
render();
$("export").onclick = () => {
  const rows = items.map(x => `"${x.name.replaceAll('"', '""')}",${x.category},${x.amount}`);
  const file = new Blob([["Name,Category,Amount", ...rows].join("\n")], { type: "text/csv" });
  Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: "expenses.csv" }).click();
};
