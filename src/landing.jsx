import React, { useEffect, useRef, useState, useCallback } from "react";

// GANTAG AI public front door — "The Forge".
// One persistent WebGL scene (/fx/gantag-forge.js, lazy) is driven by scroll. Everything you read or click is
// plain DOM above it, so the page works with no WebGL, with reduced motion and with the Motion toggle off.
// The site guide (BISHOP) is a client-side helper: no network, no credits. The full BISHOP lives in the app.

const css = `
@font-face{font-family:'Unbounded';font-weight:900;font-display:swap;src:url(/fonts/unbounded-latin-900-normal.woff2) format('woff2')}
@font-face{font-family:'JetBrains Mono';font-weight:400;font-display:swap;src:url(/fonts/jetbrains-mono-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:'JetBrains Mono';font-weight:600;font-display:swap;src:url(/fonts/jetbrains-mono-latin-600-normal.woff2) format('woff2')}
.fg{--bg:#050609;--raise:#10151B;--ink:#F4F6F9;--mute:#B9C4CF;--faint:#8593A0;--ice:#88DEFF;--line:rgba(214,226,238,.16);
  --disp:'Unbounded','Arial Black',Impact,sans-serif;--mono:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace;--sans:-apple-system,'Segoe UI','Helvetica Neue',Arial,sans-serif;
  position:relative;min-height:100vh;background:var(--bg);color:var(--ink);font-family:var(--sans);overflow-x:clip;-webkit-font-smoothing:antialiased}
.fg *{box-sizing:border-box}
.fg a{color:inherit;text-decoration:none}
.fg :where(button){font:inherit;color:inherit;cursor:pointer}
.fg :focus-visible{outline:2px solid var(--ice);outline-offset:3px}
.fg-portrait{position:fixed;right:-5vw;top:2svh;height:96svh;width:min(52vw,960px);z-index:1;pointer-events:none;opacity:var(--po,1);transition:opacity .25s linear;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 16%,#000 90%,transparent 100%),linear-gradient(to bottom,transparent 0,#000 16%,#000 82%,transparent 100%);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent 0,#000 16%,#000 90%,transparent 100%),linear-gradient(to bottom,transparent 0,#000 16%,#000 82%,transparent 100%);mask-composite:intersect}
.fg-portrait img,.fg-portrait video{width:100%;height:100%;object-fit:cover;object-position:70% 30%;display:block;transform:scale(calc(1 + var(--pz,0) * .06));transform-origin:55% 35%}
.fg-hear{position:fixed;z-index:36;right:clamp(120px,24vw,420px);bottom:clamp(110px,16vh,170px);display:flex;align-items:center;gap:12px;padding:12px 18px 12px 14px;border:1px solid rgba(136,222,255,.5);background:rgba(5,6,9,.62);backdrop-filter:blur(10px);color:#F4F6F9;font-family:var(--mono);font-size:11px;letter-spacing:.2em;text-transform:uppercase;cursor:pointer;opacity:var(--po,1)}
.fg-hear i{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#bfeaff,#3aa7d6);display:grid;place-items:center;box-shadow:0 0 18px rgba(136,222,255,.6)}
.fg-hear i::before{content:"";border-left:8px solid #050609;border-top:5px solid transparent;border-bottom:5px solid transparent;margin-left:2px}
.fg-hear.on i::before{border:0;width:8px;height:8px;background:#050609;margin:0}
.fg-hear:hover,.fg-hear:focus-visible{border-color:#88DEFF}
.fg-portrait img,.fg-portrait video{animation:fgbreath 7s ease-in-out infinite alternate;will-change:transform,filter}
@keyframes fgbreath{from{transform:scale(calc(1 + var(--pz,0) * .06)) translate3d(0,0,0)}to{transform:scale(calc(1.018 + var(--pz,0) * .06)) translate3d(-.4%,-.5%,0)}}
.fg-portrait img{filter:brightness(calc(1 + var(--amp,0) * .55)) saturate(calc(1 + var(--amp,0) * .35))}
.fg-portrait video{object-position:60% 20%;filter:brightness(calc(1 + var(--amp,0) * .12))}
.fg.speak .fg-portrait video{animation:none;transform:scale(calc(1 + var(--pz,0) * .06));transform-origin:50% 35%}
.fg.speak .fg-portrait img{animation:none;transform:scale(calc(1.02 + var(--amp,0) * .045 + var(--pz,0) * .06));transform-origin:46% 42%}
.fg.speak .fg-portrait::after{animation:none;opacity:calc(.45 + var(--amp,0) * 1.2);background:radial-gradient(46% 42% at 40% 44%,rgba(190,235,255,.28),rgba(136,222,255,.10) 55%,transparent 75%)}
.fg.still .fg-portrait img,.fg.still .fg-portrait video{animation:none}
@media(max-width:759px){.fg-hear{right:16px;bottom:auto;top:calc(46svh - 62px);padding:9px 14px 9px 10px;font-size:10px}}
.fg-portrait::after{content:"";position:absolute;inset:0;background:radial-gradient(60% 55% at 48% 38%,rgba(136,222,255,.10),transparent 70%);mix-blend-mode:screen;animation:fgbr 6s ease-in-out infinite alternate}
@keyframes fgbr{from{opacity:.4}to{opacity:1}}
.fg.still .fg-portrait::after{animation:none}
@media(max-width:759px){.fg-portrait{width:100%;height:46svh;mask-image:linear-gradient(to bottom,transparent 0,#000 14%,#000 70%,transparent 100%);-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 14%,#000 70%,transparent 100%)}.fg-portrait img{object-position:50% 20%}.fg-portrait video{object-position:55% 20%}}
#fg-canvas{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity .9s ease}
.fg.gl #fg-canvas{opacity:1}
.fg-vig{position:fixed;inset:0;z-index:1;pointer-events:none;background:radial-gradient(120% 90% at 50% 45%,transparent 45%,rgba(5,6,9,.78) 100%),repeating-linear-gradient(0deg,rgba(255,255,255,.012) 0 1px,transparent 1px 3px)}
.fg-still-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(60% 50% at 70% 40%,rgba(136,222,255,.10),transparent 70%),radial-gradient(50% 40% at 20% 85%,rgba(244,246,249,.05),transparent 70%)}
.fg-still-bg img{position:absolute;right:6vw;top:18vh;width:min(46vw,520px);opacity:.14;filter:grayscale(1)}
.fg:not(.still) .fg-still-bg{display:none}
.fg.gl .fg-still-bg{display:none}

/* HUD frame */
.fg-frame{position:fixed;inset:12px;z-index:3;pointer-events:none}
.fg-frame i{position:absolute;width:22px;height:22px;border:1px solid rgba(214,226,238,.55)}
.fg-frame i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}.fg-frame i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}
.fg-frame i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}.fg-frame i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}
.fg-prog{position:fixed;left:0;top:0;height:2px;width:100%;background:linear-gradient(90deg,var(--ice),#fff);transform-origin:0 50%;transform:scaleX(0);z-index:30;pointer-events:none}
.fg-top{position:fixed;left:0;right:0;top:0;z-index:20;display:flex;justify-content:space-between;align-items:center;padding:26px clamp(22px,3.4vw,48px) 0;pointer-events:none}
.fg-top>*{pointer-events:auto}
.fg-brand{display:flex;align-items:center;gap:12px;font-family:var(--mono);font-weight:600;font-size:12px;letter-spacing:.22em;text-transform:uppercase}
.fg-brand img{width:34px;height:34px;object-fit:contain}
.fg-acts{display:flex;align-items:center;gap:10px}
.fg-mini{font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding:10px 12px;background:rgba(16,21,27,.55);border:1px solid var(--line);color:var(--mute);backdrop-filter:blur(8px)}
.fg-mini:hover{color:var(--ink);border-color:rgba(214,226,238,.5)}
.fg-btn{display:inline-flex;align-items:center;gap:12px;font-family:var(--mono);font-weight:600;font-size:12px;letter-spacing:.16em;text-transform:uppercase;padding:16px 26px;border:0;background:var(--ink);color:#050609;
  clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px));transition:background .2s,transform .2s}
.fg-btn:hover{background:var(--ice);transform:translateY(-2px)}
.fg-btn.sm{padding:12px 18px;font-size:11px}
.fg-btn.ghost{background:rgba(244,246,249,.09);color:var(--ink)}.fg-btn.ghost:hover{background:rgba(136,222,255,.22);color:var(--ink)}
.fg-btn svg{transition:transform .2s}.fg-btn:hover svg{transform:translateX(4px)}

/* bottom HUD + rail */
.fg.last .fg-hud{opacity:0}.fg-hud{transition:opacity .3s;position:fixed;left:clamp(22px,3.4vw,48px);bottom:30px;z-index:20;font-family:var(--mono);font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--mute);pointer-events:none;line-height:1.9}
.fg-hud b{display:block;font-weight:600;font-size:19px;letter-spacing:.08em;color:var(--ink);font-variant-numeric:tabular-nums}
.fg-hud span{color:var(--ice)}
.fg-hint{position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:20;font-family:var(--mono);font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--mute);pointer-events:none;transition:opacity .4s;text-align:center}
.fg-hint u{display:block;width:1px;height:34px;margin:10px auto 0;background:linear-gradient(var(--ice),transparent);text-decoration:none;animation:fgh 1.8s ease-in-out infinite}
@keyframes fgh{0%{transform:scaleY(.2);transform-origin:0 0;opacity:.2}50%{transform:scaleY(1);transform-origin:0 0;opacity:1}100%{transform:scaleY(1);transform-origin:0 100%;opacity:0}}
.fg-rail{position:fixed;right:clamp(14px,2.2vw,34px);top:50%;transform:translateY(-50%);z-index:20;display:flex;flex-direction:column;align-items:flex-end;gap:2px}
.fg-rail button{display:flex;align-items:center;gap:10px;background:none;border:0;padding:5px 0;font-family:var(--mono);font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--faint)}
.fg-rail button em{font-style:normal;opacity:0;transform:translateX(6px);transition:.2s;white-space:nowrap}
.fg-rail button i{display:block;width:14px;height:1px;background:currentColor;transition:width .25s,background .25s}
.fg-rail button:hover,.fg-rail button[aria-current]{color:var(--ink)}
.fg-rail button:hover em{opacity:1;transform:none}
.fg-rail button[aria-current] i{width:34px;background:var(--ice)}
@media(max-width:1000px){.fg-rail{display:none}}

/* chapters */
.fg-sec{position:relative;z-index:5;min-height:100svh;display:flex;align-items:center;padding:110px clamp(22px,5vw,80px) 150px}
.fg-sec.l{justify-content:flex-start}.fg-sec.r{justify-content:flex-end}.fg-sec.c{justify-content:center;text-align:center}
.fg-panel{width:min(560px,100%)}
.fg-sec.c .fg-panel{width:min(820px,100%)}
.fg-kick{font-family:var(--mono);font-size:11px;letter-spacing:.26em;text-transform:uppercase;color:var(--ice);display:flex;gap:14px;align-items:center}
.fg-sec.c .fg-kick{justify-content:center}
.fg-kick::before{content:"";width:28px;height:1px;background:var(--ice)}
.fg-h{font-family:var(--disp);font-weight:900;text-transform:uppercase;font-size:clamp(30px,4.3vw,74px);line-height:.98;letter-spacing:-.025em;margin:20px 0 0;text-wrap:balance}
.fg-h em{font-style:normal;color:var(--ice)}
.fg-sec.r .fg-h{text-align:right;margin-left:auto}
.fg-lead{font-size:clamp(15px,1.25vw,18px);line-height:1.55;color:var(--mute);margin:18px 0 0;max-width:46ch}
.fg-sec.r .fg-lead{margin-left:auto}.fg-sec.c .fg-lead{margin-left:auto;margin-right:auto}
.fg-list{list-style:none;margin:22px 0 0;padding:0;border-top:1px solid var(--line)}
.fg-list li{display:grid;grid-template-columns:34px 1fr;gap:6px 10px;padding:11px 12px 11px 0;border-bottom:1px solid var(--line);position:relative;transition:background .25s,padding .25s}
.fg-list li::before{content:"";position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--ice);transform:scaleY(0);transition:transform .25s}
.fg-list li:hover{background:linear-gradient(90deg,rgba(136,222,255,.08),transparent);padding-left:12px}.fg-list li:hover::before{transform:scaleY(1)}
.fg-list b{font-family:var(--mono);font-weight:400;font-size:11px;color:var(--faint);padding-top:3px}
.fg-list strong{display:block;font-weight:600;font-size:15.5px;letter-spacing:.01em}
.fg-list span{display:block;color:var(--mute);font-size:14px;line-height:1.5;margin-top:3px}
.fg-read{margin-top:22px;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:1px;background:var(--line);border:1px solid var(--line);font-family:var(--mono);background-clip:padding-box}
.fg-read div{background:rgba(8,11,15,.78);padding:12px 14px;backdrop-filter:blur(6px);text-align:left}
.fg-read small{display:block;font-size:9.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--faint)}
.fg-read b{display:block;margin-top:6px;font-weight:600;font-size:13.5px;letter-spacing:.06em;color:var(--ink)}
.fg-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.fg-sec.r .fg-ctas{justify-content:flex-end}.fg-sec.c .fg-ctas{justify-content:center}

.fg-hero{align-items:flex-end;padding-bottom:clamp(96px,14vh,150px)}
.fg-hero .fg-panel{width:min(1100px,100%)}
.fg-hero .fg-h{font-size:clamp(44px,7.4vw,132px);line-height:.88;margin-top:18px}.fg-hero .fg-h em{color:var(--ice)}
.fg-hero .fg-lead{max-width:50ch}
.fg-hero .fg-h span{display:block;overflow:hidden;padding-bottom:.06em}
.fg-hero .fg-h span>span{display:block;animation:fgu .9s cubic-bezier(.2,.7,.2,1) both}
.fg-hero .fg-h span:nth-child(2)>span{animation-delay:.1s}
@keyframes fgu{from{transform:translateY(105%)}to{transform:none}}
.fg-rv{opacity:0;transform:translateY(22px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1)}
.fg-rv.in{opacity:1;transform:none}.fg-rv.d2{transition-delay:.12s}.fg-rv.d3{transition-delay:.24s}

/* plans */
.fg-plans{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:34px;text-align:left}
.fg-plan{background:rgba(10,13,18,.8);border:1px solid var(--line);padding:22px 20px 24px;backdrop-filter:blur(10px);display:flex;flex-direction:column;gap:12px;
  clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%)}
.fg-plan.hot{border-color:rgba(136,222,255,.6);background:linear-gradient(180deg,rgba(136,222,255,.1),rgba(10,13,18,.85))}
.fg-plan small{font-family:var(--mono);font-size:10.5px;letter-spacing:.24em;text-transform:uppercase;color:var(--ice)}
.fg-plan h3{margin:0;font-family:var(--disp);font-weight:900;font-size:30px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.fg-plan h3 span{font-family:var(--mono);font-weight:400;font-size:12px;color:var(--mute);letter-spacing:.06em}
.fg-plan ul{margin:0;padding:0;list-style:none;display:grid;gap:7px;font-size:13.5px;color:var(--mute);line-height:1.4}
.fg-plan li::before{content:"+ ";color:var(--ice);font-family:var(--mono)}
.fg-plan p{margin:0;font-family:var(--mono);font-size:11px;color:var(--faint);letter-spacing:.04em}
@media(max-width:820px){.fg-plans{grid-template-columns:1fr}}

.fg-end .fg-h{font-size:clamp(44px,9vw,150px);line-height:.9}
.fg-foot{position:absolute;left:clamp(22px,5vw,80px);right:clamp(22px,5vw,80px);bottom:26px;display:flex;justify-content:space-between;font-family:var(--mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--faint)}
.fg-foot span{display:flex;gap:22px}.fg-foot a:hover{color:var(--ink)}

/* destinations overlay */
.fg-map{position:fixed;inset:0;z-index:40;background:rgba(5,6,9,.94);backdrop-filter:blur(14px);display:flex;flex-direction:column;padding:90px clamp(22px,5vw,80px) 40px;overflow:auto;animation:fgf .25s ease both}
@keyframes fgf{from{opacity:0}to{opacity:1}}
.fg-map h2{margin:0 0 6px;font-family:var(--mono);font-weight:400;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--ice)}
.fg-map p{margin:0 0 26px;color:var(--mute);font-size:15px}
.fg-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:1px;background:var(--line);border:1px solid var(--line)}
.fg-grid button{background:rgba(8,11,15,.92);border:0;text-align:left;padding:22px 18px 26px;min-height:150px;display:flex;flex-direction:column;justify-content:space-between;transition:background .2s}
.fg-grid button:hover,.fg-grid button[aria-current]{background:rgba(136,222,255,.12)}
.fg-grid small{font-family:var(--mono);font-size:11px;letter-spacing:.2em;color:var(--faint)}
.fg-grid strong{font-family:var(--disp);font-weight:900;font-size:clamp(16px,1.6vw,22px);text-transform:uppercase;letter-spacing:-.01em;line-height:1.05}
.fg-grid span{font-size:13px;color:var(--mute);line-height:1.4;margin-top:8px;display:block}
@media(max-width:900px){.fg-grid{grid-template-columns:repeat(2,1fr)}.fg-grid button{min-height:128px}}
.fg-mapmot{align-self:flex-start;margin:0 0 20px}.fg-x{position:absolute;right:clamp(22px,5vw,80px);top:24px}

/* BISHOP guide */
.fg-orb{position:fixed;right:clamp(18px,3vw,44px);bottom:26px;z-index:35;display:flex;align-items:center;gap:12px;padding:8px 20px 8px 8px;border:1px solid rgba(136,222,255,.5);background:rgba(8,11,15,.82);backdrop-filter:blur(10px);border-radius:60px;font-family:var(--mono);font-weight:600;font-size:11px;letter-spacing:.18em;text-transform:uppercase;transition:transform .2s,border-color .2s}
.fg-orb:hover{transform:translateY(-2px);border-color:var(--ice)}
.fg-orb i{position:relative;display:block;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#88DEFF 45%,#10151B 100%);box-shadow:0 0 22px rgba(136,222,255,.6)}
.fg-orb i::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:1px solid rgba(136,222,255,.55);animation:fgp 2.4s ease-out infinite}
@keyframes fgp{from{transform:scale(.9);opacity:1}to{transform:scale(1.5);opacity:0}}
.fg-guide{position:fixed;right:clamp(14px,3vw,44px);bottom:92px;z-index:36;width:min(390px,calc(100vw - 28px));height:min(580px,calc(100svh - 130px));display:flex;flex-direction:column;background:rgba(8,11,15,.94);border:1px solid rgba(136,222,255,.4);backdrop-filter:blur(16px);
  clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%);animation:fgf .22s ease both}
.fg-gh{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line);font-family:var(--mono);font-size:11px;letter-spacing:.18em;text-transform:uppercase}
.fg-gh b{color:var(--ice);font-weight:600}.fg-who{display:flex;align-items:center;gap:10px}.fg-gtools{display:flex;align-items:center;gap:6px}
.fg-gh .fg-vbtn{font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;border:1px solid var(--line);padding:6px 9px;color:var(--mute)}.fg-gh .fg-vbtn[aria-pressed=true]{color:#050609;background:var(--ice);border-color:var(--ice)}
.fg-av{position:relative;display:block;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 50% 35%,rgba(136,222,255,.35),rgba(16,21,27,.9) 70%);border:1px solid rgba(136,222,255,.6)}.fg-av::before{content:"";position:absolute;left:6px;right:6px;top:12px;height:3px;border-radius:2px;background:#bfeaff;box-shadow:0 0 8px #88deff}.fg-av.talk::before{animation:fgv .45s ease-in-out infinite alternate}.fg-av.talk{box-shadow:0 0 14px rgba(136,222,255,.7)}
@keyframes fgv{from{transform:scaleX(.6)}to{transform:scaleX(1.05)}}.fg-gh button{background:none;border:0;color:var(--mute);padding:4px 8px;font-size:18px;line-height:1}
.fg-log{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:14px;overscroll-behavior:contain}
.fg-msg{max-width:92%;font-size:14.5px;line-height:1.55;color:var(--ink);white-space:pre-line}
.fg-msg.me{align-self:flex-end;background:rgba(244,246,249,.1);padding:9px 13px;color:var(--ink)}
.fg-msg.bot{align-self:flex-start;color:var(--mute)}
.fg-msg.bot strong{color:var(--ink)}
.fg-acts2{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
.fg-chip{font-family:var(--mono);font-size:11px;letter-spacing:.06em;padding:8px 11px;background:rgba(136,222,255,.08);border:1px solid rgba(136,222,255,.35);color:var(--ink);text-align:left}
.fg-chip:hover{background:rgba(136,222,255,.2)}
.fg-chip.go{background:var(--ink);color:#050609;border-color:var(--ink)}.fg-chip.go:hover{background:var(--ice)}
.fg-form{display:flex;border-top:1px solid var(--line)}
.fg-form input{flex:1;min-width:0;background:none;border:0;color:var(--ink);padding:15px 16px;font:inherit;font-size:14.5px}
.fg-form input::placeholder{color:var(--faint)}.fg-form input:focus{outline:none}
.fg-form button{background:none;border:0;color:var(--ice);padding:0 18px;font-family:var(--mono);font-size:11px;letter-spacing:.18em;text-transform:uppercase}
.fg-note{padding:0 16px 12px;font-family:var(--mono);font-size:9.5px;letter-spacing:.1em;color:var(--faint)}

@media(max-width:760px){
  .fg-top{padding-top:20px}.fg-brand span{display:none}.fg-mini.fg-dest{padding:10px}
  .fg-sec{padding:44svh 22px 70px;align-items:flex-start}
  .fg-sec.c{padding-top:70px}.fg-sec.fg-end{padding-top:44svh}
  .fg-sec.r .fg-h{text-align:left;margin-left:0}.fg-sec.r .fg-lead,.fg-sec.r .fg-ctas{margin-left:0;justify-content:flex-start}
  .fg-hero{padding:30svh 22px 130px;align-items:flex-end;min-height:100svh}
  .fg-panel{background:linear-gradient(180deg,transparent,rgba(5,6,9,.86) 44px);padding-top:44px}
  .fg-hud,.fg-hint{display:none}
  .fg-orb span{display:none}.fg-orb{padding:6px}
  .fg-guide{bottom:84px;height:min(560px,calc(100svh - 120px))}
  .fg-end{flex-direction:column;align-items:center}.fg-foot{position:static;margin-top:34px;flex-direction:column;gap:8px;align-items:center;width:100%}
  .fg-mot{display:none}
  .fg-plans{margin-top:24px}
}
.fg.still .fg-rv{opacity:1;transform:none;transition:none}.fg.still .fg-hero .fg-h span>span{animation:none}.fg.still .fg-hint u,.fg.still .fg-orb i::after{animation:none}
@media(prefers-reduced-motion:reduce){.fg-rv{opacity:1;transform:none;transition:none}.fg-hero .fg-h span>span,.fg-hint u,.fg-orb i::after{animation:none}}
`;

