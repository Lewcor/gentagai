// GANTAG AI — "The Forge": the immersive 3D scene behind the public landing page.
//
// Story: one link goes in, a whole brand comes out. A platinum billet sits under a spindle gantry and is
// scanned (ice-blue laser, sparks). As the page scrolls the billet dissolves into ~56k particles that
// explode and re-form into one object per feature: a DNA helix (Teach), floating frames (Create), a score
// dial (Convert Score), a calendar + channel nodes (Campaigns), a globe (AI Visibility), a showroom
// pedestal (Products), a vault lattice (Brand HQ) and finally the GA mark.
//
// API: window.__gantagForge.mount(canvas) -> { setPos(p), state, dispose(), ready: Promise }
//   p is a float chapter position (0 = home ... 9 = enter). Scroll-driven, damped inside the scene so
//   nav jumps travel through the chapters instead of popping. Throws if WebGL is unavailable.
// Rebuild: esbuild (see fx-src/README.md) -> public/fx/gantag-forge.js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rad = (d) => (d * Math.PI) / 180;

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- target shapes (each: Float32Array n*3)
function build(n, seed, fn) {
  const out = new Float32Array(n * 3), r = rng(seed), v = [0, 0, 0];
  for (let i = 0; i < n; i++) { fn(i / n, r, v); out[i * 3] = v[0]; out[i * 3 + 1] = v[1]; out[i * 3 + 2] = v[2]; }
  return out;
}
const jit = (r, k) => (r() - 0.5) * k;

