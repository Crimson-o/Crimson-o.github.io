const $ = (id) => document.getElementById(id);

// crypto gives secure randomness; rejecting high values avoids bias.
function randomIndex(n) {
  const limit = Math.floor(2 ** 32 / n) * n, box = new Uint32Array(1);
  do crypto.getRandomValues(box); while (box[0] >= limit);
  return box[0] % n;
}
function make() {
  let chars = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  if ($("symbols").checked) chars += "!@#$%^&*?-_";
  const length = Number($("length").value);
  $("size").textContent = length;
  $("output").textContent = Array.from({ length }, () => chars[randomIndex(chars.length)]).join("");
  $("note").textContent = "Made on your device. Nothing is sent or saved.";
}
$("make").onclick = $("length").oninput = $("symbols").onchange = make;
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("output").textContent); $("note").textContent = "Copied."; }
  catch { $("note").textContent = "Couldn’t copy. Select the password and copy it yourself."; }
};
make();
