// Kick sohbetini herkese açık mesaj ucundan okur. Giriş, anahtar, WebSocket yok; engel dolanılmaz.
//
// ZAMAN SÖZLEŞMESİ
//  * msg.t = Kick'in created_at değeri. Çözünürlüğü 1 sn ve AŞAĞI yuvarlanmış: gerçek an [t, t+999] içinde.
//    Bilerek düzeltilmez: `t <= endsAt + gecikme` sınaması böylece zamanında yazılmış hiçbir oyu elemez;
//    bedeli herkese eşit, en çok 1 sn'lik hoşgörüdür. Alt sınır sınanacaksa startedAt'ten 1 sn düşülmeli.
//  * start() anı saat farkının alt sınırıyla bulunur: sonrası kaçmaz, öncesinden en çok ~2 sn sızabilir.
//  * now() = yerel saat + Kick'in Date başlığından ölçülen fark; t ile aynı eksende.
//  * lagMs = sohbetin nereye kadar okunduğunun yaşı (sağlıklı: 0-2 sn). Yayın gecikmesi değildir.
//
// OKUMA: imleç (P) sunucu saatinde ilerler. Uç, P'den sonraki 4-5 sn'lik dilimin EN ESKİ 25 mesajını verir.
//  25'ten az  -> dilim bitti, P zamanla ilerler (sessiz sohbet takılmaz).
//  25 geldi   -> P imlece (cursor) gider, arkası hemen istenir.
//  Hep        -> P, "şimdi - PAY"ı geçmez; geç düşen mesajlar yeniden okunur, kimlikle ayıklanır.
import { Olay } from './olay.js';
class RuleError extends Error {}

const API = 'https://kick.com/api/v2/channels/';
const SAYFA = 25;
const DILIM = 3500; // ölçülen 4-5 sn'nin altında kal
const PAY = 1200; // geç düşen mesajlar için
const ATLA = 30_000; // bundan fazla geride kalınca güncele zıpla
const ATLA_PAY = 8000; // zıplayınca son bu kadarını yine de oku
const ARA_SERI = 120; // geriden gelirken iki istek arası
const ARA_YOGUN = 400; // sayfa dolu ama güncelsek
const BUTCE = 45; // 10 sn'de en çok istek (sınır ~80)
const GERI_EN_COK = 8000; // uzun bekleme tek başına ATLA sınırını aştırmasın
const ZAMAN_ASIMI = 8000;
const RENKLER = ['#E59A12', '#D9534F', '#5B8DD9', '#8FAE3C', '#C77DBA', '#4DB6AC', '#E8825A', '#B9A44C'];

/** Kullanıcıya gösterilebilir hata. RuleError'dan türer: panel bunu doğrudan 400 olarak yansıtabilir. */
export class ChatError extends RuleError {
  constructor(code, message, retryAfter = 0) {
    super(message);
    this.name = 'ChatError';
    this.code = code; // gecersiz | yok | engel | sinir | sunucu | ag
    this.retryAfter = retryAfter; // ms
  }
  get kalici() { return this.code === 'gecersiz' || this.code === 'yok' || this.code === 'engel'; }
}

/** 'eray', '@eray' ya da yapıştırılmış kick.com adresi -> kısa ad. Geçersizse ChatError. */
export function parseSlug(input) {
  let s = String(input ?? '').trim();
  if (/^https?:\/\//i.test(s) || /^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(s)) {
    let url = null;
    try { url = new URL(/^https?:/i.test(s) ? s : `https://${s}`); } catch { /* aşağıda reddedilir */ }
    const parts = url && /^(www\.|m\.)?kick\.com$/i.test(url.hostname) ? url.pathname.split('/').filter(Boolean) : [];
    s = (parts[0] === 'popout' ? parts[1] : parts[0]) ?? '';
  }
  s = s.replace(/^@/, '');
  if (!/^[a-z0-9_-]{1,50}$/i.test(s)) {
    throw new ChatError('gecersiz', 'Kanal adı geçersiz. Kick kanal adını ya da kick.com adresini yaz.');
  }
  return s.toLowerCase();
}

/** Kick'in cursor alanı: mikrosaniye sayısı ya da ISO metni -> ms (aşağı yuvarlı) | null */
export function parseCursor(c) {
  if (c === null || c === undefined || c === '') return null;
  if (/^\d+$/.test(String(c))) {
    let n = Number(c);
    while (n > 1e14) n /= 1000;
    if (n < 1e11) n *= 1000;
    return Math.floor(n);
  }
  const t = Date.parse(c);
  return Number.isFinite(t) ? t : null;
}

