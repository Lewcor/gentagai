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
.hv{--ink:#F4F3FB;--mute:#9A97B2;--faint:#6D6A86;--line:rgba(255,255,255,.08);--panel:rgba(255,255,255,.028);--violet:#8B6CFF;--cyan:#3DE0FF;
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
.hv-pri{background:#F4F3FB;color:#0B0720;border:1px solid #F4F3FB;box-shadow:0 8px 24px -8px rgba(139,108,255,.55)}
.hv-pri:hover{transform:translateY(-1px);box-shadow:0 12px 30px -8px rgba(139,108,255,.7)}
.hv-sec{background:transparent;color:var(--ink);border:1px solid rgba(255,255,255,.16)}
.hv-sec:hover{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.28)}
.hv-panel{background:var(--panel);border:1px solid var(--line);border-radius:20px}
.hv-row{display:flex;align-items:center;gap:14px;width:100%;padding:16px 22px;background:none;border:0;border-top:1px solid var(--line);color:inherit;text-align:left;cursor:pointer;font:inherit;transition:background .2s}
.hv-row:first-of-type{border-top:0}
.hv-row:hover{background:rgba(255,255,255,.035)}
.hv-row:hover .hv-chev{transform:translateX(3px);color:var(--ink)}
.hv-chev{color:var(--faint);transition:transform .25s cubic-bezier(.16,1,.3,1),color .2s}
.hv-ico{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--c,#8B6CFF)}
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
`;

export function HomeView({ isMobile, brand, running, orb, steps, nextMove, portals, status, onCreate, onTeach }) {
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const delay = (n) => ({ animationDelay: `${n * 70}ms` });

  return (
    <div className="hv" style={{ padding: isMobile ? "4px 0 0" : "8px 0 0" }}>
      <style>{css}</style>

      {/* Header */}
      <div className="hv-in" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap", marginBottom: isMobile ? 28 : 44 }}>
        <div style={{ minWidth: 0, flex: "1 1 460px" }}>
          <h1>{brand ? `${brand}, let's make noise today.` : "Let's make your brand impossible to ignore."}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 18, color: "var(--mute)", fontSize: 14 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: running ? TONE.warn : TONE.good, boxShadow: `0 0 0 4px ${running ? "rgba(240,180,41,.14)" : "rgba(74,222,128,.14)"}` }} />
            <span>{greet}. BISHOP is {running ? "generating" : "online and ready"}.</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="hv-btn hv-sec" onClick={onTeach}>Teach BISHOP</button>
          <button className="hv-btn hv-pri" onClick={onCreate}>Create content <Icon name="arrow" size={16} stroke={1.8} /></button>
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
          <div style={{ order: isMobile ? 1 : 2, flexShrink: 0, alignSelf: isMobile ? "center" : "flex-start", marginRight: isMobile ? 0 : -8 }}>{orb}</div>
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
