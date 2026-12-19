// GENTAGAI — the "new world" landing scene.
// One fixed canvas (#gw-canvas, rendered by LandingView). A living particle mass morphs through
// five worlds as you scroll (mass -> orbit ring -> terrain -> galaxy -> focus), a chrome ring
// circles it, stars drift behind. Cursor pushes particles. Pauses when the canvas is gone.
// Rebuild: see README (esbuild -> public/fx/gentagai-world.js).
import * as THREE from 'three';

if (window.__gentagaiWorld) throw new Error('world booted');
window.__gentagaiWorld = true;

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
if (!hasGL) throw new Error('no gl');

const ptr = { x: 0, y: 0, sx: 0, sy: 0, on: false };
addEventListener('pointermove', (e) => { ptr.on = true; ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = -(e.clientY / innerHeight * 2 - 1); }, { passive: true });

const rnd = Math.random;
function gen(n) {
  const t = Array.from({ length: 5 }, () => new Float32Array(n * 3));
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const k = i * 3; seed[i] = rnd();
    // 0 — organic mass
    { const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u);
      const dx = s * Math.cos(a), dy = u, dz = s * Math.sin(a);
      let r = 1.5 * (0.12 + 0.88 * Math.cbrt(rnd()));
      r *= 1 + 0.26 * Math.sin(3.1 * dx + 1.3) * Math.sin(2.6 * dy + .4) + 0.14 * Math.sin(5.2 * dz + 2.1 * dx);
      t[0][k] = dx * r; t[0][k + 1] = dy * r; t[0][k + 2] = dz * r; }
    // 1 — orbit ring
    { const a = rnd() * 6.2832, b = rnd() * 6.2832, R = 2.15, rr = 0.5 * Math.sqrt(rnd());
      t[1][k] = (R + rr * Math.cos(b)) * Math.cos(a); t[1][k + 1] = rr * Math.sin(b); t[1][k + 2] = (R + rr * Math.cos(b)) * Math.sin(a); }
    // 2 — terrain (a world to fly over)
    { const x = (rnd() * 2 - 1) * 4.6, z = (rnd() * 2 - 1) * 3.4;
      const y = Math.sin(x * 1.1) * Math.cos(z * 0.9) * 0.55 + 0.22 * Math.sin(x * 2.3 + z * 1.7) - 1.0;
      t[2][k] = x; t[2][k + 1] = y; t[2][k + 2] = z; }
    // 3 — galaxy
    { const arm = Math.floor(rnd() * 3), rr = Math.pow(rnd(), 0.6) * 3.3, a = rr * 1.25 + arm * 2.0944 + (rnd() - .5) * .55;
      t[3][k] = Math.cos(a) * rr; t[3][k + 1] = (rnd() - .5) * 0.3 * (1 - rr / 3.3); t[3][k + 2] = Math.sin(a) * rr; }
    // 4 — focus: tight shell + halo
    { const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u), halo = rnd() < 0.3, r = halo ? 2 + rnd() * 1.4 : 1.15 + rnd() * 0.06;
      t[4][k] = s * Math.cos(a) * r; t[4][k + 1] = u * r; t[4][k + 2] = s * Math.sin(a) * r; }
  }
  return { t, seed };
}