const isoMicro = (ms) => new Date(ms).toISOString().replace('Z', '000Z');

function retryAfterMs(res, now) {
  const h = res.headers?.get?.('retry-after');
  if (!h) return 0;
  const ms = /^\s*\d+(\.\d+)?\s*$/.test(h) ? Number(h) * 1000 : Date.parse(h) - now;
  return Number.isFinite(ms) ? Math.max(0, Math.min(ms, 120_000)) : 0;
}

/** Date başlığı 1 sn çözünürlüklü: her yanıt farka bir aralık koyar, aralıkların kesişimi daralır. */
export class ClockOffset {
  constructor(max = 40) { this.max = max; this.samples = []; this.lo = 0; this.hi = 0; }
  add(dateMs, sentAt, gotAt) {
    this.samples.unshift([dateMs - gotAt, dateMs + 1000 - sentAt]);
    this.samples.length = Math.min(this.samples.length, this.max);
    let [lo, hi] = this.samples[0];
    let used = 1;
    for (; used < this.samples.length; used++) {
      const a = Math.max(lo, this.samples[used][0]);
      const b = Math.min(hi, this.samples[used][1]);
      if (a > b) break; // yerel saat oynamış: daha eskiler çöp
      lo = a; hi = b;
    }
    this.samples.length = used;
    this.lo = lo; this.hi = hi;
  }
  get value() { return Math.round((this.lo + this.hi) / 2); }
}

function realSleep(ms, signal) {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve();
    const done = () => { clearTimeout(timer); signal.removeEventListener('abort', done); resolve(); };
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done);
  });
}

export class KickSource extends Olay {
  #fetch; #now; #sleep; #interval;
  #run = null; // { ctl } - her start() yenisini açar, eskisi susar
  #offset = new ClockOffset();
  #p = 0; #floor = 0; #frontier = null;
  #seen = new Map(); #pruned = 0; #desc = false;
  #sent = []; #fails = 0; #notice = null; #last = null;

  /** `sleep(ms, signal)` yalnızca testler içindir. */
  constructor({ slug, fetch = globalThis.fetch, now = Date.now, intervalMs = 1000, sleep = realSleep } = {}) {
    super();
    this.slug = parseSlug(slug);
    this.channel = null;
    this.stats = { istek: 0, mesaj: 0, atlananMs: 0 };
    this.#fetch = fetch; this.#now = now; this.#sleep = sleep;
    this.#interval = Math.max(500, intervalMs);
  }

