// Stock prices for the app (Yahoo Finance chart API, read on the server so the browser has no CORS issue).
module.exports = async (req, res) => {
  const list = String((req.query && req.query.s) || '').toUpperCase().replace(/[^A-Z0-9.,\-^=]/g, '').split(',').filter(Boolean).slice(0, 25);
  const out = {};
  await Promise.all(list.map(async sym => {
    try {
      const r = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(sym) + '?range=1d&interval=1d', { headers: { 'user-agent': 'Mozilla/5.0' } });
      const j = await r.json(); const m = j && j.chart && j.chart.result && j.chart.result[0] && j.chart.result[0].meta;
      if (m && m.regularMarketPrice > 0) out[sym] = { price: m.regularMarketPrice, cur: m.currency || 'EGP', name: m.shortName || m.longName || sym };
    } catch (e) {}
  }));
  res.setHeader('cache-control', 's-maxage=600, stale-while-revalidate=3600');
  res.status(200).json(out);
};
