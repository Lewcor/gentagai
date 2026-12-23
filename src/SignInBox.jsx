import { useState } from "react";

const box = { background: "#1a1d24", border: "1px solid #24272E", borderRadius: 8, padding: 14, marginBottom: 20 };
const head = { fontSize: 11, letterSpacing: 2, color: "#82858C", textTransform: "uppercase", marginBottom: 10 };
const input = { fontSize: 13, padding: "10px 12px", marginBottom: 10 };
const main = { width: "100%", padding: 11, border: "1px solid #00e5ff55", background: "transparent", color: "#00e5ff", fontSize: 12, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit" };
const link = { background: "none", border: "none", color: "#9BA0AC", fontSize: 12, textDecoration: "underline", cursor: "pointer", fontFamily: "inherit", padding: "10px 0 0" };
const note = (ok) => ({ fontSize: 12.5, lineHeight: 1.5, marginTop: 10, color: ok ? "#6FD99A" : "#E8A0A0" });

// Signed out: email + password. An emailed link is only needed to confirm a new
// account or to set a password the first time.
export function SignInBox({ supabase }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isNew, setIsNew] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null); // { ok, text }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const creds = { email: email.trim(), password };
    const { data, error } = isNew
      ? await supabase.auth.signUp({ ...creds, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword(creds);
    setBusy(false);
    if (error) {
      setMsg({ text: error.message === "Invalid login credentials" ? "Wrong email or password. No password yet? Tap the link below." : error.message });
    } else if (isNew && data.user && !data.user.identities?.length) {
      setMsg({ text: "That email already has an account. Sign in, or set a password below." });
    } else if (isNew && !data.session) {
      setMsg({ ok: true, text: "Check your email once to confirm your account." });
    }
  }

  async function setUpPassword() {
    if (!email.trim()) return setMsg({ text: "Type your email first." });
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
    setBusy(false);
    setMsg(error ? { text: error.message } : { ok: true, text: "Check your email. The link lets you set your password." });
  }

  const blocked = busy || !email.trim() || password.length < 6 || (isNew && !agreed);
  return (
    <form style={box} onSubmit={submit}>
      <div style={head}>{isNew ? "Create account" : "Sign in"}</div>
      <input className="inp" type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={input} />
      <input className="inp" type="password" autoComplete={isNew ? "new-password" : "current-password"} placeholder={isNew ? "Password (6+ characters)" : "Password"} value={password} onChange={(e) => setPassword(e.target.value)} style={input} />
      {isNew && (
        <label style={{ display: "flex", gap: 8, marginBottom: 12, fontSize: 11.5, color: "#82858C", lineHeight: 1.5 }}>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>I agree to the <a href="/terms.html" target="_blank" rel="noopener" style={{ color: "#00e5ff" }}>Terms</a> and <a href="/privacy.html" target="_blank" rel="noopener" style={{ color: "#00e5ff" }}>Privacy Policy</a>.</span>
        </label>
      )}
      <button type="submit" disabled={blocked} style={{ ...main, opacity: blocked ? 0.5 : 1 }}>{busy ? "One sec..." : isNew ? "Create account" : "Sign in"}</button>
      {msg && <div role="status" style={note(msg.ok)}>{msg.text}</div>}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <button type="button" style={link} onClick={() => { setIsNew(!isNew); setMsg(null); }}>{isNew ? "I have an account" : "Create account"}</button>
        {!isNew && <button type="button" style={link} disabled={busy} onClick={setUpPassword}>Set or reset password</button>}
      </div>
      <div style={{ fontSize: 11.5, color: "#82858C", marginTop: 12 }}>Have a staff code? Sign in first, then the code box shows here.</div>
    </form>
  );
}

// Signed in: shows who you are, and lets you set or change the password.
export function SignedInBox({ supabase, email, startOpen }) {
  const [open, setOpen] = useState(startOpen);
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(null);

  async function save(e) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setMsg({ text: error.message });
    setPassword(""); setOpen(false);
    setMsg({ ok: true, text: "Password saved." });
  }

  return (
    <div style={box}>
      <div style={head}>Signed in</div>
      <div style={{ fontSize: 13, color: "#F0F1F4", wordBreak: "break-all" }}>{email}</div>
      {open ? (
        <form onSubmit={save} style={{ marginTop: 10 }}>
          <input className="inp" type="password" autoComplete="new-password" placeholder="New password (6+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} style={input} />
          <button type="submit" disabled={password.length < 6} style={{ ...main, opacity: password.length < 6 ? 0.5 : 1 }}>Save password</button>
        </form>
      ) : (
        <button type="button" style={link} onClick={() => { setOpen(true); setMsg(null); }}>Set or change password</button>
      )}
      {msg && <div role="status" style={note(msg.ok)}>{msg.text}</div>}
    </div>
  );
}