  now() { return this.#now() + this.#offset.value; }

  /** Kanal bulununca çözülür; bulunamazsa 'hata' durumu yayar ve ChatError ile reddeder. */
  start() {
    this.stop();
    const run = { ctl: new AbortController() };
    this.#run = run;
    const p = this.#start(run);
    p.catch(() => {}); // beklenmese de süreci düşürmesin; bekleyen yine reddi alır
    return p;
  }

  stop() {
    this.#run?.ctl.abort();
    this.#run = null;
  }

  async #start(run) {
    const t0 = this.#now();
    this.#offset = new ClockOffset();
    this.#seen.clear(); this.#fails = 0; this.#frontier = null; this.#notice = null; this.#last = null; this.#pruned = 0;
    this.#status('baglaniyor', `${this.slug} kanalına bağlanılıyor…`);
    for (let i = 0; ; i++) {
      try {
        const d = await this.#get(run, API + this.slug, true);
        if (this.#run !== run) throw new ChatError('ag', 'Bağlantı iptal edildi.');
        if (!/^\d+$/.test(String(d?.id ?? ''))) throw new ChatError('sunucu', 'Kick kanal bilgisini eksik gönderdi. Biraz sonra yeniden dene.');
        this.channel = {
          id: String(d.id), slug: String(d.slug ?? this.slug), broadcasterId: String(d.user_id ?? d.user?.id ?? ''),
          live: Boolean(d.livestream) && d.livestream.is_live !== false,
        };
        break;
      } catch (e) {
        if (this.#run !== run) throw new ChatError('ag', 'Bağlantı iptal edildi.');
        if (e.kalici || i >= 2) { this.#run = null; this.#status('hata', e.message); throw e; }
        this.#status('baglaniyor', `${e.message} Yeniden deneniyor…`);
        await this.#sleep(Math.max(e.retryAfter, 1500 * 2 ** i), run.ctl.signal);
      }
    }
    this.#p = t0 + this.#offset.lo; // farkın alt sınırı: start() sonrası hiçbir şey kaçmasın
    this.#floor = Math.floor(this.#p / 1000) * 1000; // created_at gibi yuvarla, yoksa ilk saniye kaybolur
    this.#status('bagli', this.#okDetail());
    this.#loop(run);
  }

  async #loop(run) {
    while (this.#run === run) {
      const wait = await this.#step(run);
      if (this.#run !== run) return;
      await this.#sleep(wait, run.ctl.signal);
    }
  }

  /** Bir istek yapar, sonraki isteğe kadar beklenecek süreyi (ms) döndürür. */
  async #step(run) {
    const t = this.#now();
    this.#sent = this.#sent.filter((x) => x > t - 10_000 && x <= t);
    if (this.#sent.length >= BUTCE) return Math.max(50, this.#sent[0] + 10_000 - t);

    // Bilgisayar saati düzeltildiyse imleç gelecekte kalmış olabilir.
    if (this.#p > this.now() + 2000) this.#p = this.now() - ATLA_PAY;
    const behind = this.now() - this.#p;
    if (behind > ATLA) {
      const skipped = behind - ATLA_PAY;
      this.#p += skipped;
      this.stats.atlananMs += skipped;
      this.#notice = { until: t + 15_000, text: `Sohbetin ${Math.round(skipped / 1000)} saniyesi kaçtı, güncele atlandı.` };
    }

    const from = this.#p;
    const live = t + this.#offset.value;
    let page;
    try {
      const d = await this.#get(run, `${API}${this.channel.id}/messages?start_time=${encodeURIComponent(isoMicro(from))}`);
      page = d?.data;
      if (!Array.isArray(page?.messages)) throw new ChatError('sunucu', 'Kick beklenmedik bir yanıt verdi.');
    } catch (e) {
      if (this.#run !== run) return 0;
      return this.#failed(e);
    }
    if (this.#run !== run) return 0;
    this.#fails = 0;

    // Ufuk, isteğin GÖNDERİLDİĞİ andan ve farkın alt sınırından: iyimserlik mesaj kaybettirir.
    const horizon = Math.max(from, t + this.#offset.lo - PAY);
    const full = page.messages.length >= SAYFA;
    const newest = this.#deliver(run, page.messages);
    if (this.#run !== run) return 0; // dinleyici durdurmuş olabilir
    if (full) {
      const c = parseCursor(page.cursor);
      let next = c !== null && c > from && c <= newest + 2000 ? c : newest;
      if (next <= from) next = from + 200; // aynı saniyede 25+ mesaj ve imleç yok
      this.#frontier = Math.min(next, live);
      this.#p = Math.min(next, horizon);
    } else {
      this.#frontier = Math.min(from + DILIM, live);
      this.#p = Math.min(from + DILIM, horizon);
    }
    this.#prune();
    this.#status('bagli', this.#okDetail());
    if (this.#p < horizon) return full ? ARA_SERI : ARA_SERI * 2;
    return full ? Math.min(ARA_YOGUN, this.#interval) : this.#interval;
  }

  #failed(e) {
    this.#fails++;
    if (e.kalici) {
      this.#status('hata', e.message);
      return 60_000; // ısrar yok: dakikada bir, aynı kimlikle
    }
    const wait = Math.max(e.retryAfter, Math.min(GERI_EN_COK, 1000 * 2 ** (this.#fails - 1)), e.code === 'sinir' ? 2000 : 0);
    this.#status('koptu', `${e.message} ${Math.ceil(wait / 1000)} sn sonra kaldığı yerden sürecek.`);
    return wait;
  }

  async #get(run, url, channel = false) {
    if (run.ctl.signal.aborted) throw new ChatError('ag', 'Bağlantı iptal edildi.'); // stop() bekleme sırasında gelmiş
    const ctl = new AbortController();
    const abort = () => ctl.abort();
    run.ctl.signal.addEventListener('abort', abort);
    const timer = setTimeout(abort, ZAMAN_ASIMI);
    const sentAt = this.#now();
    this.#sent.push(sentAt);
    this.stats.istek++;
    try {
      const res = await this.#fetch(url, {
        headers: { accept: 'application/json' }, signal: ctl.signal,
      });
      const date = Date.parse(res.headers?.get?.('date') ?? '');
      if (Number.isFinite(date) && !(Number(res.headers.get('age')) > 0)) this.#offset.add(date, sentAt, this.#now());
      if (res.status !== 200) {
        res.body?.cancel?.().catch(() => {});
        const ra = retryAfterMs(res, this.now());
        if (res.status === 404) throw new ChatError('yok', channel ? `Kick'te "${this.slug}" diye bir kanal yok. Adı kontrol et.` : 'Kick bu kanalın sohbetini bulamadı.');
        if (res.status === 401 || res.status === 403) throw new ChatError('engel', 'Kick sohbeti okumamıza izin vermedi (403). Biraz bekleyip yeniden bağlan.');
        if (res.status === 429) throw new ChatError('sinir', 'Kick "yavaş gel" dedi (istek sınırı).', ra);
        throw new ChatError('sunucu', `Kick şu an tökezliyor (${res.status}).`, ra);
      }
      const text = await res.text();
      try { return JSON.parse(text); } catch {
        if (/^\s*</.test(text)) throw new ChatError('engel', 'Kick sohbet yerine doğrulama sayfası gösterdi. Biraz bekleyip yeniden bağlan.');
        throw new ChatError('sunucu', 'Kick yarım yamalak bir yanıt verdi.');
      }
    } catch (e) {
      if (e instanceof ChatError) throw e;
      throw new ChatError('ag', ctl.signal.aborted ? 'Kick yanıt vermedi.' : 'Kick\'e ulaşılamıyor, internet bağlantını kontrol et.');
    } finally {
      clearTimeout(timer);
      run.ctl.signal.removeEventListener('abort', abort);
    }
  }

  /** Yeni mesajları zaman sırasıyla yayar; sayfadaki en yeni zamanı döndürür. */
  #deliver(run, raw) {
    const list = [];
    let newest = 0;
    for (const m of raw) {
      const t = Date.parse(m?.created_at);
      if (!Number.isFinite(t)) continue;
      newest = Math.max(newest, t);
      list.push({ m, t });
    }
    // Aynı saniyede sıra önemli (oyunu değiştirenin son mesajı geçerli): yeniden eskiye geldiyse çevir.
    if (list.length > 1 && list[0].t !== list.at(-1).t) this.#desc = list[0].t > list.at(-1).t;
    if (this.#desc) list.reverse();
    list.sort((a, b) => a.t - b.t);
    for (const { m, t } of list) {
      const userId = m.sender?.id ?? m.user_id;
      if (t < this.#floor || typeof m.content !== 'string' || userId === undefined || userId === null) continue;
      const id = String(m.id ?? `${userId}:${t}:${m.content}`);
      if (this.#seen.has(id)) continue;
      this.#seen.set(id, t);
      this.stats.mesaj++;
      const badges = m.sender?.identity?.badges;
      const color = m.sender?.identity?.color;
      this.#emit('message', {
        id, userId: String(userId), name: String(m.sender?.username ?? m.sender?.slug ?? 'isimsiz').slice(0, 50),
        color: /^#[0-9a-f]{6}$/i.test(color) ? color : RENKLER[Number(userId) % RENKLER.length] ?? RENKLER[0],
        text: m.content.slice(0, 500), t,
        badges: Array.isArray(badges) ? badges.map((b) => String(b?.type ?? '')).filter(Boolean) : [],
      });
      if (this.#run !== run) break;
    }
    return newest;
  }

  #prune() {
    if (this.#p - this.#pruned < 5000) return;
    this.#pruned = this.#p;
    for (const [id, t] of this.#seen) if (t < this.#p - 15_000) this.#seen.delete(id);
  }

  #okDetail() {
    if (this.#notice && this.#now() < this.#notice.until) return this.#notice.text;
    const lag = this.#lag();
    if (lag > 6000) return 'Sohbet geriden geliyor, yetişiyor.';
    return this.channel.live ? 'Sohbet okunuyor.' : 'Sohbet okunuyor (kanal bağlanırken yayında değildi).';
  }

  #lag() { return this.#frontier === null ? null : Math.max(0, Math.round(this.now() - this.#frontier)); }

  /** Aynı durumu tekrar tekrar yaymaz: değişince, gecikme 1 sn oynayınca ya da 10 sn'de bir. */
  #status(state, detail) {
    const t = this.#now();
    const lagMs = state === 'baglaniyor' ? null : this.#lag();
    const L = this.#last;
    if (L && L.state === state && L.detail === detail && Math.abs((L.lagMs ?? -1e9) - (lagMs ?? -1e9)) < 1000 && t - L.t < 10_000) return;
    this.#last = { state, detail, lagMs, t };
    this.#emit('status', { state, detail, lagMs });
  }

  /** Dinleyicinin hatası ağ hatası sanılmasın, okuma da durmasın. */
  #emit(name, data) {
    try { this.emit(name, data); } catch (e) { console.error(`[sohbet] ${name} dinleyicisi hata verdi:`, e); }
  }
}