// BISHOP's face: a side-profile head silhouette, drawn to a canvas once and sampled into dots (same dots as every other chapter)
const FACE = [[30,160],[28,112],[22,88],[20,60],[28,32],[48,12],[74,8],[94,22],[102,44],[104,58],[108,70],[118,90],[108,97],[107,105],[103,110],[107,116],[102,126],[94,134],[80,138],[68,128],[64,140],[68,160]];
function shapeFace(n) {
  const W = 128, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.beginPath(); FACE.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
  const d = g.getImageData(0, 0, W, H).data, px = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4] > 128) px.push(x, y);
  const m = px.length / 2, sc = 3.9 / H;
  return build(n, 61, (u, r, v) => {
    let x, y;
    if (r() < 0.42) { const e = Math.floor(r() * FACE.length), a = FACE[e], b = FACE[(e + 1) % FACE.length], k = r(); x = a[0] + (b[0] - a[0]) * k; y = a[1] + (b[1] - a[1]) * k; }
    else { const j = Math.floor(r() * m) * 2; x = px[j] + r(); y = px[j + 1] + r(); }
    v[0] = -(x - 64) * sc; v[1] = -(y - 80) * sc + 0.05; v[2] = (r() + r() - 1) * 0.32;
  });
}
function shapeBillet(n) {
  const X = 3.4, Y = 1.5, Z = 1.5, A = [Y * Z, X * Z, X * Y].map((a) => a * 2), T = A[0] + A[1] + A[2];
  return build(n, 11, (u, r, v) => {
    if (r() < 0.2) { v[0] = (r() - 0.5) * X; v[1] = (r() - 0.5) * Y; v[2] = (r() - 0.5) * Z; return; }
    let a = r() * T, ax = 0; if (a > A[0]) { a -= A[0]; ax = 1; } if (ax === 1 && a > A[1]) { a -= A[1]; ax = 2; }
    const s = r() < 0.5 ? -0.5 : 0.5;
    v[0] = (r() - 0.5) * X; v[1] = (r() - 0.5) * Y; v[2] = (r() - 0.5) * Z; v[ax] = s * [X, Y, Z][ax];
  });
}
function shapeHelix(n) {
  return build(n, 21, (u, r, v) => {
    const k = r();
    const t = r(), y = lerp(-2.5, 2.5, t), a = t * TAU * 2.6;
    if (k < 0.42) { v[0] = Math.cos(a) * 0.95 + jit(r, 0.09); v[1] = y; v[2] = Math.sin(a) * 0.95 + jit(r, 0.09); }
    else if (k < 0.84) { v[0] = Math.cos(a + Math.PI) * 0.95 + jit(r, 0.09); v[1] = y; v[2] = Math.sin(a + Math.PI) * 0.95 + jit(r, 0.09); }
    else { const q = Math.round(t * 22) / 22, yy = lerp(-2.5, 2.5, q), aa = q * TAU * 2.6, m = r() * 2 - 1; v[0] = Math.cos(aa) * 0.95 * m; v[1] = yy; v[2] = Math.sin(aa) * 0.95 * m; }
  });
}
function shapeFrames(n) {
  // four floating proofs: copy (text lines), image (sun + hills), video (play), A/B (split)
  const F = [[-1.35, 0.95, 0.3, 0.22, 2.0, 1.3], [1.35, 0.85, -0.45, -0.2, 1.7, 1.7], [-1.2, -1.0, -0.35, 0.18, 1.5, 1.9], [1.45, -1.05, 0.4, -0.24, 2.0, 1.3]];
  return build(n, 31, (u, r, v) => {
    const k = Math.min(3, Math.floor(r() * 4)), [cx, cy, cz, ry, w, h] = F[k];
    let x, y;
    const q = r();
    if (q < 0.5) { const e = r() * 2 * (w + h); if (e < w) { x = e - w / 2; y = h / 2; } else if (e < w + h) { x = w / 2; y = h / 2 - (e - w); } else if (e < 2 * w + h) { x = w / 2 - (e - w - h); y = -h / 2; } else { x = -w / 2; y = -h / 2 + (e - 2 * w - h); } }
    else if (k === 0) { const row = Math.floor(r() * 5); y = h / 2 - 0.3 - row * 0.22; x = (r() - 0.5) * (row === 4 ? w * 0.5 : w * 0.78) - (row === 4 ? w * 0.14 : 0); }
    else if (k === 1) { if (r() < 0.4) { const a = r() * TAU, rr = 0.2 * Math.sqrt(r()); x = w * 0.18 + Math.cos(a) * rr; y = h * 0.22 + Math.sin(a) * rr; } else { const t = r(); x = (t - 0.5) * w * 0.8; y = -h * 0.15 + Math.abs(Math.sin(t * 5.2)) * 0.4 - 0.1; } }
    else if (k === 2) { const t = r(), s = r(); const ax = -0.2, ay = -0.35, bx = -0.2, by = 0.35, cxp = 0.38, cyp = 0; const e = Math.floor(r() * 3); const P = [[ax, ay], [bx, by], [cxp, cyp]]; const p0 = P[e], p1 = P[(e + 1) % 3]; x = lerp(p0[0], p1[0], t); y = lerp(p0[1], p1[1], t); void s; }
    else { if (r() < 0.45) { x = 0; y = (r() - 0.5) * h * 0.9; } else { const side = r() < 0.5 ? -1 : 1; x = side * (0.2 + r() * 0.7); y = -h / 2 + 0.25 + r() * (0.3 + (side > 0 ? 0.5 : 0.2)); } }
    const c = Math.cos(ry), s2 = Math.sin(ry);
    v[0] = cx + x * c; v[1] = cy + y; v[2] = cz + x * s2 + jit(r, 0.04);
  });
}
function shapeDial(n) {
  const a0 = rad(225), sweep = rad(270), R = 2.05;
  return build(n, 41, (u, r, v) => {
    const k = r();
    if (k < 0.26) { const a = a0 - r() * sweep, rr = R + jit(r, 0.1); v[0] = Math.cos(a) * rr; v[1] = Math.sin(a) * rr; v[2] = jit(r, 0.1); }
    else if (k < 0.7) { const a = a0 - r() * sweep * 0.87, rr = R + jit(r, 0.34); v[0] = Math.cos(a) * rr; v[1] = Math.sin(a) * rr; v[2] = jit(r, 0.3); }
    else if (k < 0.82) { const tk = Math.round(r() * 10), a = a0 - (tk / 10) * sweep, rr = R + 0.32 + r() * 0.3; v[0] = Math.cos(a) * rr; v[1] = Math.sin(a) * rr; v[2] = jit(r, 0.04); }
    else if (k < 0.93) { const a = a0 - sweep * 0.87, t = r() * 1.75; v[0] = Math.cos(a) * t; v[1] = Math.sin(a) * t; v[2] = jit(r, 0.06); }
    else { const a = r() * TAU, rr = 0.28 * Math.sqrt(r()); v[0] = Math.cos(a) * rr; v[1] = Math.sin(a) * rr; v[2] = jit(r, 0.1); }
  });
}
function shapeCalendar(n) {
  const nodes = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.3; nodes.push([Math.cos(a) * 3.1, Math.sin(a) * 1.9 + 0.1, Math.sin(a * 2) * 0.9]); }
  return build(n, 51, (u, r, v) => {
    const k = r();
    if (k < 0.5) { const c = Math.floor(r() * 7), rw = Math.floor(r() * 5); const e = r() * 4, cs = 0.46; let x = 0, y = 0; if (e < 1) { x = e * cs; y = 0; } else if (e < 2) { x = cs; y = (e - 1) * cs; } else if (e < 3) { x = cs - (e - 2) * cs; y = cs; } else { x = 0; y = cs - (e - 3) * cs; } v[0] = (c - 3) * 0.52 + x - cs / 2; v[1] = (2 - rw) * 0.52 + y - cs / 2 - 0.1; v[2] = jit(r, 0.03); }
    else if (k < 0.82) { const nd = nodes[Math.floor(r() * 8)], a = r() * TAU, b = Math.acos(2 * r() - 1), rr = 0.2 * Math.cbrt(r()); v[0] = nd[0] + Math.sin(b) * Math.cos(a) * rr; v[1] = nd[1] + Math.sin(b) * Math.sin(a) * rr; v[2] = nd[2] + Math.cos(b) * rr; }
    else { const nd = nodes[Math.floor(r() * 8)], t = r(); v[0] = nd[0] * t; v[1] = nd[1] * t - 0.1 * (1 - t); v[2] = nd[2] * t + jit(r, 0.03); }
  });
}
function shapeGlobe(n) {
  return build(n, 61, (u, r, v) => {
    const k = r();
    if (k < 0.58) { const z = 2 * r() - 1, a = r() * TAU, s = Math.sqrt(1 - z * z), lat = Math.floor((z + 1) * 3.5) / 3.5 - 1; const bias = r() < 0.35 ? lat : z; const zz = bias, ss = Math.sqrt(Math.max(0, 1 - zz * zz)); void s; v[0] = Math.cos(a) * ss * 1.7; v[1] = zz * 1.7; v[2] = Math.sin(a) * ss * 1.7; }
    else if (k < 0.9) { const ring = Math.floor(r() * 3), a = r() * TAU, R = 2.25; const tilt = [rad(20), rad(-35), rad(78)][ring]; const x = Math.cos(a) * R, y = jit(r, 0.04), z = Math.sin(a) * R; v[0] = x; v[1] = y * Math.cos(tilt) - z * Math.sin(tilt); v[2] = y * Math.sin(tilt) + z * Math.cos(tilt); }
    else { const j = Math.floor(r() * 7), a = (j / 7) * TAU + 0.5, el = Math.sin(j * 2.3) * 0.6, c = [Math.cos(a) * 2.9 * Math.cos(el), Math.sin(el) * 2.9, Math.sin(a) * 2.9 * Math.cos(el)], rr = 0.16 * Math.cbrt(r()), p = r() * TAU, q = Math.acos(2 * r() - 1); v[0] = c[0] + Math.sin(q) * Math.cos(p) * rr; v[1] = c[1] + Math.sin(q) * Math.sin(p) * rr; v[2] = c[2] + Math.cos(q) * rr; }
  });
}
function shapePedestal(n) {
  return build(n, 71, (u, r, v) => {
    const k = r();
    if (k < 0.34) { const a = r() * TAU, rr = r() < 0.5 ? 2.0 : 1.55 + r() * 0.45, y = -1.7 + (r() < 0.5 ? 0 : 0.28); v[0] = Math.cos(a) * rr; v[1] = y + jit(r, 0.02); v[2] = Math.sin(a) * rr; }
    else if (k < 0.82) { const s = 1.25, ax = Math.floor(r() * 3), sg = r() < 0.5 ? -0.5 : 0.5; let x = (r() - 0.5) * s, y = (r() - 0.5) * s, z = (r() - 0.5) * s; if (ax === 0) x = sg * s; else if (ax === 1) y = sg * s; else z = sg * s; const a = rad(32), c = Math.cos(a), si = Math.sin(a); v[0] = x * c - z * si; v[1] = y + 0.35; v[2] = x * si + z * c; }
    else { const y = -1.4 + r() * 3.2, rr = (0.5 + (y + 1.4) * 0.12) * Math.sqrt(r()), a = r() * TAU; v[0] = Math.cos(a) * rr * 1.5; v[1] = y; v[2] = Math.sin(a) * rr * 1.5; }
  });
}
function shapeVault(n) {
  return build(n, 81, (u, r, v) => {
    const k = r();
    if (k < 0.46) { v[0] = (Math.floor(r() * 5) - 2) * 0.62; v[1] = (Math.floor(r() * 5) - 2) * 0.62; v[2] = (Math.floor(r() * 5) - 2) * 0.62; v[0] += jit(r, 0.05); v[1] += jit(r, 0.05); v[2] += jit(r, 0.05); }
    else if (k < 0.86) { const e = Math.floor(r() * 12), t = (r() - 0.5) * 3.0, h = 1.5; const E = [[1, -1, -1], [1, 1, -1], [1, -1, 1], [1, 1, 1], [0, -1, -1], [0, 1, -1], [0, -1, 1], [0, 1, 1], [2, -1, -1], [2, 1, -1], [2, -1, 1], [2, 1, 1]][e]; const p = [0, 0, 0]; const ax = E[0]; if (ax === 1) { p[1] = t; p[0] = E[1] * h; p[2] = E[2] * h; } else if (ax === 0) { p[0] = t; p[1] = E[1] * h; p[2] = E[2] * h; } else { p[2] = t; p[0] = E[1] * h; p[1] = E[2] * h; } v[0] = p[0]; v[1] = p[1]; v[2] = p[2]; }
    else { const a = r() * TAU, b = Math.acos(2 * r() - 1), rr = 0.42 * Math.cbrt(r()); v[0] = Math.sin(b) * Math.cos(a) * rr; v[1] = Math.sin(b) * Math.sin(a) * rr; v[2] = Math.cos(b) * rr; }
  });
}
function shapeRing(n) {
  return build(n, 91, (u, r, v) => { const a = r() * TAU, rr = 2 + jit(r, 0.2); v[0] = Math.cos(a) * rr; v[1] = Math.sin(a) * rr; v[2] = jit(r, 0.2); });
}
// the approved GA mark, sampled from its own alpha channel so the final form is the real logo
function markShape(img, n) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S).data, px = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 110) px.push(x, y);
  if (px.length < 200) return null;
  const m = px.length / 2;
  return build(n, 101, (u, r, v) => { const j = Math.floor(r() * m) * 2; v[0] = ((px[j] + r()) / S - 0.5) * 4.6; v[1] = -((px[j + 1] + r()) / S - 0.5) * 4.6; v[2] = jit(r, 0.18); });
}

