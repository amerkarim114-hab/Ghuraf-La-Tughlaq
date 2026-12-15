// Red particle flower: a 3D rose-curve of dots that blooms, spins and sheds white orbiting sparks.
// The reel's code panel shows a turtle script with project / rotate_x / rotate_y helpers; this is my own
// canvas version of the same 3D-projection idea (project, rotate, draw dots) so it runs in the browser.
const cv = document.getElementById("c"), g = cv.getContext("2d");
let W, H, dpr; function resize() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
addEventListener("resize", resize); resize();
const PETALS = 12, RINGS = 40, PER = 240;
const pts = [];
for (let r = 0; r < RINGS; r++) {
  const u = r / (RINGS - 1);
  for (let i = 0; i < PER; i++) {
    const th = i / PER * Math.PI * 2;
    const k = PETALS / 2;
    const rad = (0.15 + 0.85 * u) * (0.55 + 0.45 * Math.abs(Math.cos(k * th)));
    pts.push({ th, u, rad, ph: Math.random() * 6.28, z0: (Math.cos(k * th) * 0.03 + u * 0.12) });
  }
}
const sparks = Array.from({ length: 70 }, (_, i) => ({ a: Math.random() * 6.28, r: 0.9 + Math.random() * 0.5, s: (Math.random() - .5) * 1.5, tilt: Math.random() * 3, z: Math.random() - .5, sz: Math.random() * 1.6 + .6 }));
let rotX = -0.45, rotY = 0, vx = 0, vy = 0.004, zoom = 1, showSparks = true, drag = false, lx = 0, ly = 0, born = performance.now();
addEventListener("pointerdown", e => { drag = true; lx = e.clientX; ly = e.clientY; moved = 0; });
let moved = 0;
addEventListener("pointermove", e => { if (drag) { const dx = e.clientX - lx, dy = e.clientY - ly; rotY += dx * .008; rotX += dy * .008; vy = dx * .0008; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy); } else { rotX += ((-0.45 + (e.clientY / H - .5) * .8) - rotX) * .02; } });
addEventListener("pointerup", () => { drag = false; if (moved < 6) showSparks = !showSparks; });
addEventListener("wheel", e => { zoom = Math.max(.5, Math.min(2.2, zoom * (e.deltaY > 0 ? .93 : 1.07))); }, { passive: true });
let pinch = 0;
addEventListener("touchmove", e => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) zoom = Math.max(.5, Math.min(2.2, zoom * d / pinch)); pinch = d; } }, { passive: true });
addEventListener("touchend", () => pinch = 0);
function proj(x, y, z, S) { // rotate X then Y, then perspective (same idea as the reel's helpers)
  let y1 = y * Math.cos(rotX) - z * Math.sin(rotX), z1 = y * Math.sin(rotX) + z * Math.cos(rotX);
  let x2 = x * Math.cos(rotY) + z1 * Math.sin(rotY), z2 = -x * Math.sin(rotY) + z1 * Math.cos(rotY);
  const f = 3 / (3 + z2); return [W / 2 + x2 * f * S, H / 2 + y1 * f * S, f];
}
function frame(now) {
  const fx = new URLSearchParams(location.search).get("t"); const t = fx !== null ? +fx : (now - born) / 1000, bloom = Math.min(1, t / 3.5), eb = 1 - Math.pow(1 - bloom, 3);
  if (!drag) { rotY += vy; vy += (0.004 - vy) * .02; }
  g.globalCompositeOperation = "source-over"; g.fillStyle = fx !== null ? "#000" : "rgba(0,0,0,.35)"; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "lighter";
  const S = Math.min(W, H) * .4 * zoom;
  const breathe = 1 + .03 * Math.sin(t * 1.6);
  for (const p of pts) {
    const grow = Math.max(0, Math.min(1, eb * 1.6 - p.u * .6));
    if (grow <= 0) continue;
    const wob = 1 + .015 * Math.sin(t * 2 + p.ph + p.u * 6);
    const r = p.rad * grow * breathe * wob, th = p.th + p.u * .25 + t * .05;
    const [X, Y, f] = proj(r * Math.cos(th), r * Math.sin(th), p.z0 * grow + .08 * Math.sin(t + p.ph), S);
    const a = (.35 + .5 * p.u) * Math.min(1, f);
    g.fillStyle = `rgba(255,${20 + 50 * p.u | 0},${50 + 40 * p.u | 0},${a})`;
    g.beginPath(); g.arc(X, Y, 1.1 * f + .5 * p.u, 0, 7); g.fill();
  }
  if (showSparks && bloom > .6) for (const s of sparks) {
    s.a += s.s * .01;
    const x = Math.cos(s.a) * s.r, y = Math.sin(s.a) * s.r * Math.cos(s.tilt), z = Math.sin(s.a) * s.r * Math.sin(s.tilt) + s.z * .3;
    const [X, Y, f] = proj(x, y, z, S); g.fillStyle = `rgba(255,255,255,${.5 * f})`; g.beginPath(); g.arc(X, Y, s.sz * f, 0, 7); g.fill();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
