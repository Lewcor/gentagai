// GENTAGAI — luxury hero object. One transparent fixed canvas; each frame it renders a
// liquid-chrome blob into the screen rect of the first [data-lux] element (if any).
// Cursor-reactive, pauses off-screen / reduced motion. Rebuild: see README.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

if (window.__gentagaiLux) throw new Error('lux booted');
window.__gentagaiLux = true;

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
if (!hasGL) throw new Error('no gl');

const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

const canvas = document.createElement('canvas');
canvas.id = 'gfx-lux';
canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';
document.body.appendChild(canvas);

const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
r.setPixelRatio(Math.min(devicePixelRatio, 2));
r.setClearColor(0x000000, 0);
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.85;
r.setScissorTest(true);

// Studio environment: dark room with violet + cyan + warm-white strip lights → chrome reads expensive
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x05030d);
const strip = (w, h, c, i, x, y, z, ry) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.lookAt(0, 0, 0); m.rotateY(ry || 0); envScene.add(m);
};
strip(12, 3, 0x8b6cff, 14, -6, 3, 3);
strip(12, 2.5, 0x3de0ff, 12, 6, -1, 4);
strip(10, 10, 0xfff4e6, 3.2, 0, 7, -2);
strip(3, 10, 0xff7ad9, 9, 7, 2, -4);
strip(18, 2, 0xffffff, 4, 0, -5, 5);
strip(4, 12, 0xbfc8ff, 3, -8, 0, 0);
const pm = new THREE.PMREMGenerator(r);
const env = pm.fromScene(envScene, 0.02).texture;

const scene = new THREE.Scene();
scene.environment = env;
const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
cam.position.set(0, 0, 6.2);

// Liquid blob: icosphere displaced by layered sines, normals recomputed per frame
let geo = new THREE.IcosahedronGeometry(1.25, 28);
geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
geo = mergeVertices(geo, 1e-4); geo.computeVertexNormals();
const base = geo.attributes.position.array.slice();
const pos = geo.attributes.position;
const mat = new THREE.MeshPhysicalMaterial({
  color: 0xf2f3ff, metalness: 1, roughness: 0.12, envMapIntensity: 1.05,
  clearcoat: 1, clearcoatRoughness: 0.04,
  iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 620],
});
const blob = new THREE.Mesh(geo, mat);
scene.add(blob);

// thin orbit ring for the "technical" accent
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(2.05, 0.006, 8, 220),
  new THREE.MeshBasicMaterial({ color: 0x9d86ff, transparent: true, opacity: 0.55 })
);
ring.rotation.set(1.25, 0.2, 0.3); scene.add(ring);
const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(2.45, 0.004, 8, 220),
  new THREE.MeshBasicMaterial({ color: 0x3de0ff, transparent: true, opacity: 0.32 })
);
ring2.rotation.set(1.9, -0.4, 0.1); scene.add(ring2);

const v = new THREE.Vector3();
function deform(t, amp) {
  const a = pos.array;
  for (let i = 0; i < a.length; i += 3) {
    const x = base[i], y = base[i + 1], z = base[i + 2];
    const d = 1
      + amp * (Math.sin(x * 2.1 + t * 0.9) * Math.sin(y * 1.8 - t * 0.7) * 0.11
      + Math.sin(z * 2.6 + t * 1.1 + x) * 0.055
      + Math.sin((x + y + z) * 3.2 - t * 0.6) * 0.025);
    a[i] = x * d; a[i + 1] = y * d; a[i + 2] = z * d;
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

let host = null, t0 = performance.now();
const findHost = () => { host = document.querySelector('[data-lux]'); };
setInterval(findHost, 400); findHost();

function frame(now) {
  requestAnimationFrame(frame);
  const w = innerWidth, h = innerHeight;
  if (canvas.width !== Math.floor(w * r.getPixelRatio())) r.setSize(w, h, false);
  r.setScissor(0, 0, w, h); r.setViewport(0, 0, w, h); r.clear();
  if (!host || !host.isConnected || document.hidden) return;
  const b = host.getBoundingClientRect();
  if (b.width < 40 || b.height < 40 || b.bottom < 0 || b.top > h) return;
  const t = (now - t0) / 1000;
  ptr.sx += (ptr.x - ptr.sx) * 0.05; ptr.sy += (ptr.y - ptr.sy) * 0.05;
  deform(reduce ? 0 : t, 1);
  blob.rotation.y = reduce ? 0.4 : t * 0.18 + ptr.sx * 0.6;
  blob.rotation.x = ptr.sy * 0.35 + Math.sin(t * 0.3) * 0.08;
  ring.rotation.z = 0.3 + t * 0.12; ring2.rotation.z = 0.1 - t * 0.08;
  ring.rotation.x = 1.25 + ptr.sy * 0.2; ring2.rotation.y = -0.4 + ptr.sx * 0.25;
  const px = Math.round(b.left * r.getPixelRatio()), py = Math.round((h - b.bottom) * r.getPixelRatio());
  const pw = Math.round(b.width * r.getPixelRatio()), ph = Math.round(b.height * r.getPixelRatio());
  let clipEl = host.closest('.wkc');
  if (!clipEl) { clipEl = host.parentElement; while (clipEl && clipEl !== document.body) { const oy = getComputedStyle(clipEl).overflowY; if (oy === 'auto' || oy === 'scroll') break; clipEl = clipEl.parentElement; } }
  const c = clipEl ? clipEl.getBoundingClientRect() : b;
  const cl = Math.max(b.left, c.left), cr = Math.min(b.right, c.right), ct = Math.max(b.top, c.top), cb = Math.min(b.bottom, c.bottom);
  if (cr - cl < 2 || cb - ct < 2) return;
  r.setViewport(b.left, h - b.bottom, b.width, b.height);
  r.setScissor(cl, h - cb, cr - cl, cb - ct);
  cam.aspect = b.width / b.height; cam.updateProjectionMatrix();
  r.render(scene, cam);
}
requestAnimationFrame(frame);
