// Pure functions: read one Google AI Mode answer and say whether the business is in it.
const norm = (s) => String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ")
  .replace(/\b(llc|inc|ltd|co|corp|the)\b/g, " ").replace(/\s+/g, " ").trim();

export function cleanDomain(value) {
  const s = String(value || "").trim();
  try {
    const host = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`).hostname.toLowerCase().replace(/^www\./, "");
    return host.includes(".") ? host : "";
  } catch { return ""; }
}

function textOf(blocks, out = []) {
  for (const b of Array.isArray(blocks) ? blocks : []) {
    if (!b) continue;
    for (const k of ["snippet", "title"]) if (typeof b[k] === "string") out.push(b[k]);
    textOf(b.list, out);
    textOf(b.text_blocks, out);
    if (Array.isArray(b.table)) out.push(b.table.flat().join(" "));
  }
  return out;
}

export function readAnswer(data, business, site) {
  const answer = textOf(data?.text_blocks).join(" ") || String(data?.reconstructed_markdown || "");
  const places = (Array.isArray(data?.local_results) ? data.local_results : []).map((p) => String(p?.title || "")).filter(Boolean);
  const refs = (Array.isArray(data?.references) ? data.references : [])
    .map((r) => cleanDomain(r?.link)).filter(Boolean);
  const name = norm(business);
  const has = (s) => !!name && ` ${norm(s)} `.includes(` ${name} `);
  return {
    answered: !!(answer || places.length),
    named: has(answer) || places.some(has),
    cited: refs.some((d) => d === site || d.endsWith(`.${site}`)),
    others: [...new Set(places.filter((p) => !has(p)))].slice(0, 6),
    sources: [...new Set(refs.filter((d) => d !== site))].slice(0, 6),
  };
}
