/* eslint-disable */
// ═══════════════════════════════════════════════════════════
// src/BrandDNA.jsx — "One-link DNA": paste a website, BISHOP reads it
// and returns an editable brand profile (voice, audience, colors, fonts,
// logo, photos, products). Nothing is saved until the owner presses Save,
// and the save result (success, partial, or error) is always shown.
// ═══════════════════════════════════════════════════════════
import { useState, useRef } from "react";

// Dominant brand colors from RGBA pixel data (a logo). Skips see-through pixels
// and paper-white backgrounds, groups similar shades together (so a gold
// gradient reads as one gold), and drops specks.
export function paletteFromPixels(data, max = 4) {
  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const e = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
    e.n++; e.r += r; e.g += g; e.b += b;
    buckets.set(key, e);
  }
  const lum = c => (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  const list = [...buckets.values()]
    .map(e => ({ n: e.n, r: Math.round(e.r / e.n), g: Math.round(e.g / e.n), b: Math.round(e.b / e.n) }))
    .sort((x, y) => y.n - x.n);
  const clusters = [];
  for (const c of list) {
    if (lum(c) > 0.93) continue;
    const hit = clusters.find(o => Math.hypot(o.r - c.r, o.g - c.g, o.b - c.b) < 64);
    if (hit) hit.w += c.n; else clusters.push({ ...c, w: c.n });
  }
  const total = clusters.reduce((s, c) => s + c.w, 0) || 1;
  return clusters
    .sort((a, b) => b.w - a.w)
    .filter(c => c.w / total >= 0.04)
    .slice(0, max)
    .map(c => "#" + [c.r, c.g, c.b].map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase());
}

// Reads a logo image in the browser. Resolves to [] on any failure, never throws.
function loadPalette(src) {
  return new Promise(resolve => {
    if (!src || typeof Image === "undefined") return resolve([]);
    let done = false;
    const finish = v => { if (!done) { done = true; resolve(v); } };
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const S = 96;
        const w = img.naturalWidth || S, h = img.naturalHeight || S;
        const k = Math.min(1, S / Math.max(w, h));
        const cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
        const canvas = document.createElement("canvas");
        canvas.width = cw; canvas.height = ch;
        const ctx = canvas.getContext("2d");
        if (!ctx) return finish([]);
        ctx.drawImage(img, 0, 0, cw, ch);
        finish(paletteFromPixels(ctx.getImageData(0, 0, cw, ch).data));
      } catch { finish([]); }
    };
    img.onerror = () => finish([]);
    setTimeout(() => finish([]), 7000);
    img.src = src;
  });
}

const MINT = "#4DFFB8";
const label = { fontSize: 9.5, letterSpacing: 1.4, color: "#82858C", textTransform: "uppercase", marginBottom: 6, fontWeight: 700 };
const box = { background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 14, padding: 14 };
const chip = (on) => ({
  fontSize: 11.5, fontWeight: 600, padding: "6px 11px", borderRadius: 999, cursor: "pointer",
  border: `1px solid ${on ? MINT + "88" : "rgba(255,255,255,.12)"}`,
  background: on ? MINT + "14" : "transparent", color: on ? MINT : "#9BA0AC",
  fontFamily: "'Inter',-apple-system,'Helvetica Neue',sans-serif",
});

