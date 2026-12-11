// Voice add from Siri. The iPhone shortcut "Manny" asks "What did you spend?", posts the answer here,
// and shows our reply as a notification. If the amount or the "on what" is missing we answer with a
// question (it always contains "؟"), the shortcut asks it and calls us again with `more`.
// When we have both, we drop the sentence in the user's inbox (same RPC as bank SMS) and the app
// turns it into an entry the next time it opens. Plain text replies keep the shortcut simple.
const SB_URL = process.env.SUPABASE_URL || 'https://iktyzsuvfthmaonvfgjr.supabase.co';
const SB_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_Hj8KLiVMyaYQK6UzoYuebw_F-UZ8fAa';
const AR = '٠١٢٣٤٥٦٧٨٩', FA = '۰۱۲۳۴۵۶۷۸۹';
const norm = s => String(s || '').replace(/[٠-٩]/g, d => AR.indexOf(d)).replace(/[۰-۹]/g, d => FA.indexOf(d))
  .replace(/٫/g, '.').replace(/٬/g, ',').replace(/[‎‏‪-‮⁦-⁩]/g, '').trim();
const QN = { 'ميه': 100, 'مية': 100, 'ميت': 100, 'ميتين': 200, 'تلتمية': 300, 'تلتميه': 300, 'ربعمية': 400, 'ربعميه': 400, 'خمسمية': 500, 'خمسميه': 500,
  'ستمية': 600, 'سبعمية': 700, 'تمنمية': 800, 'تسعمية': 900, 'ألف': 1000, 'الف': 1000, 'ألفين': 2000, 'الفين': 2000,
  'hundred': 100, 'thousand': 1000 };
const NUM = /(\d[\d,]*(?:\.\d+)?)\s*(ألف|الف|k\b)?/i;
function amountOf(t) {
  const m = t.match(NUM); if (m) { let a = parseFloat(m[1].replace(/,/g, '')); if (m[2]) a *= 1000; return a > 0 ? a : null }
  for (const w in QN) if (new RegExp('(?:^|\\s)' + w + '(?:\\s|$)', 'i').test(t)) return QN[w];
  return null;
}
function whatOf(t) {
  let r = t.replace(NUM, ' ')
    .replace(/صرفت|دفعت|اشتريت|جبت|قبضت|استلمت|جالي|جاتلي|حطيت|spent|paid|bought|received|got|i\b/gi, ' ')
    .replace(/جنيهات|جنيه|جنية|جنيهًا|ج\.م|(?:^|\s)(?:ج|جم)(?=\s|$)|egp|pounds?|bucks/gi, ' ')
    .replace(/[.,!?؟،؛:;"'()\-]+/g, ' ')
    .replace(/(?:^|\s)(?:انا|أنا|النهارده|انهارده|النهاردة|امبارح|إمبارح|الصبح|بالليل|دلوقتي|يا معلم|يا عم|يا باشا|بس|حوالي|تقريبا|تقريبًا|today|yesterday|now|manny|money|ماني|ماني)(?=\s|$)/gi, ' ')
    .replace(/كاش|نقدي|نقدا|cash|بالكارت|بالفيزا|بفيزا|بكارت|كارت|فيزا|visa|card|كريديت|credit|بنك|bank|CIB|FAB|NBE|QNB|ABK|NBK|الأهلي|الاهلي|بنك مصر|فودافون كاش|vodafone cash|انستاباي|instapay/gi, ' ');
  for (const w in QN) r = r.replace(new RegExp('(?:^|\\s)' + w + '(?=\\s|$)', 'gi'), ' ');
  r = r.replace(/(?:^|\s)(?:من|في|فى|على|علي|عشان|ع|ب|on|at|in|for|from|the|a|and|و)(?=\s|$)/gi, ' ').replace(/\s+/g, ' ').trim();
  return r.replace(/[^\p{L}]/gu, '').length >= 2 ? r : '';
}
const isInc = t => /قبضت|استلمت|جالي|جاتلي|دخلي|اتحولي|مرتب|راتب|received|got paid|earned|salary/i.test(t);
const cairoDate = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
const fmt = n => Math.round(n).toLocaleString('en-US');

module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  res.setHeader('content-type', 'text/plain; charset=utf-8');
  if (req.method !== 'POST') return res.status(405).send('POST only');
  let b = req.body;
  try { if (typeof b === 'string') b = JSON.parse(b) } catch { b = {} }
  b = b || {};
  const token = String(b.token || '').toLowerCase().replace(/[^0-9a-f]/g, '');
  if (!token) return res.status(200).send('افتح Manny › Setup وانسخ الكود في الاختصار');
  const first = norm(b.text), more = norm(b.more);
  const full = (first + ' ' + more).trim().slice(0, 300);
  const amt = amountOf(full), what = whatOf(full), inc = isInc(full);
  const last = !!more;
  if (!amt && !what) return res.status(200).send(last ? 'مفهمتش، جرب تاني' : (first ? 'صرفت كام وعلى إيه؟' : 'صرفت كام وعلى إيه؟'));
  if (!amt) return res.status(200).send(last ? 'مفهمتش المبلغ، جرب تاني' : 'صرفت كام؟');
  if (!what && !inc && !last) return res.status(200).send('على إيه؟');
  try {
    const r = await fetch(SB_URL + '/rest/v1/rpc/add_sms', {
      method: 'POST', headers: { apikey: SB_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ token, body: 'MANNY|' + cairoDate() + '|' + full })
    });
    const out = String(await r.json().catch(() => '')).trim();
    if (out === 'unknown token') return res.status(200).send('الكود غلط. افتح Manny › Setup وخد الكود الجديد');
    if (!r.ok || out !== 'saved') return res.status(200).send('ماتسجلش، جرب تاني');
    return res.status(200).send('✓ ' + (inc ? 'سجلت دخل ' : 'سجلت ') + fmt(amt) + ' جنيه' + (what ? ' · ' + what : ''));
  } catch (e) { return res.status(200).send('مفيش نت، جرب تاني') }
};
module.exports._t = { amountOf, whatOf };
