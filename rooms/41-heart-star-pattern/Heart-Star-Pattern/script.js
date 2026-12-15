// Interactive walkthrough of the heart star pattern. The Python is shown on the left; the grid on the right
// runs the same conditions in JavaScript, one cell at a time, so you can see which condition lights each star.
const ROWS = 6, COLS = 7;
const lines = [
  ['<span class="k">for</span> row <span class="k">in</span> <span class="f">range</span>(<span class="n">6</span>):'],
  ['    <span class="k">for</span> col <span class="k">in</span> <span class="f">range</span>(<span class="n">7</span>):'],
  ['        <span class="k">if</span> ((row == <span class="n">0</span> <span class="k">and</span> col % <span class="n">3</span> != <span class="n">0</span>) <span class="k">or</span>'],
  ['            (row == <span class="n">1</span> <span class="k">and</span> col % <span class="n">3</span> == <span class="n">0</span>) <span class="k">or</span>'],
  ['            (row - col == <span class="n">2</span>) <span class="k">or</span>'],
  ['            (row + col == <span class="n">8</span>)):'],
  ['            <span class="f">print</span>(symbol, end=<span class="n">" "</span>)'],
  ['        <span class="k">else</span>:'],
  ['            <span class="f">print</span>(<span class="n">" "</span>, end=<span class="n">" "</span>)'],
  ['    <span class="f">print</span>()  <span class="c"># next row</span>'],
];
const code = document.getElementById("code");
code.innerHTML = '<span class="ln c"># change symbol to anything you like</span><span class="ln">symbol = <span class="n">"<span id="symv">*</span>"</span></span>' + lines.map((l, i) => `<span class="ln" data-i="${i}">${l[0]}</span>`).join("");
const grid = document.getElementById("grid"), out = document.getElementById("out"), cond = document.getElementById("cond"), sym = document.getElementById("sym");
grid.innerHTML = '<span></span>' + [...Array(COLS).keys()].map(c => `<span class="hd">${c}</span>`).join("");
const cells = [];
for (let r = 0; r < ROWS; r++) { grid.insertAdjacentHTML("beforeend", `<span class="hd">${r}</span>`); for (let c = 0; c < COLS; c++) { const d = document.createElement("div"); d.className = "cell"; d.dataset.r = r; d.dataset.c = c; grid.appendChild(d); cells.push(d); } }
function why(r, c) {
  if (r === 0 && c % 3 !== 0) return "row == 0 and col % 3 != 0 → top bumps";
  if (r === 1 && c % 3 === 0) return "row == 1 and col % 3 == 0 → upper sides";
  if (r - c === 2) return "row - col == 2 → bottom-left diagonal";
  if (r + c === 8) return "row + col == 8 → bottom-right diagonal";
  return null;
}
let pos = -1, timer = null;
function show(i) {
  cells.forEach(x => x.classList.remove("cur"));
  const r = Math.floor(i / COLS), c = i % COLS, cell = cells[i]; cell.classList.add("cur");
  const w = why(r, c), s = sym.value || "*";
  if (w) { cell.classList.add("hit"); cell.textContent = s; } else cell.textContent = "";
  cond.textContent = `row=${r}, col=${c}: ` + (w ? w : "no condition matches → prints a space");
  document.querySelectorAll("#code .ln").forEach(l => l.classList.remove("on"));
  document.querySelector(`#code [data-i="${w ? 6 : 8}"]`).classList.add("on");
  let text = "$ python heart.py\n";
  for (let rr = 0; rr <= r; rr++) { for (let cc = 0; cc < COLS; cc++) { if (rr === r && cc > c) break; text += why(rr, cc) ? s + " " : "  "; } text += "\n"; }
  out.textContent = text;
}
function step() { if (pos >= ROWS * COLS - 1) { stop(); return; } show(++pos); }
function stop() { clearInterval(timer); timer = null; document.getElementById("auto").textContent = "Auto play"; }
function reset() { stop(); pos = -1; cells.forEach(x => { x.className = "cell"; x.textContent = ""; }); out.textContent = "$ python heart.py"; cond.textContent = "Press Step, or click any cell."; document.querySelectorAll("#code .ln").forEach(l => l.classList.remove("on")); }
document.getElementById("step").onclick = step;
document.getElementById("reset").onclick = reset;
document.getElementById("auto").onclick = () => { if (timer) return stop(); document.getElementById("auto").textContent = "Pause"; timer = setInterval(step, 140); };
sym.oninput = () => { document.getElementById("symv").textContent = sym.value || "*"; const keep = pos; reset(); for (let i = 0; i <= keep; i++) { pos = i; show(i); } };
cells.forEach((cl, i) => cl.onclick = () => { pos = i; show(i); });
if (new URLSearchParams(location.search).has("run")) { for (let i = 0; i < ROWS * COLS; i++) { pos = i; show(i); } }
if (!location.search.includes("run")) setTimeout(() => document.getElementById("auto").click(), 900);
