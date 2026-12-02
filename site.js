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
  drawOrbits(width, height, light);
}

function drawOrbits(width, height, light) {
  const narrow = width < 680;
  const radius = Math.min(width * (narrow ? .31 : .235), height * .40, 345);
  if (radius < 1) return;
  context.save();
  context.translate(width * (narrow ? .81 : .76), height * (narrow ? .26 : .47));
  context.rotate(-.24);
  context.globalAlpha = narrow ? .55 : 1;

  const halo = context.createRadialGradient(0, 0, 0, 0, 0, radius * .82);
  halo.addColorStop(0, light ? "#b89c7738" : "#ee98694a");
  halo.addColorStop(.34, light ? "#b89c7717" : "#765ec22e");
  halo.addColorStop(1, "#8c77bc00");
  context.fillStyle = halo;
  context.fillRect(-radius, -radius, 2 * radius, 2 * radius);

  const rings = [
    { scale: .35, angle: 3.9, size: .026, color: "#c89778" },
    { scale: .56, angle: 5.5, size: .046, color: "#9cc7f6" },
    { scale: .77, angle: .73, size: .066, color: "#b49cdb", ringed: true },
    { scale: 1, angle: 2.48, size: .033, color: "#98afd5" },
  ];
  for (const orbit of rings) {
    const major = radius * orbit.scale;
    const minor = major * .43;
    context.strokeStyle = light ? "#535e8b42" : "#adbcf661";
    context.lineWidth = 1;
    context.beginPath();
    context.ellipse(0, 0, major, minor, 0, 0, Math.PI * 2);
    context.stroke();
  }

  function sphere(x, y, size, color, shade) {
    const fill = context.createRadialGradient(x - size * .3, y - size * .35, 0, x, y, size);
    fill.addColorStop(0, "#fff5df");
    fill.addColorStop(.42, color);
    fill.addColorStop(1, shade);
    context.fillStyle = fill;
    context.beginPath();
    context.arc(x, y, size, 0, Math.PI * 2);
    context.fill();
  }

  context.shadowColor = "#ffae84";
  context.shadowBlur = light ? 8 : 25;
  sphere(0, 0, radius * .09, "#ffd09d", "#ba6851");
  context.shadowBlur = 0;

  for (const orbit of rings) {
    const major = radius * orbit.scale;
    const x = major * Math.cos(orbit.angle);
    const y = major * .43 * Math.sin(orbit.angle);
    const size = radius * orbit.size;
    sphere(x, y, size, orbit.color, light ? "#4f5670" : "#30354e");
    if (orbit.ringed) {
      context.strokeStyle = light ? "#696284" : "#d9cdf4";
      context.beginPath();
      context.ellipse(x, y, size * 1.65, size * .36, -.18, 0, Math.PI * 2);
      context.stroke();
    }
  }

  const glints = [[.61, -.65, .028], [-.62, -.4, .019], [.97, .36, .023], [.32, .61, .015]];
  context.strokeStyle = light ? "#6d7eaa" : "#dce2ff";
  for (const [xFactor, yFactor, scale] of glints) {
    const x = radius * xFactor;
    const y = radius * yFactor;
    const length = radius * scale;
    context.beginPath();
    context.moveTo(x - length, y);
    context.lineTo(x + length, y);
    context.moveTo(x, y - length);
    context.lineTo(x, y + length);
    context.stroke();
  }
  context.restore();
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
