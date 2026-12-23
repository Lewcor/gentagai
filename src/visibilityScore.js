// Score = 70% AI answers, 30% whether AI can read the site. Questions Google
// gave no AI answer for are left out rather than counted against anyone.
export function scoreScan(results, siteCheck) {
  const answered = results.filter((r) => r && r.answered);
  const named = answered.filter((r) => r.named).length;
  const cited = answered.filter((r) => r.cited).length;
  if (!answered.length) return { score: null, named, cited, total: 0, moves: [] };
  const answerScore = answered.reduce((s, r) => s + (r.named ? 0.6 : 0) + (r.cited ? 0.4 : 0), 0) / answered.length;
  const score = Math.round(answerScore * 70 + ((siteCheck?.score ?? 0) / 100) * 30);

  const count = {};
  for (const r of answered) for (const o of r.others || []) count[o] = (count[o] || 0) + 1;
  const rivals = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n);

  const moves = [];
  const blocked = (siteCheck?.crawlers || []).filter((c) => c.blocked && c.use === "search");
  if (siteCheck && !siteCheck.pageFetched) moves.push("Our reader couldn't open your homepage. Ask your web person if bots are being blocked.");
  if (blocked.length) moves.push(`Unblock AI crawlers in robots.txt: ${blocked.map((c) => c.label).join(", ")}.`);
  if (named < answered.length) {
    moves.push(rivals.length
      ? `Study who shows up with or instead of you (${rivals.join(", ")}), then match their reviews and service detail.`
      : "Say plainly on your site what you do and which towns you serve.");
  }
  if (cited < answered.length) moves.push("Add a page that answers each customer question in plain words.");
  if (siteCheck?.pageFetched && !siteCheck.hasSchema) moves.push("Add business structured data (name, address, phone, hours) to your site.");
  if (siteCheck?.pageFetched && !siteCheck.hasMetaDescription) moves.push("Write a homepage description that names your service and town.");
  return { score, named, cited, total: answered.length, rivals, moves: moves.slice(0, 3) };
}
