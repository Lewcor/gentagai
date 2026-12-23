import { useState } from "react";
import { scoreScan } from "./visibilityScore";

const card = { background: "rgba(255,255,255,.025)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 14, padding: 18, marginBottom: 14 };
const label = { fontSize: 9.5, letterSpacing: 2, color: "#82858C", textTransform: "uppercase", marginBottom: 10 };
const text = { fontSize: 12.5, color: "#F0F1F4", lineHeight: 1.6 };

export default function VisibilityScan({ apiFetch }) {
  const [form, setForm] = useState({ url: "", type: "", town: "" });
  const [business, setBusiness] = useState("");
  const [questions, setQuestions] = useState(null);
  const [scan, setScan] = useState(null); // { id, results, siteCheck }
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function post(url, body) {
    const res = await apiFetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) throw new Error(data.error || "Something went wrong. Try again.");
    return data;
  }
  const run = (fn) => async () => {
    setError("");
    try { await fn(); } catch (e) { setError(e.message); }
    setBusy("");
  };

  const suggest = run(async () => {
    setBusy("Reading your site...");
    setScan(null);
    const d = await post("/api/visibility", { step: "suggest", ...form });
    setBusiness(d.business);
    setQuestions(d.questions);
  });

  async function askAll(id, results, siteCheck) {
    const next = [...results];
    for (let i = 0; i < 5; i++) {
      if (next[i]) continue;
      setBusy(`Asking Google's AI, question ${i + 1} of 5...`);
      try { next[i] = (await post("/api/visibility", { step: "ask", id, index: i })).result; }
      catch (e) { setError(e.message); }
      setScan({ id, results: [...next], siteCheck });
    }
  }

  const start = run(async () => {
    setBusy("Checking your site...");
    const siteCheck = await post("/api/ai-visibility-check", { url: form.url });
    const { id } = await post("/api/visibility", { step: "start", url: form.url, town: form.town, business, questions });
    await askAll(id, Array(5).fill(null), siteCheck);
  });
  const retry = run(async () => askAll(scan.id, scan.results, scan.siteCheck));

  const done = scan && !busy;
  const report = scan ? scoreScan(scan.results, scan.siteCheck) : null;
  const missing = scan ? scan.results.filter((r) => !r).length : 0;
  const field = (key, placeholder) => (
    <input className="inp" placeholder={placeholder} value={form[key]} disabled={!!busy}
      onChange={(e) => { setForm({ ...form, [key]: e.target.value }); setQuestions(null); setScan(null); }} style={{ marginBottom: 8 }} />
  );

  return (
    <div>
      {field("url", "yourbusiness.com")}
      {field("type", "What you do, e.g. roofing company")}
      {field("town", "Town, e.g. Joliet, IL")}
      {!questions && (
        <button className="gbtn" disabled={!!busy || !form.url.trim() || !form.type.trim() || !form.town.trim()} onClick={suggest}>
          Get my 5 questions
        </button>
      )}

      {error && <div role="alert" style={{ ...card, borderColor: "#ff6a6a44", color: "#ff6a6a", fontSize: 12, marginTop: 10 }}>{error}</div>}

      {questions && !scan && (
        <div style={{ ...card, marginTop: 10 }}>
          <div style={label}>Your business name</div>
          <input className="inp" value={business} disabled={!!busy} onChange={(e) => setBusiness(e.target.value)} style={{ marginBottom: 14 }} />
          <div style={label}>What customers ask. Edit any of them.</div>
          {questions.map((q, i) => (
            <input key={i} className="inp" aria-label={`Question ${i + 1}`} value={q} disabled={!!busy} style={{ marginBottom: 8 }}
              onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? e.target.value : x)))} />
          ))}
          <button className="gbtn" disabled={!!busy || business.trim().length < 3 || questions.some((q) => !q.trim())} onClick={start}>
            Run my free scan
          </button>
        </div>
      )}

      {busy && <div role="status" style={{ ...label, textAlign: "center", padding: "18px 0" }}>{busy}</div>}

      {done && report.score !== null && (
        <>
          <div style={{ ...card, marginTop: 10 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: report.score >= 70 ? "#00ff88" : report.score >= 40 ? "#f0b429" : "#ff6a6a" }}>{report.score}</div>
            <div style={text}>Named in {report.named} of {report.total} AI answers. Your site cited in {report.cited}.</div>
          </div>
          {report.moves.length > 0 && (
            <div style={card}>
              <div style={label}>Your top moves</div>
              <ol style={{ ...text, paddingLeft: 18, margin: 0 }}>{report.moves.map((m) => <li key={m} style={{ marginBottom: 6 }}>{m}</li>)}</ol>
            </div>
          )}
        </>
      )}

      {scan && (
        <div style={card}>
          <div style={label}>Question by question</div>
          {questions.map((q, i) => {
            const r = scan.results[i];
            const status = !r ? "Not checked" : !r.answered ? "No AI answer" : r.named ? "Named" : r.cited ? "Cited, not named" : "Not there";
            return (
              <div key={i} style={{ padding: "8px 0", borderTop: i ? "1px solid rgba(255,255,255,.06)" : "none" }}>
                <div style={text}>{q}</div>
                <div style={{ fontSize: 11, color: r?.named ? "#00ff88" : "#8A87A3" }}>
                  {status}{r?.others?.length ? ` · Also shown: ${r.others.slice(0, 3).join(", ")}` : ""}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {done && missing > 0 && <button className="sm" onClick={retry}>Try the missed questions again</button>}
      {done && <div style={{ fontSize: 11, color: "#8A87A3", lineHeight: 1.6 }}>Checked on Google AI Mode, US results, {new Date().toLocaleDateString()}. AI answers change between searches, and what you see in the app can differ.</div>}
    </div>
  );
}