// ---------------------------------------------------------------- chapter camera + layout
// [azimuth°, elevation°, distance, targetY, shiftX(desktop), shiftY(mobile)]
const CAM = [
  [4, 5, 8.8, 0.0, 0.24, 0.2], [-14, 4, 10.2, 0.0, 0.2, 0.2], [18, 6, 9.8, 0.0, -0.2, 0.2], [0, 2, 10.9, 0.0, 0.2, 0.2], [-22, 15, 10.4, 0.0, -0.2, 0.2],
  [16, 8, 9.8, 0.0, 0.2, 0.2], [-12, 9, 9.2, 0.0, -0.2, 0.2], [26, 16, 9.8, 0.0, 0.2, 0.2], [0, 6, 14, 0.0, 0.0, 0.0], [0, 0, 8.8, 0.0, 0.0, 0.12],
];
const SHAPE_OF = [0, 1, 2, 3, 4, 5, 6, 7, 7, 8]; // plans keeps the vault, enter forms the mark
const ICE = [0.15, 0.3, 0.2, 0.55, 0.25, 0.5, 0.2, 0.35, 0.2, 0.45];

// ---------------------------------------------------------------- scene
function mount(canvas) {
  const coarse = window.matchMedia('(pointer:coarse)').matches, mobile = window.innerWidth < 760 || coarse;
  const N = mobile ? 26000 : 56000;
  const r = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance', alpha: false });
  if (!r.getContext()) throw new Error('no webgl');
  let dprCap = mobile ? 1.5 : 2;
  r.setClearColor(0x050609, 1);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 80);

  // --- environment: dark room, three strip lights (what makes the billet read as platinum)
  const env = (() => {
    const s = new THREE.Scene(); s.background = new THREE.Color(0x04060a);
    const strip = (w, h, x, y, z, rx, ry, k, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m); };
    strip(14, 0.9, 0, 6, 0, Math.PI / 2, 0, 7, 0xffffff); strip(0.6, 7, -6, 1.5, 1, 0, Math.PI / 2, 3, 0xe6eef6); strip(0.6, 7, 6, 0.5, -2, 0, Math.PI / 2, 3, 0xffffff); strip(10, 0.5, 0, -1.5, 6, 0, 0, 0.7, 0x88deff);
    const pm = new THREE.PMREMGenerator(r); const t = pm.fromScene(s, 0.02).texture; pm.dispose(); return t;
  })();
  scene.environment = env;

  // --- floor glow
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 1 }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vP; uniform float uA,uT; void main(){ float d=length(vP); float g=exp(-d*d*0.075)*0.2; float ring=smoothstep(0.03,0.0,abs(fract(d*0.5)-0.5)-0.47)*exp(-d*0.3)*0.1; vec2 q=abs(fract(vP*0.5)-0.5); float grid=smoothstep(0.02,0.0,min(q.x,q.y))*exp(-d*d*0.03)*0.09; gl_FragColor=vec4(vec3(0.53,0.87,1.0)*(g+ring+grid)*uA,1.0); }',
  }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.78; scene.add(floor);

  // --- billet (platinum, brushed) with a noise dissolve + ice-blue edge
  const rough = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#6a6a6a'; g.fillRect(0, 0, 512, 512); const q = rng(5); for (let i = 0; i < 1800; i++) { const v = 70 + q() * 90; g.fillStyle = `rgba(${v},${v},${v},${0.15 + q() * 0.4})`; g.fillRect(q() * 512, q() * 512, 20 + q() * 200, 1); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const billetMat = new THREE.MeshPhysicalMaterial({ color: 0xb9c3cf, metalness: 1, roughness: 0.42, roughnessMap: rough, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 1.25 });
  let dissolve = null;
  billetMat.onBeforeCompile = (sh) => {
    sh.uniforms.uDis = { value: 0 }; dissolve = sh.uniforms.uDis;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;').replace('#include <project_vertex>', '#include <project_vertex>\nvWPos=(modelMatrix*vec4(transformed,1.0)).xyz;');
    const noise = 'varying vec3 vWPos; uniform float uDis;\nfloat hs(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + noise)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat dn=vn(vWPos*2.6)*0.65+vn(vWPos*6.0)*0.35; float dv=dn*0.7+(vWPos.x*0.1+0.5)*0.3; float th=uDis*1.25-0.12; if(dv<th) discard; float edge=1.0-smoothstep(0.0,0.08,dv-th);')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb+=vec3(0.53,0.87,1.0)*edge*3.2*step(0.001,uDis);');
  };
  const billet = new THREE.Mesh(new RoundedBoxGeometry(3.4, 1.5, 1.5, 5, 0.09), billetMat);
  scene.add(billet);

  // --- spindle gantry + laser scan
  const rig = new THREE.Group(); scene.add(rig);
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa6b3, metalness: 1, roughness: 0.3, envMapIntensity: 1.1 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b222b, metalness: 0.8, roughness: 0.5 });
  const rails = [-1.9, 1.9].map((z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 7.4, 12), steel); m.rotation.z = Math.PI / 2; m.position.set(0, 2.5, z); scene.add(m); return m; });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 4.1), dark); bridge.position.set(0, 2.5, 0); rig.add(bridge);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.42), steel); head.position.set(0, 2.15, 0); rig.add(head);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.05, 0.7, 20), steel); spindle.position.set(0, 1.55, 0); rig.add(spindle);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0xe9f6ff, metalness: 1, roughness: 0.2, emissive: 0x88deff, emissiveIntensity: 0.6 })); tip.rotation.x = Math.PI; tip.position.set(0, 1.1, 0); rig.add(tip);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x88deff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 1.5), lineMat); laser.rotation.x = -Math.PI / 2; laser.position.y = 0.756; scene.add(laser);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.6), new THREE.MeshBasicMaterial({ color: 0x88deff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = 0.95; scene.add(beam);

  // --- sparks
  const SP = mobile ? 90 : 220, spPos = new Float32Array(SP * 3), spVel = new Float32Array(SP * 3), spLife = new Float32Array(SP), spCol = new Float32Array(SP * 3);
  for (let i = 0; i < SP; i++) { spPos[i * 3 + 1] = -50; spLife[i] = 0; }
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: 0.085, map: dot, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  sparks.frustumCulled = false; scene.add(sparks);

  // --- BISHOP: a small holographic guide figure that stands beside each feature and points at it
  const figU = { uBase: { value: 0 }, uSc: { value: 1 }, uT: { value: 0 }, uTalk: { value: 0 } };
  const figMat = new THREE.ShaderMaterial({
    uniforms: figU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'uniform float uBase,uSc; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 wp=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-wp.xyz); vY=(wp.y-uBase)/uSc; gl_Position=projectionMatrix*viewMatrix*wp; }',
    fragmentShader: 'uniform float uT,uTalk; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.0); float sc=0.78+0.22*sin(vY*42.-uT*2.4); vec3 ice=vec3(.53,.87,1.); vec3 col=ice*(f*1.5+0.2+uTalk*0.22)*sc+vec3(.9,.96,1.)*pow(f,5.)*.9; float a=(f*0.8+0.34)*smoothstep(-0.32,0.22,vY); gl_FragColor=vec4(col*a*1.25,a); }',
  });
  const fig = new THREE.Group(); scene.add(fig);
  const body = new THREE.Group(); fig.add(body);
  const prof = [[0.0, -0.3], [0.04, -0.1], [0.13, 0.3], [0.2, 0.7], [0.27, 1.0], [0.3, 1.14], [0.22, 1.25], [0.08, 1.31]].map((q) => new THREE.Vector2(q[0], q[1]));
  body.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 28), figMat));
  const fHead = new THREE.Group(); fHead.position.set(0, 1.53, 0); body.add(fHead);
  fHead.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), figMat));
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.16, 12), figMat); neck.position.set(0, 1.35, 0); body.add(neck);
  const visorMat = new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const visor = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.032), visorMat); visor.position.set(0, 0.01, 0.168); fHead.add(visor);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.006, 8, 64), new THREE.MeshBasicMaterial({ color: 0x88deff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); halo.rotation.x = Math.PI / 2; halo.position.set(0, 0.3, 0); fHead.add(halo);
  const arm = (sx) => { const sh = new THREE.Group(); sh.position.set(sx * 0.3, 1.12, 0); body.add(sh); sh.add(new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), figMat)); const up = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.3, 4, 10), figMat); up.position.y = -0.2; sh.add(up); const fa = new THREE.Group(); fa.position.y = -0.4; sh.add(fa); const lo = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.3, 4, 10), figMat); lo.position.y = -0.19; fa.add(lo); return { sh, fa }; };
  const armR = arm(1), armL = arm(-1);
  const FIG = { x: [2.7, -3.1, 3.1, -3.1, 3.2, -3.1, 3.1, -3.1, 3.4, 3.4], y: -1.05, z: [2.3, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1] };

  // --- the particle system
  const T = [shapeFace(N), shapeHelix(N), shapeFrames(N), shapeDial(N), shapeCalendar(N), shapeGlobe(N), shapePedestal(N), shapeVault(N), shapeRing(N)];
  const gA = new Float32Array(T[0]), gB = new Float32Array(T[1]), aR = new Float32Array(N * 4); { const q = rng(3); for (let i = 0; i < N; i++) { const x = q() * 2 - 1, y = q() * 2 - 1, z = q() * 2 - 1, l = Math.hypot(x, y, z) || 1; aR[i * 4] = x / l; aR[i * 4 + 1] = y / l; aR[i * 4 + 2] = z / l; aR[i * 4 + 3] = q(); } }
  const geo = new THREE.BufferGeometry();
  const bA = new THREE.BufferAttribute(gA, 3), bB = new THREE.BufferAttribute(gB, 3); bA.setUsage(THREE.DynamicDrawUsage); bB.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('aA', bA); geo.setAttribute('aB', bB); geo.setAttribute('aR', new THREE.BufferAttribute(aR, 4));
  const U = { uM: { value: 0 }, uT: { value: 0 }, uExp: { value: 1.7 }, uSize: { value: mobile ? 2.9 : 2.3 }, uDpr: { value: 1 }, uAlpha: { value: 0 }, uIce: { value: 0.2 }, uRep: { value: 0 }, uRO: { value: new THREE.Vector3() }, uRD: { value: new THREE.Vector3(0, 0, -1) } };
  const pmat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aA; attribute vec3 aB; attribute vec4 aR; uniform float uM,uT,uExp,uSize,uDpr,uAlpha,uIce,uRep; uniform vec3 uRO,uRD; varying float vA; varying vec3 vC;
