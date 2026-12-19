import React, { useEffect, useRef, useState, useCallback } from "react";

// GANTAG AI public front door. The 3D lives in /fx/gantag-ribbon.js (lazy, one canvas, one loop).
// All copy, controls and previews are plain DOM above the canvas, so the page works with no WebGL,
// with reduced motion, and with the motion toggle off (composed stills).

const css = `
.lw{--bg:#050609;--raise:#10151B;--ink:#F4F6F9;--mute:#B9C4CF;--faint:#8593A0;--ice:#88DEFF;--rim:rgba(214,226,238,.3);
  position:relative;min-height:100vh;background:var(--bg);color:var(--ink);font-family:'Inter',-apple-system,'Helvetica Neue',sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased}
.lw *{box-sizing:border-box}
.lw a{color:inherit;text-decoration:none}
#gw-canvas{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity .7s ease}
.lw.gl #gw-canvas{opacity:1}
.lw.still #gw-canvas{display:none}
html.gw-landing #gfx-over,html.gw-landing #gfx-glow,html.gw-landing #gfx-sparks{display:none!important}
.lw-prog{position:fixed;left:0;top:0;height:2px;width:100%;z-index:60;transform-origin:0 50%;transform:scaleX(0);background:var(--ice)}
.lw-top{position:fixed;left:0;right:0;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px clamp(16px,3.2vw,44px)}
.lw-brand{display:flex;align-items:center;gap:12px;font-weight:600;font-size:14px;letter-spacing:.3em}
.lw-brand img{width:40px;height:auto;display:block}
.lw-actions{display:flex;align-items:center;gap:10px}
.lw-mot{min-height:44px;padding:0 16px;border-radius:99px;border:1px solid var(--rim);background:rgba(16,21,27,.72);color:var(--mute);font:500 13px 'Inter',sans-serif;cursor:pointer;transition:color .2s,border-color .2s,background .2s}
.lw-mot:hover{color:var(--ink);border-color:rgba(214,226,238,.55)}
.lw-pill{position:relative;display:inline-flex;align-items:center;gap:14px;min-height:48px;padding:5px 5px 5px 24px;border-radius:99px;background:var(--ink);color:#05070A;border:0;font:600 15px 'Inter',sans-serif;cursor:pointer;
  box-shadow:0 12px 36px -16px rgba(244,246,249,.5);transition:box-shadow .2s,transform .2s cubic-bezier(.16,1,.3,1)}
.lw-pill:hover{box-shadow:0 14px 44px -12px rgba(136,222,255,.7)}
.lw-pill i{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#0B1116;color:var(--ice);transition:transform .22s cubic-bezier(.16,1,.3,1),box-shadow .3s}
.lw-pill:hover i{transform:translateX(3px)}
.lw-pill.sm{padding:3px 3px 3px 18px;font-size:14px;min-height:44px}.lw-pill.sm i{width:36px;height:36px}
.lw-pill.lit i{box-shadow:0 0 0 1px rgba(136,222,255,.65),0 0 26px rgba(136,222,255,.55)}
.lw-ghost{display:inline-flex;align-items:center;min-height:48px;padding:0 26px;border-radius:99px;border:1px solid var(--rim);background:rgba(16,21,27,.72);color:var(--ink);font:500 15px 'Inter',sans-serif;cursor:pointer;transition:background .2s,border-color .2s}
.lw-ghost:hover{background:rgba(244,246,249,.09);border-color:rgba(214,226,238,.55)}
.lw button:focus-visible,.lw a:focus-visible{outline:2px solid var(--ice);outline-offset:3px}
.lw-dock{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:50;display:flex;gap:2px;padding:4px;border-radius:99px;background:rgba(16,21,27,.86);border:1px solid var(--rim);
  backdrop-filter:blur(16px) saturate(1.2);-webkit-backdrop-filter:blur(16px) saturate(1.2);box-shadow:0 18px 44px -18px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.06)}
@supports not (backdrop-filter:blur(1px)){.lw-dock,.lw-glass{background:#10151B}}
.lw-dock button{min-height:44px;min-width:44px;border:0;background:none;color:var(--mute);font:500 14px 'Inter',sans-serif;padding:0 16px;border-radius:99px;cursor:pointer;transition:background .2s,color .2s}
.lw-dock button:hover{color:var(--ink)}
.lw-dock button[aria-current=true]{background:rgba(136,222,255,.14);color:var(--ink);box-shadow:inset 0 0 0 1px rgba(136,222,255,.4)}
.lw-hint{position:fixed;left:clamp(16px,3.2vw,44px);bottom:30px;z-index:40;display:flex;align-items:center;gap:12px;font:500 11px/1 ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);transition:opacity .3s}
.lw-hint b{display:block;width:1px;height:34px;background:linear-gradient(var(--ice),transparent);animation:lwDrop 2s ease-in-out infinite;transform-origin:top}
@keyframes lwDrop{0%{transform:scaleY(0)}50%{transform:scaleY(1)}100%{transform:scaleY(1);opacity:0}}
.lw main{position:relative;z-index:2}
.lw-sec{position:relative;min-height:100vh;min-height:100svh;padding:112px clamp(20px,6vw,96px) 150px;display:flex;flex-direction:column;justify-content:center}
.lw h1,.lw h2{margin:0;font-weight:300;letter-spacing:-.045em;line-height:.95;text-wrap:balance}
.lw h2{font-size:clamp(38px,6vw,96px)}
.lw em{font-family:'Fraunces',Georgia,serif;font-style:italic;font-weight:300;letter-spacing:-.03em;padding-right:.04em}
.lw-sub{max-width:42ch;color:var(--mute);font-size:clamp(16px,1.3vw,19px);line-height:1.6;margin:0}
.lw-ctas{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:28px}
.lw-rv{opacity:0;transform:translateY(24px);transition:opacity .8s cubic-bezier(.16,1,.3,1),transform .8s cubic-bezier(.16,1,.3,1)}
.lw-rv.in{opacity:1;transform:none}
.lw-hud{position:relative;display:inline-block;padding:12px 16px;font:500 11.5px/1.7 ui-monospace,'SF Mono','JetBrains Mono',Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}
.lw-hud b{color:var(--ink);font-weight:600}
.lw-hud::before,.lw-hud::after{content:"";position:absolute;width:9px;height:9px;border:1px solid var(--ice)}
.lw-hud::before{left:0;top:0;border-right:0;border-bottom:0}.lw-hud::after{right:0;bottom:0;border-left:0;border-top:0}
/* smoked glass: dark, thin silver rim, solid fallback above */
.lw-glass{background:rgba(16,21,27,.78);border:1px solid var(--rim);border-radius:20px;backdrop-filter:blur(14px) saturate(1.1);-webkit-backdrop-filter:blur(14px) saturate(1.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 30px 70px -40px #000}
.lw-tag{font:500 11px/1 ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--ice)}
.lw p.q{margin:0}

/* 00 HOME */
.lw-hero{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr auto;padding-top:104px;padding-bottom:128px}
.lw-hero h1{grid-column:1/-1;grid-row:1/4;display:grid;grid-template-rows:auto 1fr auto;font-size:clamp(46px,7.2vw,122px);pointer-events:none}
.lw-hero h1 .a{align-self:start}
.lw-hero h1 .b{align-self:end;justify-self:end;text-align:right}
.lw-hero h1 span{display:block}
.lw-intro{grid-column:1;grid-row:3;align-self:end;position:relative;z-index:2;max-width:min(46ch,max(300px,30vw))}
.lw-poster{position:absolute;left:50%;top:50%;width:min(30vw,36svh);transform:translate(-50%,-50%);transition:opacity .7s;pointer-events:none}
.lw-poster img{width:100%;height:auto;display:block}
.lw.gl .lw-poster{opacity:0}
.lw.still .lw-poster{opacity:1}
.lw-rise{animation:lwRise .9s cubic-bezier(.16,1,.3,1) both}
.lw-rise.d1{animation-delay:.08s}.lw-rise.d2{animation-delay:.2s}.lw-rise.d3{animation-delay:.34s}
@keyframes lwRise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}

/* 01 BISHOP */
.lw-bishop{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,64px);align-items:center}
.lw-bishop .lw-copy{max-width:560px}
.lw-bishop .lw-copy p{margin:26px 0 0;color:var(--mute);font-size:clamp(16px,1.35vw,20px);line-height:1.65;max-width:44ch}
.lw-tabs{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px}
.lw-tab{min-height:44px;display:inline-flex;align-items:center;gap:10px;padding:0 18px;border-radius:99px;border:1px solid var(--rim);background:rgba(16,21,27,.72);color:var(--mute);font:500 14px 'Inter',sans-serif;cursor:pointer;transition:all .2s}
.lw-tab small{font:500 11px ui-monospace,Menlo,monospace;letter-spacing:.12em;color:var(--faint)}
.lw-tab:hover{color:var(--ink);border-color:rgba(214,226,238,.55)}
.lw-tab[aria-selected=true]{color:var(--ink);border-color:rgba(136,222,255,.7);background:rgba(136,222,255,.1)}
.lw-bpv{align-self:end;justify-self:end;width:min(460px,100%);padding:22px 24px 24px;margin-bottom:-6px}
.lw-bpv .lw-tag{display:block;margin-bottom:14px}
.lw-wavebars{display:flex;align-items:center;gap:3px;height:64px;margin:6px 0 16px}
.lw-wavebars i{flex:1;min-width:2px;border-radius:2px;background:linear-gradient(var(--ice),#cfe7f4);opacity:.9}
.lw-quote{font-family:'Fraunces',Georgia,serif;font-style:italic;font-weight:300;font-size:clamp(22px,2vw,28px);line-height:1.25;letter-spacing:-.02em}
.lw-steps{display:grid;gap:0;margin:2px 0 0;padding:0;list-style:none;border-left:1px solid rgba(136,222,255,.55)}
.lw-steps li{padding:2px 0 14px 18px;position:relative}
.lw-steps li::before{content:"";position:absolute;left:-5px;top:7px;width:9px;height:9px;border-radius:50%;background:var(--bg);border:1px solid var(--ice)}
.lw-steps b{display:block;font-weight:500;font-size:17px}
.lw-steps span{color:var(--mute);font-size:15px;line-height:1.5}
.lw-note{margin:14px 0 0;color:var(--faint);font-size:13px;line-height:1.5}
.lw-obs{margin:0;font-size:17px;line-height:1.5}
.lw-obs strong{font-weight:500;color:var(--ink)}
.lw-scan{height:2px;margin:14px 0 16px;background:linear-gradient(90deg,var(--ice),transparent);border-radius:2px}

/* 02 STUDIO */
.lw-studio{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(20px,4vw,64px);align-items:start;padding-top:0;padding-bottom:170px;justify-content:stretch}
.lw-proofcol{position:sticky;top:0;height:100vh;height:100svh}
.lw{--pl:clamp(20px,6vw,96px)}
.lw-proof{position:absolute;left:calc(50vw - 41.3svh - var(--pl));top:50%;transform:translate(-50%,-50%);height:54svh;width:41svh;padding:22px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.lw-proof .lw-tag{display:block}
.lw-poster2{flex:1;margin:14px 0;border-radius:12px;background:linear-gradient(160deg,#18222c,#0a0e13 70%);border:1px solid rgba(214,226,238,.16);display:flex;flex-direction:column;justify-content:flex-end;padding:18px;position:relative;overflow:hidden}
.lw-poster2::after{content:"";position:absolute;left:-10%;right:-10%;top:42%;height:1px;background:var(--ice);box-shadow:0 0 14px rgba(136,222,255,.7);transform:rotate(-8deg)}
.lw-poster2 .big{font-size:clamp(24px,3.4svh,40px);font-weight:300;letter-spacing:-.03em;line-height:1}
.lw-poster2 .big em{display:block}
.lw-poster2 .sm{margin-top:10px;font:500 11px ui-monospace,Menlo,monospace;letter-spacing:.16em;color:var(--mute);text-transform:uppercase}
.lw-pcap{font-size:15px;line-height:1.45;color:var(--ink)}
.lw-mini{margin:14px 0 0;padding:0;list-style:none;display:grid;gap:8px;flex:1}
.lw-mini li{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid rgba(214,226,238,.16);font-size:14.5px;color:var(--ink)}
.lw-mini li span{color:var(--mute)}
.lw-studio-r{padding-top:clamp(96px,16svh,170px);min-width:0}
.lw-studio-r h2{max-width:11ch}
.lw-rows{margin-top:clamp(28px,5svh,56px);border-top:1px solid rgba(214,226,238,.2);max-width:760px}
.lw-rowwrap{position:relative;border-bottom:1px solid rgba(214,226,238,.2)}
.lw-row{all:unset;box-sizing:border-box;display:grid;grid-template-columns:54px 1fr auto;align-items:center;gap:18px;width:100%;min-height:96px;padding:clamp(16px,2.6svh,26px) 120px clamp(16px,2.6svh,26px) 4px;cursor:pointer;position:relative;transition:padding .3s cubic-bezier(.16,1,.3,1)}
.lw-row:hover,.lw-rowwrap[data-on=true] .lw-row{padding-left:14px}
.lw-rowwrap[data-on=true]::after{content:"";position:absolute;left:0;bottom:-1px;height:1px;width:100%;background:var(--ice)}
.lw-row .n{font:500 12px/1 ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:.16em;color:var(--faint)}
.lw-row .t{font-size:clamp(26px,3.3vw,48px);font-weight:300;letter-spacing:-.035em;line-height:1;display:block}
.lw-row .d{display:block;margin-top:8px;font-size:15.5px;color:var(--mute);letter-spacing:0;line-height:1.5;font-weight:400}
.lw-row .go{color:var(--faint);transition:transform .22s cubic-bezier(.16,1,.3,1),color .2s;display:grid;place-items:center;width:44px;height:44px}
.lw-row:hover .go{transform:translate(3px,-3px);color:var(--ice)}
.lw-prevbtn{position:absolute;right:58px;top:50%;transform:translateY(-50%);min-height:44px;padding:0 14px;border-radius:99px;border:1px solid var(--rim);background:rgba(16,21,27,.8);color:var(--mute);font:500 13px 'Inter',sans-serif;cursor:pointer}
.lw-prevbtn:hover{color:var(--ink)}
.lw-prevbtn[aria-pressed=true]{color:var(--ink);border-color:rgba(136,222,255,.7)}

/* 03 REACH */
.lw-reach{padding-top:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,4vw,64px);align-items:center}
.lw-reachcol{position:sticky;top:0;height:100svh;align-self:start}
.lw-reach .lw-ch{grid-column:2;justify-self:end;text-align:right}
.lw-ch p{color:var(--mute);font-size:clamp(16px,1.35vw,20px);line-height:1.65;margin:26px 0 0;max-width:44ch;margin-left:auto}
.lw-ch .lw-facts{display:flex;gap:clamp(12px,2.4vw,36px);flex-wrap:wrap;justify-content:flex-end;margin-top:36px}
.lw-fmt{position:absolute;left:calc(50vw - 47.9svh - var(--pl));top:50%;transform:translate(-50%,-50%);width:34svh;height:46svh;max-width:90%;padding:16px;display:flex;flex-direction:column;gap:10px}
.lw-seg{display:flex;gap:8px}
.lw-seg button{flex:1;min-height:44px;border-radius:99px;border:1px solid var(--rim);background:transparent;color:var(--mute);font:500 14px 'Inter',sans-serif;cursor:pointer;transition:all .2s}
.lw-seg button:hover{color:var(--ink)}
.lw-seg button[aria-pressed=true]{color:var(--ink);border-color:rgba(136,222,255,.7);background:rgba(136,222,255,.1)}
.lw-crop{flex:1 1 0;min-height:0;height:100%;align-self:center;border-radius:14px;background:linear-gradient(160deg,#18222c,#0a0e13 70%);border:1px solid rgba(214,226,238,.16);position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:16px;max-width:100%}
.lw-crop.ig{aspect-ratio:4/5}.lw-crop.tt{aspect-ratio:9/16}
.lw-crop::after{content:"";position:absolute;left:-10%;right:-10%;top:40%;height:1px;background:var(--ice);box-shadow:0 0 12px rgba(136,222,255,.7);transform:rotate(-8deg)}
.lw-crop .big{font-size:clamp(20px,2.6svh,30px);font-weight:300;letter-spacing:-.03em;line-height:1}
.lw-crop .big em{display:block}
.lw-cap{font-size:14px;line-height:1.45;color:var(--ink);margin:0}

/* 04 ENTER */
.lw-end{align-items:center;text-align:center;justify-content:flex-start;padding-top:clamp(90px,15svh,150px);padding-bottom:100px}
.lw-mono{position:relative;width:clamp(190px,27svh,300px);aspect-ratio:1;margin:0 auto 6px}
.lw-mono img,.lw-mono video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .6s}
.lw-mono video{opacity:0}.lw-mono.play video{opacity:1}.lw-mono.play img{opacity:0}
.lw-end .lw-ctas{justify-content:center}
.lw-end .lw-sub{margin:22px auto 0}
.lw-big{margin:clamp(56px,10svh,120px) 0 0;font-weight:700;font-size:clamp(40px,13.4vw,224px);letter-spacing:.05em;line-height:.9;color:transparent;-webkit-text-stroke:1px rgba(214,226,238,.22);user-select:none;white-space:nowrap}
.lw-foot{width:100%;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-top:30px;padding:22px 0 20px;border-top:1px solid rgba(214,226,238,.14);font-size:14px;color:var(--faint)}
.lw-foot a{color:var(--mute);display:inline-flex;align-items:center;min-height:44px}.lw-foot a:hover{color:var(--ink)}

/* composed stills (reduced motion, motion off, no WebGL) */
.lw-still-art{display:none}
.lw.still .lw-still-art{display:block}
.lw-wave-still{position:absolute;right:4vw;top:18%;width:min(46vw,640px);opacity:.95}

@media(max-width:1000px){
  .lw-sec.lw-hero{display:block;padding-top:calc(46svh + 16px)}
  .lw-hero h1{display:block;font-size:clamp(40px,12vw,76px)}
  .lw-hero h1 .b{text-align:left;margin-top:0}
  .lw-intro{margin-top:24px}
  .lw-poster{top:26svh;width:min(46vw,26svh)}
  .lw-sec{padding:104px 20px 130px}
  .lw-bishop,.lw-studio,.lw-reach{display:block}
  .lw-sec.lw-bishop{padding-top:calc(42svh + 10px)}
  .lw-bpv{margin-top:26px;width:100%}
  .lw-proofcol,.lw-reachcol{position:relative;height:42svh;margin:0 0 8px}
  .lw-proof{left:50%;height:38svh;width:30svh}
  .lw-sec.lw-studio{padding-top:70px;padding-bottom:140px}
  .lw-studio-r{padding-top:14px}
  .lw-row{grid-template-columns:34px 1fr 44px;gap:10px;padding-right:4px}
  .lw-proof{left:50%}
  .lw-prevbtn{position:static;transform:none;margin:0 0 14px 44px}
  .lw-sec.lw-reach{padding-top:calc(44svh + 14px)}
  .lw-reachcol{height:auto;margin:0 0 28px}
  .lw-fmt{position:relative;left:auto;top:auto;transform:none;margin:0 auto;width:min(340px,100%);height:auto}
  .lw-crop{height:auto;flex:none;width:100%;max-width:100%}.lw-crop.ig{width:64%}.lw-crop.tt{width:42%}
  .lw-reach .lw-ch{text-align:left;justify-self:start}
  .lw-ch p{margin-left:0}.lw-ch .lw-facts{justify-content:flex-start}
  .lw-sec.lw-end{padding-top:calc(34svh + 10px)}
  .lw-mono{position:absolute;left:50%;top:calc(30svh - 90px);width:180px;margin:0;transform:translateX(-50%)}
  .lw-hint{display:none}
  .lw-dock button{padding:0 12px;font-size:13.5px}
  .lw-brand span{font-size:13px;letter-spacing:.22em;white-space:nowrap}
  .lw-mot{white-space:nowrap}
  .lw-mot{padding:0 12px}
  .lw-wave-still{position:absolute;left:5vw;right:5vw;width:auto;top:8svh}
}
@media(max-width:560px){.lw-top .lw-pill{display:none}.lw-brand img{width:34px}}
@media(prefers-reduced-motion:reduce){
  .lw-rise{animation:none}.lw-rv{transition:none;opacity:1;transform:none}.lw-hint b{animation:none}
}
.lw.still .lw-rise{animation:none}.lw.still .lw-rv{transition:none;opacity:1;transform:none}.lw.still .lw-hint b{animation:none}
`;