// ------------------------------------------------------------------ content (every item is a real feature of the app)
const CH = [
  { id: "home", tag: "Home", side: "l", kick: "GANTAG AI", map: "Paste one link. Get a brand engine." },
  { id: "teach", tag: "Teach", side: "l", kick: "01 · Teach BISHOP", h: ["Teach it", "<em>once.</em>"], map: "Your voice, your brand, remembered.",
    p: "Drop in your site link. BISHOP reads it, pulls out your Business DNA, and keeps your voice on file so nothing it writes sounds generic.",
    items: [["Learn My Brand", "Teach BISHOP your brand in minutes, from a link."], ["Business DNA", "A brand profile pulled from one URL."], ["BISHOP Memory", "Voice, wins and no-go words stay on file."], ["Brand Brief", "One page everything else is built from."]],
    read: [["Input", "1 link"], ["Output", "Brand DNA"], ["Memory", "Persistent"]] },
  { id: "create", tag: "Create", side: "r", kick: "02 · Create", h: ["Make", "<em>everything.</em>"], map: "Copy, images, video and A/B tests.",
    p: "Write in your voice, brief your visuals and plan your video ads. All of it comes out shaped for the platform it is going on.",
    items: [["Copy Engine", "8 formats across 8 platforms: hooks, captions, email, ad copy, SEO intros, reel scripts, launches, CTAs."], ["Image prompts", "6 scene types, tuned for Midjourney, DALL-E 3, Firefly and Stable Diffusion."], ["Video ads", "TikTok and Reels, YouTube, Facebook feed, story, brand film and product demo scripts."], ["A/B Lab", "Variants side by side, scored, so you post the winner."]],
    read: [["Formats", "8"], ["Platforms", "8"], ["Ad types", "6"]] },
  { id: "convert", tag: "Convert Score", side: "l", kick: "03 · Convert Score", h: ["Know if it", "<em>sells.</em>"], map: "A 0 to 100 verdict on your creative.",
    p: "Upload an image or a video. Convert Score gives a buying-psychology verdict: does this make someone buy, or scroll past? You get the score and the reasons.",
    items: [["Score 0 to 100", "One number for how well it is likely to sell."], ["The why", "What is working, what is not, grounded in what is actually in the creative."], ["Fix list", "Specific changes to try before you spend on the ad."]],
    read: [["Input", "Image / video"], ["Output", "Score + verdict"], ["Scale", "0 – 100"]] },
  { id: "campaigns", tag: "Campaigns", side: "r", kick: "04 · Campaigns", h: ["Run the", "<em>whole play.</em>"], map: "Plan, approve, schedule, publish.",
    p: "Turn one idea into a run of posts. Plan it on a calendar, get it approved, and send it out to your channels from the same screen.",
    items: [["Campaign Builder", "One idea becomes a full run: tease, launch, follow-up."], ["Calendar", "See the whole month and move things around."], ["Approvals", "Review before anything goes live."], ["Publishing", "Connect channels and publish through Postiz."]],
    read: [["Plan", "Calendar"], ["Review", "Approvals"], ["Send", "Publish"]] },
  { id: "visibility", tag: "AI Visibility", side: "l", kick: "05 · Intelligence", h: ["See what", "<em>AI sees.</em>"], map: "How AI search describes your brand.",
    p: "People now ask AI for recommendations. The AI Visibility Scanner checks how AI search sees your brand, and BISHOP turns what it finds into next steps.",
    items: [["AI Visibility Scanner", "Find out whether AI answers can find, understand and cite you."], ["Performance", "See what your content is doing."], ["BISHOP Insights", "Plain-language reads on what to do next."], ["Next Moves", "A short list of the best actions for today."]],
    read: [["Scan", "Your site"], ["Lens", "AI search"], ["Result", "Next moves"]] },
  { id: "products", tag: "Products", side: "r", kick: "06 · Products", h: ["Put products", "<em>on stage.</em>"], map: "Real product details in every piece.",
    p: "Add your products once. Every caption, ad and script can use the real details, so the content sells the actual thing.",
    items: [["Product Showroom", "Your products and what makes each one worth buying."], ["Product-aware content", "Name, type, description and price flow into the copy."], ["Launch kits", "Product launch posts and CTA bundles on demand."]],
    read: [["Add", "Once"], ["Use", "Everywhere"], ["Kits", "Launch + CTA"]] },
  { id: "brand", tag: "Brand HQ", side: "l", kick: "07 · Brand HQ", h: ["Your brand,", "<em>vaulted.</em>"], map: "One home for everything that is yours.",
    p: "Brand HQ keeps your voice, your assets and your rules in one place, so the next piece of content starts where the last one finished.",
    items: [["Brand HQ", "The control room for your brand."], ["Brand Vault", "Assets and references, kept together."], ["Brand Book", "Your look and voice, written down."], ["Agency mode", "Run several brands from one account."]],
    read: [["Voice", "On file"], ["Assets", "Vaulted"], ["Brands", "Many"]] },
  { id: "plans", tag: "Plans", side: "c", kick: "08 · Plans", h: ["Pick your", "<em>speed.</em>"], map: "Start free. Upgrade when it pays.",
    p: "Start free with a real account. Move up when you need every engine." },
  { id: "enter", tag: "Enter", side: "c", kick: "09 · Enter", h: ["Step", "<em>inside.</em>"], map: "Start free in a minute.",
    p: "One link in. A whole brand out. Teach BISHOP your brand and see what it builds." },
];
const PLAN_CARDS = [
  { k: "Starter", price: "$0", per: "free", pts: ["5 generations a month", "Copy Engine", "Instagram and TikTok", "3 tones"], note: "A real account, no card." },
  { k: "Pro", price: "$29", per: "/ month", pts: ["200 generations a month", "All 4 engine modes", "All 8 platforms", "Image prompts, video ads, A/B + AI scoring"], note: "Or $199 a year.", hot: true },
  { k: "Agency", price: "$49", per: "/ month", pts: ["Unlimited generations", "Everything in Pro", "5 team seats, API access", "White-label exports, bulk calendar"], note: "Or $419 a year." },
];

