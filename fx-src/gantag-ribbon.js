// GANTAG AI — the platinum ribbon scene for the public landing page.
// One persistent WebGL canvas, one animation loop, shared materials. A single folded ribbon of liquid
// platinum (a beveled profile swept along a curve) morphs between five silhouettes as the page scrolls:
//   0 Home    suspended folded ring        3 Reach  proof frame + two fanned formats
//   1 BISHOP  sculpted waveform            4 Enter  a curl that settles into the monogram
//   2 Studio  proof frame with a lit edge
// A thin ice-blue seam runs along the ribbon the whole way. A handful of points appear only while it
// transforms. Everything is driven by the real section positions, so scrolling back reverses it.
//
// API:  window.__gantagRibbon.mount(canvas) -> { dispose(), ready: Promise }   (throws if WebGL fails)
// Rebuild: esbuild (see README) -> public/fx/gantag-ribbon.js
import * as THREE from 'three';

const TAU = Math.PI * 2;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = (x) => x * x * (3 - 2 * x);

// ---------- curves: each returns {P:[x,y,z]*N, W:[x,y,z]*N (width axis), w: width scale} ----------
const N = 220;

function frameFrom(P, wfn) {
  // P: Float32Array of N*3. wfn(i, T) -> width axis (will be made perpendicular to the tangent)
  const W = new Float32Array(N * 3), T = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1);
    a.fromArray(P, i0 * 3); b.fromArray(P, i1 * 3); T.subVectors(b, a).normalize();
    wfn(i, T, w);
    w.addScaledVector(T, -w.dot(T)).normalize();
    W[i * 3] = w.x; W[i * 3 + 1] = w.y; W[i * 3 + 2] = w.z;
  }
  return W;
}

// 0 — suspended fold: an open ring that twists from face-on to edge-on, with a lift in z
function kRing(R, open, twist, lift, wscale) {
  const P = new Float32Array(N * 3);
  const th0 = -0.22 * Math.PI, th1 = th0 + open;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), th = lerp(th0, th1, u);
    P[i * 3] = Math.cos(th) * R; P[i * 3 + 1] = Math.sin(th) * R; P[i * 3 + 2] = Math.sin(th * 2 + 0.6) * lift * Math.sin(Math.PI * u);
  }
  const W = frameFrom(P, (i, T, w) => {
    const u = i / (N - 1), th = lerp(th0, th1, u), phi = 0.15 + twist * u * Math.PI;
    w.set(Math.cos(th) * Math.cos(phi), Math.sin(th) * Math.cos(phi), Math.sin(phi));
  });
  return { P, W, w: wscale };
}

// 1 — waveform: a voice sample, sculpted by an envelope; the ribbon banks so the bevel catches light
function kWave(len, amp, wscale) {
  const P = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), x = lerp(-len, len, u), e = Math.exp(-Math.pow(x / (len * 0.62), 2));
    const y = amp * e * (Math.sin(x * 3.1) * 0.75 + 0.32 * Math.sin(x * 6.6 + 1.1) + 0.1 * Math.sin(x * 11 + 2.4));
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = 0.25 * Math.sin(x * 1.3);
  }
  const W = frameFrom(P, (i, T, w) => { const a = 1.0 + 0.25 * Math.sin(i * 0.04); w.set(0, 0, Math.cos(a)).addScaledVector(new THREE.Vector3(-T.y, T.x, 0), Math.sin(a)); });
  return { P, W, w: wscale };
}

