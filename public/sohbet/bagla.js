// Kick sohbetini doğrudan tarayıcıdan okur; arada sunucu yok, kimse kimsenin kanalını görmez.
import { KickSource } from './kick.js';
import { SahteSohbet } from './sahte.js';
import { oyuncuMesaji } from './mesaj.js';

/** Bilgisayar saati yanlışsa mesajlar kaçar: farkı kendi sitemizin Date başlığından ölç. */
async function saatFarki() {
  try { const a = Date.now(); const r = await fetch(`./?saat=${a}`, { method: 'HEAD', cache: 'no-store' }); const b = Date.now(); const d = Date.parse(r.headers.get('date') ?? ''); if (!Number.isFinite(d) || Number(r.headers.get('age')) > 0) return 0; const f = d + 500 - (a + b) / 2; return Math.abs(f) > 1500 ? f : 0; } catch { return 0; }
}
let kaynak = null; let no = 0;
export async function sohbetAc({ kanal, deneme }, { mesaj, durum }) {
  const ben = ++no; kaynak?.stop(); const fark = deneme ? 0 : await saatFarki();
  const k = deneme ? new SahteSohbet() : new KickSource({ slug: String(kanal ?? ''), fetch: (u, o) => fetch(u, o), now: () => Date.now() + fark }); kaynak = k;
  k.on('status', (d) => { if (ben === no) durum(d); });
  k.on('message', (m) => { if (ben !== no) return; const o = oyuncuMesaji(m, k.channel?.broadcasterId ?? ''); if (o) mesaj(o); });
  try { await k.start(); } catch (e) { k.stop(); throw e; }
}
