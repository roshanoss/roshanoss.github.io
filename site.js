const root = document.documentElement;
const themeSwitch = document.querySelector(".theme");
const canvas = document.querySelector("#stars");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function drawStars() {
  if (!context) return;
  const { width, height } = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const light = root.dataset.theme === "light";
  const glow = context.createRadialGradient(width * .8, height * .37, 0, width * .8, height * .37, width * .44);
  glow.addColorStop(0, light ? "#a7afd1" : "#161b34");
  glow.addColorStop(1, light ? "#a7afd100" : "#161b3400");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  let seed = 431;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  context.fillStyle = light ? "#354068" : "#d4ddff";
  const count = Math.min(180, Math.round(width * height / 6200));
  for (let index = 0; index < count; index++) {
    const x = random() * width;
    const y = random() * height;
    const radius = .32 + random() ** 4 * 1.05;
    context.globalAlpha = (.18 + random() * .7) * (x < width * .52 ? .48 : 1);
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function setTheme(light) {
  root.dataset.theme = light ? "light" : "dark";
  themeSwitch.setAttribute("aria-checked", String(light));
  drawStars();
}

setTheme(root.dataset.theme === "light");
themeSwitch.hidden = false;
themeSwitch.addEventListener("click", () => {
  const light = root.dataset.theme !== "light";
  setTheme(light);
  try {
    localStorage.setItem("portfolio-theme", light ? "light" : "dark");
  } catch {}
});
window.addEventListener("resize", drawStars);

let pointerX = 0;
let pointerY = 0;
let wheelDrift = 0;
let settle;
let frame = 0;
function moveStars() {
  if (frame || reducedMotion.matches) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    canvas.style.setProperty("--star-x", pointerX + "px");
    canvas.style.setProperty("--star-y", pointerY + wheelDrift + "px");
  });
}

window.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || reducedMotion.matches) return;
  pointerX = (event.clientX / innerWidth - .5) * 14;
  pointerY = (event.clientY / innerHeight - .5) * 12;
  moveStars();
}, { passive: true });
window.addEventListener("wheel", event => {
  if (event.ctrlKey || reducedMotion.matches) return;
  wheelDrift = Math.max(-14, Math.min(14, wheelDrift - event.deltaY * .07));
  moveStars();
  clearTimeout(settle);
  settle = setTimeout(() => {
    wheelDrift = 0;
    moveStars();
  }, 160);
}, { passive: true });
