import React, { useEffect, useRef } from "react";

// GENTAGAI front door — a scroll-driven "new world". The 3D lives in /fx/gentagai-world.js
// (loaded lazily, renders into #gw-canvas). Everything here is plain DOM over that canvas.

const css = `
.lw{--ink:#F4F3FB;--mute:#C0BDD6;--faint:#6D6A86;--violet:#8B6CFF;--cyan:#3DE0FF;
  position:relative;min-height:100vh;background:#05030d;color:var(--ink);font-family:'Inter',-apple-system,'Helvetica Neue',sans-serif;overflow-x:clip}
.lw *{box-sizing:border-box}
.lw a{color:inherit;text-decoration:none}
#gw-canvas{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
.lw-beam{position:fixed;inset:0;z-index:0;pointer-events:none;
  background:radial-gradient(520px 340px at 62% -4%,rgba(139,108,255,.5),transparent 70%),radial-gradient(900px 600px at 82% 38%,rgba(61,224,255,.07),transparent 70%),radial-gradient(800px 600px at 10% 90%,rgba(139,108,255,.12),transparent 70%)}
.lw-vig{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 45%,rgba(5,3,13,.85) 100%)}
.lw-glow{position:fixed;left:0;top:0;width:520px;height:520px;margin:-260px 0 0 -260px;z-index:0;pointer-events:none;border-radius:50%;
  background:radial-gradient(circle,rgba(139,108,255,.16),transparent 65%);transform:translate3d(-999px,-999px,0);will-change:transform}
.lw-prog{position:fixed;left:0;top:0;height:2px;width:100%;z-index:60;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,var(--violet),var(--cyan))}
.lw-top{position:fixed;left:0;right:0;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;padding:22px clamp(18px,3.2vw,44px)}
.lw-mark{font-weight:700;font-size:15px;letter-spacing:.34em;padding-left:.34em}
.lw-pill{position:relative;display:inline-flex;align-items:center;gap:14px;padding:6px 6px 6px 22px;border-radius:99px;background:#F4F3FB;color:#0B0820;border:0;font:600 14px 'Inter',sans-serif;cursor:pointer;
  box-shadow:0 12px 40px -14px rgba(244,243,251,.55);transition:box-shadow .3s,transform .25s cubic-bezier(.16,1,.3,1)}
.lw-pill:hover{box-shadow:0 16px 50px -12px rgba(139,108,255,.9)}
.lw-pill i{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--violet),var(--cyan));color:#08051A;transition:transform .35s cubic-bezier(.16,1,.3,1)}
.lw-pill:hover i{transform:translateX(3px) rotate(-45deg)}
.lw-pill.sm{padding:4px 4px 4px 16px;font-size:13px}.lw-pill.sm i{width:30px;height:30px}
.lw-ghost{display:inline-flex;align-items:center;padding:14px 24px;border-radius:99px;border:1px solid rgba(255,255,255,.28);background:rgba(10,6,28,.7);color:var(--ink);font:500 14px 'Inter',sans-serif;cursor:pointer;transition:background .25s,border-color .25s}
.lw-ghost:hover{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.4)}
.lw-pill:focus-visible,.lw-ghost:focus-visible,.lw-dock button:focus-visible,.lw-row:focus-visible{outline:2px solid var(--cyan);outline-offset:3px}
.lw-dock{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:50;display:flex;gap:4px;padding:5px;border-radius:99px;background:rgba(14,10,34,.55);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 20px 50px -20px rgba(0,0,0,.9)}
.lw-dock button{border:0;background:none;color:var(--mute);font:500 13px 'Inter',sans-serif;padding:9px 16px;border-radius:99px;cursor:pointer;transition:background .25s,color .25s}
.lw-dock button:hover{color:var(--ink)}
.lw-dock button[aria-current=true]{background:rgba(255,255,255,.12);color:var(--ink)}
.lw-hint{position:fixed;left:clamp(18px,3.2vw,44px);bottom:34px;z-index:40;display:flex;align-items:center;gap:12px;font:500 11px/1 ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);transition:opacity .4s}
.lw-hint b{display:block;width:1px;height:34px;background:linear-gradient(var(--cyan),transparent);animation:lwDrop 2s ease-in-out infinite;transform-origin:top}
@keyframes lwDrop{0%{transform:scaleY(0)}50%{transform:scaleY(1)}100%{transform:scaleY(1);opacity:0}}
.lw main{position:relative;z-index:2}
.lw-sec{position:relative;min-height:100vh;padding:130px clamp(20px,6vw,96px) 130px;display:flex;flex-direction:column;justify-content:center}
.lw-hero{padding-top:110px}
.lw h1,.lw h2{margin:0;font-weight:300;letter-spacing:-.045em;line-height:.93;text-wrap:balance}
.lw h1{font-size:clamp(50px,9vw,148px)}
.lw h2{font-size:clamp(40px,6.6vw,104px)}
.lw em{font-family:'Fraunces',serif;font-style:italic;font-weight:300;letter-spacing:-.03em;padding-right:.04em}
.lw-ln{display:block;overflow:hidden;padding-bottom:.08em}
.lw-ln>span{display:block;transform:translateY(112%);animation:lwUp 1.2s cubic-bezier(.16,1,.3,1) forwards}
.lw-ln:nth-child(2)>span{animation-delay:.12s}.lw-ln:nth-child(3)>span{animation-delay:.3s}.lw-ln:nth-child(4)>span{animation-delay:.42s}
@keyframes lwUp{to{transform:none}}
.lw-ln.rt{text-align:right}.lw-ln.first{margin-top:clamp(8px,2.4vh,30px)}
.lw-sub{max-width:40ch;color:var(--mute);font-size:clamp(15px,1.25vw,18px);line-height:1.6;margin:30px 0 0}
.lw-ctas{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:34px}
.lw-rv{opacity:0;transform:translateY(34px);filter:blur(8px);transition:opacity 1.1s cubic-bezier(.16,1,.3,1),transform 1.1s cubic-bezier(.16,1,.3,1),filter 1.1s}
.lw-rv.in{opacity:1;transform:none;filter:none}
.lw-hero .lw-rv{transition-delay:.55s}
.lw-hud{position:relative;display:inline-block;padding:12px 16px;font:500 11px/1.7 ui-monospace,'SF Mono','JetBrains Mono',Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:#C9C4E8}
.lw-hud b{color:var(--ink);font-weight:600}
.lw-hud::before,.lw-hud::after{content:"";position:absolute;width:9px;height:9px;border:1px solid #9D86FF}
.lw-hud::before{left:0;top:0;border-right:0;border-bottom:0}.lw-hud::after{right:0;bottom:0;border-left:0;border-top:0}
.lw-mq{position:absolute;left:0;right:0;bottom:92px;overflow:hidden;white-space:nowrap;border-block:1px solid rgba(255,255,255,.08);padding:14px 0;
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.lw-mq div{display:inline-flex;gap:46px;padding-right:46px;animation:lwMq 38s linear infinite;font:500 12px/1 ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:.3em;text-transform:uppercase;color:var(--mute)}
.lw-mq span:nth-child(even){color:var(--cyan)}
@keyframes lwMq{to{transform:translateX(-50%)}}
.lw-bishop{align-items:flex-start}
.lw-bishop .lw-copy{max-width:min(560px,92%)}
.lw h1,.lw h2,.lw p,.lw-row .t,.lw-row .d{text-shadow:0 2px 30px rgba(5,3,13,.85)}
.lw-bishop p,.lw-ch p{color:var(--mute);font-size:clamp(16px,1.35vw,20px);line-height:1.65;margin:28px 0 0;max-width:44ch}
.lw-facts{display:flex;gap:clamp(14px,3vw,44px);flex-wrap:wrap;margin-top:44px}
.lw-studio h2{max-width:11ch}
.lw-rows{background:linear-gradient(90deg,rgba(5,3,13,.0),rgba(5,3,13,.62) 35%);margin-top:clamp(34px,6vh,64px);border-top:1px solid rgba(255,255,255,.1);max-width:1000px;width:100%;align-self:flex-end}
.lw-row{all:unset;box-sizing:border-box;display:grid;grid-template-columns:70px 1fr auto;align-items:center;gap:20px;width:100%;padding:clamp(20px,3.2vh,32px) 4px;border-bottom:1px solid rgba(255,255,255,.1);cursor:pointer;position:relative;transition:padding .45s cubic-bezier(.16,1,.3,1)}
.lw-row::after{content:"";position:absolute;left:0;bottom:-1px;height:1px;width:0;background:linear-gradient(90deg,var(--violet),var(--cyan));transition:width .6s cubic-bezier(.16,1,.3,1)}
.lw-row:hover{padding-left:18px}.lw-row:hover::after{width:100%}
.lw-row .n{font:500 12px/1 ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:.16em;color:var(--faint)}
.lw-row .t{font-size:clamp(26px,3.6vw,54px);font-weight:300;letter-spacing:-.035em;line-height:1}
.lw-row .d{display:block;margin-top:10px;font-size:14.5px;color:var(--mute);letter-spacing:0;line-height:1.5;font-weight:400}
.lw-row .go{color:var(--faint);transition:transform .4s cubic-bezier(.16,1,.3,1),color .3s}
.lw-row:hover .go{transform:translate(4px,-4px);color:var(--ink)}
.lw-ch{align-items:flex-end;text-align:right}
.lw-ch p{margin-left:auto}
.lw-ch .lw-facts{justify-content:flex-end}
.lw-end{align-items:center;text-align:center;padding-bottom:40px;justify-content:flex-start;padding-top:clamp(120px,19vh,200px)}
.lw-end .lw-ctas{justify-content:center}
.lw-end .lw-sub{margin-inline:auto}
.lw-big{margin:clamp(70px,13vh,150px) 0 0;font-weight:700;font-size:clamp(46px,15.6vw,250px);letter-spacing:.06em;line-height:.9;color:transparent;-webkit-text-stroke:1px rgba(255,255,255,.32);user-select:none;white-space:nowrap;
  background:linear-gradient(180deg,rgba(255,255,255,.12),transparent 75%);-webkit-background-clip:text;background-clip:text}
.lw-foot{width:100%;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-top:34px;padding:22px 0 84px;border-top:1px solid rgba(255,255,255,.09);font-size:13px;color:var(--faint)}
.lw-foot a{color:var(--mute)}.lw-foot a:hover{color:var(--ink)}
@media(max-width:760px){
  .lw-sec{padding:112px 20px 120px;min-height:92vh}
  .lw-hero{justify-content:flex-end}
  .lw-ln.rt{text-align:left}
  .lw-bishop,.lw-studio,.lw-ch{justify-content:flex-end}
  .lw-ch{align-items:flex-start;text-align:left}.lw-ch p{margin-left:0}.lw-ch .lw-facts{justify-content:flex-start}
  .lw-row{grid-template-columns:36px 1fr auto;gap:12px}
  .lw-hint{display:none}
  .lw-mq{bottom:84px}
  .lw-dock button{padding:9px 12px;font-size:12.5px}
  .lw-top .lw-pill{display:none}
}
@media(prefers-reduced-motion:reduce){
  .lw-ln>span{animation:none;transform:none}.lw-rv{transition:none;opacity:1;transform:none;filter:none}.lw-mq div,.lw-hint b{animation:none}
}
`;

