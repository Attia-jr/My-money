// The coins on the home screen. Every coin is the same share of the money I have:
// gold coins are what is left for me, coral coins are what I owe this month.
import * as THREE from './vendor/three/three.module.min.js';

const MAX = 28, FX = 4, R = .62, T = .17, GAP = .175, G = 17;
const GOLD = new THREE.Color(0xffbe4d), CORAL = new THREE.Color(0xff6f80);
// where the stacks stand, nearest to the middle first
const SPOTS = [[0, 0], [-1.34, .12], [1.34, .1], [-.68, 1.2], [.68, 1.22]];
const rnd = (a, b) => a + Math.random() * (b - a);

function coinShape() {
  const h = T / 2, p = [[0, h - .022], [.47, h - .022], [.5, h], [.58, h], [R, h - .035], [R, -h + .035], [.58, -h], [.5, -h], [.47, -h + .022], [0, -h + .022]];
  const pts = []; // doubled points keep the edges crisp
  p.forEach(([x, y], i) => { const v = new THREE.Vector2(x, y); pts.push(v); if (i && i < p.length - 1) pts.push(v.clone().add(new THREE.Vector2(0, 1e-4 * (i < 5 ? -1 : 1)))); });
  const g = new THREE.LatheGeometry(pts.reverse(), 40), a = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < a.count; i++) uv.setXY(i, a.getX(i) / (2 * R) + .5, .5 - a.getZ(i) / (2 * R));
  return g;
}
function coinFace() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); x.fillStyle = '#777'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = 22;
  x.beginPath(); x.moveTo(86, 166); x.lineTo(86, 122); x.arc(107, 117, 21, Math.PI, 0); x.lineTo(128, 166); x.moveTo(128, 122); x.arc(149, 117, 21, Math.PI, 0); x.lineTo(170, 166); x.stroke();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
// soft boxes of light, so that the metal has something to reflect
function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x6a5fb8);
  const box = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(0xffffff, 9, 9, 5, 0, 7, 1); box(0xfff0d8, 5, 3, 6, -7, 2, 3); box(0xa99cff, 5, 3, 6, 7, 2, -1); box(0xffffff, 2.5, 8, 2, 0, 1.5, 8);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
}

