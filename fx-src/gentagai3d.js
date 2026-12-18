// GENTAGAI — 3D overlay layer. Additive, no React changes: a screen-blended
// nebula, satellites orbiting the BISHOP core orb, portal-card tilt + glare,
// click spark bursts, soft cursor glow. Rebuild: see fx-src/README.md
import * as THREE from 'three';

if (window.__gentagaiFx) throw new Error('already booted');
window.__gentagaiFx = true;

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const pointer = { x: .5, y: .5, nx: 0, ny: 0 };
addEventListener('pointermove', (e) => {
  pointer.x = e.clientX / innerWidth; pointer.y = e.clientY / innerHeight;
  pointer.nx = pointer.x * 2 - 1; pointer.ny = pointer.y * 2 - 1;
}, { passive: true });

const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();

const css = document.createElement('style');
css.textContent = `
#gfx-over{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;mix-blend-mode:screen}
#gfx-sparks{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}
#gfx-glow{position:fixed;left:0;top:0;width:380px;height:380px;margin:-190px 0 0 -190px;pointer-events:none;z-index:4;opacity:0;transition:opacity .4s;
  background:radial-gradient(circle,rgba(124,90,255,.10),rgba(0,229,255,.04) 45%,transparent 65%);will-change:transform}
.grad-shimmer>div{transition:transform .35s ease;will-change:transform}
.grad-shimmer>div::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:var(--go,0);transition:opacity .2s;
  background:radial-gradient(circle at var(--gx,50%) var(--gy,0%),rgba(255,255,255,.16),transparent 55%)}
`;
document.head.appendChild(css);

// ───────── Overlay scene (pixel-space ortho): nebula + orb satellites ─────────
let energy = 0;           // spikes on click, decays
let orbRect = null;       // screen rect of BISHOP core orb canvas

function startOverlay() {
  if (!hasGL || reduce) return;
  const canvas = document.createElement('canvas'); canvas.id = 'gfx-over'; document.body.appendChild(canvas);
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setClearColor(0x000000, 0);

  // nebula pass (full-screen quad rendered at half-res into its own canvas is overkill; draw cheap & dim)
  const neb = new THREE.Scene(), nebCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const nm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    uniforms: { uT: { value: 0 }, uR: { value: new THREE.Vector2(1, 1) }, uM: { value: new THREE.Vector2(.5, .5) }, uE: { value: 0 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `precision mediump float;varying vec2 v;uniform float uT,uE;uniform vec2 uR,uM;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
      void main(){
        vec2 p=(v-.5)*vec2(uR.x/uR.y,1.)*2.4+(uM-.5)*.22; float t=uT*(.04+uE*.05);
        float a=fbm(p+vec2(t,-t*.7)+fbm(p*1.2-t));
        float b=fbm(p*1.6-vec2(t*.9,t)+4.2);
        vec3 c=vec3(.38,.22,.95)*smoothstep(.4,.9,a)+vec3(.0,.75,.95)*smoothstep(.5,.95,b)*.8;
        float d=length(v-.5); c*=smoothstep(.9,.2,d)*(.28+uE*.20);
        gl_FragColor=vec4(c,1.);}`
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), nm); quad.frustumCulled = false; neb.add(quad);

  // satellites
  const cam = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10);
  const scene = new THREE.Scene();
  const N = 54, pos = new Float32Array(N * 3), size = new Float32Array(N), col = new Float32Array(N * 3), alpha = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
  const pm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uPx: { value: r.getPixelRatio() } },
    vertexShader: 'attribute float aSize;attribute vec3 aCol;attribute float aAlpha;varying vec3 c;varying float a;uniform float uPx;void main(){c=aCol;a=aAlpha;gl_PointSize=aSize*uPx;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'precision mediump float;varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);float f=smoothstep(.5,.0,d);gl_FragColor=vec4(c*f,f*a);}'
  });
  const pts = new THREE.Points(geo, pm); pts.frustumCulled = false; scene.add(pts);
  const seeds = Array.from({ length: N }, (_, i) => ({ a: (i / N) * Math.PI * 2, ring: i % 3, s: 0.35 + (i % 5) * .05, cyan: i % 2 }));

  const size_ = () => { r.setSize(innerWidth, innerHeight, false); nm.uniforms.uR.value.set(innerWidth, innerHeight); cam.right = innerWidth; cam.bottom = innerHeight; cam.updateProjectionMatrix(); };
  size_(); addEventListener('resize', size_);

  let last = 0;
  (function loop(t) {
    requestAnimationFrame(loop);
    if (document.hidden || t - last < 33) return; last = t;
    const s = t / 1000; energy *= .965;
    nm.uniforms.uT.value = s; nm.uniforms.uE.value = energy;
    nm.uniforms.uM.value.lerp(new THREE.Vector2(pointer.x, 1 - pointer.y), .05);
    const show = !!orbRect;
    if (show) {
      const cx = orbRect.x + orbRect.w / 2, cy = orbRect.y + orbRect.h / 2, R = orbRect.w * .62;
      for (let i = 0; i < N; i++) {
        const o = seeds[i], ang = o.a + s * o.s * (o.ring === 1 ? -1 : 1) * (1 + energy);
        const rad = R * (1 + o.ring * .22), tilt = .9 - o.ring * .45;
        const x = Math.cos(ang) * rad, z0 = Math.sin(ang) * rad;
        const y = z0 * Math.sin(tilt), z = z0 * Math.cos(tilt);
        const depth = z / (rad + 1e-3);
        pos[i * 3] = cx + x; pos[i * 3 + 1] = cy + y; pos[i * 3 + 2] = 0;
        size[i] = 7 + depth * 4 + energy * 6;
        alpha[i] = .55 + depth * .35;
        if (o.cyan) { col[i * 3] = .1; col[i * 3 + 1] = .85; col[i * 3 + 2] = 1; } else { col[i * 3] = .6; col[i * 3 + 1] = .4; col[i * 3 + 2] = 1; }
      }
      geo.attributes.position.needsUpdate = geo.attributes.aSize.needsUpdate = geo.attributes.aAlpha.needsUpdate = geo.attributes.aCol.needsUpdate = true;
    }
    pts.visible = show;
    r.autoClear = true; r.render(neb, nebCam);
    r.autoClear = false; r.render(scene, cam);
  })(0);

  // track the BISHOP core orb canvas (the app's own three canvas, ~170px)
  setInterval(() => {
    let best = null;
    document.querySelectorAll('canvas').forEach((c) => {
      if (c.id && c.id.startsWith('gfx-')) return;
      const b = c.getBoundingClientRect();
      if (b.width >= 120 && b.width <= 280 && Math.abs(b.width - b.height) < 6 && b.bottom > 0 && b.top < innerHeight) best = b;
    });
    orbRect = null;
    if (best) {
      // only show satellites while the orb itself is the topmost thing at its centre
      const top = document.elementFromPoint(best.x + best.width / 2, best.y + best.height / 2);
      if (top && top.tagName === 'CANVAS' && !(top.id && top.id.startsWith('gfx-'))) orbRect = { x: best.x, y: best.y, w: best.width, h: best.height };
    }
  }, 300);
}

