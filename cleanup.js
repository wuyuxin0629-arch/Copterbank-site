import { createClient } from '@supabase/supabase-js';
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).send('Method not allowed');
  const auth = req.headers.authorization || '';
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).send('Unauthorized');
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).send('Missing server environment variables');
  const db = createClient(url, key, { auth: { persistSession: false } });
  const todayBangkok = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const { data: expired, error } = await db.from('events').select('id').lt('end_date', todayBangkok);
  if (error) return res.status(500).json({ error: error.message });
  let removedEvents = 0, removedFiles = 0;
  for (const ev of (expired || [])) {
    const { data: posts, error: readErr } = await db.from('checkins').select('photo_paths').eq('event_id', ev.id);
    if (readErr) return res.status(500).json({ error: readErr.message });
    const paths = (posts || []).flatMap(p => p.photo_paths || []);
    for (let i = 0; i < paths.length; i += 100) {
      const batch = paths.slice(i, i + 100);
      if (batch.length) {
        const { error: storageErr } = await db.storage.from('checkin-photos').remove(batch);
        if (storageErr) return res.status(500).json({ error: storageErr.message });
        removedFiles += batch.length;
      }
    }
    const { error: delErr } = await db.from('events').delete().eq('id', ev.id);
    if (delErr) return res.status(500).json({ error: delErr.message });
    removedEvents++;
  }
  return res.status(200).json({ ok: true, bangkokDate: todayBangkok, removedEvents, removedFiles });
}