const VERT = `
attribute vec3 p0; attribute vec3 p1; attribute vec3 p2; attribute vec3 p3; attribute vec3 p4; attribute float aSeed;
uniform float uMorph; uniform float uTime; uniform float uSize; uniform vec2 uPtr; uniform float uPx;
varying vec3 vColor; varying float vA;
vec3 pick(float i){ if(i<.5) return p0; if(i<1.5) return p1; if(i<2.5) return p2; if(i<3.5) return p3; return p4; }
void main(){
  float f = floor(uMorph); float t = uMorph - f; t = t*t*(3.-2.*t);
  vec3 p = mix(pick(f), pick(min(f+1.,4.)), t);
  float tr = sin(t*3.14159);
  p += vec3(sin(aSeed*40.+uTime), cos(aSeed*31.+uTime*1.1), sin(aSeed*23.-uTime*.9)) * .38 * tr;
  p += vec3(sin(uTime*.6+aSeed*20.), cos(uTime*.5+aSeed*17.), sin(uTime*.4+aSeed*13.)) * .035;
  vec4 mv = modelViewMatrix * vec4(p,1.);
  vec4 cp = projectionMatrix * mv;
  vec2 ndc = cp.xy / cp.w; vec2 d = ndc - uPtr; float k = exp(-dot(d*vec2(1.4,1.),d*vec2(1.4,1.))*16.);
  cp.xy += normalize(d+1e-4) * k * .09 * cp.w;
  gl_Position = cp;
  gl_PointSize = uSize * uPx * (.55 + aSeed*1.25) * (7.5 / -mv.z);
  float h = smoothstep(-1.6, 1.8, p.x*.6 + p.y*.7 + sin(aSeed*6.)*.45);
  vec3 violet = vec3(.545,.424,1.), cyan = vec3(.239,.878,1.), pink = vec3(1.,.48,.85);
  vColor = mix(violet, cyan, h);
  vColor = mix(vColor, pink, step(.94, aSeed) * .85);
  vColor *= .7 + aSeed*.8;
  vA = .7 + .3 * aSeed;
}`;
const FRAG = `
precision mediump float; varying vec3 vColor; varying float vA;
void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); a *= a; gl_FragColor = vec4(vColor, a * vA); }`;

let cur = null;
function build(canvas) {
  const mobile = innerWidth < 760;
  const N = mobile ? 9000 : 26000;
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  r.setClearColor(0x000000, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.9;

  // chrome ring needs an environment
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color(0x05030d);
  const strip = (w, h, c, i, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m); };
  strip(12, 3, 0x8b6cff, 14, -6, 3, 3); strip(12, 2.5, 0x3de0ff, 12, 6, -1, 4); strip(10, 10, 0xfff4e6, 3, 0, 7, -2); strip(3, 10, 0xff7ad9, 9, 7, 2, -4); strip(18, 2, 0xffffff, 4, 0, -5, 5);
  const pm = new THREE.PMREMGenerator(r); const env = pm.fromScene(envScene, 0.02).texture;

  const scene = new THREE.Scene(); scene.environment = env;
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100); cam.position.set(0, 0, 7.5);

  const { t, seed } = gen(N);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(t[0], 3));
  ['p0', 'p1', 'p2', 'p3', 'p4'].forEach((n, i) => g.setAttribute(n, new THREE.BufferAttribute(t[i], 3)));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uMorph: { value: 0 }, uTime: { value: 0 }, uSize: { value: mobile ? 2.8 : 3.3 }, uPtr: { value: new THREE.Vector2(9, 9) }, uPx: { value: r.getPixelRatio() } },
  });
  const world = new THREE.Group(); scene.add(world);
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; world.add(pts);

  const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xf2f3ff, metalness: 1, roughness: 0.14, envMapIntensity: 1.1, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 620] });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.016, 24, 260), ringMat); world.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.01, 20, 260), ringMat); world.add(ring2);

  // stars
  const sn = 1500, sp = new Float32Array(sn * 3);
  for (let i = 0; i < sn; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u), d = 18 + rnd() * 30; sp[i * 3] = s * Math.cos(a) * d; sp[i * 3 + 1] = u * d; sp[i * 3 + 2] = s * Math.sin(a) * d; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd6ff, size: 0.09, sizeAttenuation: true, transparent: true, opacity: 0.7, depthWrite: false }));
  scene.add(stars);

  const state = { r, scene, cam, world, pts, ring, ring2, stars, mat, morph: 0, t: 0, W: 0, H: 0, mobile, g, sg, ringMat, env, pm };
  return state;
}

// where the mass sits per section: [x, y, scale]  (desktop). Leaves room for the copy.
const OFF = [[1.05, 0.05, 1], [1.45, 0, 1], [0.0, -0.3, 1.05], [-1.35, 0.0, .9], [0, -1.25, 1]];
const OFFM = [[0, 1.5, .78], [0, 1.65, .8], [0, 1.4, .7], [0, 1.55, .66], [0, -1.7, .85]];

