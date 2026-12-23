// GENTAGAI design layer — authored icons + the redesigned Home view.
// Palette is unchanged (violet / cyan on midnight, gold for the active brand).
import React from "react";

const ICONS = {
  brand: <><path d="M6 3.5h8l3.5 4.5L10 16.5 2.5 8z"/><path d="M2.5 8h15M7.5 3.5 10 8l2.5-4.5M10 8v8.5"/></>,
  products: <><path d="M3 6.5 10 3l7 3.5v7L10 17l-7-3.5z"/><path d="M3 6.5 10 10l7-3.5M10 10v7"/></>,
  create: <><path d="M9 2.5l1.5 4 4 1.5-4 1.5L9 13.5 7.5 9.5 3.5 8l4-1.5z"/><path d="M15 12.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></>,
  campaigns: <><path d="M17 3 3 8.4l5.2 2.2L10.4 16z"/><path d="M8.2 10.6 17 3"/></>,
  intelligence: <><path d="M3.5 16.5v-6M8 16.5v-12M12.5 16.5v-8M17 16.5V6.5"/></>,
  social: <><path d="M8.6 11.4a3 3 0 0 0 4.2 0l2.4-2.4a3 3 0 0 0-4.2-4.2l-.9.9"/><path d="M11.4 8.6a3 3 0 0 0-4.2 0L4.8 11a3 3 0 0 0 4.2 4.2l.9-.9"/></>,
  chevron: <path d="M7.5 4.5 13 10l-5.5 5.5"/>,
  down: <path d="M5 8l5 5 5-5"/>,
  check: <path d="M4.5 10.5 8.2 14 15.5 6"/>,
  search: <><circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.8 3.8"/></>,
  arrow: <path d="M4 10h12M11 5l5 5-5 5"/>,
  close: <path d="M5 5l10 10M15 5 5 15"/>,
  plus: <path d="M10 4v12M4 10h12"/>,
};

export function Icon({ name, size = 18, stroke = 1.5, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, ...style }}>
      {ICONS[name]}
    </svg>
  );
}

const TONE = { good: "#4ADE80", warn: "#F0B429", bad: "#FF6A6A", brand: "#C9A961", info: "#3DE0FF", mute: "#8A87A3" };

