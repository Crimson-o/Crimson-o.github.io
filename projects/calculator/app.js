const display = document.getElementById("display"), past = document.getElementById("history");
let degrees = true;
const keys = ["sin","cos","tan","log","ln", "asin","acos","atan","e","Ans", "(",")","^","√","!",
  "7","8","9","⌫","C", "4","5","6","×","÷", "1","2","3","+","-", "0",".","π","%","="];

let last = "", fresh = false;
display.addEventListener("beforeinput", (e) => {
  if (fresh && e.data && !"+-*/^!%".includes(e.data)) display.value = "";
  fresh = false;
});
function press(key) {
  if (fresh && !["+","-","×","÷","^","!","%","⌫","="].includes(key)) display.value = "";
  fresh = false;
  if (key === "C") { display.value = ""; past.textContent = ""; }
  else if (key === "⌫") display.value = display.value.slice(0, -1);
  else if (key === "=") {
    if (!display.value) return;
    try {
      const result = calculate(display.value, degrees);
      past.textContent = `${display.value} =`;
      last = String(result).replace("e", "E");
      display.value = last;
      fresh = true;
    } catch (error) { past.textContent = error.message; }
  }
  else if (key === "Ans") display.value += last.startsWith("-") ? `(${last})` : last;
  else display.value += ["sin","cos","tan","asin","acos","atan","log","ln","√"].includes(key) ? key + "(" : key;
}

for (const key of keys) {
  const button = document.createElement("button");
  button.textContent = key;
  if ("×÷+-^".includes(key)) button.className = "op";
  if (key === "=") button.className = "eq";
  button.onclick = () => press(key);
  document.getElementById("keys").append(button);
}
document.getElementById("mode").onclick = (e) => {
  degrees = !degrees;
  e.target.textContent = degrees ? "Degrees" : "Radians";
};
addEventListener("keydown", (e) => {
  if (e.target !== display && e.target !== document.body && !e.target.closest("#keys")) return;
  if (e.key === "Enter") { e.preventDefault(); press("="); }
  if (e.key === "Escape") press("C");
});