function sectionMorph() {
  const secs = document.querySelectorAll('[data-gw-sec]');
  if (!secs.length) return 0;
  const mid = innerHeight * 0.5; let m = 0;
  for (let i = 0; i < secs.length; i++) {
    const b = secs[i].getBoundingClientRect();
    if (b.top <= mid) {
      const next = secs[i + 1];
      const end = next ? next.getBoundingClientRect().top : b.bottom;
      const span = Math.max(1, end - b.top);
      m = Math.min(secs.length - 1, i + Math.max(0, Math.min(1, (mid - b.top) / span)));
    }
  }
  return Math.min(4, m);
}

function lerp(a, b, k) { return a + (b - a) * k; }
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000)); last = now;
  const canvas = document.getElementById('gw-canvas');
  if (!canvas || document.hidden) { if (cur && !cur.canvas?.isConnected) { cur.r.dispose(); cur = null; } return; }
  if (!cur || cur.r.domElement !== canvas) { if (cur) cur.r.dispose(); cur = build(canvas); cur.canvas = canvas; }
  const s = cur;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (w !== s.W || h !== s.H) { s.W = w; s.H = h; s.r.setSize(w, h, false); s.cam.aspect = w / h; s.cam.updateProjectionMatrix(); s.mobile = w < 760; }
  if (!reduce) s.t += dt;
  ptr.sx = lerp(ptr.sx, ptr.x, 0.06); ptr.sy = lerp(ptr.sy, ptr.y, 0.06);
  const target = sectionMorph();
  s.morph = lerp(s.morph, target, 1 - Math.pow(0.0015, dt));
  s.mat.uniforms.uMorph.value = s.morph; s.mat.uniforms.uTime.value = s.t;
  s.mat.uniforms.uPtr.value.set(ptr.on ? ptr.x : 9, ptr.on ? ptr.y : 9);

  const i = Math.max(0, Math.min(3, Math.floor(s.morph))), f = s.morph - i, tab = s.mobile ? OFFM : OFF;
  const e = f * f * (3 - 2 * f);
  const ox = lerp(tab[i][0], tab[i + 1][0], e), oy = lerp(tab[i][1], tab[i + 1][1], e), sc = lerp(tab[i][2], tab[i + 1][2], e);
  s.world.position.set(ox, oy, 0); s.world.scale.setScalar(sc);
  const spin = reduce ? 0.5 : s.t * 0.12;
  s.pts.rotation.y = spin + ptr.sx * 0.35; s.pts.rotation.x = -ptr.sy * 0.2 + (s.morph > 1.6 && s.morph < 3.6 ? 0.55 : 0.12);
  s.ring.rotation.set(1.2 + ptr.sy * 0.2, 0.3 + (reduce ? 0 : s.t * 0.1), 0.2 + ptr.sx * 0.2);
  s.ring2.rotation.set(1.9 - ptr.sy * 0.15, -0.5 - (reduce ? 0 : s.t * 0.07), 0.9);
  const rs = 1 + 0.12 * Math.sin(Math.min(4, s.morph) * 1.2);
  const ra = Math.max(0, 1 - s.morph / 0.6), rk = ra * ra * (3 - 2 * ra);
  s.ring.visible = s.ring2.visible = rk > 0.01;
  s.ring.scale.setScalar(rs * (0.7 + 0.3 * rk)); s.ring2.scale.setScalar(rs * 0.97 * (0.7 + 0.3 * rk));
  s.ringMat.opacity = rk; s.ringMat.transparent = true;
  s.stars.rotation.y = s.t * 0.01 + s.morph * 0.18; s.stars.rotation.x = s.morph * 0.05;
  s.cam.position.set(ptr.sx * 0.25, ptr.sy * 0.18, 7.5 - Math.sin(Math.min(4, s.morph) * 0.8) * 0.6);
  s.cam.lookAt(0, 0, 0);
  s.r.render(s.scene, s.cam);
}
requestAnimationFrame(frame);
