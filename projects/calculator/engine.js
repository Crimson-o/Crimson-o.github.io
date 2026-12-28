// A small parser, so we never need eval().
function calculate(input, degrees = true, x = null) {
  const tokens = input.match(/\d+\.?\d*(?:E[+\-]?\d+)?|\.\d+|asin|acos|atan|sin|cos|tan|log|ln|[+\-×÷*\/^%!()√πex]|\S/g) || [];
  let i = 0;
  const peek = () => tokens[i];
  const take = () => tokens[i++];
  const rad = (x) => degrees ? x * Math.PI / 180 : x;
  const functions = {
    sin: x => Math.sin(rad(x)), cos: x => Math.cos(rad(x)), tan: x => Math.tan(rad(x)),
    asin: v => Math.asin(v) * (degrees ? 180 / Math.PI : 1),
    acos: v => Math.acos(v) * (degrees ? 180 / Math.PI : 1),
    atan: v => Math.atan(v) * (degrees ? 180 / Math.PI : 1),
    log: Math.log10, ln: Math.log, "√": Math.sqrt
  };

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error("Bad factorial");
    let result = 1;
    for (let k = 2; k <= n; k++) result *= k;
    return result;
  }
  function primary() {
    const t = take();
    if (t === "(") {
      const value = expression();
      if (peek() === ")") take();
      return value;
    }
    if (t in functions) return functions[t](primary());
    if (t === "x" && x !== null) return x;
    if (t === "π") return Math.PI;
    if (t === "e") return Math.E;
    if (/^\.?\d/.test(t || "")) return Number(t);
    throw new Error("Bad input");
  }
  function postfix() {
    let value = primary();
    while (peek() === "!" || peek() === "%") value = take() === "!" ? factorial(value) : value / 100;
    return value;
  }
  function power() {
    const base = postfix();
    if (peek() !== "^") return base;
    take();
    return base ** unary();
  }
  function unary() {
    if (peek() === "-") { take(); return -unary(); }
    return power();
  }
  function term() {
    let value = unary();
    while (i < tokens.length && !["+", "-", ")"].includes(peek())) {
      if (["×", "*"].includes(peek())) { take(); value *= unary(); }
      else if (["÷", "/"].includes(peek())) { take(); value /= unary(); }
      else value *= unary(); // implied: 2π or 3(4)
    }
    return value;
  }
  function expression() {
    let value = term();
    while (peek() === "+" || peek() === "-") value = take() === "+" ? value + term() : value - term();
    return value;
  }

  const result = expression();
  if (i < tokens.length || !Number.isFinite(result)) throw new Error("Math error");
  return Number(result.toPrecision(12));
}
if (typeof module !== "undefined") module.exports = calculate;
