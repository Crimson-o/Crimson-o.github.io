const $ = (id) => document.getElementById(id);
let total, left, end, timer = null, done = 0;
try { done = Number(localStorage.getItem("focusMinutes")) || 0; } catch {}

function show() {
  const s = Math.ceil(left / 1000);
  $("time").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  $("ring").style.strokeDashoffset = 100 - left / total * 100;
  $("stats").textContent = `Focused so far: ${done} minutes`;
}
function pause() {
  clearInterval(timer);
  timer = null;
  $("start").textContent = "Start";
}
function reset() {
  pause();
  const minutes = Math.min(180, Math.max(1, Math.round($("minutes").value) || 25));
  $("minutes").value = minutes;
  total = left = minutes * 60000;
  show();
}
function tick() {
  left = Math.max(0, end - Date.now()); // clock-based, so it stays accurate in background tabs
  if (left === 0) {
    pause();
    done += total / 60000;
    try { localStorage.setItem("focusMinutes", done); } catch {}
  }
  show();
}
$("start").onclick = () => {
  if (timer) return pause();
  if (left === 0) reset();
  end = Date.now() + left;
  timer = setInterval(tick, 200);
  $("start").textContent = "Pause";
};
$("reset").onclick = reset;
$("minutes").onchange = reset;
reset();
