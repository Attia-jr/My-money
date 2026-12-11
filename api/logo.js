// Fetches a bank's real logo (its apple-touch-icon or largest site icon) on the server and caches it.
const OK = new Set(['cibeg.com','nbe.com.eg','banquemisr.com','qnb.com.eg','bankfab.com','abkegypt.com','hsbc.com.eg','aaib.com','bdc.com.eg','alexbank.com','adib.eg','emiratesnbd.com.eg','souhoola.com','valu.com.eg','vodafone.com.eg','ipn.eg','fawry.com']);
const UA = { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' };
const get = (u, ms = 6000) => fetch(u, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(ms) });
async function img(u) {
  try { const r = await get(u); const t = r.headers.get('content-type') || '';
    if (!r.ok || !/^image\//.test(t)) return null; const b = Buffer.from(await r.arrayBuffer()); return b.length > 300 ? { b, t } : null } catch (e) { return null }
}
function icons(html, base) {
  const out = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0], rel = (tag.match(/rel=["']([^"']+)/i) || [])[1] || '', href = (tag.match(/href=["']([^"']+)/i) || [])[1];
    if (!href || !/icon/i.test(rel)) continue;
    const size = +(((tag.match(/sizes=["'](\d+)/i) || [])[1]) || (/apple-touch/i.test(rel) ? 180 : 16));
    try { out.push({ u: new URL(href, base).href, s: size + (/apple-touch/i.test(rel) ? 1000 : 0) }) } catch (e) {}
  }
  return out.sort((a, b) => b.s - a.s).map(x => x.u);
}
module.exports = async (req, res) => {
  const d = String((req.query && req.query.d) || '').toLowerCase();
  if (!OK.has(d)) return res.status(404).end();
  let hit = null;
  for (const home of ['https://www.' + d + '/', 'https://' + d + '/']) {
    try { const r = await get(home); if (!r.ok) continue; const html = (await r.text()).slice(0, 400000);
      for (const u of icons(html, r.url).slice(0, 4)) { hit = await img(u); if (hit) break }
    } catch (e) {}
    if (hit) break;
  }
  if (!hit) hit = await img('https://www.' + d + '/apple-touch-icon.png') || await img('https://' + d + '/apple-touch-icon.png') || await img('https://www.google.com/s2/favicons?domain=' + d + '&sz=256');
  if (!hit) return res.status(404).end();
  res.setHeader('content-type', hit.t);
  res.setHeader('cache-control', 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=2592000');
  res.status(200).send(hit.b);
};