// 2/3 — rounded-rectangle frame (the edge of a creative proof)
function kFrame(w, h, r, wscale, tilt) {
  const P = new Float32Array(N * 3);
  const hw = w / 2, hh = h / 2, seg = [hw * 2 - 2 * r, Math.PI / 2 * r, hh * 2 - 2 * r, Math.PI / 2 * r, hw * 2 - 2 * r, Math.PI / 2 * r, hh * 2 - 2 * r, Math.PI / 2 * r];
  const total = seg.reduce((a, b) => a + b, 0);
  const at = (s) => {
    let d = s * total, k = 0; while (k < 7 && d > seg[k]) { d -= seg[k]; k++; }
    const f = d / seg[k];
    switch (k) {
      case 0: return [-hw + r + f * seg[0], hh, 0];
      case 1: { const a = Math.PI / 2 - f * Math.PI / 2; return [hw - r + Math.cos(a) * r, hh - r + Math.sin(a) * r, 0]; }
      case 2: return [hw, hh - r - f * seg[2], 0];
      case 3: { const a = -f * Math.PI / 2; return [hw - r + Math.cos(a) * r, -hh + r + Math.sin(a) * r, 0]; }
      case 4: return [hw - r - f * seg[4], -hh, 0];
      case 5: { const a = -Math.PI / 2 - f * Math.PI / 2; return [-hw + r + Math.cos(a) * r, -hh + r + Math.sin(a) * r, 0]; }
      case 6: return [-hw, -hh + r + f * seg[6], 0];
      default: { const a = Math.PI - f * Math.PI / 2; return [-hw + r + Math.cos(a) * r, hh - r + Math.sin(a) * r, 0]; }
    }
  };
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 0.985, p = at(u);
    P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = Math.sin(u * TAU) * tilt;
  }
  const W = frameFrom(P, (i, T, w2) => w2.set(0, 0, 1));
  return { P, W, w: wscale };
}

const KEYS = () => [
  kRing(1.38, 1.9 * Math.PI, 1.15, 0.55, 1),           // Home
  kWave(2.0, 0.55, 0.55),                              // BISHOP
  kFrame(2.35, 3.05, 0.34, 0.8, 0.05),                // Studio
  kFrame(2.1, 3.1, 0.32, 0.8, 0.05),                  // Reach (the proof, with its formats fanned behind)
  kRing(0.95, 1.78 * Math.PI, 0.55, 0.2, 0.7),         // Enter (curl → monogram)
];

// ---------- profile: a beveled rectangle, 16 points with analytic normals ----------
function profile(hw, ht, rad, seg) {
  const pts = [], nrm = [];
  const corners = [[hw - rad, ht - rad, 0], [-hw + rad, ht - rad, Math.PI / 2], [-hw + rad, -ht + rad, Math.PI], [hw - rad, -ht + rad, Math.PI * 1.5]];
  corners.forEach(([cx, cy, a0]) => {
    for (let j = 0; j <= seg; j++) { const a = a0 + (j / seg) * Math.PI / 2; pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); nrm.push([Math.cos(a), Math.sin(a)]); }
  });
  return { pts, nrm };
}

class Sweep {
  constructor(prof, tube) {
    this.prof = prof; this.M = prof.pts.length; this.tube = tube;
    const M = this.M, vcount = N * M;
    this.pos = new Float32Array(vcount * 3); this.nor = new Float32Array(vcount * 3);
    const idx = [];
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) {
      const a = i * M + j, b = i * M + (j + 1) % M, c = (i + 1) * M + j, d = (i + 1) * M + (j + 1) % M;
      idx.push(a, c, b, b, c, d);
    }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    this.geo.setIndex(idx);
    if (tube) { this.col = new Float32Array(vcount * 3); this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); }
  }
  // P,W: Float32Array(N*3); w: width scale; off: offset along width axis (in profile units, for the seam)
  update(P, W, wscale, thick, off) {
    const M = this.M, { pts, nrm } = this.prof, pos = this.pos, nor = this.nor;
    const T = new THREE.Vector3(), Wv = new THREE.Vector3(), B = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1);
      a.fromArray(P, i0 * 3); b.fromArray(P, i1 * 3); T.subVectors(b, a).normalize();
      Wv.fromArray(W, i * 3); Wv.addScaledVector(T, -Wv.dot(T)).normalize();
      B.crossVectors(T, Wv).normalize();
      const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2];
      for (let j = 0; j < M; j++) {
        const [u, v] = pts[j], [nu, nv] = nrm[j], k = (i * M + j) * 3;
        const du = u * wscale + (off || 0), dv = v * thick;
        pos[k] = px + Wv.x * du + B.x * dv; pos[k + 1] = py + Wv.y * du + B.y * dv; pos[k + 2] = pz + Wv.z * du + B.z * dv;
        // normal of a scaled profile: inverse-scale the axes
        const nx = nu / Math.max(1e-3, wscale), ny = nv / Math.max(1e-3, thick), l = Math.hypot(nx, ny);
        const cu = nx / l, cv = ny / l;
        nor[k] = Wv.x * cu + B.x * cv; nor[k + 1] = Wv.y * cu + B.y * cv; nor[k + 2] = Wv.z * cu + B.z * cv;
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true;
    this.geo.computeBoundingSphere();
  }
  glint(g, base, sigma, tint) {
    // brightness along u: base + a moving highlight. tint = [r,g,b]
    const M = this.M, c = this.col;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), d = (u - g) / sigma, k = base + (1 - base) * Math.exp(-d * d);
      for (let j = 0; j < M; j++) { const o = (i * M + j) * 3; c[o] = tint[0] * k; c[o + 1] = tint[1] * k; c[o + 2] = tint[2] * k; }
    }
    this.geo.attributes.color.needsUpdate = true;
  }
  dispose() { this.geo.dispose(); }
}

