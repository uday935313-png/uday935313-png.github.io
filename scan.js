// The drone in the header flies over the panels and marks the dirty ones. Clicking a marked panel cleans it.
const COLUMNS = 7, ROWS = 4, DIRTY = [3, 9, 12, 18, 20, 25];
const array = document.getElementById("array");
const drone = document.getElementById("drone");
const status = document.getElementById("status");
const pause = document.getElementById("pause");
const panels = Array.from({ length: COLUMNS * ROWS }, () => array.appendChild(document.createElement("i")));
let step = 0, timer = null;

// Left to right on one row, right to left on the next.
function panelAt(n) {
  const row = Math.floor(n / COLUMNS), column = n % COLUMNS;
  return panels[row * COLUMNS + (row % 2 ? COLUMNS - 1 - column : column)];
}

function reset() {
  step = 0;
  panels.forEach((panel, i) => { panel.className = DIRTY.includes(i) ? "dirty" : ""; });
}

function report() {
  const seen = array.querySelectorAll(".seen").length, dirty = array.querySelectorAll(".seen.dirty").length;
  status.textContent = `Checked ${seen} of ${panels.length} panels. ${dirty} need cleaning.` + (dirty ? " Click one to clean it." : "");
}

function scan() {
  if (step >= panels.length + 6) reset();
  if (step < panels.length) {
    const panel = panelAt(step), box = panel.getBoundingClientRect(), field = array.parentElement.getBoundingClientRect();
    const x = box.left + box.width / 2 - field.left - drone.clientWidth / 2, y = box.top + box.height / 2 - field.top - drone.clientHeight;
    drone.style.transform = `translate(${x}px, ${y}px)`;
    panels.forEach((other) => other.classList.toggle("now", other === panel));
    panel.classList.add("seen");
  }
  step += 1;
  report();
}

function play(on) {
  clearInterval(timer);
  timer = on ? setInterval(scan, 700) : null;
  pause.textContent = on ? "Pause" : "Play";
}

array.addEventListener("click", (event) => {
  if (event.target.matches(".seen.dirty")) { event.target.classList.remove("dirty"); report(); }
});
pause.addEventListener("click", () => play(!timer));
pause.hidden = false;
reset();
if (matchMedia("(prefers-reduced-motion: reduce)").matches) { panels.forEach((panel) => panel.classList.add("seen")); step = panels.length; report(); play(false); }
else { scan(); play(true); }