const ROWS = [
  { n: "01", t: "Create", d: "Copy, images, video and an A/B Lab, all written in your brand's voice.", go: "create" },
  { n: "02", t: "Campaigns", d: "Plan the whole run, schedule it and publish it from one place.", go: "campaigns" },
  { n: "03", t: "Intelligence", d: "See how your content performs and how AI search sees your brand.", go: "intelligence" },
  { n: "04", t: "Brand HQ", d: "Voice, memory and a vault of assets. Teach it once, it remembers.", go: "brand" },
];

const Arrow = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" /></svg>
);

export function LandingView({ onEnter, returning }) {
  const root = useRef(null);
  const glow = useRef(null);
  const prog = useRef(null);
  const hint = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    // 3D scene (separate bundle, never blocks first paint)
    if (!window.__gentagaiWorld && !document.getElementById("gw-script")) {
      const s = document.createElement("script"); s.id = "gw-script"; s.src = "/fx/gentagai-world.js"; s.async = true; document.body.appendChild(s);
    }
    const el = root.current;
    // reveal on scroll
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    el.querySelectorAll(".lw-rv").forEach((n) => io.observe(n));
    // cursor glow + magnetic pills
    const mv = (e) => { if (glow.current) glow.current.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; };
    window.addEventListener("pointermove", mv, { passive: true });
    const mags = [...el.querySelectorAll(".lw-pill")];
    const onMag = (e) => { const b = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - b.left - b.width / 2) * 0.18, y = (e.clientY - b.top - b.height / 2) * 0.28; e.currentTarget.style.transform = `translate(${x}px,${y}px)`; };
    const offMag = (e) => { e.currentTarget.style.transform = ""; };
    mags.forEach((m) => { m.addEventListener("pointermove", onMag); m.addEventListener("pointerleave", offMag); });
    // progress, hint, active nav
    const secs = [...el.querySelectorAll("[data-gw-sec]")];
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (prog.current) prog.current.style.transform = `scaleX(${p})`;
      if (hint.current) hint.current.style.opacity = window.scrollY > 80 ? "0" : "1";
      let idx = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.5) idx = i; });
      navRef.current && [...navRef.current.children].forEach((b, i) => b.setAttribute("aria-current", i === idx ? "true" : "false"));
    };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    const prevBg = document.documentElement.style.background; document.documentElement.style.background = "#05030d";
    document.body.style.background = "#05030d";
    return () => {
      io.disconnect(); window.removeEventListener("pointermove", mv); window.removeEventListener("scroll", onScroll);
      mags.forEach((m) => { m.removeEventListener("pointermove", onMag); m.removeEventListener("pointerleave", offMag); });
      document.documentElement.style.background = prevBg; document.body.style.background = "";
    };
  }, []);

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="lw" ref={root}>
      <style>{css}</style>
      <canvas id="gw-canvas" aria-hidden="true" />
      <div className="lw-beam" aria-hidden="true" />
      <div className="lw-vig" aria-hidden="true" />
      <div className="lw-glow" ref={glow} aria-hidden="true" />
      <div className="lw-prog" ref={prog} aria-hidden="true" />

      <header className="lw-top">
        <div className="lw-mark">GENTAGAI</div>
        <button className="lw-pill sm" onClick={onEnter}>{returning ? "Open workspace" : "Get started"} <i><Arrow s={14} /></i></button>
      </header>

      <div className="lw-hint" ref={hint} aria-hidden="true"><b />Scroll to explore</div>

      <main>
        <section className="lw-sec lw-hero" id="home" data-gw-sec>
          <h1>
            <span className="lw-ln"><span>Marketing,</span></span>
            <span className="lw-ln"><span><em>elevated</em></span></span>
            <span className="lw-ln rt first"><span>into a</span></span>
            <span className="lw-ln rt"><span>new world.</span></span>
          </h1>
          <p className="lw-sub lw-rv">GENTAGAI is the AI that learns your brand, then builds the content, campaigns and visibility that carry it forward.</p>
          <div className="lw-ctas lw-rv">
            <button className="lw-pill" onClick={onEnter}>{returning ? "Open workspace" : "Enter GENTAGAI"} <i><Arrow /></i></button>
            <button className="lw-ghost" onClick={() => go("bishop")}>Meet BISHOP</button>
          </div>
          <div className="lw-mq" aria-hidden="true">
            <div>{[0, 1].map((k) => ["Elevation", "Luxury", "Futuristic", "Illusion", "Space", "A new world", "Elevation", "Luxury", "Futuristic", "Illusion", "Space", "A new world"].map((w, i) => <span key={k + "-" + i}>{w}</span>))}</div>
          </div>
        </section>

        <section className="lw-sec lw-bishop" id="bishop" data-gw-sec>
          <div className="lw-copy">
            <div className="lw-hud lw-rv">Chapter 01<br /><b>BISHOP</b></div>
            <h2 className="lw-rv" style={{ marginTop: 24 }}>Meet <em>BISHOP.</em></h2>
            <p className="lw-rv">An AI executive that studies your brand, your voice and your audience first. Then it writes, plans and publishes like it has been on your team for years.</p>
            <div className="lw-facts">
              <div className="lw-hud lw-rv">Learns<br /><b>Your voice</b></div>
              <div className="lw-hud lw-rv">Plans<br /><b>Your campaigns</b></div>
              <div className="lw-hud lw-rv">Watches<br /><b>How AI sees you</b></div>
            </div>
          </div>
        </section>

        <section className="lw-sec lw-studio" id="studio" data-gw-sec>
          <div className="lw-hud lw-rv" style={{ alignSelf: "flex-start" }}>Chapter 02<br /><b>The studio</b></div>
          <h2 className="lw-rv" style={{ marginTop: 24 }}>Everything, <em>one</em> place.</h2>
          <div className="lw-rows">
            {ROWS.map((r, i) => (
              <button key={r.n} className="lw-row lw-rv" style={{ transitionDelay: `${i * 90}ms` }} onClick={onEnter}>
                <span className="n">{r.n}</span>
                <span><span className="t">{r.t}</span><span className="d">{r.d}</span></span>
                <span className="go"><Arrow s={24} /></span>
              </button>
            ))}
          </div>
        </section>

        <section className="lw-sec lw-ch" id="channels" data-gw-sec>
          <div className="lw-hud lw-rv">Chapter 03<br /><b>Reach</b></div>
          <h2 className="lw-rv" style={{ marginTop: 24 }}>One brand.<br /><em>Every</em> channel.</h2>
          <p className="lw-rv">Connect Instagram, TikTok and more. Create once in your voice, shape it for each platform and send it out from the same screen.</p>
          <div className="lw-facts">
            <div className="lw-hud lw-rv">Write<br /><b>Once</b></div>
            <div className="lw-hud lw-rv">Shape<br /><b>Per platform</b></div>
            <div className="lw-hud lw-rv">Publish<br /><b>Anywhere</b></div>
          </div>
        </section>

        <section className="lw-sec lw-end" id="enter" data-gw-sec>
          <h2 className="lw-rv">Step into the <em>new&nbsp;world.</em></h2>
          <p className="lw-sub lw-rv">Start free. Teach BISHOP your brand in minutes.</p>
          <div className="lw-ctas lw-rv">
            <button className="lw-pill" onClick={onEnter}>Enter GENTAGAI <i><Arrow /></i></button>
            <button className="lw-ghost" onClick={onEnter}>See plans</button>
          </div>
          <div className="lw-big" aria-hidden="true">GENTAGAI</div>
          <footer className="lw-foot">
            <span>© {new Date().getFullYear()} GENTAGAI</span>
            <span style={{ display: "flex", gap: 22 }}><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></span>
          </footer>
        </section>
      </main>

      <nav className="lw-dock" ref={navRef} aria-label="Sections">
        <button onClick={() => go("home")} aria-current="true">Home</button>
        <button onClick={() => go("bishop")}>BISHOP</button>
        <button onClick={() => go("studio")}>Studio</button>
        <button onClick={() => go("channels")}>Reach</button>
        <button onClick={() => go("enter")}>Enter</button>
      </nav>
    </div>
  );
}