// ------------------------------------------------------------------ the site guide (client-side, no network)
// Voice: warm, human, a little cozy, like a great receptionist who also happens to run your marketing.
const NICHES = {
  fashion: ["fashion and streetwear", "Sell the story, not just the piece: the city, the drop date, who it's for.", "Three posts a week: one close-up of the product, one behind the scenes, one on-body. Reels for reach, carousels for saves.", "Post two hooks for the same drop. One built on scarcity, one built on story. Keep the winner.", "Convert Score on your best product shot, then the Copy Engine for hooks.", "create", ["A 15-second 'making of' of one piece, no music, just the sound of the work.", "A carousel: 'One jacket, five ways to wear it.'", "A countdown story for the drop with the date in the first frame.", "A customer wearing it in their own city, with their permission.", "A poll: 'Which colorway should we make next?'"]],
  food: ["restaurant and food", "Make people hungry in the first second. Lead with the dish, then the place.", "A short vertical video of one dish, a weekly special with a date, and a story about the people behind the food.", "Same dish, two captions: one with the price, one without. Compare saves and clicks.", "Video ads for the scripts, and the Calendar to keep a steady rhythm.", "campaigns", ["The first bite, filmed close, with the sizzle left in.", "'Tonight only' special with the time it ends.", "Meet the cook: 20 seconds on why they make it this way.", "A before-the-doors-open look at prep.", "A regular's order, and why they never change it."]],
  beauty: ["beauty and skincare", "Proof beats promise. Real routines, real textures, honest before and afters.", "Texture close-ups, a 'how I use it' routine, and customer results shared with permission.", "An ingredient-led hook against a result-led hook. See which one people watch to the end.", "Teach BISHOP your voice first, then use the A/B Lab.", "teach", ["Texture shot: the product on the back of a hand, slow.", "A three-step routine in under 20 seconds.", "'What I'd tell my friend before she buys.'", "A myth you're tired of hearing, busted in one line.", "Morning vs night: same product, two moods."]],
  fitness: ["fitness and coaching", "Show the process, not just the result. People follow a journey.", "One short training clip, one client story, and one myth you bust every week.", "A bold claim against a how-to hook for the same topic.", "Copy Engine for scripts, and Campaign Builder for a 4-week challenge.", "campaigns", ["A 30-second form fix for one common mistake.", "Week 1 vs week 4 of a real client, with their okay.", "'I wouldn't do this exercise, here's what I'd do instead.'", "A 4-week challenge announcement with a start date.", "What I eat before training, no judgement."]],
  saas: ["software and tech", "Show the product doing one job in ten seconds. One pain, one outcome.", "A short demo, a customer outcome, and one clear point of view a week.", "A problem-first headline against an outcome-first headline.", "The AI Visibility Scanner, so AI answers can actually describe and cite you.", "visibility", ["A 10-second screen recording of the one thing it does best.", "'Before and after' of a customer's week.", "A hot take on how your category gets it wrong.", "A teardown of a competitor's landing page, fair and specific.", "The three questions customers ask most, answered on camera."]],
  realestate: ["real estate", "Sell the neighborhood and the lifestyle first, then the listing.", "A walkthrough video, a 'what this budget gets you' post, and a local market tip.", "Lead with price in one post and lifestyle in another. See which brings messages.", "Campaign Builder for a listing run, and Products for each property.", "campaigns", ["A 30-second walkthrough that ends on the best view.", "'What $400k gets you in three neighborhoods.'", "A day in the life on this street.", "A first-time buyer mistake and how to dodge it.", "A just-sold post with the story of the buyer."]],
  local: ["local service business", "Be the obvious local answer: a clear offer, real results, reviews people can see.", "Before and after proof, a quick tip from the owner, and one clear offer with an end date.", "An offer-led post against a story-led post. Count calls, not likes.", "The AI Visibility Scanner, so AI search names you when people ask nearby.", "visibility", ["Before and after of a real job, with the time it took.", "A 20-second tip only a pro would know.", "Meet the team: names and faces.", "A review, read out loud with a thank you.", "'Here's what it actually costs' with honest ranges."]],
  creator: ["creator and personal brand", "One repeatable series people recognize in a second.", "One flagship series, one opinion post, and one behind-the-scenes post.", "Change only the first line of the same video and compare watch time.", "Teach BISHOP your voice, then batch your scripts in the Copy Engine.", "create", ["Episode one of a series with a name you can say in three words.", "The thing you changed your mind about this year.", "A day of work, sped up, with one honest voiceover.", "Answer the most-asked comment on camera.", "A 'start here' post that pins to the top of your profile."]],
};
const NICHE_WORDS = { fashion: /(fashion|cloth|apparel|streetwear|sneaker|shoe|jacket|brand of|boutique|jewel|accessor)/, food: /(restaurant|food|cafe|coffee|bakery|catering|pizza|bar\b|chef|kitchen)/, beauty: /(beauty|skin|makeup|cosmetic|salon|hair|nail|lash)/, fitness: /(fitness|gym|coach|trainer|yoga|workout|wellness)/, saas: /(software|saas|app\b|startup|tech|platform|b2b)/, realestate: /(real estate|realtor|property|properties|listing|homes?\b|broker)/, local: /(plumb|clean|landscap|contractor|repair|detail|local|dentist|law|clinic|service)/, creator: /(creator|influencer|youtuber|podcast|streamer|personal brand|content creator)/ };
const nicheIn = (q) => Object.keys(NICHE_WORDS).find((k) => NICHE_WORDS[k].test(q));
const OVERVIEW = "GANTAG AI is an AI marketing platform. You paste your site, I learn your brand, and then we write your content, plan your campaigns, score your creative and check how AI search sees you.";
const FEATURE_LIST = "Teach: Learn My Brand, Business DNA, Memory\nCreate: copy, image prompts, video ads, A/B Lab\nConvert Score\nCampaigns: builder, calendar, approvals, publishing\nAI Visibility Scanner and insights\nProducts\nBrand HQ and the vault";
const JUMP = (label, go) => ({ label, go });
const ASK = (label, q) => ({ label, q });
const chipsFor = (prefix) => Object.entries(NICHES).map(([k, v]) => ASK(v[0].replace(/^./, (c) => c.toUpperCase()), prefix + k));
function answer(raw) {
  const q = raw.toLowerCase().trim();
  const has = (...w) => w.some((x) => q.includes(x));
  for (const [key, v] of Object.entries(NICHES)) {
    if (q === "niche:" + key) return { text: `Love it, ${v[0]}. Here's where I'd start.\n\nThe angle: ${v[1]}\n\nThe mix: ${v[2]}\n\nTest this first: ${v[3]}\n\nThe tool for it: ${v[4]}`, actions: [ASK("Give me post ideas", "ideas:" + key), JUMP("Show me that feature", v[5]), JUMP("Start free", "enter")] };
    if (q === "ideas:" + key) return { text: `Here are five post ideas for ${v[0]}:\n\n` + v[6].map((x, i) => `${i + 1}. ${x}`).join("\n") + "\n\nWant me to turn any of these into a full campaign?", actions: [ASK("A plan for the week", "niche:" + key), JUMP("Show me Campaigns", "campaigns"), ASK("Ideas for something else", "ideas")] };
  }
  const n = nicheIn(q);
  if (has("idea", "what should i post", "what do i post", "brainstorm", "inspire", "content ideas")) {
    if (n) return answer("ideas:" + n);
    return { text: "Yes, let's get you some ideas. What kind of business is it? Pick the closest one, or just tell me in your own words.", actions: chipsFor("ideas:") };
  }
  if (has("advice", "tips", "strategy", "grow", "how do i market", "help me market", "marketing", "i sell", "my business", "i run", "i own", "my brand")) {
    if (n) return answer("niche:" + n);
    return { text: "Happy to. Tell me what kind of business it is and I'll give you an angle, a content mix, and one thing to test first.", actions: chipsFor("niche:") };
  }
  if (n && q.length < 60) return answer("niche:" + n);
  if (has("price", "pricing", "plan", "cost", "how much", "free", "pro", "agency", "$", "subscription")) return { text: "Good question. Starter is free: 5 generations a month and the Copy Engine.\nPro is $29 a month, or $199 a year: 200 generations, every engine, all 8 platforms, plus A/B and AI scoring.\nAgency is $49 a month, or $419 a year: unlimited generations, 5 seats, API access and white-label exports.\n\nIf you're just starting out, Starter is a real way to try it.", actions: [JUMP("See the plans", "plans"), JUMP("Start free", "enter")] };
  if (has("score", "convert", "sell", "will this work")) return { text: "Convert Score is one of my favorites. You give it an image or a video, and it tells you from 0 to 100 whether it makes someone buy or scroll past. You get the reasons and what to fix, too.", actions: [JUMP("Show me Convert Score", "convert"), JUMP("See Create", "create")] };
  if (has("visib", "scanner", "geo", "chatgpt", "perplexity", "ai search", "seo", "insight", "performance", "intelligence")) return { text: "More people ask AI for recommendations now, so this one matters. The AI Visibility Scanner checks how AI search sees your brand, and BISHOP Insights turns that into next steps.", actions: [JUMP("Show me AI Visibility", "visibility"), ASK("Marketing advice", "marketing advice")] };
  if (has("campaign", "calendar", "schedule", "publish", "approval", "postiz", "post for me", "automate")) return { text: "Campaigns turn one idea into a whole run: a tease, a launch, a follow-up. You plan it on the calendar, approve it, and publish to your connected channels through Postiz.", actions: [JUMP("Show me Campaigns", "campaigns"), JUMP("See plans", "plans")] };
  if (has("create", "copy", "caption", "hook", "image", "video", "ad ", "ads", "a/b", "write", "script", "reel", "tiktok", "instagram")) return { text: "Create is where the fun is. The Copy Engine writes 8 formats across 8 platforms, there are image prompts for the main AI image tools, video ad scripts, and an A/B Lab that scores your variants so you post the winner.", actions: [JUMP("Show me Create", "create"), JUMP("Convert Score", "convert"), ASK("Give me post ideas", "ideas")] };
  if (has("teach", "dna", "voice", "memory", "learn", "brand brief", "tone")) return { text: "This is where it starts. You paste a link, I build your Business DNA, and I keep your voice and your rules on file. After that, everything I write starts from your brand, not from a blank page.", actions: [JUMP("Show me Teach", "teach"), JUMP("Brand HQ", "brand")] };
  if (has("product", "showroom", "shop", "catalog", "store")) return { text: "Add your products once in the Product Showroom. Their real details then flow into your captions, ads and scripts, so the content sells the actual thing.", actions: [JUMP("Show me Products", "products")] };
  if (has("vault", "hq", "brand book", "assets", "agency", "team", "clients")) return { text: "Brand HQ keeps your voice, assets and rules in one place. The vault holds your references, Brand Book writes your look down, and Agency mode lets you run several brands from one account.", actions: [JUMP("Show me Brand HQ", "brand"), JUMP("See plans", "plans")] };
  if (has("start", "sign up", "signup", "log in", "login", "get started", "enter", "try", "join")) return { text: "Yes! Starting is free and takes about a minute. You make an account, then we teach me your brand together.", actions: [JUMP("Take me to the start", "enter")] };
  if (has("what is", "what's", "about", "what do you do", "who are you", "gantag", "bishop", "explain")) return { text: OVERVIEW + "\n\nI'm the guide on this page. The full BISHOP lives inside the app.", actions: [ASK("Show me everything", "everything"), ASK("Give me ideas", "ideas"), JUMP("Start free", "enter")] };
  if (has("everything", "all features", "features", "what can", "list")) return { text: "Here's everything inside:\n\n" + FEATURE_LIST, actions: [JUMP("Teach", "teach"), JUMP("Create", "create"), JUMP("Convert Score", "convert"), JUMP("Campaigns", "campaigns"), JUMP("AI Visibility", "visibility")] };
  if (has("thank", "thanks", "awesome", "love", "cool", "nice")) return { text: "Aw, thank you. Anything else you want to see? I can show you a feature, or give you some ideas for your business.", actions: [ASK("Give me ideas", "ideas"), ASK("Show me everything", "everything"), JUMP("Start free", "enter")] };
  if (has("hi", "hello", "hey", "yo", "sup", "good morning", "good evening")) return { text: "Hey, welcome in. I'm BISHOP. Think of me as your whole marketing team in one voice. I can show you around, explain any feature, or give you ideas for your business. What sounds good?", actions: [ASK("Show me everything", "everything"), ASK("Give me ideas", "ideas"), ASK("Which plan fits me?", "pricing")] };
  return { text: "I'm the guide on this page, so I know GANTAG AI best. I can explain any feature, take you to it, or help you with ideas and a plan for your business. What would you like?", actions: [ASK("What is GANTAG AI?", "what is gantag ai"), ASK("Give me ideas", "ideas"), ASK("Show me everything", "everything"), ASK("Pricing", "pricing")] };
}

