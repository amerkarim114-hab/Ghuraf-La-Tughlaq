import { makeMotes, sample } from './core.mjs';

const canvas = document.getElementById('dust');
const context = canvas.getContext('2d');
const port = document.querySelector('.scene');
const button = document.getElementById('motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const motes = makeMotes(2027, 110);
let motionEnabled = !preference.matches;
let request = 0, lastTime = null, age = 0;
let width = 1, height = 1;
let pointerX = 0, pointerY = 0, smoothX = 0, smoothY = 0;

function draw() {
  context.clearRect(0, 0, width, height);
  const glowX = width * (.5 + smoothX * .13), glowY = height * (.43 + smoothY * .10);
  const glow = context.createRadialGradient(glowX, glowY, 0, glowX, glowY, Math.max(width, height) * .64);
  glow.addColorStop(0, 'rgba(131, 177, 242, .23)');
  glow.addColorStop(1, 'rgba(131, 177, 242, 0)');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#d7e6ff';
  for (const mote of motes) {
    const [x, y, radius, opacity] = sample(mote, age, smoothX, smoothY);
    context.globalAlpha = opacity;
    context.beginPath();
    context.arc(x * width, y * height, radius, 0, 2 * Math.PI);
    context.fill();
  }
  context.globalAlpha = 1;
  port.style.setProperty('--shift-x', `${smoothX * -14}px`);
  port.style.setProperty('--shift-y', `${smoothY * -10}px`);
}

function animate(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, .05);
  lastTime = time;
  age += dt;
  const blend = 1 - Math.exp(-2.45 * dt);
  smoothX += (pointerX - smoothX) * blend;
  smoothY += (pointerY - smoothY) * blend;
  draw();
  request = requestAnimationFrame(animate);
}

function updatePlayback() {
  button.textContent = motionEnabled ? button.dataset.pause : button.dataset.play;
  if (request) cancelAnimationFrame(request);
  request = 0;
  lastTime = null;
  if (motionEnabled && !document.hidden) request = requestAnimationFrame(animate);
  else draw();
}

function resize() {
  width = Math.max(1, port.clientWidth);
  height = Math.max(1, port.clientHeight);
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  draw();
}

if (context) {
  const observer = new ResizeObserver(resize);
  observer.observe(port);
  port.addEventListener('pointermove', event => {
    const bounds = port.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / width - .5;
    pointerY = (event.clientY - bounds.top) / height - .5;
  });
  port.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
  button.hidden = false;
  button.addEventListener('click', () => { motionEnabled = !motionEnabled; updatePlayback(); });
  preference.addEventListener('change', () => { motionEnabled = !preference.matches; updatePlayback(); });
  document.addEventListener('visibilitychange', updatePlayback);
  resize();
  updatePlayback();
}
