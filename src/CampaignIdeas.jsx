/* eslint-disable */
// ═══════════════════════════════════════════════════════════
// src/CampaignIdeas.jsx — BISHOP reads the saved brand and returns five
// campaign idea cards. Pick one (or type your own focus) and send it to the
// generator as the campaign goal.
// ═══════════════════════════════════════════════════════════
import { useState } from "react";

const card = { background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 14, padding: 14, textAlign: "left", cursor: "pointer", color: "#F2F2F5", width: "100%" };

export default function CampaignIdeas({ apiFetch, brand, onUse, onBuild, kitStatus, isMobile }) {
  const [focus, setFocus] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [picked, setPicked] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const building = !!kitStatus;

  async function build() {
    const i = ideas[picked];
    if (!i || building) return;
    setErr("");
    const r = await onBuild(i);
    if (r && r.ok === false) setErr(r.error || "Couldn't build the campaign.");
  }

  async function run() {
    if (loading) return;
    setLoading(true); setErr(""); setPicked(-1);
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 55000);
    try {
      const r = await apiFetch("/api/campaign-ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand, focus: focus.trim(), today: new Date().toDateString() }),
        signal: ctrl.signal,
      });
      let data = {};
      try { data = await r.json(); } catch (e) {}
      if (r.status === 401) throw new Error("Sign in first, then ask for ideas.");
      if (r.status === 402) throw new Error(data.error || "You've hit your plan limit.");
      if (!r.ok) throw new Error(data.error || "Couldn't get ideas. Try again.");
      setIdeas(data.ideas || []);
    } catch (e) {
      setIdeas([]);
      setErr(e.name === "AbortError" ? "That took too long. Try again." : (e.message || "Couldn't get ideas. Try again."));
    } finally {
      clearTimeout(t);
      setLoading(false);
    }
  }

  const label = { fontSize: 10.5, letterSpacing: 1.2, color: "#82858C", textTransform: "uppercase", marginBottom: 6 };

  return (
    <div style={{ marginTop: 22, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,.08)" }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: "#F2F2F5", marginBottom: 4 }}>✦ Campaign ideas for {brand.name}</div>
      <div style={{ fontSize: 12.5, color: "#A9ACB4", marginBottom: 12 }}>
        BISHOP uses your saved voice, audience and products. Add a focus if you have one, like a product or a drop date.
      </div>
      <input className="inp" value={focus} maxLength={300} onChange={e => setFocus(e.target.value)}
        placeholder="Optional focus: a product, an occasion, or your own idea"
        style={{ width: "100%", display: "block", fontSize: 15, padding: "15px 17px", marginBottom: 10, boxSizing: "border-box" }} />
      <button className="gbtn" onClick={run} disabled={loading}
        style={{ width: "100%", background: "linear-gradient(115deg,#4DFFB8,#00D4FF)", color: "#0A0620" }}>
        {loading ? "⟳ Thinking..." : ideas.length ? "New ideas" : "Get 5 ideas"}
      </button>
      {err && <div style={{ color: "#FF8A8A", fontSize: 12.5, marginTop: 10 }}>{err}</div>}

      {ideas.length > 0 && (
        <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
          {ideas.map((i, n) => (
            <button key={n} onClick={() => setPicked(n)}
              style={{ ...card, border: picked === n ? "1px solid #4DFFB8" : card.border, background: picked === n ? "rgba(77,255,184,.07)" : card.background }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{i.title}</div>
                {i.channel && <div style={{ fontSize: 11, color: "#4DFFB8" }}>{i.channel}</div>}
              </div>
              <div style={{ fontStyle: "italic", fontSize: 13.5, margin: "8px 0", color: "#E6C777" }}>“{i.hook}”</div>
              {i.angle && <div style={{ fontSize: 12.5, color: "#C9CBD1" }}>{i.angle}</div>}
              {i.offer && <div style={{ fontSize: 12, color: "#A9ACB4", marginTop: 6 }}><span style={{ color: "#82858C" }}>Offer: </span>{i.offer}</div>}
            </button>
          ))}
          <button className="gbtn" disabled={picked < 0 || building} onClick={build}
            style={{ background: "linear-gradient(115deg,#E6C777,#C99A3E)", color: "#1A1205", opacity: picked < 0 || building ? 0.6 : 1 }}>
            {building ? "⟳ " + kitStatus : picked < 0 ? "Pick an idea" : "Build full campaign (copy, image prompts, video script)"}
          </button>
          {!building && picked >= 0 && (
            <button onClick={() => onUse(ideas[picked])}
              style={{ background: "none", border: "none", color: "#82858C", fontSize: 12, cursor: "pointer", textDecoration: "underline" }}>
              Or send this idea to the single-post generator
            </button>
          )}
        </div>
      )}
    </div>
  );
}