// ---------- chapter placement ----------
// [x, y, scale, rotY, rotX] for the ribbon group. desktop leaves the left/right text columns clear.
const OFF = [[0.0, 0.08, 0.8, 0.0, 0.0], [1.55, 1.0, 0.85, -0.2, 0.0], [-2.15, 0.0, 1.0, 0.3, 0.0], [-2.6, 0.0, 0.92, 0.14, 0.0], [0.0, 1.05, 0.78, 0.0, 0.0]];
const OFFM = [[0, 1.35, 0.72, 0, 0], [0, 1.5, 0.52, -0.12, 0], [0, 1.05, 0.58, 0.28, 0], [0, 1.1, 0.5, 0.18, 0], [0, 1.45, 0.52, 0, 0]];

function chapterPos() {
  // chapter i is fully "arrived" when its top edge reaches the upper part of the viewport; the transition
  // plays while that edge travels up from the bottom. Stateless, so scrolling back reverses it exactly.
  const secs = document.querySelectorAll('[data-gw-sec]');
  let m = 0; const vh = innerHeight;
  for (let i = 1; i < secs.length; i++) m += clamp((vh * 0.92 - secs[i].getBoundingClientRect().top) / (vh * 0.7), 0, 1);
  return Math.min(4, m);
}

function mount(canvas) {
  const mobile = () => innerWidth < 760;
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.setClearColor(0x000000, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  const pr = () => Math.min(devicePixelRatio || 1, mobile() ? 1.5 : 2);
  r.setPixelRatio(pr());

  // shaped studio lights: dark room, a few narrow strips => dark reflected bands + thin white highlights
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color(0x020306);
  const strip = (w, h, c, i, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m); };
  strip(18, 0.8, 0xffffff, 60, 0, 6, 1); strip(0.6, 12, 0xffffff, 40, 7, 0, 2); strip(0.45, 9, 0xffffff, 30, -6.5, 1, 3);
  strip(12, 1.0, 0xcfefff, 14, 0, -5.5, 4); strip(5, 4, 0xf4f6f9, 3, 2, 3, -6); strip(0.9, 8, 0xffffff, 28, -2.5, 0, -7); strip(10, 0.5, 0xffffff, 30, 0, 1.5, 7);
  const pm = new THREE.PMREMGenerator(r); const env = pm.fromScene(envScene, 0.015).texture;

  const scene = new THREE.Scene(); scene.environment = env;
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 100); cam.position.set(0, 0, 8);
  const world = new THREE.Group(); scene.add(world);

  const mat = new THREE.MeshPhysicalMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.13, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: 0.06 });
  const seamMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const prof = profile(0.24, 0.07, 0.05, 4), sprof = profile(0.02, 0.02, 0.018, 2);

  const keys = KEYS();
  const main = new Sweep(prof, false), seam = new Sweep(sprof, true);
  const ribbon = new THREE.Mesh(main.geo, mat), seamMesh = new THREE.Mesh(seam.geo, seamMat);
  const grp = new THREE.Group(); grp.add(ribbon, seamMesh); world.add(grp);

  // two fanned formats (portrait video cover, feed post) — static frames, positioned per chapter
  const mkFrame = (w, h) => { const k = kFrame(w, h, 0.22, 0.7, 0); const s = new Sweep(prof, false); s.update(k.P, k.W, k.w, 0.7, 0); return { s, mesh: new THREE.Mesh(s.geo, mat) }; };
  const cover = mkFrame(1.5, 2.65), feed = mkFrame(2.0, 2.5);
  const fan = new THREE.Group(); fan.add(cover.mesh, feed.mesh); world.add(fan);

  // transformation points (a handful, only mid-transition)
  const PN = mobile() ? 260 : 520, pp = new Float32Array(PN * 3), pu = new Float32Array(PN), pj = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) { pu[i] = Math.random(); pj[i * 3] = (Math.random() - 0.5) * 0.9; pj[i * 3 + 1] = (Math.random() - 0.5) * 0.9; pj[i * 3 + 2] = (Math.random() - 0.5) * 0.6; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pmat = new THREE.PointsMaterial({ color: 0x88deff, size: 0.035, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const points = new THREE.Points(pg, pmat); points.frustumCulled = false; world.add(points);

  // current interpolated curve
  const cur = { P: new Float32Array(N * 3), W: new Float32Array(N * 3), w: 1 };
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = -(e.clientY / innerHeight * 2 - 1); };
  window.addEventListener('pointermove', onMove, { passive: true });

  const S = { morph: -1, shown: -9, t: 0, W: 0, H: 0, glint: -0.2, born: performance.now(), raf: 0, disposed: false, last: performance.now() };
  let readyRes; const ready = new Promise((res) => { readyRes = res; });

  function shape(m) {
    const i = clamp(Math.floor(m), 0, 3), f = sm(clamp(m - i, 0, 1)), A = keys[i], B = keys[i + 1];
    for (let k = 0; k < N * 3; k++) { cur.P[k] = lerp(A.P[k], B.P[k], f); cur.W[k] = lerp(A.W[k], B.W[k], f); }
    cur.w = lerp(A.w, B.w, f);
    // fade the ribbon down into the monogram at the very end
    const fadeOut = clamp((m - 3.55) / 0.45, 0, 1);
    return { f, i, fadeOut };
  }

  function frame(now) {
    if (S.disposed) return;
    S.raf = requestAnimationFrame(frame);
    if (document.hidden) { S.last = now; return; }
    const dt = clamp((now - S.last) / 1000, 0.001, 0.05); S.last = now; S.t += dt;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w !== S.W || h !== S.H) { S.W = w; S.H = h; r.setPixelRatio(pr()); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 44 : 36; cam.updateProjectionMatrix(); }

    const target = chapterPos();
    if (S.morph < 0 || Math.abs(target - S.morph) > 1.3) S.morph = target; // jumps (dock, deep link, refresh) cut straight to the chapter
    else S.morph = lerp(S.morph, target, 1 - Math.pow(0.0008, dt));
    const m = S.morph;

    // geometry only when the shape actually moved
    const { f, i, fadeOut } = shape(m);
    if (Math.abs(m - S.shown) > 0.0004) {
      S.shown = m;
      main.update(cur.P, cur.W, cur.w, 1, 0);
      seam.update(cur.P, cur.W, cur.w, 1, cur.w * 0.235); // blue seam rides the ribbon's edge
    }

    // seam: glint settles within ~1.5s on first paint, then breathes; it runs to the end at the last chapter
    const age = (performance.now() - S.born) / 1000;
    const first = clamp(age / 1.3, 0, 1);
    const run = m > 3.2 ? clamp((m - 3.2) / 0.8, 0, 1) : 0;
    const gpos = run > 0 ? lerp(0.5, 1.02, sm(run)) : first < 1 ? lerp(-0.1, 0.5, sm(first)) : 0.5 + 0.38 * Math.sin(S.t * 0.35 + m * 2.0);
    seam.glint(gpos, 0.78, run > 0 ? 0.06 : 0.12, [0.53, 0.87, 1.0]);

    // placement per chapter
    const tab = mobile() ? OFFM : OFF, ii = clamp(Math.floor(m), 0, 3), e = sm(clamp(m - ii, 0, 1));
    const lv = (c) => lerp(tab[ii][c], tab[ii + 1][c], e);
    const sc = lv(2) * (1 - fadeOut * 0.92);
    world.position.set(lv(0), lv(1), 0); world.scale.setScalar(Math.max(0.001, sc));
    const still = reduce();
    ptr.sx = lerp(ptr.sx, ptr.x, 0.05); ptr.sy = lerp(ptr.sy, ptr.y, 0.05);
    const tilt = 5 * Math.PI / 180; // pointer moves the lighting and ribbon by at most 5 degrees, damped
    world.rotation.set(lv(4) - ptr.sy * tilt, lv(3) + ptr.sx * tilt + (still ? 0 : Math.sin(S.t * 0.25) * 0.03), 0);
    mat.opacity = 1; ribbon.visible = fadeOut < 0.98; seamMesh.visible = ribbon.visible;
    scene.environmentRotation && scene.environmentRotation.set(0, ptr.sx * tilt * 2, 0);

    // fan: formats unfold behind the proof in Reach, then go edge-on and collapse into the stroke
    const open = sm(clamp((m - 2.4) / 0.6, 0, 1)) * (1 - sm(clamp((m - 3.35) / 0.5, 0, 1)));
    fan.visible = open > 0.01;
    cover.mesh.position.set(lerp(0, -1.5, open), lerp(0, 0.05, open), lerp(0, -0.6, open)); cover.mesh.rotation.set(0, lerp(0, 0.62, open) + sm(clamp((m - 3.35) / 0.5, 0, 1)) * 1.2, 0);
    feed.mesh.position.set(lerp(0, 1.5, open), lerp(0, -0.1, open), lerp(0, 0.3, open)); feed.mesh.rotation.set(0, lerp(0, -0.5, open) - sm(clamp((m - 3.35) / 0.5, 0, 1)) * 1.2, 0);
    cover.mesh.scale.setScalar(Math.max(0.001, open)); feed.mesh.scale.setScalar(Math.max(0.001, open));

    // transformation points: visible only mid-transition
    const fr = m - Math.floor(m), tr = Math.pow(Math.sin(Math.PI * fr), 2) * (m > 3.99 ? 0 : 1);
    pmat.opacity = tr * 0.85; points.visible = tr > 0.02;
    if (points.visible) {
      const P = cur.P;
      for (let q = 0; q < PN; q++) {
        const u = (pu[q] + S.t * 0.03) % 1, k = Math.min(N - 1, Math.floor(u * (N - 1))) * 3, s = 0.25 + tr;
        pp[q * 3] = P[k] + pj[q * 3] * s; pp[q * 3 + 1] = P[k + 1] + pj[q * 3 + 1] * s; pp[q * 3 + 2] = P[k + 2] + pj[q * 3 + 2] * s;
      }
      pg.attributes.position.needsUpdate = true;
    }

    // camera approaches the fold at BISHOP, then settles back
    cam.position.set(0, 0, 8 - Math.sin(clamp(m, 0, 2) * Math.PI / 2) * 1.1 + (m > 2 ? (m - 2) * 0.35 : 0));
    cam.lookAt(0, 0, 0);
    r.render(scene, cam);
    if (readyRes) { readyRes(true); readyRes = null; }
  }
  S.raf = requestAnimationFrame(frame);

  const onLost = (e) => { e.preventDefault(); };
  canvas.addEventListener('webglcontextlost', onLost);
  return {
    ready,
    dispose() {
      S.disposed = true; cancelAnimationFrame(S.raf);
      window.removeEventListener('pointermove', onMove); canvas.removeEventListener('webglcontextlost', onLost);
      main.dispose(); seam.dispose(); cover.s.dispose(); feed.s.dispose(); pg.dispose();
      mat.dispose(); seamMat.dispose(); pmat.dispose(); env.dispose(); pm.dispose(); r.dispose();
    },
  };
}

window.__gantagRibbon = { mount };
