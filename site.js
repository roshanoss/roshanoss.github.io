const root = document.documentElement;
const themeSwitch = document.querySelector(".theme");
const canvas = document.querySelector("#stars");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let width = 0;
let height = 0;
let stars = [];
let nebula;
let lastFrame = 0;
let rotation = 0;
let surge = 0;
let animation = 0;
let lookX = 0;
let lookY = 0;

function randomize(star, depth = Math.random()) {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.sqrt(Math.random()) * 1.3;
  star.x = Math.cos(angle) * distance;
  star.y = Math.sin(angle) * distance;
  star.z = .18 + depth * .82;
  star.brightness = .25 + Math.random() * .75;
  return star;
}

function resizeStars() {
  if (!context) return;
  const bounds = canvas.getBoundingClientRect();
  width = bounds.width;
  height = bounds.height;
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const count = Math.max(105, Math.min(280, Math.round(width * height / 4600)));
  stars = Array.from({ length: count }, () => randomize({}));
  colorStars();
  drawStars();
}

function colorStars() {
  if (!context || !width || !height) return;
  const x = width * .76;
  const y = height * .43;
  const light = root.dataset.theme === "light";
  nebula = context.createRadialGradient(x, y, 0, x, y, Math.max(width, height) * .55);
  nebula.addColorStop(0, light ? "#7782bc64" : "#27336eaa");
  nebula.addColorStop(.48, light ? "#9c78ba38" : "#47245668");
  nebula.addColorStop(1, "#00000000");
}

function drawStars() {
  if (!context || !width || !height) return;
  const light = root.dataset.theme === "light";
  const centerX = width * .69 + lookX;
  const centerY = height * .45 + lookY;
  const focal = Math.min(width, height) * .58;
  const cosine = Math.cos(rotation);
  const sine = Math.sin(rotation);
  context.clearRect(0, 0, width, height);
  context.fillStyle = nebula;
  context.fillRect(0, 0, width, height);
  context.fillStyle = light ? "#27376b" : "#e5eeff";
  context.strokeStyle = context.fillStyle;

  for (const star of stars) {
    const x = star.x * cosine - star.y * sine;
    const y = star.x * sine + star.y * cosine;
    const px = centerX + x * focal / star.z;
    const py = centerY + y * focal / star.z;
    if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;
    const radius = Math.min(3.2, .58 + .48 / star.z) * (.64 + .36 * star.brightness);
    const fade = Math.min(1, (1 - star.z) * 9);
    context.globalAlpha = fade * (.34 + .66 * star.brightness) * (px < width * .48 ? .68 : 1);
    if (!reducedMotion.matches && star.z < .65) {
      const trail = Math.min(.20, (.014 + surge * .22) / star.z);
      context.lineWidth = Math.max(.5, radius);
      context.beginPath();
      context.moveTo(px - (px - centerX) * trail, py - (py - centerY) * trail);
      context.lineTo(px, py);
      context.stroke();
    }
    context.beginPath();
    context.arc(px, py, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function animate(time) {
  animation = requestAnimationFrame(animate);
  if (lastFrame && time - lastFrame < 28) return;
  const elapsed = lastFrame ? Math.min((time - lastFrame) / 1000, .05) : 0;
  lastFrame = time;
  if (!elapsed) return;
  rotation += elapsed * .095;
  const speed = .082 + surge;
  for (const star of stars) {
    star.z -= elapsed * speed;
    if (star.z <= .18) randomize(star, 1);
  }
  surge *= Math.exp(-elapsed * 2.4);
  drawStars();
}

function updateMotion() {
  if (animation) cancelAnimationFrame(animation);
  animation = 0;
  lastFrame = 0;
  surge = 0;
  if (context && !document.hidden && !reducedMotion.matches) {
    animation = requestAnimationFrame(animate);
  }
  drawStars();
}

function setTheme(light) {
  root.dataset.theme = light ? "light" : "dark";
  themeSwitch.setAttribute("aria-checked", String(light));
  colorStars();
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
resizeStars();
updateMotion();
window.addEventListener("resize", resizeStars);
document.addEventListener("visibilitychange", updateMotion);
reducedMotion.addEventListener("change", updateMotion);

window.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || reducedMotion.matches) return;
  lookX = (event.clientX / innerWidth - .5) * 18;
  lookY = (event.clientY / innerHeight - .5) * 14;
}, { passive: true });
window.addEventListener("wheel", event => {
  if (event.ctrlKey || reducedMotion.matches) return;
  surge = Math.min(.42, surge + Math.abs(event.deltaY) * .0012);
}, { passive: true });