const ROWS = [
  { n: "01", t: "Create", d: "Copy, images, video and an A/B Lab, all written in your brand's voice." },
  { n: "02", t: "Campaigns", d: "Plan the whole run, schedule it and publish it from one place." },
  { n: "03", t: "Intelligence", d: "See how your content performs and how AI search sees your brand." },
  { n: "04", t: "Brand HQ", d: "Voice, memory and a vault of assets. Teach it once, it remembers." },
];
const SECS = [["home", "Home"], ["bishop", "BISHOP"], ["studio", "Studio"], ["channels", "Reach"], ["enter", "Enter"]];
const BARS = Array.from({ length: 46 }, (_, i) => { const e = Math.exp(-Math.pow((i - 23) / 15, 2)); return Math.round(14 + 86 * e * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))); });

const Arrow = ({ s = 16 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" /></svg>
);

function readMotion() {
  try { const v = window.localStorage.getItem("gantag_motion"); if (v === "off") return false; if (v === "on") return true; } catch (e) { /* storage blocked */ }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function LandingView({ onEnter, returning }) {
  const root = useRef(null);
  const prog = useRef(null);
  const hint = useRef(null);
  const navRef = useRef(null);
  const monoRef = useRef(null);
  const vidRef = useRef(null);
  const [motion, setMotion] = useState(readMotion);
  const [glFail, setGlFail] = useState(false);
  const [gl, setGl] = useState(false);
  const [tab, setTab] = useState(0);
  const [row, setRow] = useState(0);
  const [chan, setChan] = useState("ig");
  const [arrow, setArrow] = useState(false);
  const still = !motion || glFail;

  const toggleMotion = () => { const nv = !motion; setMotion(nv); try { window.localStorage.setItem("gantag_motion", nv ? "on" : "off"); } catch (e) { /* ignore */ } };

  // mount the 3D scene (lazy; never blocks first paint or any control)
  useEffect(() => {
    if (still) { setGl(false); return undefined; }
    let ctl = null, dead = false, tm = 0;
    const boot = () => {
      if (dead) return;
      try {
        const c = document.getElementById("gw-canvas");
        ctl = window.__gantagRibbon.mount(c);
        ctl.ready.then(() => { if (!dead) setGl(true); });
      } catch (e) { setGlFail(true); }
    };
    if (window.__gantagRibbon) boot();
    else {
      let s = document.getElementById("gr-script");
      if (!s) { s = document.createElement("script"); s.id = "gr-script"; s.src = "/fx/gantag-ribbon.js"; s.async = true; document.body.appendChild(s); }
      s.addEventListener("load", boot); s.addEventListener("error", () => setGlFail(true));
      tm = window.setTimeout(() => { if (!window.__gantagRibbon) setGlFail(true); }, 12000);
    }
    return () => { dead = true; window.clearTimeout(tm); if (ctl) ctl.dispose(); setGl(false); };
  }, [still]);

  // reveals, progress, active chapter, monogram playback
  useEffect(() => {
    const el = root.current;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
    el.querySelectorAll(".lw-rv").forEach((n) => io.observe(n));
    const secs = [...el.querySelectorAll("[data-gw-sec]")];
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (prog.current) prog.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      if (hint.current) hint.current.style.opacity = window.scrollY > 80 ? "0" : "1";
      let idx = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.5) idx = i; });
      if (navRef.current) [...navRef.current.children].forEach((b, i) => { if (i === idx) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    };
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll); onScroll();
    // animated monogram plays once when the closing chapter arrives; the arrow lights when it settles
    let played = false;
    const mio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting || played) return; played = true;
      const v = vidRef.current;
      if (v && monoRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && v.canPlayType('video/webm; codecs="vp9"')) {
        v.play().then(() => monoRef.current.classList.add("play")).catch(() => {});
        v.onended = () => setArrow(true);
        window.setTimeout(() => setArrow(true), 5200);
      } else setArrow(true);
    }), { threshold: 0.35 });
    if (monoRef.current) mio.observe(monoRef.current);
    document.documentElement.classList.add("gw-landing");
    const prevBg = document.documentElement.style.background; document.documentElement.style.background = "#050609"; document.body.style.background = "#050609";
    return () => { io.disconnect(); mio.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); document.documentElement.classList.remove("gw-landing"); document.documentElement.style.background = prevBg; document.body.style.background = ""; };
  }, []);

  // direct chapter jumps: instant scroll, hash deep links, back button
  const jump = useCallback((id, push) => {
    const t = document.getElementById(id); if (!t) return;
    if (push) { try { window.history.pushState(null, "", "#" + id); } catch (e) { /* ignore */ } }
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: "auto" });
  }, []);
  useEffect(() => {
    const fromHash = () => { const id = window.location.hash.slice(1); if (SECS.some((s) => s[0] === id)) jump(id, false); else if (!id) window.scrollTo(0, 0); };
    if (window.location.hash) window.setTimeout(fromHash, 60);
    window.addEventListener("hashchange", fromHash); window.addEventListener("popstate", fromHash);
    return () => { window.removeEventListener("hashchange", fromHash); window.removeEventListener("popstate", fromHash); };
  }, [jump]);

  const tabKey = (e) => { if (e.key === "ArrowRight") setTab((tab + 1) % 3); else if (e.key === "ArrowLeft") setTab((tab + 2) % 3); else return; e.preventDefault(); const n = e.currentTarget.parentNode.children; n[(e.key === "ArrowRight" ? tab + 1 : tab + 2) % 3].focus(); };

  const enterLabel = returning ? "Open workspace" : "Enter GANTAG AI";

  return (
    <div className={"lw" + (still ? " still" : "") + (gl ? " gl" : "")} ref={root}>
      <style>{css}</style>
      <canvas id="gw-canvas" aria-hidden="true" />
      <div className="lw-prog" ref={prog} aria-hidden="true" />

      <header className="lw-top">
        <div className="lw-brand"><img src="/brand/gantag-mark.png" alt="" width="40" height="40" /><span>GANTAG AI</span></div>
        <div className="lw-actions">
          <button className="lw-mot" aria-pressed={motion} onClick={toggleMotion}>Motion: {motion ? "on" : "off"}</button>
          <button className="lw-pill sm" onClick={onEnter}>{returning ? "Open workspace" : "Get started"} <i><Arrow s={14} /></i></button>
        </div>
      </header>

      <div className="lw-hint" ref={hint} aria-hidden="true"><b />Scroll to explore</div>

      <main>
        {/* 00 */}
        <section className="lw-sec lw-hero" id="home" data-gw-sec aria-labelledby="h-home">
          <div className="lw-poster" aria-hidden="true"><img src="/brand/gantag-mark.png" alt="" width="640" height="640" fetchpriority="high" /></div>
          <h1 id="h-home">
            <span className="a lw-rise"><span>Marketing,</span><span><em>elevated</em></span></span>
            <span className="b lw-rise d2"><span>into a</span><span>new world.</span></span>
          </h1>
          <div className="lw-intro">
            <p className="lw-sub lw-rise d3">GANTAG AI learns your brand, then builds the content, campaigns and visibility that carry it forward.</p>
            <div className="lw-ctas lw-rise d3">
              <button className="lw-pill" onClick={onEnter}>{enterLabel} <i><Arrow /></i></button>
              <button className="lw-ghost" onClick={() => jump("bishop", true)}>Meet BISHOP</button>
            </div>
          </div>
        </section>

        {/* 01 */}
        <section className="lw-sec lw-bishop" id="bishop" data-gw-sec aria-labelledby="h-bishop">
          <svg className="lw-still-art lw-wave-still" viewBox="0 0 640 160" fill="none" aria-hidden="true"><path d="M4 80 C60 80 70 40 120 40 S170 130 230 120 S300 20 360 36 S420 110 470 96 S560 70 636 82" stroke="#DFE4EA" strokeWidth="10" strokeLinecap="round" /><path d="M4 76 C60 76 70 36 120 36 S170 126 230 116 S300 16 360 32 S420 106 470 92 S560 66 636 78" stroke="#88DEFF" strokeWidth="2" strokeLinecap="round" /></svg>
          <div className="lw-copy">
            <div className="lw-hud lw-rv">Chapter 01<br /><b>BISHOP</b></div>
            <h2 id="h-bishop" className="lw-rv" style={{ marginTop: 22 }}>Meet <em>BISHOP.</em></h2>
            <p className="lw-rv">An AI executive that studies your brand, your voice and your audience first. Then it writes, plans and publishes like it has been on your team for years.</p>
            <div className="lw-tabs lw-rv" role="tablist" aria-label="What BISHOP does">
              {["Learns your voice", "Plans your campaigns", "Watches how AI sees you"].map((l, i) => (
                <button key={l} role="tab" id={"bt" + i} aria-selected={tab === i} aria-controls="bpanel" tabIndex={tab === i ? 0 : -1} className="lw-tab" onClick={() => setTab(i)} onKeyDown={tabKey}><small>0{i + 1}</small>{l}</button>
              ))}
            </div>
          </div>
          <div className="lw-bpv lw-glass" id="bpanel" role="tabpanel" aria-labelledby={"bt" + tab} aria-live="polite">
            <span className="lw-tag">Sample campaign</span>
            {tab === 0 && (<><div className="lw-wavebars" aria-hidden="true">{BARS.map((h, i) => <i key={i} style={{ height: h + "%" }} />)}</div><p className="lw-quote q">"Chicago after dark. The Midnight Jacket drops Friday."</p><p className="lw-note">Brand voice sample for a Chicago outerwear label.</p></>)}
            {tab === 1 && (<><ol className="lw-steps"><li><b>Tease</b><span>Wednesday. A first look at the collar, no product name.</span></li><li><b>Launch</b><span>Friday. The Midnight Jacket, with the full story.</span></li><li><b>Follow-up</b><span>Sunday. Real wear shots and a last-call reminder.</span></li></ol><p className="lw-note">Sample plan for the same jacket launch.</p></>)}
            {tab === 2 && (<><div className="lw-scan" aria-hidden="true" /><p className="lw-obs"><strong>Sample observation:</strong> when someone asks AI for outerwear from Chicago, the answer names two other brands. Your product pages never mention the city, so the answer has nothing to cite.</p><p className="lw-note">Illustrative report. Your real scan uses your own site.</p></>)}
          </div>
        </section>

        {/* 02 */}
        <section className="lw-sec lw-studio" id="studio" data-gw-sec aria-labelledby="h-studio">
          <div className="lw-proofcol">
            <div className="lw-proof lw-glass" aria-live="polite">
              <span className="lw-tag">Sample campaign · {["Create", "Campaigns", "Intelligence", "Brand HQ"][row]}</span>
              {row === 0 && (<><div className="lw-poster2"><div className="big">The Midnight<em>Jacket</em></div><div className="sm">Friday · Chicago</div></div><p className="lw-pcap">Headline and visual, written in your voice.</p></>)}
              {row === 1 && (<><ul className="lw-mini"><li>Tease <span>Wed</span></li><li>Launch <span>Fri</span></li><li>Follow-up <span>Sun</span></li></ul><p className="lw-pcap">One idea, scheduled as a run.</p></>)}
              {row === 2 && (<><div className="lw-poster2" style={{ justifyContent: "center" }}><p className="q" style={{ fontSize: 16, lineHeight: 1.5 }}>"Chicago after dark" is shorter and more specific than "our new jacket." Lead with the city.</p></div><p className="lw-pcap">A sample insight about the copy.</p></>)}
              {row === 3 && (<><ul className="lw-mini"><li>Voice <span>Direct, local</span></li><li>Keep <span>after dark</span></li><li>Avoid <span>revolutionary</span></li></ul><p className="lw-pcap">Taught once, remembered everywhere.</p></>)}
            </div>
          </div>
          <div className="lw-studio-r">
            <div className="lw-hud lw-rv">Chapter 02<br /><b>The studio</b></div>
            <h2 id="h-studio" className="lw-rv" style={{ marginTop: 22 }}>Everything, <em>one</em> place.</h2>
            <div className="lw-rows">
              {ROWS.map((r, i) => (
                <div key={r.n} className="lw-rowwrap" data-on={row === i} onMouseEnter={() => setRow(i)}>
                  <button className="lw-row" onFocus={() => setRow(i)} onClick={onEnter}>
                    <span className="n">{r.n}</span>
                    <span><span className="t">{r.t}</span><span className="d">{r.d}</span></span>
                    <span className="go"><Arrow s={22} /></span>
                  </button>
                  <button className="lw-prevbtn" aria-pressed={row === i} onClick={() => setRow(i)} aria-label={"Preview " + r.t}>Preview</button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 03 */}
        <section className="lw-sec lw-reach" id="channels" data-gw-sec aria-labelledby="h-reach">
          <div className="lw-reachcol">
            <div className="lw-fmt lw-glass" aria-live="polite">
              <span className="lw-tag">Sample · preview only</span>
              <div className="lw-seg" role="group" aria-label="Channel">
                <button aria-pressed={chan === "ig"} onClick={() => setChan("ig")}>Instagram</button>
                <button aria-pressed={chan === "tt"} onClick={() => setChan("tt")}>TikTok</button>
              </div>
              <div className={"lw-crop " + chan} aria-label={chan === "ig" ? "Feed post, 4 by 5" : "Video cover, 9 by 16"}>
                <div className="big">{chan === "ig" ? <>The Midnight<em>Jacket</em></> : <>Drops<em>Friday</em></>}</div>
              </div>
              <p className="lw-cap">{chan === "ig" ? "Chicago after dark. The Midnight Jacket drops Friday. Link in bio." : "Chicago after dark. Midnight Jacket, Friday. #chicago"}</p>
            </div>
          </div>
          <div className="lw-ch">
            <div className="lw-hud lw-rv">Chapter 03<br /><b>Reach</b></div>
            <h2 id="h-reach" className="lw-rv" style={{ marginTop: 22 }}>One brand.<br /><em>Every</em> channel.</h2>
            <p className="lw-rv">Connect Instagram, TikTok and more. Create once in your voice, shape it for each platform and send it out from the same screen.</p>
            <div className="lw-facts">
              <div className="lw-hud lw-rv">Write<br /><b>Once</b></div>
              <div className="lw-hud lw-rv">Shape<br /><b>Per platform</b></div>
              <div className="lw-hud lw-rv">Publish<br /><b>Anywhere</b></div>
            </div>
          </div>
        </section>

        {/* 04 */}
        <section className="lw-sec lw-end" id="enter" data-gw-sec aria-labelledby="h-enter">
          <div className="lw-mono" ref={monoRef} aria-hidden="true">
            <img src="/brand/gantag-mark.png" alt="" width="300" height="300" loading="lazy" />
            <video ref={vidRef} muted playsInline preload="none" tabIndex={-1}><source src="/brand/gantag-logo.webm" type="video/webm" /></video>
          </div>
          <h2 id="h-enter" className="lw-rv" style={{ marginTop: "clamp(8px,2svh,24px)" }}>Step into the <em>new&nbsp;world.</em></h2>
          <p className="lw-sub lw-rv">Start free. Teach BISHOP your brand in minutes.</p>
          <div className="lw-ctas lw-rv">
            <button className={"lw-pill" + (arrow ? " lit" : "")} onClick={onEnter}>{enterLabel} <i><Arrow /></i></button>
            <button className="lw-ghost" onClick={onEnter}>See plans</button>
          </div>
          <div className="lw-big" aria-hidden="true">GANTAG AI</div>
          <footer className="lw-foot">
            <span>© {new Date().getFullYear()} GANTAG AI</span>
            <span style={{ display: "flex", gap: 22 }}><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></span>
          </footer>
        </section>
      </main>

      <nav className="lw-dock" ref={navRef} aria-label="Chapters">
        {SECS.map(([id, label], i) => (<button key={id} onClick={() => jump(id, true)} {...(i === 0 ? { "aria-current": "true" } : {})}>{label}</button>))}
      </nav>
    </div>
  );
}