const css = `
.hv{--ink:#F4F3FB;--mute:#9A97B2;--faint:#6D6A86;--line:rgba(255,255,255,.08);--panel:rgba(255,255,255,.028);--violet:#88DEFF;--cyan:#3DE0FF;
  width:100%;max-width:1160px;font-family:'Inter',-apple-system,'Helvetica Neue',sans-serif;color:var(--ink)}
.hv *{box-sizing:border-box}
.hv-in{animation:hvIn .7s cubic-bezier(.16,1,.3,1) both}
@keyframes hvIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.hv-in{animation:none}}
.hv h1{font-family:'Fraunces',serif;font-weight:300;font-size:clamp(34px,4.4vw,56px);line-height:1.04;letter-spacing:-.025em;text-wrap:balance;margin:0}
.hv h2{font-family:'Fraunces',serif;font-weight:400;font-size:clamp(24px,2.6vw,32px);line-height:1.12;letter-spacing:-.015em;margin:0;text-wrap:balance}
.hv h3{font-size:13px;font-weight:600;letter-spacing:.01em;color:var(--ink);margin:0}
.hv-btn{display:inline-flex;align-items:center;gap:9px;height:44px;padding:0 20px;border-radius:12px;font:600 14px 'Inter',sans-serif;letter-spacing:-.005em;cursor:pointer;
  transition:transform .25s cubic-bezier(.16,1,.3,1),background .2s,border-color .2s,box-shadow .25s;white-space:nowrap}
.hv-btn:focus-visible,.hv-row:focus-visible,.hv-sys:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
.hv-pri{background:#F4F3FB;color:#050609;border:1px solid #F4F3FB;box-shadow:0 8px 24px -8px rgba(136,222,255,.55)}
.hv-pri:hover{transform:translateY(-1px);box-shadow:0 12px 30px -8px rgba(136,222,255,.7)}
.hv-sec{background:transparent;color:var(--ink);border:1px solid rgba(255,255,255,.16)}
.hv-sec:hover{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.28)}
.hv-panel{background:var(--panel);border:1px solid var(--line);border-radius:20px}
.hv-row{display:flex;align-items:center;gap:14px;width:100%;padding:16px 22px;background:none;border:0;border-top:1px solid var(--line);color:inherit;text-align:left;cursor:pointer;font:inherit;transition:background .2s}
.hv-row:first-of-type{border-top:0}
.hv-row:hover{background:rgba(255,255,255,.035)}
.hv-row:hover .hv-chev{transform:translateX(3px);color:var(--ink)}
.hv-chev{color:var(--faint);transition:transform .25s cubic-bezier(.16,1,.3,1),color .2s}
.hv-ico{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--c,#88DEFF)}
.hv-step{display:flex;align-items:center;gap:12px;width:100%;padding:11px 0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.hv-dot{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,255,255,.18);color:transparent;flex-shrink:0}
.hv-dot.on{background:rgba(74,222,128,.14);border-color:rgba(74,222,128,.5);color:#4ADE80}
.hv-dot.cur{border-color:var(--cyan);box-shadow:0 0 0 4px rgba(61,224,255,.12)}
.hv-sys{background:none;border:0;color:inherit;font:inherit;text-align:left;padding:18px 22px;cursor:default;min-width:0}
.hv-sys[data-click="1"]{cursor:pointer}
.hv-sys[data-click="1"]:hover{background:rgba(255,255,255,.035)}
.hv-grid{display:grid;gap:16px;grid-template-columns:minmax(0,7fr) minmax(0,5fr)}
.hv-sysgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.hv-sysgrid>*{border-left:1px solid var(--line);border-top:1px solid var(--line)}
.hv-sysgrid>:nth-child(4n+1){border-left:0}
.hv-sysgrid>:nth-child(-n+4){border-top:0}
@media(max-width:900px){.hv-grid{grid-template-columns:1fr}.hv-sysgrid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .hv-sysgrid>*{border-left:1px solid var(--line);border-top:1px solid var(--line)}
  .hv-sysgrid>:nth-child(odd){border-left:0}.hv-sysgrid>:nth-child(-n+2){border-top:0}}
.hv{position:relative}
.hv::before{content:"";position:absolute;left:-60px;right:-60px;top:-60px;height:620px;pointer-events:none;z-index:0;
  background:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px) 0 0/28px 28px;
  -webkit-mask-image:radial-gradient(ellipse 70% 60% at 50% 30%,#000 30%,transparent 80%);mask-image:radial-gradient(ellipse 70% 60% at 50% 30%,#000 30%,transparent 80%)}
.hv>*{position:relative;z-index:1}
.hv-hero{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:center;gap:8px;margin-bottom:34px;min-height:340px}
.hv-stage{position:relative;height:340px}
.hv-3d{position:absolute;inset:0}
.hv-hud{position:absolute;font:500 10.5px/1.6 ui-monospace,'SF Mono','JetBrains Mono',Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:#C9C4E8;padding:10px 12px}
.hv-hud b{color:#F4F3FB;font-weight:600}
.hv-hud::before,.hv-hud::after{content:"";position:absolute;width:9px;height:9px;border:1px solid #9D86FF}
.hv-hud.tl{left:0;top:6px}.hv-hud.tl::before{left:0;top:0;border-right:0;border-bottom:0}.hv-hud.tl::after{display:none}
.hv-hud.br{right:0;bottom:6px;text-align:right}.hv-hud.br::after{right:0;bottom:0;border-left:0;border-top:0}.hv-hud.br::before{display:none}
.hv-panel{background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.018));box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 30px 60px -40px rgba(0,0,0,.8);border-color:rgba(255,255,255,.10)}
@media(max-width:900px){.hv-hero{grid-template-columns:1fr;min-height:0}.hv-stage{height:240px;order:-1}.hv-hud{display:none}}

.hv{--violet:#88DEFF;--cyan:#88DEFF;--mute:#9AA6B2;--faint:#6B7683;--line:rgba(185,196,207,.14)}
.hv-3d::before,.rv-3d::before{content:"";position:absolute;inset:0;background:url(/brand/bishop-portrait.webp) 68% 24%/cover no-repeat;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 22%),linear-gradient(to bottom,transparent 0,#000 20%,#000 80%,transparent 100%);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent 0,#000 22%),linear-gradient(to bottom,transparent 0,#000 20%,#000 80%,transparent 100%);mask-composite:intersect}
.rv-3d{position:relative}
.hv-hud{color:#B9C4CF}.hv-hud b{color:#F4F6F9}
`;

