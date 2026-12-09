/* eslint-disable */
// ═══════════════════════════════════════════════════════════
// src/Photoshoot.jsx — one product photo in, four branded shots out.
// Each shot is its own request (so none runs long), shows up as it finishes
// with a BISHOP score, and can be saved to the Brand Vault.
// ═══════════════════════════════════════════════════════════
import { useState, useRef } from "react";

const SHOT_NAMES = ["Studio hero", "On the street", "Detail close-up", "Editorial"];
const gold = "#E6C777";

export default function Photoshoot({ apiFetch, product, brand, onSave, isMobile }) {
  const [shots, setShots] = useState([]);      // {label, image, score, note, saved, saving, error}
  const [status, setStatus] = useState("");
  const [msg, setMsg] = useState("");
  const running = useRef(false);
  const imageUrl = product?.image_url || "";

  async function shoot() {
    if (running.current || !imageUrl) return;
    running.current = true;
    setMsg(""); setShots([]);
    const out = [];
    for (let i = 0; i < SHOT_NAMES.length; i++) {
      setStatus(`Shot ${i + 1} of ${SHOT_NAMES.length}: ${SHOT_NAMES[i]}...`);
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 58000);
      try {
        const r = await apiFetch("/api/photoshoot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ shot: i, imageUrl, productName: product?.name || "", brand }),
          signal: ctrl.signal,
        });
        let d = {};
        try { d = await r.json(); } catch (e) {}
        if (r.status === 401) { setMsg("Sign in first, then run a photoshoot."); break; }
        if (r.status === 402) { setMsg(d.error ? d.error + ". Upgrade your plan to keep shooting." : "You've hit your plan limit."); break; }
        if (!r.ok) {
          out.push({ label: SHOT_NAMES[i], error: d.error || "That shot didn't come through." });
        } else {
          out.push({ label: d.shot?.label || SHOT_NAMES[i], image: d.image, score: d.score, note: d.note });
        }
      } catch (e) {
        out.push({ label: SHOT_NAMES[i], error: e.name === "AbortError" ? "That shot took too long." : "Connection problem on that shot." });
      } finally { clearTimeout(t); }
      setShots([...out]);
      if (i === 0 && out[0]?.error) { setMsg(out[0].error); break; }
    }
    setStatus("");
    running.current = false;
  }

  async function save(i) {
    const s = shots[i];
    if (!s?.image || s.saved || s.saving) return;
    setShots(a => a.map((x, n) => n === i ? { ...x, saving: true } : x));
    let ok = false;
    try { ok = !!(await onSave(s.image, `${(product?.name || "product").slice(0, 40)} - ${s.label}.png`)); } catch (e) {}
    setShots(a => a.map((x, n) => n === i ? { ...x, saving: false, saved: ok, error: ok ? undefined : "Couldn't save to your Vault. Try again." } : x));
  }
  async function saveAll() { for (let i = 0; i < shots.length; i++) if (shots[i].image && !shots[i].saved) await save(i); }

  const busy = !!status;
  const anyImg = shots.some(s => s.image);

  return (
    <div style={{ marginTop: 26, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,.08)" }}>
      <div style={{ fontSize: 11, letterSpacing: 2, color: gold, textTransform: "uppercase", marginBottom: 6 }}>Photoshoot</div>
      <div style={{ fontSize: 13, color: "#A9ACB4", lineHeight: 1.5, marginBottom: 12 }}>
        BISHOP shoots your main product image four ways in your brand's look: studio, street, detail and editorial. Uses 1 generation.
      </div>
      {!imageUrl ? (
        <div style={{ fontSize: 13, color: "#82858C" }}>Pick a main product image above first.</div>
      ) : (
        <button className="gbtn" disabled={busy} onClick={shoot}
          style={{ width: "100%", background: "linear-gradient(115deg,#E6C777,#C99A3E)", color: "#1A1205", opacity: busy ? 0.7 : 1 }}>
          {busy ? "⟳ " + status : shots.length ? "Reshoot (uses 1 generation)" : "Shoot 4 photos"}
        </button>
      )}
      {msg && <div style={{ color: "#FF8A8A", fontSize: 12.5, marginTop: 10 }}>{msg}</div>}

      {shots.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap: 10, marginTop: 14 }}>
          {shots.map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 12, overflow: "hidden" }}>
              {s.image ? <img src={s.image} alt={s.label} style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", display: "block" }} />
                : <div style={{ aspectRatio: "1/1", display: "flex", alignItems: "center", justifyContent: "center", padding: 10, fontSize: 12, color: "#FF8A8A", textAlign: "center" }}>{s.error}</div>}
              <div style={{ padding: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: "#F2F2F5" }}>{s.label}</div>
                  {s.score != null && <div style={{ fontSize: 12, color: s.score >= 8 ? "#4DFFB8" : s.score >= 6 ? gold : "#FF8A8A" }}>{s.score}/10</div>}
                </div>
                {s.note && <div style={{ fontSize: 11.5, color: "#A9ACB4", margin: "4px 0 8px" }}>{s.note}</div>}
                {s.image && (
                  <button className="sm" disabled={s.saved || s.saving} onClick={() => save(i)} style={{ width: "100%" }}>
                    {s.saved ? "Saved to Vault ✓" : s.saving ? "Saving..." : "Save to Vault"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {anyImg && !busy && shots.some(s => s.image && !s.saved) && (
        <button className="sm" onClick={saveAll} style={{ marginTop: 10 }}>Save all to Vault</button>
      )}
    </div>
  );
}
