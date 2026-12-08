// ═══════════════════════════════════════════════════════════
// api/_dna.js  (underscore = shared helper, not a public route)
// One-link Business DNA: given a website URL, read the real page and
// pull out brand colors, fonts, logo, photos and products. BISHOP then
// summarizes voice, audience and values from the real copy (see
// buildDnaPrompt). Nothing here is invented — every swatch, font and
// product comes from the site itself.
//
// Served through api/ai.js (?p=dna) so it doesn't use up a Vercel
// function slot, and so it is signed-in and metered like every other
// paid call.
// ═══════════════════════════════════════════════════════════
import dns from "node:dns/promises";
import net from "node:net";

export class DnaError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.publicMessage = message;
    this.status = status;
  }
}

// ── Safe fetching (we fetch URLs a user typed, so never touch private networks) ──
export function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  if (net.isIPv6(ip)) {
    const l = ip.toLowerCase();
    return l === "::" || l === "::1" || l.startsWith("fc") || l.startsWith("fd") ||
      l.startsWith("fe80") || l.startsWith("::ffff:");
  }
  return true; // not a valid IP at all — refuse
}

export async function assertPublicUrl(u) {
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    throw new DnaError("Use a normal website address that starts with http or https.", 400);
  }
  if (u.port && u.port !== "80" && u.port !== "443") {
    throw new DnaError("That address uses a port we can't read. Try the main site address.", 400);
  }
  const host = u.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new DnaError("That address isn't a public website.", 400);
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new DnaError("That address isn't a public website.", 400);
    return;
  }
  let addrs;
  try {
    addrs = await dns.lookup(host, { all: true });
  } catch {
    throw new DnaError("We couldn't find that website. Check the address and try again.", 422);
  }
  if (!addrs.length || addrs.some(a => isPrivateIp(a.address))) {
    throw new DnaError("That address isn't a public website.", 400);
  }
}

// Follows up to 4 redirects by hand so every hop is re-checked.
export async function safeFetch(startUrl, { maxBytes = 1_500_000, timeoutMs = 8000, accept = "text/html,*/*" } = {}) {
  let current = new URL(startUrl);
  for (let hop = 0; hop < 5; hop++) {
    await assertPublicUrl(current);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let resp;
    try {
      resp = await fetch(current.toString(), {
        redirect: "manual",
        signal: ctrl.signal,
        headers: { "User-Agent": "GentagaiBrandDNABot/1.0 (+https://gentagai.com)", Accept: accept },
      });
    } catch (err) {
      clearTimeout(timer);
      throw new DnaError(
        err?.name === "AbortError" ? "That site took too long to answer." : "We couldn't reach that website.",
        422
      );
    }
    if (resp.status >= 300 && resp.status < 400 && resp.headers.get("location")) {
      clearTimeout(timer);
      try { current = new URL(resp.headers.get("location"), current); }
      catch { throw new DnaError("That site redirected somewhere we can't follow.", 422); }
      continue;
    }
    try {
      if (!resp.ok) throw new DnaError(`That site answered with an error (${resp.status}).`, 422);
      const reader = resp.body.getReader();
      const chunks = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        chunks.push(value);
        if (total >= maxBytes) { try { await reader.cancel(); } catch {} break; }
      }
      const buffer = Buffer.concat(chunks.map(c => Buffer.from(c)));
      return {
        text: buffer.toString("utf8").slice(0, maxBytes),
        buffer,
        truncated: total >= maxBytes,
        contentType: (resp.headers.get("content-type") || "").split(";")[0].trim().toLowerCase(),
        finalUrl: current.toString(),
      };
    } finally {
      clearTimeout(timer);
    }
  }
  throw new DnaError("That site redirected too many times.", 422);
}

// ── Small parsing helpers (pure — unit-testable with fixture HTML) ──
function decode(s) {
  return String(s || "")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(Number(n)); } catch { return " "; } })
    .replace(/\s+/g, " ").trim();
}

function absUrl(u, base) {
  try {
    const s = String(u || "").trim();
    if (!s || s.startsWith("data:") || s.startsWith("javascript:")) return null;
    const out = new URL(s, base);
    return out.protocol === "http:" || out.protocol === "https:" ? out.toString() : null;
  } catch { return null; }
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? decode(m[2] ?? m[3] ?? m[4] ?? "") : "";
}

function metaContent(html, key) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const t of tags) {
    const k = (attr(t, "name") || attr(t, "property")).toLowerCase();
    if (k === key.toLowerCase()) return attr(t, "content");
  }
  return "";
}