// ------------------------------------------------------------------ bits
const Arrow = ({ s = 16 }) => (<svg width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" /></svg>);
const pad = (n) => String(n).padStart(2, "0");
function readMotion() {
  try { const v = window.localStorage.getItem("gantag_motion"); if (v === "off") return false; if (v === "on") return true; } catch (e) { /* storage blocked */ }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
const html = (s) => ({ __html: s });

const speechOK = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance !== "undefined";
function pickVoice() {
  const vs = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  const pref = /(aria|jenny|samantha|zira|karen|serena|moira|natasha|libby|sonia|google us english|female)/i;
  return vs.find((v) => pref.test(v.name)) || vs[0] || null;
}

function Guide({ open, setOpen, go, onTalk }) {
  const [log, setLog] = useState([{ who: "bot", text: "Hey, welcome in. I'm BISHOP, your guide to GANTAG AI. Ask me anything, or tell me what kind of business you run and I'll give you ideas.", actions: [ASK("What is GANTAG AI?", "what is gantag ai"), ASK("Give me ideas", "ideas"), ASK("Show me everything", "everything"), ASK("Which plan fits me?", "pricing")] }]);
  const [val, setVal] = useState("");
  const [voice, setVoice] = useState(() => { try { return window.localStorage.getItem("gantag_guide_voice") === "on" && speechOK(); } catch (e) { return false; } });
  const [talking, setTalking] = useState(false);
  const end = useRef(null), inp = useRef(null), tm = useRef(0);
  const talk = useCallback((on) => { setTalking(on); if (onTalk) onTalk(on); }, [onTalk]);
  useEffect(() => { if (open && inp.current) inp.current.focus(); }, [open]);
  useEffect(() => { if (end.current) end.current.scrollTop = end.current.scrollHeight; }, [log, open]);
  useEffect(() => { if (!open && speechOK()) { window.speechSynthesis.cancel(); talk(false); } }, [open, talk]);
  useEffect(() => () => { window.clearTimeout(tm.current); if (speechOK()) window.speechSynthesis.cancel(); if (onTalk) onTalk(false); }, [onTalk]);
  const say = (text) => {
    window.clearTimeout(tm.current);
    if (voice && speechOK()) {
      window.speechSynthesis.cancel();
      const u = new window.SpeechSynthesisUtterance(text.replace(/\$(\d+)/g, "$1 dollars").replace(/\n+/g, ". ").replace(/[+/]/g, " "));
      const v = pickVoice(); if (v) u.voice = v; u.rate = 1; u.pitch = 1.05;
      u.onstart = () => talk(true); u.onend = () => talk(false); u.onerror = () => talk(false);
      window.speechSynthesis.speak(u);
    } else { talk(true); tm.current = window.setTimeout(() => talk(false), Math.min(3800, 900 + text.length * 22)); }
  };
  const [busy, setBusy] = useState(false);
  const FREE = 5;
  const used = () => { try { return parseInt(window.localStorage.getItem("gantag_guide_n") || "0", 10) || 0; } catch (e) { return 0; } };
  const bump = () => { try { window.localStorage.setItem("gantag_guide_n", String(used() + 1)); } catch (e) { /* ignore */ } };
  const send = (text, shown) => {
    const t = (text || "").trim(); if (!t || busy) return;
    const local = () => { const a = answer(t); setLog((l) => [...l, { who: "me", text: shown || t }, { who: "bot", ...a }]); setVal(""); say(a.text); };
    if (shown || used() >= FREE) {
      if (!shown && used() >= FREE) { const a = answer(t); setLog((l) => [...l, { who: "me", text: t }, { who: "bot", text: a.text + "\n\nThat was my free chat on this page. Start free and I'll keep going inside the app.", actions: [JUMP("Start free", "enter"), ...(a.actions || []).slice(0, 2)] }]); setVal(""); say(a.text); return; }
      return local();
    }
    const hist = log.filter((m) => m.text).map((m) => ({ role: m.who === "me" ? "user" : "assistant", content: m.text })).slice(-6);
    setLog((l) => [...l, { who: "me", text: t }]); setVal(""); setBusy(true);
    fetch("/api/ai?p=guide", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: [...hist, { role: "user", content: t }] }) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no"))))
      .then((d) => {
        if (!d || !d.text) throw new Error("no");
        bump();
        const left = FREE - used();
        const text = d.text + (left <= 0 ? "\n\nThat was my last free answer on this page. Start free and I'll keep going inside the app." : "");
        setLog((l) => [...l, { who: "bot", text, actions: left <= 0 ? [JUMP("Start free", "enter")] : [ASK("Give me ideas", "ideas"), ASK("Which plan fits me?", "pricing")] }]); say(d.text);
      })
      .catch(() => { const a = answer(t); setLog((l) => [...l, { who: "bot", ...a }]); say(a.text); })
      .finally(() => setBusy(false));
  };
  const act = (a) => { if (a.go) { go(a.go); if (window.innerWidth < 760) setOpen(false); } else send(a.q, a.label); };
  const toggleVoice = () => {
    const nv = !voice; setVoice(nv); try { window.localStorage.setItem("gantag_guide_voice", nv ? "on" : "off"); } catch (e) { /* ignore */ }
    if (speechOK()) { window.speechSynthesis.cancel(); if (nv) { const u = new window.SpeechSynthesisUtterance("Voice is on. I'm right here."); const v = pickVoice(); if (v) u.voice = v; u.onstart = () => talk(true); u.onend = () => talk(false); window.speechSynthesis.speak(u); } else talk(false); }
  };
  if (!open) return null;
  return (
    <div className="fg-guide" role="dialog" aria-label="BISHOP site guide">
      <div className="fg-gh">
        <span className="fg-who"><i className={"fg-av" + (talking ? " talk" : "")} aria-hidden="true" /><span><b>BISHOP</b> · Site guide</span></span>
        <span className="fg-gtools">
          {speechOK() && <button className="fg-vbtn" aria-pressed={voice} onClick={toggleVoice}>Voice {voice ? "on" : "off"}</button>}
          <button aria-label="Close guide" onClick={() => setOpen(false)}>×</button>
        </span>
      </div>
      <div className="fg-log" ref={end} role="log" aria-live="polite">
        {log.map((m, i) => (
          <div key={i} className={"fg-msg " + m.who}>
            {m.text}
            {m.actions && i === log.length - 1 && (<div className="fg-acts2">{m.actions.map((a) => (<button key={a.label} className={"fg-chip" + (a.go ? " go" : "")} onClick={() => act(a)}>{a.label}</button>))}</div>)}
          </div>
        ))}
      </div>
      <form className="fg-form" onSubmit={(e) => { e.preventDefault(); send(val); }}>
        <input ref={inp} value={val} onChange={(e) => setVal(e.target.value)} placeholder="Ask me anything, or tell me your business" aria-label="Ask BISHOP" maxLength={200} />
        <button type="submit">Send</button>
      </form>
      <div className="fg-note">Quick answers about this site. The full BISHOP is inside the app.</div>
    </div>
  );
}

export function LandingView({ onEnter, onPlans, returning }) {
  const root = useRef(null);
  const secs = useRef([]);
  const ctlRef = useRef(null);
  const prog = useRef(null), hint = useRef(null), tRef = useRef(null), cRef = useRef(null), railRef = useRef(null);
  const orbRef = useRef(null);
  const [motion, setMotion] = useState(readMotion);
  const [glFail, setGlFail] = useState(false);
  const [gl, setGl] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [guide, setGuide] = useState(false);
  const [cur, setCur] = useState(0);
  const still = !motion || glFail;
  const enterLabel = returning ? "Open workspace" : "Start free";

  const toggleMotion = () => { const nv = !motion; setMotion(nv); try { window.localStorage.setItem("gantag_motion", nv ? "on" : "off"); } catch (e) { /* ignore */ } };

  const chapterPos = useCallback(() => {
    const els = secs.current; if (!els.length || !els[0]) return 0;
    const vh = window.innerHeight, vy = window.scrollY + vh * 0.5, n = els.length, A = [], B = [];
    els.forEach((s) => { const r = s.getBoundingClientRect(), top = r.top + window.scrollY; A.push(top + vh * 0.5); B.push(Math.max(top + vh * 0.5, top + r.height - vh * 0.5)); });
    for (let i = 0; i < n - 1; i++) { if (vy <= B[i]) return i; if (vy < A[i + 1]) return i + (vy - B[i]) / (A[i + 1] - B[i]); }
    return n - 1;
  }, []);

  // mount the scene (lazy, never blocks first paint or any control)
  useEffect(() => {
    if (still) { setGl(false); return undefined; }
    let ctl = null, dead = false, tm = 0;
    const boot = () => {
      if (dead) return;
      try {
        ctl = window.__gantagForge.mount(document.getElementById("fg-canvas")); ctlRef.current = ctl;
        const p = chapterPos(); ctl.state.dp = p; ctl.setPos(p);
        ctl.ready.then(() => { if (!dead) setGl(true); });
      } catch (e) { setGlFail(true); }
    };
    if (window.__gantagForge) boot();
    else {
      let s = document.getElementById("gf-script");
      if (!s) { s = document.createElement("script"); s.id = "gf-script"; s.src = "/fx/gantag-forge.js"; s.async = true; document.body.appendChild(s); }
      s.addEventListener("load", boot); s.addEventListener("error", () => setGlFail(true));
      tm = window.setTimeout(() => { if (!window.__gantagForge) setGlFail(true); }, 12000);
    }
    return () => { dead = true; window.clearTimeout(tm); if (ctl) ctl.dispose(); ctlRef.current = null; setGl(false); };
  }, [still, chapterPos]);

  // scroll: scene position, HUD readouts, reveals
  useEffect(() => {
    const el = root.current;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
    el.querySelectorAll(".fg-rv").forEach((n) => io.observe(n));
    let raf = 0, last = -1;
    const tick = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight, k = max > 0 ? window.scrollY / max : 0;
      const p = chapterPos(), idx = Math.round(p);
      if (ctlRef.current) ctlRef.current.setPos(p);
      if (root.current) { const po = Math.max(0, 1 - p / 0.45); root.current.style.setProperty("--po", po.toFixed(3)); root.current.style.setProperty("--pz", Math.min(1, p / 0.45).toFixed(3)); }
      if (prog.current) prog.current.style.transform = `scaleX(${k})`;
      if (hint.current) hint.current.style.opacity = window.scrollY > 80 ? "0" : "1";
      if (tRef.current) { const t = k * 59.99; tRef.current.textContent = "T+" + pad(Math.floor(t / 60)) + ":" + pad(Math.floor(t % 60)) + "." + pad(Math.floor((t % 1) * 100)); }
      if (idx !== last) { last = idx; setCur(idx); }
    };
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(tick); };
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll); tick();
    document.documentElement.classList.add("gw-landing");
    const prevBg = document.documentElement.style.background; document.documentElement.style.background = "#050609"; document.body.style.background = "#050609";
    return () => { io.disconnect(); if (raf) window.cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); document.documentElement.classList.remove("gw-landing"); if (window.__loadFx) window.__loadFx(); document.documentElement.style.background = prevBg; document.body.style.background = ""; };
  }, [chapterPos]);

  // chapter jumps: instant scroll (the scene travels), hash deep links, back button
  const jump = useCallback((id, push = true) => {
    const t = document.getElementById(id); if (!t) return;
    if (push) { try { window.history.pushState(null, "", "#" + id); } catch (e) { /* ignore */ } }
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: "auto" });
  }, []);
  useEffect(() => {
    const fromHash = () => { const id = window.location.hash.slice(1); if (CH.some((c) => c.id === id)) jump(id, false); else if (!id) window.scrollTo(0, 0); };
    if (window.location.hash) window.setTimeout(fromHash, 60);
    window.addEventListener("hashchange", fromHash); window.addEventListener("popstate", fromHash);
    return () => { window.removeEventListener("hashchange", fromHash); window.removeEventListener("popstate", fromHash); };
  }, [jump]);

  // Esc closes overlays
  useEffect(() => {
    if (!mapOpen && !guide) return undefined;
    const k = (e) => { if (e.key === "Escape") { if (mapOpen) setMapOpen(false); else { setGuide(false); if (orbRef.current) orbRef.current.focus(); } } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [mapOpen, guide]);

  const go = (id) => { setMapOpen(false); jump(id, true); };
  const [hearing, setHearing] = useState(false);
  const [hearErr, setHearErr] = useState(false);
  const vid = useRef(null), ampRaf = useRef(0);
  const ENV = "0000000018741167545212675541155452323554332221000000000000478837411221020000036613778555656640345553225200201100000000000568998723766766512400000000"; // BISHOP's loudness, one digit per 40ms, measured from the video's own audio
  const endHear = useCallback(() => {
    window.cancelAnimationFrame(ampRaf.current); ampRaf.current = 0;
    const v = vid.current; if (v) { v.loop = false; v.pause(); v.currentTime = 0; }
    setHearing(false); if (ctlRef.current) ctlRef.current.setTalk(false);
    if (root.current) root.current.style.setProperty("--amp", "0");
  }, []);
  const hear = (auto) => {
    setHearErr(false);
    const v = vid.current; if (!v) return;
    if (hearing) { endHear(); return; }
    if (typeof window.speechSynthesis !== "undefined") window.speechSynthesis.cancel();
    v.loop = false; v.muted = false; v.volume = 1; v.currentTime = 0;
    const pr = v.play();
    const started = () => {
      setHearing(true); if (ctlRef.current) ctlRef.current.setTalk(true);
      let sm = 0;
      const loop = () => {
        const i = Math.floor(v.currentTime / 0.04), x = (ENV.charCodeAt(i) - 48) / 9;
        sm += ((x >= 0 ? x : 0) - sm) * 0.4;
        if (root.current) root.current.style.setProperty("--amp", sm.toFixed(3));
        ampRaf.current = window.requestAnimationFrame(loop);
      };
      loop();
    };
    if (pr && pr.then) pr.then(started).catch(() => { if (!auto) setHearErr(true); endHear(); if (auto && auto.blocked) auto.blocked(); }); else started();
  };
  const autoVoice = useRef(false);
  useEffect(() => {
    if (autoVoice.current || still) return; autoVoice.current = true;
    const evs = ["pointerdown", "keydown", "touchend"];
    const off = () => evs.forEach((t) => window.removeEventListener(t, onFirst, true));
    function onFirst(e) {
      off();
      if (e.target && e.target.closest && e.target.closest("a,button,input,textarea,select,[role=dialog]")) return;
      if (window.scrollY < 80) hear({});
    }
    hear({ blocked: () => evs.forEach((t) => window.addEventListener(t, onFirst, true)) });
    return off;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { window.cancelAnimationFrame(ampRaf.current); if (vid.current) vid.current.pause(); }, []);
  useEffect(() => { const v = vid.current; if (v && cur !== 0 && !hearing) v.pause(); }, [cur, hearing]);
  const onTalk = useCallback((on) => { if (ctlRef.current) ctlRef.current.setTalk(on); }, []);

  return (
    <div className={"fg" + (still ? " still" : "") + (gl ? " gl" : "") + (cur === CH.length - 1 ? " last" : "") + (hearing ? " speak" : "")} ref={root}>
      <style>{css}</style>
      <div className="fg-portrait" aria-hidden="true"><video ref={vid} src="/brand/bishop-talk.mp4" poster="/brand/bishop-talk-poster.webp" playsInline preload="auto" onEnded={endHear} onError={() => { setHearErr(true); endHear(); }} /></div>
      {cur === 0 && <button className={"fg-hear" + (hearing ? " on" : "")} onClick={() => hear()} aria-label={hearing ? "Stop BISHOP greeting" : "Hear BISHOP say welcome"}><i aria-hidden="true" />{hearErr ? "Tap to retry" : hearing ? "Stop" : "Hear BISHOP"}</button>}
      <canvas id="fg-canvas" aria-hidden="true" />
      <div className="fg-still-bg" aria-hidden="true"><img src="/brand/gantag-mark.png" alt="" width="520" height="520" /></div>
      <div className="fg-vig" aria-hidden="true" />
      <div className="fg-frame" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="fg-prog" ref={prog} aria-hidden="true" />

      <header className="fg-top">
        <a className="fg-brand" href="#home" onClick={(e) => { e.preventDefault(); jump("home", true); }} aria-label="GANTAG AI home"><img src="/brand/gantag-mark.png" alt="" width="34" height="34" /><span>GANTAG AI</span></a>
        <div className="fg-acts">
          <button className="fg-mini fg-mot" aria-pressed={motion} onClick={toggleMotion}>Motion {motion ? "on" : "off"}</button>
          <button className="fg-mini fg-dest" onClick={() => setMapOpen(true)} aria-haspopup="dialog">Destinations</button>
          <button className="fg-btn sm" onClick={onEnter}>{enterLabel} <Arrow s={14} /></button>
        </div>
      </header>

      <div className="fg-hud" aria-hidden="true"><b ref={tRef}>T+00:00.00</b><span ref={cRef}>CH {pad(cur)} / 09</span> · {CH[cur].tag}</div>
      <div className="fg-hint" ref={hint} aria-hidden="true">Scroll to forge<u /></div>

      <nav className="fg-rail" ref={railRef} aria-label="Chapters">
        {CH.map((c, i) => (<button key={c.id} onClick={() => jump(c.id, true)} {...(i === cur ? { "aria-current": "true" } : {})}><em>{pad(i)} {c.tag}</em><i /></button>))}
      </nav>

      <main>
        {CH.map((c, i) => {
          const refSet = (n) => { secs.current[i] = n; };
          if (i === 0) {
            return (
              <section key={c.id} id={c.id} ref={refSet} className="fg-sec fg-hero l" aria-labelledby="h-home">
                <div className="fg-panel">
                  <div className="fg-kick">GANTAG AI · The AI marketing engine</div>
                  <h1 className="fg-h" id="h-home"><span><span>From one</span></span><span><span><em>link.</em></span></span></h1>
                  <p className="fg-lead">Paste your site. BISHOP learns your brand, then builds your content, campaigns and AI visibility. One link in. A whole brand out.</p>
                  <div className="fg-ctas">
                    <button className="fg-btn" onClick={onEnter}>{enterLabel} <Arrow /></button>
                    <button className="fg-btn ghost" onClick={() => setGuide(true)}>Ask BISHOP</button>
                    <button className="fg-btn ghost" onClick={() => setMapOpen(true)}>Explore</button>
                  </div>
                </div>
              </section>
            );
          }
          if (c.id === "plans") {
            return (
              <section key={c.id} id={c.id} ref={refSet} className="fg-sec c" aria-labelledby={"h-" + c.id}>
                <div className="fg-panel">
                  <div className="fg-kick fg-rv">{c.kick}</div>
                  <h2 className="fg-h fg-rv" id={"h-" + c.id} dangerouslySetInnerHTML={html(c.h.join("<br/>"))} />
                  <p className="fg-lead fg-rv d2">{c.p}</p>
                  <div className="fg-plans">
                    {PLAN_CARDS.map((p) => (
                      <div key={p.k} className={"fg-plan fg-rv" + (p.hot ? " hot" : "")}>
                        <small>{p.k}{p.hot ? " · Most picked" : ""}</small>
                        <h3>{p.price} <span>{p.per}</span></h3>
                        <ul>{p.pts.map((x) => <li key={x}>{x}</li>)}</ul>
                        <p>{p.note}</p>
                      </div>
                    ))}
                  </div>
                  <div className="fg-ctas fg-rv"><button className="fg-btn" onClick={returning && onPlans ? onPlans : onEnter}>{returning ? "See plans" : enterLabel} <Arrow /></button><button className="fg-btn ghost" onClick={() => setGuide(true)}>Which plan fits me?</button></div>
                </div>
              </section>
            );
          }
          if (c.id === "enter") {
            return (
              <section key={c.id} id={c.id} ref={refSet} className="fg-sec c fg-end" aria-labelledby="h-enter">
                <div className="fg-panel">
                  <div className="fg-kick fg-rv">{c.kick}</div>
                  <h2 className="fg-h fg-rv" id="h-enter" dangerouslySetInnerHTML={html(c.h.join("<br/>"))} />
                  <p className="fg-lead fg-rv d2">{c.p}</p>
                  <div className="fg-ctas fg-rv d3"><button className="fg-btn" onClick={onEnter}>{returning ? "Open workspace" : "Enter GANTAG AI"} <Arrow /></button><button className="fg-btn ghost" onClick={() => jump("plans", true)}>See plans</button></div>
                </div>
                <footer className="fg-foot"><span>© {new Date().getFullYear()} GANTAG AI</span><span><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></span></footer>
              </section>
            );
          }
          return (
            <section key={c.id} id={c.id} ref={refSet} className={"fg-sec " + c.side} aria-labelledby={"h-" + c.id}>
              <div className="fg-panel">
                <div className="fg-kick fg-rv">{c.kick}</div>
                <h2 className="fg-h fg-rv" id={"h-" + c.id} dangerouslySetInnerHTML={html(c.h.join("<br/>"))} />
                <p className="fg-lead fg-rv d2">{c.p}</p>
                <ul className="fg-list fg-rv d3">{c.items.map((it, n) => (<li key={it[0]}><b>{pad(n + 1)}</b><div><strong>{it[0]}</strong><span>{it[1]}</span></div></li>))}</ul>
                <div className="fg-read fg-rv d3">{c.read.map((r) => (<div key={r[0]}><small>{r[0]}</small><b>{r[1]}</b></div>))}</div>
              </div>
            </section>
          );
        })}
      </main>

      {mapOpen && (
        <div className="fg-map" role="dialog" aria-label="Destinations">
          <button className="fg-mini fg-x" onClick={() => setMapOpen(false)} autoFocus>Close</button>
          <h2>Destinations</h2><p>Pick where to fly.</p>
          <button className="fg-mini fg-mapmot" aria-pressed={motion} onClick={toggleMotion}>Motion {motion ? "on" : "off"}</button>
          <div className="fg-grid">
            {CH.map((c, i) => (<button key={c.id} onClick={() => go(c.id)} {...(i === cur ? { "aria-current": "true" } : {})}><small>{pad(i)}</small><div><strong>{c.tag}</strong><span>{c.map}</span></div></button>))}
          </div>
        </div>
      )}

      <Guide open={guide} setOpen={setGuide} go={go} onTalk={onTalk} />
      <button className="fg-orb" ref={orbRef} onClick={() => setGuide((g) => !g)} aria-expanded={guide} aria-label={guide ? "Close BISHOP guide" : "Ask BISHOP"}><i /><span>Ask BISHOP</span></button>
    </div>
  );
}