export function HomeView({ isMobile, brand, running, orb, steps, nextMove, portals, status, onCreate, onTeach }) {
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const delay = (n) => ({ animationDelay: `${n * 70}ms` });

  return (
    <div className="hv" style={{ padding: isMobile ? "4px 0 0" : "8px 0 0" }}>
      <style>{css}</style>

      {/* Hero */}
      <div className="hv-hero hv-in">
        <div style={{ minWidth: 0 }}>
          <h1>{brand ? `${brand}, let's make noise today.` : "Let's make your brand impossible to ignore."}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 18, color: "var(--mute)", fontSize: 14 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: running ? TONE.warn : TONE.good, boxShadow: `0 0 0 4px ${running ? "rgba(240,180,41,.14)" : "rgba(74,222,128,.14)"}` }} />
            <span>{greet}. BISHOP is {running ? "generating" : "online and ready"}.</span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 28 }}>
            <button className="hv-btn hv-pri" onClick={onCreate}>Create content <Icon name="arrow" size={16} stroke={1.8} /></button>
            <button className="hv-btn hv-sec" onClick={onTeach}>Teach BISHOP</button>
          </div>
        </div>
        <div className="hv-stage">
          <div className="hv-3d" aria-hidden="true" />
          <div className="hv-hud tl">Engine<br /><b>{running ? "Generating" : "Online"}</b></div>
          <div className="hv-hud br">Workspace<br /><b>Ready</b></div>
        </div>
      </div>

      <div className="hv-grid">
        {/* Next move + setup */}
        <section className="hv-panel hv-in" style={{ ...delay(1), padding: isMobile ? 22 : 36, display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? 18 : 28, alignItems: isMobile ? "flex-start" : "center", overflow: "hidden", position: "relative" }}>
          <div style={{ flex: 1, minWidth: 0, order: isMobile ? 2 : 1 }}>
            <h2>{nextMove.title}</h2>
            <p style={{ color: "var(--mute)", fontSize: 15, lineHeight: 1.6, margin: "12px 0 24px", maxWidth: "44ch" }}>{nextMove.detail}</p>
            <button className="hv-btn hv-pri" onClick={nextMove.onClick}>{nextMove.cta} <Icon name="arrow" size={16} stroke={1.8} /></button>
            <div style={{ marginTop: 28, borderTop: "1px solid var(--line)", paddingTop: 8 }}>
              {steps.map((s) => (
                <button key={s.id} className="hv-step" onClick={s.onClick} style={{ cursor: s.done ? "default" : "pointer" }}>
                  <span className={`hv-dot${s.done ? " on" : ""}${s.current ? " cur" : ""}`}><Icon name="check" size={13} stroke={2} /></span>
                  <span style={{ fontSize: 14, color: s.done ? "var(--faint)" : "var(--ink)", textDecoration: s.done ? "line-through" : "none", textDecorationColor: "rgba(255,255,255,.25)" }}>{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Workspaces */}
        <section className="hv-panel hv-in" style={{ ...delay(2), overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "20px 22px 14px" }}><h3>Workspaces</h3></div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            {portals.map((p) => (
              <button key={p.id} className="hv-row" onClick={p.onOpen} style={{ flex: 1 }}>
                <span className="hv-ico" style={{ "--c": p.color }}><Icon name={p.icon} size={19} /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 15, fontWeight: 600, letterSpacing: "-.005em" }}>{p.label}</span>
                  <span style={{ display: "block", fontSize: 13, color: "var(--mute)", marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.sub}</span>
                </span>
                <Icon name="chevron" size={16} stroke={1.7} style={{}} />
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* System */}
      <section className="hv-panel hv-in" style={{ ...delay(3), marginTop: 16, overflow: "hidden" }}>
        <div style={{ padding: "20px 22px 4px" }}><h3>Workspace status</h3></div>
        <div className="hv-sysgrid" style={{ marginTop: 12 }}>
          {status.map((s) => (
            <button key={s.label} className="hv-sys" data-click={s.onClick ? "1" : "0"} onClick={s.onClick} tabIndex={s.onClick ? 0 : -1}>
              <div style={{ fontSize: 12.5, color: "var(--mute)", marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-.01em", color: TONE[s.tone] || "var(--ink)", display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                {s.dot && <span style={{ width: 7, height: 7, borderRadius: "50%", background: TONE[s.tone] || "var(--ink)", flexShrink: 0 }} />}
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.value}</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─────────────────────────────────────────────
// PRICING — redesigned plan page + upgrade modal
// ─────────────────────────────────────────────
const pcss = `
.pv{--ink:#F4F3FB;--mute:#A29FB8;--faint:#6D6A86;--line:rgba(255,255,255,.09);--violet:#88DEFF;--cyan:#3DE0FF;
  min-height:100vh;background:#08051A;color:var(--ink);font-family:'Inter',-apple-system,'Helvetica Neue',sans-serif;position:relative;overflow-x:hidden}
.pv *{box-sizing:border-box}
.pv::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(900px 500px at 50% -10%,rgba(136,222,255,.18),transparent 70%),radial-gradient(700px 420px at 90% 30%,rgba(61,224,255,.07),transparent 70%)}
.pv-wrap{position:relative;max-width:1080px;margin:0 auto;padding:28px 24px 64px}
.pv-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:72px}
.pv-mark{font-weight:700;font-size:14px;letter-spacing:.22em;color:var(--ink)}
.pv-dom{font-size:13px;color:var(--faint)}
.pv-head{text-align:center;margin-bottom:40px}
.pv h1{font-family:'Fraunces',serif;font-weight:300;font-size:clamp(36px,5vw,60px);line-height:1.04;letter-spacing:-.025em;text-wrap:balance;margin:0 auto;max-width:15ch}
.pv-sub{color:var(--mute);font-size:17px;line-height:1.55;margin:18px auto 0;max-width:46ch;text-wrap:balance}
.pv-tog{display:inline-flex;margin:32px auto 0;padding:4px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid var(--line)}
.pv-tog button{border:0;background:none;color:var(--mute);font:500 14px 'Inter',sans-serif;padding:9px 18px;border-radius:9px;cursor:pointer;transition:background .2s,color .2s;display:flex;align-items:center;gap:8px}
.pv-tog button[aria-pressed=true]{background:rgba(255,255,255,.1);color:var(--ink)}
.pv-save{font-size:12px;font-weight:600;color:#4ADE80}
.pv-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;align-items:stretch}
.pv-card{display:flex;flex-direction:column;padding:28px;border-radius:20px;background:rgba(255,255,255,.03);border:1px solid var(--line)}
.pv-card.feat{background:linear-gradient(180deg,rgba(136,222,255,.16),rgba(136,222,255,.05));border-color:rgba(136,222,255,.55);box-shadow:0 24px 60px -30px rgba(136,222,255,.6)}
.pv-name{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600}
.pv-tag{font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:99px;background:rgba(136,222,255,.25);color:#CFEFFF}
.pv-line{font-size:14px;color:var(--mute);margin-top:6px;min-height:21px}
.pv-price{display:flex;align-items:baseline;gap:8px;margin:22px 0 4px}
.pv-amt{font-family:'Fraunces',serif;font-weight:300;font-size:52px;letter-spacing:-.03em;line-height:1}
.pv-per{font-size:14px;color:var(--mute)}
.pv-note{font-size:13px;color:#4ADE80;min-height:19px}
.pv-cta{margin:22px 0 24px;width:100%;padding:14px 16px;border-radius:12px;font:600 14.5px 'Inter',sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:transform .2s cubic-bezier(.16,1,.3,1),box-shadow .2s,background .2s}
.pv-cta.pri{background:#F4F3FB;color:#0B0820;border:0;box-shadow:0 10px 30px -12px rgba(244,243,251,.5)}
.pv-cta.pri:hover{transform:translateY(-1px)}
.pv-cta.sec{background:transparent;color:var(--ink);border:1px solid rgba(255,255,255,.2)}
.pv-cta.sec:hover{background:rgba(255,255,255,.06)}
.pv-cta:disabled{opacity:.6;cursor:default}
.pv-cta:focus-visible,.pv-tog button:focus-visible,.pv-code:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
.pv-code{width:100%;margin:-8px 0 24px;padding:12px 14px;border-radius:10px;background:rgba(0,0,0,.25);border:1px solid var(--line);color:var(--ink);font:400 14px 'Inter',sans-serif}
.pv-code::placeholder{color:var(--faint)}
.pv-list{list-style:none;margin:0;padding:22px 0 0;border-top:1px solid var(--line);display:grid;gap:11px}
.pv-list li{display:flex;gap:10px;font-size:14px;line-height:1.45;color:#D6D3E6}
.pv-list li svg{color:var(--cyan);margin-top:2px}
.pv-list li.off{color:var(--faint)}
.pv-list li.off svg{color:var(--faint)}
.pv-fine{font-size:12.5px;color:var(--faint);text-align:center;margin-top:12px}
.pv-all{margin-top:56px;padding:28px;border-radius:20px;border:1px solid var(--line);display:grid;grid-template-columns:200px 1fr;gap:24px;align-items:center}
.pv-all h3{font-family:'Fraunces',serif;font-weight:400;font-size:22px;line-height:1.2;margin:0;letter-spacing:-.01em}
.pv-all ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:12px 24px}
.pv-all li{display:flex;gap:9px;font-size:14px;color:var(--mute)}
.pv-all li svg{color:var(--cyan);margin-top:2px}
.pv-foot{margin-top:40px;text-align:center;font-size:13px;color:var(--faint)}
@media(max-width:860px){.pv-grid{grid-template-columns:1fr;max-width:460px;margin:0 auto}.pv-all{grid-template-columns:1fr}.pv-all ul{grid-template-columns:1fr 1fr}.pv-top{margin-bottom:44px}}
@media(max-width:480px){.pv-wrap{padding:22px 16px 48px}.pv-all ul{grid-template-columns:1fr}.pv-amt{font-size:46px}.pv-card{padding:24px}}
@media(prefers-reduced-motion:reduce){.pv-cta{transition:none}}
.pv-wrap{max-width:1180px}
.pv::after{content:"";position:absolute;left:0;right:0;top:0;height:760px;pointer-events:none;
  background:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px) 0 0/28px 28px;
  -webkit-mask-image:radial-gradient(ellipse 70% 70% at 60% 25%,#000 25%,transparent 80%);mask-image:radial-gradient(ellipse 70% 70% at 60% 25%,#000 25%,transparent 80%)}
.pv-wrap{z-index:1}
.pv-mark{letter-spacing:.34em}
.pv-top{margin-bottom:28px}
.pv-head{text-align:left;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center;gap:8px;margin-bottom:52px}
.pv h1{font-family:'Inter',-apple-system,sans-serif;font-weight:300;font-size:clamp(44px,6.6vw,96px);line-height:.95;letter-spacing:-.045em;margin:0;max-width:none}
.pv h1 em{font-family:'Fraunces',serif;font-style:italic;font-weight:300;letter-spacing:-.03em}
.pv-sub{margin:24px 0 0;max-width:42ch;font-size:17px}
.pv-tog{margin:34px 0 0}
.pv-stage{position:relative;height:360px}
.pv-3d{position:absolute;inset:0}
.pv-hud{position:absolute;font:500 10.5px/1.6 ui-monospace,'SF Mono','JetBrains Mono',Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:#C9C4E8;padding:10px 12px}
.pv-hud b{color:#F4F3FB;font-weight:600}
.pv-hud::before,.pv-hud::after{content:"";position:absolute;width:9px;height:9px;border:1px solid #9D86FF}
.pv-hud.tl{left:0;top:6px}.pv-hud.tl::before{left:0;top:0;border-right:0;border-bottom:0}.pv-hud.tl::after{display:none}
.pv-hud.br{right:0;bottom:6px;text-align:right}.pv-hud.br::after{right:0;bottom:0;border-left:0;border-top:0}.pv-hud.br::before{display:none}
.pv-card{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.015));border-color:rgba(255,255,255,.11);box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 40px 70px -50px rgba(0,0,0,.9);transition:transform .45s cubic-bezier(.16,1,.3,1),border-color .3s}
.pv-card:hover{transform:translateY(-6px);border-color:rgba(157,134,255,.55)}
.pv-card.feat{background:linear-gradient(180deg,rgba(136,222,255,.22),rgba(136,222,255,.05));box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 40px 90px -40px rgba(136,222,255,.75)}
.pv-all{background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.01))}
@media(max-width:860px){.pv-head{grid-template-columns:1fr}.pv-stage{height:240px;order:-1}.pv-hud{display:none}.pv-card:hover{transform:none}}
@media(prefers-reduced-motion:reduce){.pv-card{transition:none}.pv-card:hover{transform:none}}
.um{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:20px;background:rgba(5,3,16,.82)}
.um-box{width:100%;max-width:420px;padding:32px;border-radius:20px;background:#120C2B;border:1px solid rgba(255,255,255,.12);font-family:'Inter',-apple-system,sans-serif;color:#F4F3FB;box-shadow:0 40px 100px -30px rgba(0,0,0,.8)}
.um-box h2{font-family:'Fraunces',serif;font-weight:400;font-size:28px;line-height:1.1;letter-spacing:-.015em;margin:0 0 10px}
.um-box p{color:#A29FB8;font-size:15px;line-height:1.6;margin:0 0 26px}
.um-row{display:flex;gap:10px}
.um-row button{flex:1;padding:13px 16px;border-radius:12px;font:600 14.5px 'Inter',sans-serif;cursor:pointer}
.um-row button:focus-visible{outline:2px solid #3DE0FF;outline-offset:2px}

/* Forge look: obsidian + platinum + ice blue, matches the new gentagai.com landing */
@font-face{font-family:'Unbounded';font-weight:900;font-display:swap;src:url(/fonts/unbounded-latin-900-normal.woff2) format('woff2')}
@font-face{font-family:'JetBrains Mono';font-weight:400;font-display:swap;src:url(/fonts/jetbrains-mono-latin-400-normal.woff2) format('woff2')}
.pv{--ink:#F4F6F9;--mute:#B9C4CF;--faint:#7C8793;--line:rgba(185,196,207,.16);--violet:#88DEFF;--cyan:#88DEFF;background:#050609}
.pv::before{background:radial-gradient(900px 520px at 78% -8%,rgba(136,222,255,.12),transparent 70%),radial-gradient(700px 420px at 8% 40%,rgba(185,196,207,.05),transparent 70%)!important}
.pv::after{background:linear-gradient(rgba(185,196,207,.045) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgba(185,196,207,.045) 1px,transparent 1px) 0 0/28px 28px!important}
.pv-mark{font-family:'JetBrains Mono',monospace;font-weight:400}
.pv h1{font-family:'Unbounded','Inter',sans-serif!important;font-weight:900!important;text-transform:uppercase;font-size:clamp(32px,4.6vw,72px)!important;line-height:.98!important;letter-spacing:-.025em!important}
.pv h1 em{font-family:'Unbounded','Inter',sans-serif!important;font-style:normal!important;font-weight:900!important;color:#88DEFF;letter-spacing:-.025em!important}
.pv-stage{overflow:hidden}
.pv-3d{display:none}
.pv-stage::before{content:"";position:absolute;inset:0;background:url(/brand/bishop-portrait.webp) 68% 26%/cover no-repeat;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 24%),linear-gradient(to bottom,transparent 0,#000 24%,#000 80%,transparent 100%);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent 0,#000 24%),linear-gradient(to bottom,transparent 0,#000 24%,#000 80%,transparent 100%);mask-composite:intersect}
.pv-hud{color:#B9C4CF;z-index:1}.pv-hud b{color:#F4F6F9}.pv-hud::before,.pv-hud::after{border-color:#88DEFF}
.pv-card{background:linear-gradient(180deg,rgba(185,196,207,.07),rgba(185,196,207,.015));border-color:rgba(185,196,207,.16)}
.pv-card:hover{border-color:rgba(136,222,255,.6)}
.pv-card.feat{background:linear-gradient(180deg,rgba(136,222,255,.14),rgba(136,222,255,.03));border-color:rgba(136,222,255,.55);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 40px 90px -40px rgba(136,222,255,.45)}
.pv-tag{background:rgba(136,222,255,.18);color:#CFF1FF}
.pv-amt{font-family:'Unbounded','Inter',sans-serif;font-weight:900;font-size:44px;letter-spacing:-.03em}
.pv-cta.pri{background:#F4F6F9;color:#050609;box-shadow:0 10px 30px -12px rgba(136,222,255,.5)}
.pv-cta.sec{border-color:rgba(185,196,207,.3)}
.pv-list li{color:#D3DAE1}
.pv-all h3{font-family:'Unbounded','Inter',sans-serif;font-weight:900;font-size:15px;letter-spacing:.02em;text-transform:uppercase}
.pv-tog{background:rgba(185,196,207,.06)}.pv-tog button[aria-pressed=true]{background:rgba(136,222,255,.16)}
.um{background:rgba(5,6,9,.86)}.um-box{background:#10151B;border-color:rgba(185,196,207,.18);color:#F4F6F9}
.um-box h2{font-family:'Unbounded','Inter',sans-serif;font-weight:900;font-size:22px;text-transform:uppercase;letter-spacing:-.01em}
.um-box p{color:#B9C4CF}
@media(max-width:860px){.pv-stage{height:260px}}
`;

const PLAN_LINE = { free: "Try the engine, no card needed", pro: "Everything you need to run a brand", agency: "For teams and client work" };

export function PricingView({ plans, domain, currentPlan, billing, setBilling, onSelect }) {
  const [code, setCode] = React.useState("");
  const ids = ["free", "pro", "agency"];
  const everyPlan = ["Claude Sonnet AI", "Algorithm optimization", "Platform-native copy", "Secure Stripe billing", "Auto-saved sessions", "Cancel anytime"];
  return (
    <div className="pv">
      <style>{pcss}</style>
      <div className="pv-wrap">
        <div className="pv-top">
          <span className="pv-mark">GENTAG AI</span>
          <span className="pv-dom">{domain}</span>
        </div>
        <div className="pv-head hv-in" style={{ animation: "hvIn .7s cubic-bezier(.16,1,.3,1) both" }}>
          <style>{`@keyframes hvIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.pv-head{animation:none!important}}`}</style>
          <div style={{ minWidth: 0 }}>
            <h1>Make every brand <em>impossible</em> to ignore.</h1>
            <p className="pv-sub">Copy, images, video ads, A/B testing and SEO in one engine. Pick a plan and start creating.</p>
            <div className="pv-tog" role="group" aria-label="Billing period">
              <button aria-pressed={billing === "monthly"} onClick={() => setBilling("monthly")}>Monthly</button>
              <button aria-pressed={billing === "yearly"} onClick={() => setBilling("yearly")}>Yearly <span className="pv-save">Save up to 43%</span></button>
            </div>
          </div>
          <div className="pv-stage" aria-hidden="true">
            <div className="pv-3d" />
            <div className="pv-hud tl">Plans<br /><b>Start free</b></div>
            <div className="pv-hud br">Billing<br /><b>{billing}</b></div>
          </div>
        </div>

        <div className="pv-grid">
          {ids.map((pid) => {
            const p = plans[pid];
            const feat = pid === "pro";
            const cur = currentPlan === pid;
            const price = billing === "yearly" && pid !== "free" ? p.priceYear : p.price;
            const cta = cur ? "Current plan" : pid === "free" ? "Start free" : pid === "agency" && code ? "Activate staff code" : `Subscribe for $${price}/mo`;
            return (
              <div key={pid} className={"pv-card" + (feat ? " feat" : "")}>
                <div className="pv-name">{p.name}{feat && <span className="pv-tag">Most popular</span>}</div>
                <div className="pv-line">{PLAN_LINE[pid]}</div>
                <div className="pv-price">
                  <span className="pv-amt">{price === 0 ? "Free" : `$${price}`}</span>
                  {price > 0 && <span className="pv-per">/ month</span>}
                </div>
                <div className="pv-note">
                  {billing === "yearly" && pid !== "free" && p.priceYearTotal ? `$${p.priceYearTotal} billed yearly, save ${Math.round((1 - p.priceYearTotal / (p.price * 12)) * 100)}%` : ""}
                </div>
                <button className={"pv-cta " + (feat ? "pri" : "sec")} disabled={false} onClick={() => onSelect(pid, billing, pid === "agency" ? code : null)}>
                  {cta}{!cur && <Icon name="arrow" size={16} />}
                </button>
                {pid === "agency" && (
                  <input className="pv-code" placeholder="Have a staff code? Enter it here" aria-label="Staff code" value={code} onChange={(e) => setCode(e.target.value)} />
                )}
                <ul className="pv-list">
                  {p.features.map((f, i) => (<li key={i}><Icon name="check" size={16} stroke={1.8} /><span>{f}</span></li>))}
                  {p.locked.slice(0, 3).map((f, i) => (<li key={"l" + i} className="off"><Icon name="close" size={16} stroke={1.6} /><span>{f}</span></li>))}
                </ul>
                {pid !== "free" && <div className="pv-fine">Powered by Stripe. Cancel anytime.</div>}
              </div>
            );
          })}
        </div>

        <div className="pv-all">
          <h3>Included in every plan</h3>
          <ul>{everyPlan.map((f) => (<li key={f}><Icon name="check" size={16} stroke={1.8} />{f}</li>))}</ul>
        </div>
        <div className="pv-foot">© 2026 {domain}. All rights reserved.</div>
      </div>
    </div>
  );
}

export function UpgradeDialog({ featureName, onClose, onUpgrade }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    ref.current && ref.current.focus();
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="um" role="dialog" aria-modal="true" aria-label={`Unlock ${featureName}`}>
      <style>{pcss}</style>
      <div className="um-box">
        <h2>Unlock {featureName}</h2>
        <p>This needs a Pro or Agency plan. Upgrade to use the full GENTAG AI engine.</p>
        <div className="um-row">
          <button onClick={onClose} style={{ background: "transparent", color: "#F4F3FB", border: "1px solid rgba(255,255,255,.2)" }}>Not now</button>
          <button ref={ref} onClick={onUpgrade} style={{ background: "#F4F3FB", color: "#0B0820", border: 0 }}>See plans</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SHARED PAGE HEADER + BRAND HQ
// ─────────────────────────────────────────────
const phcss = `
.ph{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:32px;font-family:'Inter',-apple-system,'Helvetica Neue',sans-serif}
.ph h1{font-family:'Fraunces',serif;font-weight:300;font-size:clamp(30px,3.6vw,44px);line-height:1.06;letter-spacing:-.022em;color:#F4F3FB;margin:0;text-wrap:balance}
.ph p{color:#A29FB8;font-size:15px;line-height:1.55;margin:12px 0 0;max-width:58ch;text-wrap:pretty}
`;
export function PageHead({ title, sub, action }) {
  return (
    <div className="ph">
      <style>{phcss}</style>
      <div style={{ minWidth: 0, flex: "1 1 360px" }}>
        <h1>{title}</h1>
        {sub ? <p>{sub}</p> : null}
      </div>
      {action || null}
    </div>
  );
}

export function BrandHQView({ isMobile, brand, pct, checks, cards, onBook, bookLabel, orb }) {
  return (
    <div className="hv" style={{ maxWidth: 1000 }}>
      <style>{css}</style>
      <div className="hv-in">
        <PageHead
          title="Brand HQ"
          sub={<>Everything BISHOP knows about {brand || "your business"}.</>}
          action={<button className="hv-btn hv-sec" onClick={onBook}>Brand Book{bookLabel ? <span style={{ color: "var(--faint)", fontWeight: 500 }}> · {bookLabel}</span> : null}</button>}
        />
      </div>
      <div className="hv-grid" style={{ gridTemplateColumns: isMobile ? "1fr" : "minmax(0,5fr) minmax(0,6fr)" }}>
        <section className="hv-panel hv-in" style={{ animationDelay: "70ms", padding: isMobile ? 22 : 30 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <h3>BISHOP knowledge</h3>
              <div style={{ fontFamily: "'Fraunces',serif", fontWeight: 300, fontSize: 56, letterSpacing: "-.03em", lineHeight: 1, marginTop: 14, color: pct === 100 ? "#4ADE80" : "var(--ink)" }}>{pct}<span style={{ fontSize: 26, color: "var(--mute)" }}>%</span></div>
            </div>
          </div>
          <div className="hv-stage" style={{ height: isMobile ? 200 : 230, margin: "6px 0 -6px" }}>
            <div className="hv-3d" aria-hidden="true" />
            <div className="hv-hud tl">Knowledge<br /><b>{pct}%</b></div>
            <div className="hv-hud br">Brand<br /><b>{brand || "Not set"}</b></div>
          </div>
          <div style={{ height: 4, borderRadius: 4, background: "rgba(255,255,255,.08)", overflow: "hidden", margin: "22px 0 12px" }}>
            <div style={{ height: "100%", width: `${pct}%`, borderRadius: 4, background: pct === 100 ? "#4ADE80" : "#88DEFF", transition: "width .5s ease" }} />
          </div>
          <div style={{ marginTop: 8 }}>
            {checks.map((c) => (
              <div key={c.label} className="hv-step" style={{ cursor: "default", padding: "9px 0" }}>
                <span className={`hv-dot${c.done ? " on" : ""}`}><Icon name="check" size={13} stroke={2} /></span>
                <span style={{ fontSize: 14, color: c.done ? "var(--ink)" : "var(--faint)" }}>{c.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="hv-panel hv-in" style={{ animationDelay: "140ms", overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "20px 22px 14px" }}><h3>Brand tools</h3></div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            {cards.map((c) => (
              <button key={c.id} className="hv-row" onClick={c.onClick} disabled={c.disabled} style={{ flex: 1, opacity: c.disabled ? 0.5 : 1, cursor: c.disabled ? "default" : "pointer" }}>
                <span className="hv-ico" style={{ "--c": c.color }}><Icon name={c.icon} size={19} /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 15, fontWeight: 600 }}>{c.label}</span>
                  <span style={{ display: "block", fontSize: 13, color: "var(--mute)", marginTop: 3 }}>{c.sub}</span>
                </span>
                <Icon name="chevron" size={16} stroke={1.7} className="hv-chev" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// READY VIEW — shown in Create when a brand is loaded. Fluid by design:
// no fixed column spans, so it holds up at any pane width.
// ─────────────────────────────────────────────
const rcss = `
.rv{width:100%;max-width:720px;margin:0 auto;font-family:'Inter',-apple-system,'Helvetica Neue',sans-serif;color:#F4F3FB;padding:0 4px 32px;text-align:center}
.rv-stage{position:relative;margin:0 auto;width:100%;max-width:640px}
.rv-3d{height:clamp(220px,34vh,340px);margin:-8px auto 0;width:100%;max-width:440px}
.rv-hud{position:absolute;top:50%;transform:translateY(-50%);font:500 10.5px/1.6 ui-monospace,'SF Mono','JetBrains Mono',Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:#C9C4E8;padding:10px 12px;text-align:left}
.rv-hud::before,.rv-hud::after{content:"";position:absolute;width:9px;height:9px;border:1px solid #9D86FF}
.rv-hud.l{left:0}.rv-hud.l::before{left:0;top:0;border-right:0;border-bottom:0}.rv-hud.l::after{left:0;bottom:0;border-right:0;border-top:0}
.rv-hud.r{right:0;text-align:right}.rv-hud.r::before{right:0;top:0;border-left:0;border-bottom:0}.rv-hud.r::after{right:0;bottom:0;border-left:0;border-top:0}
.rv-hud b{color:#F4F3FB;font-weight:600}
@media(max-width:700px){.rv-hud{display:none}}
.rv h2{font-family:'Fraunces',serif;font-weight:300;font-size:clamp(38px,6vw,68px);line-height:1;letter-spacing:-.035em;margin:0;overflow-wrap:anywhere;text-wrap:balance}
.rv-lead{color:#A29FB8;font-size:16px;line-height:1.55;margin:16px auto 0;max-width:460px}
.rv-meter{display:flex;align-items:center;gap:14px;max-width:420px;margin:30px auto 16px}
.rv-meter .bar{flex:1;height:2px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden}
.rv-meter .bar i{display:block;height:100%;background:linear-gradient(90deg,#88DEFF,#3DE0FF)}
.rv-meter span{font-size:13px;color:#A29FB8;white-space:nowrap}
.rv-meter b{font-weight:600;color:#F4F3FB}
.rv-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:34px}
.rv-chip{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:99px;font-size:12.5px;border:1px solid rgba(255,255,255,.09);color:#8A87A3}
.rv-chip.ok{color:#D6D3E6;background:rgba(255,255,255,.04)}
.rv-chip.ok svg{color:#9D86FF}
.rv-acts{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;text-align:left}
.rv-act{display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;border:1px solid rgba(255,255,255,.10);background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02));color:inherit;font:inherit;text-align:left;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.06);transition:border-color .25s,transform .3s cubic-bezier(.16,1,.3,1),background .25s}
.rv-act:hover{border-color:rgba(157,134,255,.7);transform:translateY(-3px);background:linear-gradient(180deg,rgba(136,222,255,.16),rgba(255,255,255,.03))}
.rv-act:focus-visible{outline:2px solid #3DE0FF;outline-offset:2px}
.rv-act:hover .rv-go{transform:translateX(3px);color:#F4F3FB}
.rv-go{color:#6D6A86;transition:transform .25s cubic-bezier(.16,1,.3,1),color .2s;margin-left:auto}
@media(prefers-reduced-motion:reduce){.rv-act{transition:none}.rv-act:hover{transform:none}}
.hv-3d::before,.rv-3d::before{content:"";position:absolute;inset:0;background:url(/brand/bishop-portrait.webp) 68% 24%/cover no-repeat;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 22%),linear-gradient(to bottom,transparent 0,#000 20%,#000 80%,transparent 100%);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent 0,#000 22%),linear-gradient(to bottom,transparent 0,#000 20%,#000 80%,transparent 100%);mask-composite:intersect}
.rv-3d{position:relative}`;
export function ReadyView({ brand, niche, pct, checks, actions, heading, lead, compact }) {
  return (
    <div className="rv hv">
      <style>{css}{rcss}</style>
      <div className="rv-stage">
        <div className="rv-hud l">Engine<br /><b>Online</b></div>
        <div className="rv-3d" aria-hidden="true" />
        <div className="rv-hud r">Knowledge<br /><b>{pct}%</b></div>
      </div>
      <h2>{heading || `${brand} is ready.`}</h2>
      <p className="rv-lead">{lead || `BISHOP knows ${niche ? `this ${niche.toLowerCase()} brand` : "this brand"}. Pick what to create.`}</p>
      {!compact && (
        <div className="rv-meter">
          <div className="bar"><i style={{ width: `${pct}%` }} /></div>
          <span><b>{pct}%</b> BISHOP knowledge</span>
        </div>
      )}
      {!compact && (
        <div className="rv-chips">
          {checks.map((c) => (
            <span key={c.label} className={"rv-chip" + (c.ok ? " ok" : "")}>
              {c.ok ? <Icon name="check" size={13} stroke={2} /> : null}
              {c.label}
            </span>
          ))}
        </div>
      )}
      <div className="rv-acts" style={compact ? { marginTop: 28 } : null}>
        {actions.map((a) => (
          <button key={a.label} className="rv-act" onClick={a.onClick}>
            <span className="hv-ico" style={{ "--c": a.color }}><Icon name={a.icon} size={19} /></span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 15, fontWeight: 600 }}>{a.label}</span>
              <span style={{ display: "block", fontSize: 13, color: "#A29FB8", marginTop: 3 }}>{a.sub}</span>
            </span>
            <Icon name="chevron" size={16} stroke={1.7} className="rv-go" />
          </button>
        ))}
      </div>
    </div>
  );
}
