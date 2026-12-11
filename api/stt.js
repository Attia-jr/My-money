// Speech to text for quick add. The browser records a short clip, sends it here as base64,
// and we pass it to ElevenLabs Scribe. Only signed-in Manny users can use it.
// Needs the Vercel environment variable ELEVENLABS_API_KEY.
const SB_URL = process.env.SUPABASE_URL || 'https://iktyzsuvfthmaonvfgjr.supabase.co';
module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  const key = process.env.ELEVENLABS_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ ready: !!key });
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!key) return res.status(503).json({ error: 'not-configured' });
  try {
    const auth = req.headers.authorization || '', apikey = req.headers.apikey || '';
    if (!/^Bearer\s+\S+/.test(auth) || !apikey) return res.status(401).json({ error: 'sign-in' });
    const u = await fetch(SB_URL + '/auth/v1/user', { headers: { authorization: auth, apikey } });
    if (!u.ok) return res.status(401).json({ error: 'sign-in' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const b64 = String(body.audio || '');
    if (!b64 || b64.length > 3000000) return res.status(400).json({ error: 'audio' });
    const type = /^audio\/[\w.+-]+/.test(body.type || '') ? body.type.split(';')[0] : 'audio/mp4';
    const ext = type.includes('webm') ? 'webm' : type.includes('ogg') ? 'ogg' : type.includes('wav') ? 'wav' : type.includes('mpeg') ? 'mp3' : 'm4a';
    const fd = new FormData();
    fd.append('model_id', 'scribe_v1');
    fd.append('language_code', 'ara');
    fd.append('tag_audio_events', 'false');
    fd.append('file', new Blob([Buffer.from(b64, 'base64')], { type }), 'clip.' + ext);
    const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': key }, body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: 'stt', detail: (j.detail && (j.detail.message || j.detail.status)) || r.status });
    res.status(200).json({ text: String(j.text || '').replace(/[‎‏‪-‮⁦-⁩]/g, '').trim() });
  } catch (e) { res.status(500).json({ error: 'server' }) }
};
