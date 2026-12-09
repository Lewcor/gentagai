/* eslint-disable */
// ═══════════════════════════════════════════════════════════
// src/BrandBook.jsx — a printable brand guidelines book built from the saved
// Brand DNA. The words come from BISHOP (Agency plan, checked on the server);
// the layout is print-styled pages, so "Download PDF" is the browser's Save as PDF.
// ═══════════════════════════════════════════════════════════
import { useState, useEffect, useRef } from "react";

const hexToRgb = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return null; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = h => { const c = hexToRgb(h); return c ? (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255 : 0; };
const inkOn = h => (lum(h) > 0.6 ? "#111" : "#fff");

const PRINT_CSS = `
.bb-page { --bbp: 56px; width: 100%; max-width: 680px; padding: var(--bbp); box-sizing: border-box; }
.bb-title { font-size: clamp(26px, 7vw, 34px); }
.bb-cover-name { font-size: clamp(34px, 11vw, 54px); }
.bb-cover-inner { min-height: min(760px, 72vh); }
@media (max-width: 640px) { .bb-page { --bbp: 22px; } }
@page { size: letter; margin: 0; }
@media print {
  body * { visibility: hidden !important; }
  .bb-root, .bb-root * { visibility: visible !important; }
  .bb-root { position: absolute !important; left: 0; top: 0; width: 100% !important; height: auto !important; overflow: visible !important; background: #fff !important; padding: 0 !important; }
  .bb-bar, .bb-note { display: none !important; }
  .bb-page { --bbp: 0.7in !important; page-break-after: always; break-after: page; box-shadow: none !important; margin: 0 !important; width: 8.5in !important; max-width: none !important; height: 11in !important; min-height: 0 !important; overflow: hidden; }
  .bb-title { font-size: 34px !important; }
  .bb-cover-name { font-size: 54px !important; }
  .bb-cover-inner { min-height: 9in !important; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`;

function Page({ children, bg = "#fff", color = "#111" }) {
  return (
    <div className="bb-page" style={{ background: bg, color, margin: "0 auto 20px", boxShadow: "0 8px 40px rgba(0,0,0,.35)", position: "relative", overflow: "hidden", fontFamily: "'Inter',-apple-system,Helvetica,sans-serif", wordBreak: "break-word" }}>
      {children}
    </div>
  );
}
const H = ({ children, accent }) => <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: accent, marginBottom: 10, fontWeight: 700 }}>{children}</div>;
const Big = ({ children, style }) => <div className="bb-title" style={{ fontFamily: "'Fraunces',Georgia,serif", lineHeight: 1.15, marginBottom: 18, ...style }}>{children}</div>;