function normHex(h) {
  let x = String(h).replace("#", "").toLowerCase();
  if (x.length === 3) x = x.split("").map(c => c + c).join("");
  if (x.length === 8) x = x.slice(0, 6);
  return /^[0-9a-f]{6}$/.test(x) ? x : null;
}

function toHsl(hex) {
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { s, l };
}

function rgbDist(a, b) {
  const p = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

const COLOR_PROPS = /^(color|background|background-color|border|border-color|border-top|border-bottom|border-left|border-right|fill|stroke|outline|outline-color|--[\w-]+)$/;

// Colors people actually see: counts hex/rgb in color-ish CSS declarations.
export function extractColors(cssText, themeColor) {
  const counts = new Map();
  const bump = (hex, w = 1) => { if (hex) counts.set(hex, (counts.get(hex) || 0) + w); };
  if (themeColor) bump(normHex(themeColor.match(/#[0-9a-fA-F]{3,8}\b/)?.[0] || ""), 25);

  const decl = /([\w-]+)\s*:\s*([^;{}]+)/g;
  let m;
  while ((m = decl.exec(cssText))) {
    const prop = m[1].toLowerCase();
    if (!COLOR_PROPS.test(prop)) continue;
    // Sites usually name their real brand colors in variables like --primary or --brand.
    const w = /^--[\w-]*(primary|brand|accent|main|theme)/.test(prop) ? 6 : 1;
    const val = m[2];
    for (const h of val.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![\w-])/g)) bump(normHex(h[1]), w);
    for (const r of val.matchAll(/rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/gi)) {
      const to = n => Math.min(255, Number(n)).toString(16).padStart(2, "0");
      bump(to(r[1]) + to(r[2]) + to(r[3]), w);
    }
  }

  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([hex, n]) => ({ hex, n, ...toHsl(hex) }));
  const distinct = [];
  for (const c of ranked) {
    if (!distinct.some(d => rgbDist(d.hex, c.hex) < 42)) distinct.push(c);
  }
  const chromatic = distinct.filter(c => c.s > 0.18 && c.l > 0.1 && c.l < 0.92).slice(0, 4);
  const dark = distinct.find(c => c.s <= 0.18 && c.l <= 0.22);
  const light = distinct.find(c => c.s <= 0.18 && c.l >= 0.85);
  const out = [...chromatic];
  if (dark) out.push(dark);
  if (light) out.push(light);
  return out.slice(0, 6).map(c => "#" + c.hex.toUpperCase());
}

const GENERIC_FONTS = new Set([
  "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-sans-serif", "ui-serif",
  "ui-monospace", "ui-rounded", "inherit", "initial", "unset", "revert", "-apple-system", "blinkmacsystemfont",
  "segoe ui", "helvetica neue", "helvetica", "arial", "apple color emoji", "segoe ui emoji", "segoe ui symbol",
  "noto color emoji", "emoji", "math", "fangsong", "sans", "times new roman", "times", "georgia", "verdana",
  "tahoma", "trebuchet ms", "courier new", "courier", "menlo", "consolas", "monaco", "oxygen", "ubuntu", "cantarell",
]);

export function extractFonts(cssText, googleFontsHrefs = []) {
  const counts = new Map();
  const bump = (name, w = 1) => {
    const n = String(name || "").replace(/["']/g, "").trim();
    if (!n || n.length > 40 || /var\(|\(|fallback|!important/i.test(n)) return;
    // A real font name has a few letters in a row. This drops "1", "0.5", "12px" and similar junk.
    if (!/[a-z]{3}/i.test(n) || /^[\d.]/.test(n)) return;
    if (GENERIC_FONTS.has(n.toLowerCase())) return;
    counts.set(n, (counts.get(n) || 0) + w);
  };
  for (const href of googleFontsHrefs) {
    for (const f of href.matchAll(/[?&]family=([^&:;]+)/g)) bump(decodeURIComponent(f[1]).replace(/\+/g, " "), 20);
  }
  for (const f of cssText.matchAll(/@font-face\s*{[^}]*?font-family\s*:\s*([^;}]+)/gi)) bump(f[1], 10);
  for (const f of cssText.matchAll(/(?:^|[;{\s])(?:font-family|--[\w-]*font[\w-]*)\s*:\s*([^;}]+)/gi)) {
    const first = f[1].split(",")[0];
    bump(first, 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n);
}

function flattenLd(node, out = []) {
  if (Array.isArray(node)) node.forEach(n => flattenLd(n, out));
  else if (node && typeof node === "object") {
    out.push(node);
    if (node["@graph"]) flattenLd(node["@graph"], out);
  }
  return out;
}
const typesOf = n => [].concat(n["@type"] || []).map(String);
const firstUrl = v => (Array.isArray(v) ? firstUrl(v[0]) : typeof v === "string" ? v : v && typeof v === "object" ? v.url || v.contentUrl || "" : "");

export function parseLd(html, base) {
  const nodes = [];
  for (const m of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { flattenLd(JSON.parse(m[1].trim()), nodes); } catch {}
  }
  let orgName = "", orgLogo = "";
  const products = [];
  for (const n of nodes) {
    const t = typesOf(n);
    if (!orgName && t.some(x => /^(Organization|Brand|LocalBusiness|Store|OnlineStore|Corporation)$/.test(x)) && n.name) {
      orgName = decode(String(n.name));
      orgLogo = absUrl(firstUrl(n.logo), base) || "";
    }
    if (t.includes("Product") && n.name) {
      const offer = [].concat(n.offers || [])[0] || {};
      products.push({
        name: decode(String(n.name)).slice(0, 90),
        price: offer.price != null ? String(offer.price) : "",
        currency: offer.priceCurrency ? String(offer.priceCurrency) : "",
        image: absUrl(firstUrl(n.image), base) || "",
        url: absUrl(n.url || offer.url, base) || "",
      });
    }
  }
  return { orgName, orgLogo, products };
}

const SKIP_IMG = /logo|icon|sprite|pixel|tracking|spacer|avatar|badge|payment|flag|loader|placeholder|1x1/i;

// Everything we can learn from one page's HTML, plus any stylesheet text we fetched.
export function parseSite(html, baseUrl, cssTexts = []) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = decode(titleMatch ? titleMatch[1] : "");
  const description = decode(metaContent(html, "description") || metaContent(html, "og:description"));
  const ld = parseLd(html, baseUrl);
  const siteName = decode(metaContent(html, "og:site_name")) || ld.orgName ||
    title.split(/\s[|\-–—·]\s/)[0].trim();

  const headings = [...html.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/gi)]
    .map(m => decode(m[1].replace(/<[^>]+>/g, " ")))
    .filter(h => h && h.length < 140)
    .slice(0, 8);

  const noScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const siteCopy = decode(noScripts.replace(/<[^>]+>/g, " ")).slice(0, 3000);

  // CSS: inline <style> blocks + style="" attributes + fetched stylesheets
  const inlineCss = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join("\n");
  const styleAttrs = [...html.matchAll(/\sstyle\s*=\s*"([^"]*)"/gi)].map(m => m[1]).join(";\n");
  const css = [inlineCss, styleAttrs, ...cssTexts].join("\n");

  const gfonts = [...html.matchAll(/<link\b[^>]*href\s*=\s*["']([^"']*fonts\.googleapis\.com[^"']*)["']/gi)].map(m => decode(m[1]));
  const colors = extractColors(css, metaContent(html, "theme-color"));
  const fonts = extractFonts(css, gfonts);

  // Logo candidates
  const logos = [];
  const addLogo = u => { const a = absUrl(u, baseUrl); if (a && !logos.includes(a)) logos.push(a); };
  addLogo(ld.orgLogo);
  for (const t of html.match(/<img\b[^>]*>/gi) || []) {
    const hint = `${attr(t, "alt")} ${attr(t, "class")} ${attr(t, "id")} ${attr(t, "src")}`;
    if (/logo/i.test(hint)) addLogo(attr(t, "src") || attr(t, "data-src"));
    if (logos.length >= 3) break;
  }
  for (const t of html.match(/<link\b[^>]*>/gi) || []) {
    if (/apple-touch-icon|icon/i.test(attr(t, "rel"))) addLogo(attr(t, "href"));
    if (logos.length >= 3) break;
  }

  // Photos
  const images = [];
  const addImg = u => { const a = absUrl(u, baseUrl); if (a && !images.includes(a)) images.push(a); };
  addImg(metaContent(html, "og:image"));
  for (const t of html.match(/<img\b[^>]*>/gi) || []) {
    const src = attr(t, "src") || attr(t, "data-src") || attr(t, "data-lazy-src");
    if (!src || /\.(svg|gif)(\?|$)/i.test(src) || SKIP_IMG.test(`${attr(t, "alt")} ${attr(t, "class")} ${src}`)) continue;
    addImg(src);
    if (images.length >= 8) break;
  }

  const shopify = /cdn\.shopify\.com|myshopify\.com|Shopify\.theme/i.test(html);

  return {
    title, description, siteName, headings, siteCopy, colors, fonts,
    logos: logos.slice(0, 3), images: images.slice(0, 8),
    products: ld.products.slice(0, 8), shopify,
    stylesheetHrefs: [...html.matchAll(/<link\b[^>]*>/gi)]
      .map(m => m[0])
      .filter(t => /stylesheet/i.test(attr(t, "rel")))
      .map(t => absUrl(attr(t, "href"), baseUrl))
      .filter(h => h && !/fonts\.googleapis\.com/i.test(h))
      .slice(0, 3),
  };
}

function shopifyProducts(jsonText, origin) {
  try {
    const list = JSON.parse(jsonText)?.products || [];
    return list.slice(0, 8).map(p => ({
      name: decode(p.title || "").slice(0, 90),
      price: p.variants?.[0]?.price ? String(p.variants[0].price) : "",
      currency: "",
      image: absUrl(p.images?.[0]?.src, origin) || "",
      url: p.handle ? `${origin}/products/${p.handle}` : "",
    })).filter(p => p.name);
  } catch { return []; }
}

// Full scan: page + up to 3 stylesheets + Shopify catalog, in parallel where possible.
export async function scanSite(rawUrl) {
  let target;
  try { target = new URL(/^https?:\/\//i.test(rawUrl.trim()) ? rawUrl.trim() : `https://${rawUrl.trim()}`); }
  catch { throw new DnaError("That doesn't look like a valid website address.", 400); }

  const page = await safeFetch(target.toString(), { maxBytes: 1_500_000, timeoutMs: 9000 });
  const base = page.finalUrl;
  const first = parseSite(page.text, base);

  // The first logo comes back as a data URL so the browser can read its colors
  // without cross-site image restrictions. Logos only come from the page HTML,
  // so this can start right away alongside the stylesheets.
  const logoJob = first.logos[0]
    ? safeFetch(first.logos[0], { maxBytes: 350_000, timeoutMs: 6000, accept: "image/*" })
        .then(r => {
          const ok = /^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(r.contentType);
          return ok && !r.truncated ? `data:${r.contentType};base64,${r.buffer.toString("base64")}` : "";
        }).catch(() => "")
    : Promise.resolve("");

  const sheetJobs = first.stylesheetHrefs.map(h =>
    safeFetch(h, { maxBytes: 400_000, timeoutMs: 6000, accept: "text/css,*/*" }).then(r => r.text).catch(() => "")
  );
  const origin = new URL(base).origin;
  const shopJob = first.shopify && first.products.length < 4
    ? safeFetch(`${origin}/products.json?limit=8`, { maxBytes: 600_000, timeoutMs: 6000, accept: "application/json" })
        .then(r => shopifyProducts(r.text, origin)).catch(() => [])
    : Promise.resolve([]);

  const [sheets, shop, logoData] = await Promise.all([Promise.all(sheetJobs), shopJob, logoJob]);
  const full = parseSite(page.text, base, sheets);

  const seen = new Set();
  const products = [...full.products, ...shop].filter(p => {
    const k = p.name.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 8);

  return { finalUrl: base, host: new URL(base).hostname.replace(/^www\./, ""), ...full, products, logoData };
}

// ── BISHOP summary prompt + tolerant JSON reader ──
export function buildDnaPrompt(scan, niches = [], tones = []) {
  const prods = scan.products.map(p => p.name).join("; ") || "(none found)";
  return `You are BISHOP. Read this real text pulled from a live website and infer the brand's identity. Respond with ONLY valid JSON, nothing else, no markdown fences, in exactly this shape:
{"brandName":"the actual brand/business name","tagline":"a short tagline in the brand's own words, or empty string if none","niche":"closest match from this list: ${niches.join(", ")}","audience":"a short target audience description like 'urban males 18-35'","tones":["one or two tone ids from this list: ${tones.join(", ")}"],"voiceSummary":"2 sentences describing how this brand actually sounds/writes, in plain language","values":["3 short brand values or themes taken from the real copy"]}

Site name: ${scan.siteName || "(unknown)"}
Page title: ${scan.title || "(none)"}
Meta description: ${scan.description || "(none)"}
Headings: ${scan.headings.join(" | ") || "(none)"}
Products: ${prods}

Site text:
"""${scan.siteCopy}"""`;
}

export function parseDnaJson(raw) {
  const text = String(raw || "").replace(/```json|```/g, "");
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("no json");
  const o = JSON.parse(text.slice(start, end + 1));
  const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  return {
    brandName: str(o.brandName, 80),
    tagline: str(o.tagline, 120),
    niche: str(o.niche, 60),
    audience: str(o.audience, 140),
    tones: Array.isArray(o.tones) ? o.tones.filter(t => typeof t === "string").slice(0, 2) : [],
    voiceSummary: str(o.voiceSummary, 400),
    values: Array.isArray(o.values) ? o.values.map(v => str(v, 40)).filter(Boolean).slice(0, 4) : [],
  };
}