void main(){ float d=aR.w; float tt=clamp((uM-d*0.42)/0.58,0.,1.); float e=tt*tt*(3.-2.*tt); vec3 p=mix(aA,aB,e); float bump=sin(3.14159*tt);
 p+=aR.xyz*bump*uExp*(0.5+d); float an=bump*1.3*(d-0.5); float c=cos(an),s=sin(an); p.xz=mat2(c,-s,s,c)*p.xz;
 p+=vec3(sin(uT*0.7+aR.x*20.),cos(uT*0.6+aR.y*20.),sin(uT*0.5+aR.z*20.))*0.03;
 vec3 rel=p-uRO; vec3 cp=uRO+uRD*dot(rel,uRD); vec3 aw=p-cp; float dist=length(aw); float f=exp(-dist*dist/0.32)*uRep; p+=normalize(aw+vec3(1e-4))*f*0.6;
 vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
 gl_PointSize=uSize*uDpr*(9.0/-mv.z)*(0.6+0.8*d)*(1.+f*1.6);
 float pulse=smoothstep(0.93,1.0,sin(p.y*1.5-uT*1.1)*0.5+0.5);
 vec3 pearl=vec3(0.93,0.95,0.98),ice=vec3(0.53,0.87,1.0);
 vC=mix(pearl,ice,clamp(uIce*(0.35+d)+pulse*0.8+f*0.9,0.,1.))*(0.7+pulse*1.3+f*0.8);
 vA=uAlpha*(0.5+0.5*d); }`,
    fragmentShader: 'varying float vA; varying vec3 vC; void main(){ float q=length(gl_PointCoord-0.5); if(q>0.5) discard; float a=smoothstep(0.5,0.0,q); gl_FragColor=vec4(vC,a*a*vA*0.9); }',
  });
  const pts = new THREE.Points(geo, pmat); pts.frustumCulled = false; scene.add(pts);

  // --- state
  const S = { tp: 0, dp: 0, pi: -1, w: 0, h: 0, raf: 0, dead: false, last: performance.now(), t: 0, px: 0, py: 0, tx: 0, ty: 0, fast: 0, slow: 0, ema: 16, drawFrac: 1, hidden: false, talk: 0, talkT: 0 };
  const ray = new THREE.Raycaster();
  function load(buf, shape) { buf.array.set(T[shape]); buf.needsUpdate = true; }
  function setPair(i) { if (i === S.pi) return; S.pi = i; load(bA, SHAPE_OF[Math.min(9, i)]); load(bB, SHAPE_OF[Math.min(9, i + 1)]); }
  setPair(0);

  let readyRes; const ready = new Promise((res) => { readyRes = res; });
  const img = new Image(); img.onload = () => { const m = markShape(img, N); if (m) { T[8] = m; S.pi = -1; setPair(Math.min(9, Math.floor(S.dp))); } }; img.src = '/brand/gantag-mark.png';

  function size() {
    const W = Math.max(1, canvas.clientWidth), H = Math.max(1, canvas.clientHeight); if (W === S.w && H === S.h) return;
    S.w = W; S.h = H; const dpr = Math.min(window.devicePixelRatio || 1, dprCap); r.setPixelRatio(dpr); r.setSize(W, H, false); U.uDpr.value = dpr; cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  let moved = false;
  const onMove = (e) => { moved = true; S.tx = (e.clientX / window.innerWidth) * 2 - 1; S.ty = -((e.clientY / window.innerHeight) * 2 - 1); };
  const onVis = () => { S.hidden = document.hidden; if (!S.hidden) S.last = performance.now(); };
  window.addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('visibilitychange', onVis);

  const camAt = (i) => CAM[Math.max(0, Math.min(9, i))];
  const emit = (x, y, z, k) => { for (let n = 0; n < k; n++) { let i = -1; for (let j = 0; j < SP; j++) if (spLife[j] <= 0) { i = j; break; } if (i < 0) return; spPos[i * 3] = x; spPos[i * 3 + 1] = y; spPos[i * 3 + 2] = z; const a = Math.random() * TAU, v = 1.2 + Math.random() * 2.2; spVel[i * 3] = Math.cos(a) * v; spVel[i * 3 + 1] = 1.2 + Math.random() * 2.4; spVel[i * 3 + 2] = Math.sin(a) * v; spLife[i] = 0.5 + Math.random() * 0.7; } };

  function frame(now) {
    if (S.dead) return; S.raf = requestAnimationFrame(frame); if (S.hidden) return;
    const dt = Math.min(0.05, (now - S.last) / 1000); S.last = now; S.t += dt; size();
    // adaptive quality: step the pixel ratio, then the particle count, down if the device can't hold ~30fps
    S.ema = lerp(S.ema, dt * 1000, 0.04);
    if (S.ema > 36 && S.t > 2) { S.slow++; } else S.slow = 0;
    if (S.slow > 45) { S.slow = 0; if (dprCap > 1) { dprCap = Math.max(1, dprCap - 0.5); S.w = 0; } else if (S.drawFrac > 0.45) { S.drawFrac -= 0.18; geo.setDrawRange(0, Math.floor(N * S.drawFrac)); } }

    // damped chapter position; travels faster the further it has to go
    const diff = S.tp - S.dp; S.dp += diff * (1 - Math.exp(-dt * (4.5 + Math.abs(diff) * 2.2)));
    const p = clamp(S.dp, 0, 9), i = Math.min(8, Math.floor(p)), f = p - i; setPair(i);
    U.uM.value = clamp((f - 0.22) / 0.56, 0, 1); U.uT.value = S.t;
    U.uAlpha.value = Math.max(sm(0.0, 0.34, p), 1 - sm(0.04, 0.3, p)) * (1 - 0.72 * sm(7.5, 8.0, p) * (1 - sm(8.2, 8.9, p)));
    U.uIce.value = lerp(ICE[i], ICE[i + 1], sm(0.3, 0.7, f));
    if (dissolve) dissolve.value = sm(0.02, 0.4, p);
    billet.visible = false; floor.material.uniforms.uA.value = 1 - sm(0.2, 0.9, p) * 0.55;
    const hero = 1 - sm(0.05, 0.4, p);
    rig.visible = false; rails.forEach((m) => { m.visible = false; }); laser.visible = beam.visible = false; sparks.visible = false;
    billet.rotation.y = Math.sin(S.t * 0.25) * 0.05;

    // spindle scans the billet (x sweep + z pass); the laser line follows
    const sx = Math.sin(S.t * 0.55) * 1.35, sz = Math.sin(S.t * 1.3) * 0.5;
    rig.position.x = sx; head.position.z = sz; spindle.position.z = sz; tip.position.z = sz; bridge.position.z = 0;
    const lift = sm(0.02, 0.3, p) * 2.2; rig.position.y = lift; rails.forEach((m) => { m.position.y = 2.5 + lift; });
    laser.position.x = sx; laser.scale.y = 1; lineMat.opacity = 0.9 * hero; beam.position.set(sx, 0.95 + lift * 0, sz); beam.scale.y = 1; beam.material.opacity = 0.45 * hero; beam.rotation.y = Math.PI / 2 * 0;
    if (false) emit(sx, 0.78, sz, Math.random() < 0.9 ? 2 : 0);
    for (let j = 0; j < SP; j++) { if (spLife[j] > 0) { spLife[j] -= dt; spVel[j * 3 + 1] -= 7 * dt; spPos[j * 3] += spVel[j * 3] * dt; spPos[j * 3 + 1] += spVel[j * 3 + 1] * dt; spPos[j * 3 + 2] += spVel[j * 3 + 2] * dt; if (spPos[j * 3 + 1] < 0.76) { spPos[j * 3 + 1] = 0.76; spVel[j * 3 + 1] *= -0.3; } const k = clamp(spLife[j] / 0.8, 0, 1) * hero; spCol[j * 3] = 0.6 + 0.4 * k; spCol[j * 3 + 1] = 0.85 * k + 0.1; spCol[j * 3 + 2] = k; } else { spPos[j * 3 + 1] = -50; spCol[j * 3] = spCol[j * 3 + 1] = spCol[j * 3 + 2] = 0; } }
    spGeo.attributes.position.needsUpdate = true; spGeo.attributes.color.needsUpdate = true;

    // BISHOP guide figure: stands beside the feature, turns toward it, points at it, listens to the pointer
    { const fx = lerp(FIG.x[i], FIG.x[Math.min(9, i + 1)], sm(0.2, 0.8, f)), mob0 = S.w < 760;
      const hz = hero; // 1 at home: BISHOP is the hero, big, facing us
      const px0 = mob0 ? fx * 0.9 : fx, py0 = FIG.y + Math.sin(S.t * 1.3) * 0.05 + (mob0 ? 0.2 : 0), pz0 = lerp(FIG.z[i], FIG.z[Math.min(9, i + 1)], sm(0.2, 0.8, f));
      fig.position.set(lerp(px0, 0, hz), lerp(py0, mob0 ? -1.1 : -1.25, hz), lerp(pz0, 0, hz));
      fig.scale.setScalar(lerp(mob0 ? 0.56 : 0.86, mob0 ? 1.35 : 1.85, hz));
      fig.visible = false; const toObj = Math.atan2(-px0, -pz0); fig.rotation.y = lerp(lerp(toObj, 0, 0.32 + S.talk * 0.35), Math.sin(S.t * 0.4) * 0.12, hz);
      S.talk = lerp(S.talk, S.talkT, 1 - Math.exp(-dt * 6)); figU.uT.value = S.t; figU.uBase.value = fig.position.y; figU.uSc.value = fig.scale.x; figU.uTalk.value = S.talk;
      fHead.rotation.y = S.px * 0.45 - fig.rotation.y * 0.3; fHead.rotation.x = -S.py * 0.15 + Math.sin(S.t * 9) * 0.03 * S.talk;
      armR.sh.rotation.set(-1.5 + Math.sin(S.t * 1.6) * 0.05, -0.1, -0.12); armR.fa.rotation.x = -0.25 + Math.sin(S.t * 2.1) * 0.06 - S.talk * Math.sin(S.t * 7) * 0.08;
      armL.sh.rotation.set(-0.12, 0, 0.14); armL.fa.rotation.x = -0.18;
      visor.scale.x = 1 + S.talk * Math.abs(Math.sin(S.t * 11)) * 0.35; visorMat.opacity = 0.6 + 0.4 * Math.abs(Math.sin(S.t * 1.7)) + S.talk * 0.3; }
    // camera: orbit values blended between chapters, with pointer parallax
    S.px = lerp(S.px, S.tx, 1 - Math.exp(-dt * 4)); S.py = lerp(S.py, S.ty, 1 - Math.exp(-dt * 4));
    const k = sm(0.2, 0.8, f), a = camAt(i), b = camAt(i + 1);
    const az = rad(lerp(a[0], b[0], k)) + (S.px * 0.12 + Math.sin(S.t * 0.15) * 0.04) * (1 - hero), el = rad(lerp(a[1], b[1], k)) + S.py * 0.06 * (1 - hero), di = Math.max(lerp(a[2], b[2], k), 6.6 / (2 * Math.tan(rad(17)) * cam.aspect));
    cam.position.set(Math.sin(az) * Math.cos(el) * di, Math.sin(el) * di + lerp(a[3], b[3], k), Math.cos(az) * Math.cos(el) * di); cam.lookAt(0, lerp(a[3], b[3], k), 0);
    const mob = S.w < 760, sx2 = mob ? 0 : lerp(a[4], b[4], k), sy2 = mob ? lerp(a[5], b[5], k) : 0;
    cam.setViewOffset(S.w, S.h, -sx2 * S.w, sy2 * S.h, S.w, S.h);
    // pointer ray for the particle repel
    ray.setFromCamera({ x: S.px, y: S.py }, cam); U.uRO.value.copy(ray.ray.origin); U.uRD.value.copy(ray.ray.direction);
    U.uRep.value = (coarse || !moved) ? 0 : lerp(U.uRep.value, 1, 1 - Math.exp(-dt * 2));
    r.render(scene, cam);
    if (readyRes) { readyRes(true); readyRes = null; }
  }
  size(); S.raf = requestAnimationFrame(frame);

  return {
    ready, state: S,
    setPos(v) { S.tp = clamp(v, 0, 9); },
    setTalk(on) { S.talkT = on ? 1 : 0; },
    dispose() {
      S.dead = true; cancelAnimationFrame(S.raf); window.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); });
      env.dispose(); rough.dispose(); dot.dispose(); r.dispose(); r.forceContextLoss();
    },
  };
}

window.__gantagForge = { mount };