export default function BrandBook({ apiFetch, brand, plan, onClose, onUpgrade, onOpenDNA }) {
  const [book, setBook] = useState(null);
  const [state, setState] = useState(plan === "agency" ? "loading" : "locked"); // loading | ready | error | locked
  const [err, setErr] = useState("");
  const started = useRef(false);

  async function write() {
    setState("loading"); setErr("");
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 58000);
    try {
      const r = await apiFetch("/api/brand-book", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ brand: { name: brand.name, niche: brand.niche, tagline: brand.tagline, audience: brand.audience, tones: brand.tones, voice: brand.voice, values: (brand.values || []).join(", "), products: brand.products } }),
      });
      let d = {}; try { d = await r.json(); } catch (e) {}
      if (r.status === 403) { setState("locked"); return; }
      if (!r.ok) throw new Error(d.error || "Couldn't write the book.");
      setBook(d.book); setState("ready");
    } catch (e) {
      setErr(e.name === "AbortError" ? "That took too long. Try again." : e.message || "Couldn't write the book.");
      setState("error");
    } finally { clearTimeout(t); }
  }
  useEffect(() => { if (plan === "agency" && !started.current) { started.current = true; write(); } }, []);

  const colors = (brand.colors || []).filter(c => hexToRgb(c));
  const accent = colors.find(c => lum(c) > 0.25 && lum(c) < 0.8) || colors[0] || "#B8863A";
  const dark = colors.find(c => lum(c) < 0.18) || "#0B0B10";
  const fonts = brand.fonts || [];
  const images = (brand.images || []).slice(0, 6);

  const missing = [
    !colors.length && "colors", !fonts.length && "fonts", !brand.logo && "logo", !images.length && "photos",
  ].filter(Boolean);

  const bar = (
    <div className="bb-bar" style={{ position: "sticky", top: 0, zIndex: 5, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", padding: "10px 12px", background: "#0A0620", borderBottom: "1px solid rgba(255,255,255,.1)" }}>
      <div style={{ color: "#F2F2F5", fontWeight: 700, fontSize: 13, flex: "1 1 140px", minWidth: 0 }}>Brand Book · {brand.name}</div>
      {state === "ready" && <button className="sm" onClick={() => window.print()}>Download PDF</button>}
      {state === "ready" && <button className="sm" onClick={write}>Rewrite words</button>}
      <button className="sm" onClick={onClose}>Close</button>
    </div>
  );

  return (
    <div className="bb-root" style={{ position: "fixed", inset: 0, zIndex: 1000, overflowY: "auto", background: "#12101F" }}>
      <style>{PRINT_CSS}</style>
      {bar}
      <div style={{ padding: "24px 12px 60px" }}>
        {state === "loading" && <div style={{ color: "#C9CBD1", textAlign: "center", padding: 60 }}>⟳ BISHOP is writing {brand.name}'s brand book... about 20 seconds.</div>}
        {state === "error" && (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ color: "#FF8A8A", marginBottom: 14 }}>{err}</div>
            <button className="gbtn" onClick={write} style={{ background: "linear-gradient(115deg,#4DFFB8,#00D4FF)", color: "#0A0620", maxWidth: 240 }}>Try again</button>
          </div>
        )}
        {state === "locked" && (
          <div style={{ maxWidth: 520, margin: "40px auto", textAlign: "center", color: "#F2F2F5" }}>
            <div style={{ fontFamily: "'Fraunces',serif", fontStyle: "italic", fontSize: 30, marginBottom: 10 }}>Your Brand Book</div>
            <div style={{ color: "#A9ACB4", fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
              A finished brand guidelines PDF for {brand.name || "your brand"}: story, voice do's and don'ts, colors, fonts, imagery and sample posts, all built from your saved Brand DNA. Hand it to designers, freelancers and partners so everything stays on brand.
            </div>
            <div style={{ background: "rgba(124,131,253,.1)", border: "1px solid rgba(124,131,253,.4)", borderRadius: 14, padding: 16, marginBottom: 18, fontSize: 13, color: "#C9CBD1" }}>Included with the <b style={{ color: "#7c83fd" }}>Agency</b> plan.</div>
            <button className="gbtn" onClick={onUpgrade} style={{ background: "linear-gradient(115deg,#9D7CFF,#4D5FFF)", color: "#fff", marginBottom: 10 }}>See Agency plan</button>
          </div>
        )}

        {state === "ready" && missing.length > 0 && (
          <div className="bb-note" style={{ maxWidth: 680, margin: "0 auto 16px", background: "rgba(230,199,119,.1)", border: "1px solid rgba(230,199,119,.45)", borderRadius: 12, padding: 14, color: "#F2F2F5", fontSize: 13, lineHeight: 1.55 }}>
            <b style={{ color: "#E6C777" }}>Missing from your Brand DNA: {missing.join(", ")}.</b> The book fills these in from One-link DNA. Open it, tap Read My Site, then press Update on your brand.
            {onOpenDNA && <div style={{ marginTop: 10 }}><button className="sm" onClick={onOpenDNA}>Open One-link DNA</button></div>}
          </div>
        )}
        {state === "ready" && book && (<>
          {/* 1 Cover */}
          <Page bg={dark} color="#fff">
            <div className="bb-cover-inner" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
              <div style={{ fontSize: 11, letterSpacing: 4, color: accent, textTransform: "uppercase" }}>Brand Guidelines</div>
              <div>
                {brand.logo && <img src={brand.logo} alt="" crossOrigin="anonymous" style={{ maxWidth: 220, maxHeight: 160, objectFit: "contain", marginBottom: 28, display: "block" }} />}
                <div className="bb-cover-name" style={{ fontFamily: "'Fraunces',Georgia,serif", lineHeight: 1.05, fontStyle: "italic" }}>{brand.name}</div>
                {brand.tagline && <div style={{ fontSize: 18, color: accent, marginTop: 14 }}>{brand.tagline}</div>}
              </div>
              <div style={{ display: "flex", gap: 6 }}>{colors.slice(0, 5).map(c => <div key={c} style={{ width: 36, height: 8, background: c }} />)}</div>
            </div>
          </Page>

          {/* 2 Story */}
          <Page>
            <H accent={accent}>01 · Who we are</H>
            <Big>{book.positioning || book.story}</Big>
            {book.story && book.positioning && <div style={{ fontSize: 15, lineHeight: 1.7, color: "#333", marginBottom: 26 }}>{book.story}</div>}
            {brand.audience && (<><H accent={accent}>Audience</H><div style={{ fontSize: 14.5, lineHeight: 1.65, color: "#333", marginBottom: 22 }}>{brand.audience}</div></>)}
            {(brand.values || []).length > 0 && (<><H accent={accent}>Values</H>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{brand.values.map(v => <span key={v} style={{ border: `1.5px solid ${accent}`, borderRadius: 99, padding: "6px 14px", fontSize: 13 }}>{v}</span>)}</div></>)}
          </Page>

          {/* 3 Voice */}
          <Page>
            <H accent={accent}>02 · Voice and tone</H>
            <Big>How we sound</Big>
            {(brand.tones || []).length > 0 && <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>{brand.tones.map(t => <span key={t} style={{ background: dark, color: "#fff", borderRadius: 99, padding: "6px 14px", fontSize: 12.5 }}>{t}</span>)}</div>}
            <div style={{ fontSize: 15, lineHeight: 1.7, color: "#333", marginBottom: 26 }}>{book.voiceSummary || brand.voice}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 24 }}>
              <div><H accent="#16a34a">We do</H>{book.dos.map((d, i) => <div key={i} style={{ fontSize: 13.5, lineHeight: 1.5, padding: "8px 0", borderBottom: "1px solid #eee" }}>✓ {d}</div>)}</div>
              <div><H accent="#dc2626">We don't</H>{book.donts.map((d, i) => <div key={i} style={{ fontSize: 13.5, lineHeight: 1.5, padding: "8px 0", borderBottom: "1px solid #eee" }}>✕ {d}</div>)}</div>
            </div>
          </Page>

          {/* 4 Color */}
          <Page>
            <H accent={accent}>03 · Color</H>
            <Big>Our palette</Big>
            {colors.length === 0 ? <div style={{ color: "#777" }}>No colors saved yet. Add them in One-link DNA.</div> : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 14 }}>
                {colors.slice(0, 6).map(c => { const rgb = hexToRgb(c); return (
                  <div key={c} style={{ border: "1px solid #e5e5e5", borderRadius: 10, overflow: "hidden" }}>
                    <div style={{ height: 110, background: c, color: inkOn(c), padding: 12, fontSize: 12, display: "flex", alignItems: "flex-end" }}>{c.toUpperCase()}</div>
                    <div style={{ padding: 10, fontSize: 12, color: "#555" }}>RGB {rgb.join(", ")}</div>
                  </div>); })}
              </div>
            )}
          </Page>

          {/* 5 Type + logo */}
          <Page>
            <H accent={accent}>04 · Type and logo</H>
            <Big>Fonts</Big>
            {fonts.length === 0 ? <div style={{ color: "#777", marginBottom: 24 }}>No fonts saved yet.</div> : fonts.slice(0, 3).map((f, i) => (
              <div key={f} style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 11, letterSpacing: 2, color: "#888", textTransform: "uppercase" }}>{i === 0 ? "Primary" : i === 1 ? "Secondary" : "Accent"}</div>
                <div style={{ fontFamily: `'${f}',Georgia,serif`, fontSize: 30, margin: "4px 0" }}>{f}</div>
                <div style={{ fontFamily: `'${f}',Georgia,serif`, fontSize: 14, color: "#555" }}>Aa Bb Cc Dd Ee Ff Gg 0123456789</div>
              </div>))}
            <Big style={{ marginTop: 30 }}>Logo</Big>
            {brand.logo ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 14 }}>
                <div style={{ background: "#f6f6f6", borderRadius: 10, padding: 24, display: "flex", justifyContent: "center" }}><img src={brand.logo} alt="" crossOrigin="anonymous" style={{ maxWidth: "100%", maxHeight: 110, objectFit: "contain" }} /></div>
                <div style={{ background: dark, borderRadius: 10, padding: 24, display: "flex", justifyContent: "center" }}><img src={brand.logo} alt="" crossOrigin="anonymous" style={{ maxWidth: "100%", maxHeight: 110, objectFit: "contain" }} /></div>
              </div>
            ) : <div style={{ color: "#777" }}>No logo saved yet.</div>}
            <div style={{ fontSize: 12.5, color: "#666", marginTop: 14, lineHeight: 1.6 }}>Keep clear space around the logo equal to its own height. Don't stretch, recolor or add effects.</div>
          </Page>

          {/* 6 Imagery */}
          {(images.length > 0 || book.imagery) && (
            <Page>
              <H accent={accent}>05 · Imagery</H>
              <Big>The look</Big>
              {book.imagery && <div style={{ fontSize: 15, lineHeight: 1.7, color: "#333", marginBottom: 22 }}>{book.imagery}</div>}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: 10 }}>
                {images.map((u, i) => <img key={i} src={u} alt="" crossOrigin="anonymous" style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", borderRadius: 8 }} />)}
              </div>
            </Page>
          )}

          {/* 7 Samples */}
          <Page>
            <H accent={accent}>06 · In practice</H>
            <Big>Sample copy</Big>
            {book.samples.map((s, i) => (
              <div key={i} style={{ borderLeft: `4px solid ${accent}`, padding: "4px 0 4px 16px", marginBottom: 22 }}>
                <div style={{ fontSize: 11, letterSpacing: 2, color: "#888", textTransform: "uppercase", marginBottom: 6 }}>{s.channel}</div>
                <div style={{ fontSize: 14.5, lineHeight: 1.65, whiteSpace: "pre-wrap" }}>{s.text}</div>
              </div>))}
            {(brand.products || []).length > 0 && (<><H accent={accent}>Products</H><div style={{ fontSize: 13.5, color: "#444", lineHeight: 1.7 }}>{brand.products.join(" · ")}</div></>)}
          </Page>
        </>)}
      </div>
    </div>
  );
}