export function mount(host, { still = false, rtl = false, top = 0, onLost } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  const el = renderer.domElement; host.append(el);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 2, .1, 60), world = new THREE.Group();
  scene.add(world); scene.environment = studio(renderer);
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(-3, 8, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 20 }); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .42, color: 0x05031f }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const mesh = new THREE.InstancedMesh(coinShape(), new THREE.MeshStandardMaterial({ metalness: .78, roughness: .3, envMapIntensity: 1.25, bumpMap: coinFace(), bumpScale: 3 }), MAX + FX);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.count = 0; world.add(mesh);

  let frames = 0, heavy = 0, light = false, coins = [], flying = [], wide = 7, tall = 1, seen = true, raf = 0, last = 0, awake = 0, yaw = 0, turn = 0, drag = null, lean = 0, leanTo = 0, side = 0, sideTo = 0;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);

  const spread = (n, ow) => { // n coins over up to five stacks, uneven so that it reads as a pile
    const k = Math.min(5, Math.ceil(n / 4)), w = [1.35, 1.05, .8, .6, .45].slice(0, k), s = w.reduce((a, b) => a + b, 0), h = w.map(x => Math.max(1, Math.floor(n * x / s)));
    for (let d = n - h.reduce((a, b) => a + b, 0), i = 0; d; i = (i + 1) % k) { if (d > 0) { h[i]++; d--; } else if (h[i] > 1) { h[i]--; d++; } }
    const x = SPOTS.slice(0, k).map(p => p[0]); return { h, min: Math.min(...x) - R, max: Math.max(...x) + R, ow }; };
  function set(left, owe) {
    const sets = [left && spread(left, 0), owe && spread(owe, 1)].filter(Boolean), gap = .75;
    wide = sets.reduce((a, s) => a + s.max - s.min, 0) + gap * (sets.length - 1); tall = 0;
    let x = -wide / 2; const goal = [];
    for (const s of sets) { const at = x - s.min;
      s.h.forEach((n, k) => { tall = Math.max(tall, n * GAP); for (let i = 0; i < n; i++) goal.push({ ow: s.ow, i, tx: (at + SPOTS[k][0]) * (rtl ? -1 : 1) + rnd(-.035, .035), tz: SPOTS[k][1] - .45 + rnd(-.035, .035), ty: T / 2 + i * GAP }); });
      x += s.max - s.min + gap; }
    goal.sort((a, b) => a.i - b.i);
    const old = coins; coins = goal.map((g, n) => { const j = old.findIndex(c => c && c.ow === g.ow), o = j < 0 ? null : old[j]; if (o) old[j] = null;
      if (o) { const moved = Math.hypot(o.tx - g.tx, o.tz - g.tz) > .2 || o.ty !== g.ty; return { ...o, ...g, vy: moved ? rnd(2, 3.5) : o.vy, wait: 0 }; }
      return { ...g, x: g.tx + rnd(-.4, .4), z: g.tz + rnd(-.3, .3), y: still ? g.ty : 4.6 + g.i * .35, vy: 0, ry: rnd(0, 6.28), rx: still ? 0 : rnd(-1.2, 1.2), rz: still ? 0 : rnd(-1.2, 1.2), wait: still ? 0 : n * .032 }; });
    mesh.count = 0; size(); wake(4);
  }
  // one extra coin: money going out jumps off the pile, money coming in drops onto it
  function pulse(out) { if (still || !coins.length) return;
    const pile = coins.filter(c => !c.ow), a = (pile.length ? pile : coins).reduce((m, c) => c.ty > m.ty ? c : m);
    for (let i = 0; i < 2; i++) flying.push(out ? { out, x: a.tx, y: a.ty + .3, z: a.tz, vx: (rtl ? 1 : -1) * rnd(.3, 1.4), vy: rnd(5.5, 7), vz: rnd(1, 2), rx: 0, rz: 0, sx: rnd(7, 11), life: 1.5, wait: i * .14 } : { out, x: a.tx, y: 5, z: a.tz, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, sx: 7, floor: a.ty + .1, life: 1.5, wait: i * .2 });
    flying = flying.slice(-FX); wake(4); }
  function burst() { if (still) return; for (const c of coins) { c.vy = rnd(2.6, 5.6); c.rx += rnd(-.5, .5); c.rz += rnd(-.5, .5); c.x += rnd(-.12, .12); c.z += rnd(-.12, .12); c.sx = (Math.random() < .5 ? 1 : -1) * 2 * Math.PI; c.wait = 0; } wake(5); }

  function step(dt) {
    for (const c of coins) {
      if (c.wait > 0) { c.wait -= dt; continue; }
      c.vy -= G * dt; c.y += c.vy * dt;
      if (c.y <= c.ty) { c.y = c.ty; c.vy = c.vy < -1.6 ? -c.vy * .24 : 0; }
      const near = 1 - Math.exp(-dt * (c.y - c.ty < .5 ? 16 : 5)); c.x += (c.tx - c.x) * near; c.z += (c.tz - c.z) * near; c.rx -= c.rx * near; c.rz -= c.rz * near;
    }
    for (const f of flying) { if (f.wait > 0) { f.wait -= dt; continue; } f.vy -= G * .8 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.rx += f.sx * dt; f.life -= dt; if (!f.out && f.y < f.floor) f.life = 0; }
    flying = flying.filter(f => f.life > 0);
    if (drag == null) { turn *= Math.exp(-dt * 2.2); yaw += turn * dt; yaw += (0 - yaw) * (1 - Math.exp(-dt * 1.5)); }
    lean += (leanTo - lean) * (1 - Math.exp(-dt * 7)); side += (sideTo - side) * (1 - Math.exp(-dt * 5));
  }
  function draw(now) {
    const sway = still ? 0 : Math.sin(now / 1500) * .09 * Math.min(1, Math.max(0, (awake - now) / 1200));
    world.rotation.y = yaw + side + sway; let n = 0;
    const put = (c, col, s) => { mesh.setMatrixAt(n, M.compose(P.set(c.x, c.y, c.z), Q.setFromEuler(E.set(c.rx, c.ry || 0, c.rz)), s < 1 ? new THREE.Vector3(s, s, s) : ONE)); mesh.setColorAt(n++, col); };
    for (const c of coins) if (!(c.wait > 0)) put(c, c.ow ? CORAL : GOLD, 1);
    for (const f of flying) if (!(f.wait > 0)) put(f, f.out ? CORAL : GOLD, Math.min(1, f.life * 3));
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    place(); renderer.render(scene, cam);
  }
  function place() { // fit the pile in the width and in the height, whichever is tighter
    const half = Math.tan(cam.fov * Math.PI / 360), d = Math.max((wide + .5) / (2 * half * cam.aspect) + 1.2, (tall + 1.5) / (2 * half)), a = .46 + lean * .5;
    cam.position.set(0, .3 + tall * .42 + Math.sin(a) * d, Math.cos(a) * d); cam.lookAt(0, tall * .42, .1); }
  function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / (h - top); cam.setViewOffset(w, h - top, 0, -top, w, h); // the pile sits below the number, falling coins pass behind it
    cam.updateProjectionMatrix(); draw(performance.now()); }
  // drawing stops when nothing moves, when the pile is off screen and when the app is in the background
  function loop(now) { raf = 0; if (!seen || document.hidden || !host.isConnected) return;
    const real = Math.min(.3, Math.max(0, (now - last) / 1000)) || .016; last = now;
    for (let left = real; left > 0; left -= .03) step(Math.min(.03, left)); // same speed on slow phones, only fewer frames
    frames++; if (real > .05) heavy++; if (!light && frames > 8 && heavy > frames / 2) { light = true; renderer.setPixelRatio(1); size(); } else draw(now);
    if (now < awake || drag != null || flying.length || coins.some(c => c.wait > 0 || c.vy || c.y > c.ty || Math.abs(c.rx) > .01)) raf = requestAnimationFrame(loop); }
  function wake(sec = 3) { awake = Math.max(awake, performance.now() + sec * 1000);
    if (still) { coins.forEach(c => { c.y = c.ty; c.x = c.tx; c.z = c.tz; }); draw(0); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  new ResizeObserver(size).observe(host);
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(2); }).observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(2); });
  if (!still) {
    let moved = 0, t0 = 0;
    el.addEventListener('pointerdown', e => { drag = e.clientX; moved = 0; turn = 0; t0 = e.timeStamp; try { el.setPointerCapture(e.pointerId); } catch (_) { } wake(3); });
    el.addEventListener('pointermove', e => { if (drag == null) return; const d = e.clientX - drag, dt = Math.max(8, e.timeStamp - t0); t0 = e.timeStamp; drag = e.clientX; moved += Math.abs(d); yaw += d / 110; turn = d / 110 / dt * 1000; wake(3); });
    const up = e => { if (drag == null) return; drag = null; turn = Math.max(-9, Math.min(9, turn)); if (e.type === 'pointerup' && moved < 6) burst(); wake(4); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    addEventListener('scroll', () => { if (!seen) return; leanTo = Math.min(1, Math.max(0, scrollY / 320)); wake(.8); }, { passive: true });
  }
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); el.remove(); onLost && onLost(); });
  return { set, pulse, tilt(x) { if (Math.abs(x * .4 - sideTo) > .01) { sideTo = x * .4; if (seen) wake(.8); } }, get busy() { return !!raf; } };
}