export default function BrandDNA({ apiFetch, niches, tones, onSave, isMobile, activeBrandName }) {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [scan, setScan] = useState(null);       // real scan results (colors, fonts, logos, images, products)
  const [dna, setDna] = useState(null);         // editable fields
  const [colors, setColors] = useState([]);
  const [suggest, setSuggest] = useState([]);   // other colors found, tap to add
  const [paletteBusy, setPaletteBusy] = useState(false);
  const scanId = useRef(0);
  const [fonts, setFonts] = useState([]);
  const [logo, setLogo] = useState("");
  const [keep, setKeep] = useState({});         // product index -> kept?
  const [newHex, setNewHex] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);   // {kind:"ok"|"warn"|"err", msg}

  async function runScan() {
    const target = url.trim();
    if (!target || scanning) return;
    const myScan = ++scanId.current;
    setScanning(true); setError(""); setNotice(""); setStatus(null); setScan(null); setDna(null);
    setColors([]); setSuggest([]);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 55000);
    try {
      const res = await apiFetch("/api/brand-dna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target, niches, tones: tones.map(t => t.id) }),
        signal: ctrl.signal,
      });
      let data = {};
      try { data = await res.json(); } catch {}
      if (!res.ok) {
        if (res.status === 401) throw new Error("Sign in first, then scan your site.");
        if (res.status === 402) throw new Error("You've hit your plan limit for this month.");
        throw new Error(data.error || "Couldn't read that site. Try the main address.");
      }
      setScan(data.scan);
      setDna({
        brandName: data.dna?.brandName || data.scan.siteName || "",
        tagline: data.dna?.tagline || "",
        niche: data.dna?.niche || "",
        audience: data.dna?.audience || "",
        tones: (data.dna?.tones || []).filter(t => tones.some(x => x.id === t)).slice(0, 2),
        voiceSummary: data.dna?.voiceSummary || "",
        values: (data.dna?.values || []).join(", "),
        sourceUrl: data.url,
        host: data.host,
      });
      // Brand colors come from the logo first (the real brand), with whatever the
      // site's code uses offered as suggestions. If the logo can't be read, fall
      // back to the site's own colors.
      const siteColors = data.scan.colors || [];
      setPaletteBusy(true);
      loadPalette(data.scan.logoData || data.scan.logos?.[0] || "").then(pal => {
        if (myScan !== scanId.current) return;
        if (pal.length) { setColors(pal); setSuggest(siteColors.filter(c => !pal.includes(c))); }
        else { setColors(siteColors); setSuggest([]); }
        setPaletteBusy(false);
      });
      setFonts(data.scan.fonts || []);
      setLogo(data.scan.logos?.[0] || "");
      setKeep(Object.fromEntries((data.scan.products || []).map((_, i) => [i, true])));
      if (data.aiError) setNotice(data.aiError);
    } catch (e) {
      setError(e.name === "AbortError" ? "That took too long. Try again, or use a different page of your site." : e.message);
    } finally {
      clearTimeout(timer);
      setScanning(false);
    }
  }

  const set = (k, v) => setDna(d => ({ ...d, [k]: v }));
  const toggleTone = (id) => setDna(d => {
    const has = d.tones.includes(id);
    const next = has ? d.tones.filter(t => t !== id) : [...d.tones, id].slice(-2);
    return { ...d, tones: next };
  });

  function addHex() {
    let h = newHex.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(h)) h = h.split("").map(c => c + c).join("");
    if (!/^[0-9a-fA-F]{6}$/.test(h)) { setStatus({ kind: "err", msg: "Colors need a hex code like #B8863A." }); return; }
    const hex = "#" + h.toUpperCase();
    if (!colors.includes(hex)) setColors(c => [...c, hex].slice(0, 8));
    setNewHex(""); setStatus(null);
  }

  async function save(asNew) {
    if (!dna || saving) return;
    setSaving(true); setStatus(null);
    try {
      const result = await onSave({
        brandName: dna.brandName.trim(),
        tagline: dna.tagline.trim(),
        niche: dna.niche,
        audience: dna.audience.trim(),
        tones: dna.tones,
        voiceSummary: dna.voiceSummary.trim(),
        values: dna.values.split(",").map(v => v.trim()).filter(Boolean).slice(0, 4),
        colors, fonts, logo,
        sourceUrl: dna.sourceUrl,
        host: dna.host,
        products: (scan?.products || []).filter((_, i) => keep[i]),
        images: scan?.images || [],
      }, { asNew: !!asNew });
      if (!result?.ok) setStatus({ kind: "err", msg: result?.error || "Couldn't save. Try again." });
      else if (result.dnaStored === false) setStatus({ kind: "warn", msg: result.warning });
      else setStatus({ kind: "ok", msg: "Saved. BISHOP now writes in this brand's voice and palette on every generation." });
    } catch (e) {
      setStatus({ kind: "err", msg: "Couldn't save. Try again." });
    }
    setSaving(false);
  }

  const statusColor = { ok: MINT, warn: "#f0b429", err: "#ff6a6a" };

  return (
    <div>
      <div style={{ fontSize: 13, color: "#9BA0AC", lineHeight: 1.6, marginBottom: 14 }}>
        Paste your website. BISHOP reads the real page and pulls your voice, colors, fonts, logo, photos and products. You review it before anything is saved.
      </div>
      <div style={{ display: "flex", gap: 8, flexDirection: isMobile ? "column" : "row", marginBottom: 6 }}>
        <input className="inp" value={url} onChange={e => setUrl(e.target.value)} placeholder="yourbrand.com"
          onKeyDown={e => { if (e.key === "Enter") runScan(); }} style={{ flex: 1 }} autoCapitalize="none" autoCorrect="off" />
        <button className="gbtn" disabled={!url.trim() || scanning} onClick={runScan}
          style={{ background: "linear-gradient(115deg,#4DFFB8,#00D4FF)", color: "#0A0620", width: isMobile ? "100%" : 190, flexShrink: 0 }}>
          {scanning ? "⟳ BISHOP is reading..." : "✦ Read My Site"}
        </button>
      </div>
      {scanning && <div style={{ fontSize: 11.5, color: "#82858C", marginTop: 8 }}>Reading the page, its styles and your products. This takes about 10 to 20 seconds.</div>}
      {error && <div style={{ fontSize: 12.5, color: "#ff6a6a", marginTop: 10, lineHeight: 1.5 }}>{error}</div>}

      {dna && scan && (
        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {notice && <div style={{ fontSize: 12, color: "#f0b429", lineHeight: 1.5 }}>{notice}</div>}

          <div style={box}>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12 }}>
              <div><div style={label}>Brand name</div><input className="inp" value={dna.brandName} onChange={e => set("brandName", e.target.value)} /></div>
              <div><div style={label}>Tagline</div><input className="inp" value={dna.tagline} onChange={e => set("tagline", e.target.value)} /></div>
              <div>
                <div style={label}>Niche</div>
                <select className="inp" value={dna.niche} onChange={e => set("niche", e.target.value)}>
                  <option value="">Pick a niche</option>
                  {dna.niche && !niches.includes(dna.niche) && <option value={dna.niche}>{dna.niche}</option>}
                  {niches.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div><div style={label}>Audience</div><input className="inp" value={dna.audience} onChange={e => set("audience", e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={label}>Tone (pick up to 2)</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {tones.map(t => <button key={t.id} onClick={() => toggleTone(t.id)} style={chip(dna.tones.includes(t.id))}>{t.label}</button>)}
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={label}>Voice</div>
              <textarea className="inp" rows={3} value={dna.voiceSummary} onChange={e => set("voiceSummary", e.target.value)} style={{ resize: "vertical" }} />
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={label}>Values (comma separated)</div>
              <input className="inp" value={dna.values} onChange={e => set("values", e.target.value)} />
            </div>
          </div>

          <div style={box}>
            <div style={label}>Brand colors</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              {colors.map(c => (
                <button key={c} title={`Remove ${c}`} onClick={() => setColors(cs => cs.filter(x => x !== c))}
                  style={{ display: "flex", alignItems: "center", gap: 7, padding: "4px 10px 4px 4px", borderRadius: 999, border: "1px solid rgba(255,255,255,.12)", background: "transparent", color: "#C9CBD3", fontSize: 11.5, cursor: "pointer" }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: c, border: "1px solid rgba(255,255,255,.25)" }} />{c} ✕
                </button>
              ))}
              {!colors.length && <span style={{ fontSize: 12, color: "#82858C" }}>{paletteBusy ? "Reading your logo colors..." : "No colors detected. Add yours below."}</span>}
            </div>
            {colors.length > 0 && <div style={{ fontSize: 11, color: "#82858C", marginTop: 8 }}>Taken from your logo. Tap ✕ to remove one.</div>}
            {suggest.filter(c => !colors.includes(c)).length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={label}>Also found in your site code (tap to add)</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {suggest.filter(c => !colors.includes(c)).map(c => (
                    <button key={c} onClick={() => setColors(cs => [...cs, c].slice(0, 8))}
                      style={{ display: "flex", alignItems: "center", gap: 7, padding: "3px 10px 3px 3px", borderRadius: 999, border: "1px dashed rgba(255,255,255,.2)", background: "transparent", color: "#9BA0AC", fontSize: 11, cursor: "pointer" }}>
                      <span style={{ width: 18, height: 18, borderRadius: "50%", background: c, border: "1px solid rgba(255,255,255,.25)" }} />{c} +
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <input className="inp" value={newHex} placeholder="#B8863A" onChange={e => setNewHex(e.target.value)} onKeyDown={e => { if (e.key === "Enter") addHex(); }} style={{ maxWidth: 140 }} />
              <button className="sm" onClick={addHex} style={{ borderColor: MINT + "55", color: MINT }}>Add color</button>
            </div>
            <div style={{ ...label, marginTop: 14 }}>Fonts</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {fonts.map(f => <button key={f} title={`Remove ${f}`} onClick={() => setFonts(fs => fs.filter(x => x !== f))} style={chip(true)}>{f} ✕</button>)}
              {!fonts.length && <span style={{ fontSize: 12, color: "#82858C" }}>No custom fonts detected.</span>}
            </div>
          </div>

          {(scan.logos?.length > 0) && (
            <div style={box}>
              <div style={label}>Logo (tap to choose)</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {scan.logos.map(l => (
                  <button key={l} onClick={() => {
                    const next = l === logo ? "" : l;
                    setLogo(next);
                    if (next) {
                      const src = next === scan.logos[0] && scan.logoData ? scan.logoData : next;
                      loadPalette(src).then(pal => setSuggest(s => [...new Set([...pal, ...s])]));
                    }
                  }}
                    style={{ width: 84, height: 84, borderRadius: 12, padding: 8, cursor: "pointer", background: "rgba(255,255,255,.06)", border: `1.5px solid ${l === logo ? MINT : "rgba(255,255,255,.12)"}` }}>
                    <img src={l} alt="Logo candidate" referrerPolicy="no-referrer" style={{ width: "100%", height: "100%", objectFit: "contain" }}
                      onError={e => { e.currentTarget.style.opacity = 0.2; }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {(scan.products?.length > 0) && (
            <div style={box}>
              <div style={label}>Products found ({Object.values(keep).filter(Boolean).length} kept)</div>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 8 }}>
                {scan.products.map((p, i) => (
                  <label key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: 8, borderRadius: 12, border: `1px solid ${keep[i] ? MINT + "55" : "rgba(255,255,255,.08)"}`, cursor: "pointer" }}>
                    <input type="checkbox" checked={!!keep[i]} onChange={() => setKeep(k => ({ ...k, [i]: !k[i] }))} />
                    {p.image && <img src={p.image} alt="" referrerPolicy="no-referrer" style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 8 }} onError={e => { e.currentTarget.style.display = "none"; }} />}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, color: "#F0F1F4", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                      {p.price && <div style={{ fontSize: 11, color: "#82858C" }}>{p.price} {p.currency}</div>}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {(scan.images?.length > 0) && (
            <div style={box}>
              <div style={label}>Photos from your site</div>
              <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                {scan.images.map(im => (
                  <img key={im} src={im} alt="" referrerPolicy="no-referrer" style={{ height: 76, width: 76, objectFit: "cover", borderRadius: 10, flexShrink: 0 }} onError={e => { e.currentTarget.style.display = "none"; }} />
                ))}
              </div>
            </div>
          )}

          {activeBrandName ? (<>
            <button className="gbtn" disabled={saving || !dna.brandName.trim()} onClick={() => save(false)}
              style={{ background: "linear-gradient(115deg,#4DFFB8,#00D4FF)", color: "#0A0620" }}>
              {saving ? "⟳ Saving..." : `Update "${activeBrandName}"`}
            </button>
            <button className="sm" disabled={saving || !dna.brandName.trim()} onClick={() => save(true)}
              style={{ borderColor: MINT + "55", color: MINT, padding: "10px 0" }}>
              Save as a new brand instead
            </button>
          </>) : (
            <button className="gbtn" disabled={saving || !dna.brandName.trim()} onClick={() => save(true)}
              style={{ background: "linear-gradient(115deg,#4DFFB8,#00D4FF)", color: "#0A0620" }}>
              {saving ? "⟳ Saving..." : "Save Brand DNA"}
            </button>
          )}
          {status && <div style={{ fontSize: 12.5, lineHeight: 1.55, color: statusColor[status.kind] }}>{status.msg}</div>}
        </div>
      )}
    </div>
  );
}