// ───────── Spark bursts on click (2D canvas, works without WebGL) ─────────
function startSparks() {
  if (reduce) return;
  const cv = document.createElement('canvas'); cv.id = 'gfx-sparks'; document.body.appendChild(cv);
  const ctx = cv.getContext('2d'); let parts = [], raf = 0;
  const fit = () => { cv.width = innerWidth; cv.height = innerHeight; }; fit(); addEventListener('resize', fit);
  const tick = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(p => p.l > 0);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += .06; p.vx *= .985; p.l -= 1;
      ctx.globalAlpha = Math.max(p.l / p.max, 0);
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.l / p.max) + .4, 0, 6.28); ctx.fill();
    }
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointerdown', (e) => {
    const el = e.target.closest ? e.target.closest('.grad-shimmer, .gbtn, button') : null;
    if (!el) return;
    energy = Math.min(energy + 1, 1.4);
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * 6.283, v = 1.2 + Math.random() * 3.2;
      parts.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: 1.2 + Math.random() * 2, l: 32 + Math.random() * 26, max: 58, c: Math.random() < .5 ? '#7C5CFF' : '#00E5FF' });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true, capture: true });
}

// ───────── Tilt + glare on Home portal cards ─────────
function startTilt() {
  if (!fine || reduce) return;
  let cur = null;
  const clear = (el) => { if (!el) return; el.style.transform = ''; el.style.setProperty('--go', 0); };
  addEventListener('pointermove', (e) => {
    const wrap = e.target.closest ? e.target.closest('.grad-shimmer') : null;
    let el = null;
    if (wrap && wrap.firstElementChild) {
      const b = wrap.getBoundingClientRect();
      if (b.width < 460 && b.height < 240 && wrap.style.cursor === 'pointer') el = wrap.firstElementChild;
    }
    if (el !== cur) { clear(cur); cur = el; }
    if (!el) return;
    const b = el.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    el.style.transition = 'transform .08s linear';
    el.style.transform = `perspective(700px) rotateX(${((.5 - y) * 9).toFixed(2)}deg) rotateY(${((x - .5) * 11).toFixed(2)}deg)`;
    el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); el.style.setProperty('--go', 1);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { clear(cur); cur = null; });
}

function startGlow() {
  if (!fine || reduce) return;
  const g = document.createElement('div'); g.id = 'gfx-glow'; document.body.appendChild(g);
  addEventListener('pointermove', (e) => { g.style.opacity = 1; g.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
}

startOverlay(); startSparks(); startTilt(); startGlow();
