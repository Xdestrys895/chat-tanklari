import test from 'node:test';
import assert from 'node:assert/strict';
import { KickSource, ChatError, ClockOffset, parseSlug, parseCursor } from '../public/sohbet/kick.js';

/* ---------- sahte Kick: ölçülen davranışın aynısı, sanal saatle ---------- */
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0, 370);

function rng(seed) {
  let a = seed;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

class World {
  constructor({ skew = 0, rtt = 90, cursor = true, desc = false, rate = 0, seconds = 60, late = 0, seed = 7 } = {}) {
    Object.assign(this, { skew, rtt, cursor, desc, clock: T0, log: [], hook: null });
    const r = rng(seed);
    this.msgs = [];
    const n = Math.round(rate * seconds);
    for (let i = 0; i < n; i++) {
      const at = T0 + skew + 50 + r() * seconds * 1000; // sunucu saatinde gerçek an
      this.msgs.push({ at, lands: at + r() * late, id: `${Math.floor(r() * 1e12).toString(36)}-${i}`, user: 1 + Math.floor(r() * 500), text: `m${i}` });
    }
    this.msgs.sort((a, b) => a.at - b.at);
  }
  get server() { return this.clock + this.skew; }
  now = () => this.clock;
  res(status, body, headers = {}) {
    return {
      status, headers: new Headers({ date: new Date(Math.floor(this.server / 1000) * 1000).toUTCString(), ...headers }),
      text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
    };
  }
  fetch = async (url, opt) => {
    this.log.push({ url, at: this.clock, headers: opt.headers });
    this.clock += this.rtt / 2;
    const early = this.hook?.(url, this);
    if (early) { this.clock += this.rtt / 2; if (early instanceof Error) throw early; return early; }
    let out;
    if (!url.includes('/messages')) out = this.res(200, { id: 77, slug: 'deneme', user_id: 5, livestream: { is_live: true }, chatroom: { id: 9 }, user: { username: 'Deneme' } });
    else {
      const iso = new URL(url).searchParams.get('start_time');
      assert.match(iso, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}Z$/);
      const from = Date.parse(iso);
      const hit = this.msgs.filter((m) => m.at >= from && m.at < from + 4000 && m.lands <= this.server).slice(0, 25);
      const messages = hit.map((m) => ({
        id: m.id, user_id: m.user, content: m.text, type: 'message', created_at: new Date(Math.floor(m.at / 1000) * 1000).toISOString(),
        sender: { id: m.user, username: `u${m.user}`, slug: `u${m.user}`, identity: { color: '#75FD46', badges: [{ type: 'subscriber', text: 'Subscriber', count: 3 }] } },
      }));
      if (this.desc) messages.reverse();
      out = this.res(200, { data: { messages, cursor: this.cursor && hit.length === 25 ? String(Math.floor(hit[24].at * 1000)) : '' } });
    }
    this.clock += this.rtt / 2;
    return out;
  };
  /** Kaynağı sanal saatte ms kadar çalıştırır. */
  async run(ms, opt = {}) {
    const got = []; const status = [];
    const end = this.clock + ms;
    const src = new KickSource({
      slug: 'deneme', fetch: this.fetch, now: this.now, ...opt,
      sleep: async (d) => { this.clock += d; if (this.clock >= end) src.stop(); await null; },
    });
    src.on('message', (m) => got.push({ ...m, seenAt: this.server }));
    src.on('status', (s) => status.push({ ...s, at: this.clock }));
    await src.start();
    while (this.clock < end) await new Promise(setImmediate);
    src.stop();
    return { src, got, status };
  }
}
const ids = (list) => new Set(list.map((m) => m.id));

/** Son `tail` ms dışındaki bütün mesajlar tam bir kez gelmiş mi? */
function complete(w, got, tail = 4000) {
  const want = w.msgs.filter((m) => m.at < w.server - tail);
  const have = ids(got);
  assert.equal(have.size, got.length, 'aynı mesaj iki kez geldi');
  assert.deepEqual(want.filter((m) => !have.has(m.id)).map((m) => Math.round(m.at - T0 - w.skew)), [], 'mesaj kayboldu (başlangıca göre ms)');
  return want.length;
}
const maxPer10s = (w) => Math.max(...w.log.map((a) => w.log.filter((b) => b.at >= a.at && b.at < a.at + 10_000).length));

test('kısa ad: düz ad, @ad ve yapıştırılmış adres; bozuk olan Türkçe reddedilir', () => {
  for (const s of ['Eray', '@eray', 'https://kick.com/eray', 'kick.com/eray/', 'https://www.kick.com/ERAY?x=1#y', 'https://kick.com/popout/eray/chat', ' eray ']) assert.equal(parseSlug(s), 'eray', s);
  assert.equal(parseSlug('a_b-9'), 'a_b-9');
  for (const s of ['', null, undefined, 'a b', '../x', 'x'.repeat(51), 'https://kick.com/', 'https://kick.com.kotu.net/eray', 'https://twitch.tv/eray', 'çağrı', 'a/b']) {
    assert.throws(() => new KickSource({ slug: s }), (e) => e instanceof ChatError && /geçersiz/.test(e.message), String(s));
  }
});

test('imleç: mikrosaniye, milisaniye ve ISO', () => {
  assert.equal(parseCursor('1766512800123456'), 1766512800123);
  assert.equal(parseCursor(1766512800123), 1766512800123);
  assert.equal(parseCursor('2025-12-23T18:00:00.123456Z'), Date.UTC(2025, 11, 23, 18, 0, 0, 123));
  for (const c of ['', null, undefined, 'bozuk']) assert.equal(parseCursor(c), null);
});

test('kanal bilgisi, dürüst kimlik ve mesaj biçimi', async () => {
  const w = new World({ rate: 1, seconds: 5 });
  const { src, got, status } = await w.run(8000);
  assert.deepEqual(src.channel, { id: '77', slug: 'deneme', broadcasterId: '5', live: true });
  assert.equal(w.log[0].url, 'https://kick.com/api/v2/channels/deneme');
  assert.ok(w.log.every((r) => r.headers.accept === 'application/json'));
  const m = got[0];
  assert.deepEqual(Object.keys(m).sort(), ['badges', 'color', 'id', 'name', 'seenAt', 't', 'text', 'userId']);
  assert.equal(typeof m.userId, 'string');
  assert.deepEqual(m.badges, ['subscriber']);
  assert.equal(m.t % 1000, 0);
  assert.deepEqual(status.slice(0, 2).map((s) => s.state), ['baglaniyor', 'bagli']);
});

test('sessiz sohbet takılmaz: uzun boşluktan sonraki mesajlar gecikmeden gelir', async () => {
  const w = new World();
  for (const s of [40, 41, 75]) w.msgs.push({ at: T0 + s * 1000 + 400, lands: T0 + s * 1000 + 700, id: `g${s}`, user: s, text: '80' });
  const { got } = await w.run(85_000);
  assert.deepEqual(got.map((m) => m.id), ['g40', 'g41', 'g75']);
  for (const m of got) assert.ok(m.seenAt - m.t < 3500, `${m.seenAt - m.t} ms`);
  assert.ok(w.log.length <= 86, `${w.log.length} istek`);
});

for (const cursor of [true, false]) {
  for (const desc of [false, true]) {
    test(`yoğun sohbet (60/sn) kayıpsız: imleç ${cursor ? 'var' : 'yok'}, sıra ${desc ? 'yeniden eskiye' : 'eskiden yeniye'}`, async () => {
      const w = new World({ rate: 60, seconds: 40, late: 800, cursor, desc });
      const { got } = await w.run(40_000);
      const n = complete(w, got);
      assert.ok(n > 2000);
      for (let i = 1; i < got.length; i++) if (got[i].seenAt === got[i - 1].seenAt) assert.ok(got[i].t >= got[i - 1].t);
      assert.ok(maxPer10s(w) <= 50, `10 sn'de ${maxPer10s(w)} istek`);
      const real = new Map(w.msgs.map((m) => [m.id, m.at]));
      const lag = got.map((m) => m.seenAt - real.get(m.id)).sort((a, b) => a - b);
      if (cursor) assert.ok(lag.at(-1) < 3000, `en geç ${lag.at(-1)} ms`);
    });
  }
}

test('aynı saniyede oy değiştirenin son mesajı en son yayılır (iki sıralamada da)', async () => {
  for (const desc of [false, true]) {
    const w = new World({ desc });
    const base = Math.ceil(T0 / 1000) * 1000 + 3000;
    w.msgs = [0, 1100, 1300, 1700].map((d, i) => ({ at: base + d, lands: base + d, id: `s${i}`, user: 1, text: `${i}` }));
    const { got } = await w.run(9000);
    assert.deepEqual(got.map((m) => m.text), ['0', '1', '2', '3'], `desc=${desc}`);
  }
});

test('429: retry-after beklenir, sonra kaldığı yerden kayıpsız yetişir', async () => {
  const w = new World({ rate: 20, seconds: 60, late: 500 });
  let first = null;
  w.hook = (url, x) => {
    if (!url.includes('/messages')) return null;
    if (x.clock > T0 + 15_000 && x.clock < T0 + 27_000) { first ??= x.clock; return x.res(429, '', { 'retry-after': '9' }); }
    return null;
  };
  const { got, status } = await w.run(60_000);
  complete(w, got);
  const after = w.log.find((r) => r.at > first);
  assert.ok(after.at - first >= 9000);
  assert.ok(status.some((s) => s.state === 'koptu' && /yavaş gel/.test(s.detail)));
  assert.equal(status.at(-1).state, 'bagli');
  assert.ok(maxPer10s(w) <= 50);
});

test('ağ kopması ve 5xx: bekleme büyür, geri gelince kayıp yok', async () => {
  const w = new World({ rate: 5, seconds: 60 });
  w.hook = (url, x) => {
    if (!url.includes('/messages') || x.clock < T0 + 10_000 || x.clock > T0 + 28_000) return null;
    return x.clock < T0 + 18_000 ? new TypeError('fetch failed') : x.res(502, '<html>');
  };
  const { got, status } = await w.run(60_000);
  complete(w, got);
  const down = w.log.filter((r) => r.at > T0 + 10_000 && r.at < T0 + 28_000);
  assert.ok(down.length <= 7, `${down.length} istek`);
  assert.ok(status.some((s) => /internet/.test(s.detail)) && status.some((s) => /tökezliyor \(502\)/.test(s.detail)));
});

test('30 sn üstü geride kalınca güncele atlar ve bunu söyler', async () => {
  const w = new World({ rate: 5, seconds: 100 });
  w.hook = (url, x) => (url.includes('/messages') && x.clock > T0 + 10_000 && x.clock < T0 + 60_000 ? new TypeError('fetch failed') : null);
  const { src, got, status } = await w.run(100_000);
  assert.ok(status.some((s) => s.state === 'bagli' && /saniyesi kaçtı/.test(s.detail)));
  assert.ok(src.stats.atlananMs > 20_000);
  const have = ids(got);
  assert.ok(w.msgs.filter((m) => m.at > T0 + 75_000 && m.at < T0 + 95_000).every((m) => have.has(m.id)));
});

test('saat farkı ölçülür ve now() sunucu ekseninde kalır', async () => {
  for (const skew of [-95_300, 4_720, 3_600_000]) {
    const w = new World({ skew, rate: 2, seconds: 40 });
    const { src, got } = await w.run(40_000);
    assert.ok(Math.abs(src.now() - w.server) < 300, `sapma ${src.now() - w.server} ms`);
    complete(w, got);
  }
  const o = new ClockOffset();
  o.add(10_000, 10_500, 10_600);
  o.add(20_000, 15_500, 15_600); // yerel saat geri alınmış: eski örnek atılır
  assert.equal(o.samples.length, 1);
  assert.ok(Math.abs(o.value - 4950) < 1);
});

test('yerel saat ileri zıplayınca imleç gelecekte takılı kalmaz', async () => {
  const w = new World({ rate: 3, seconds: 90 });
  let done = false;
  w.hook = () => { if (!done && w.clock > T0 + 20_000) { done = true; w.clock += 3_600_000; w.skew -= 3_600_000; } return null; };
  const got = [];
  const src = new KickSource({ slug: 'deneme', fetch: w.fetch, now: w.now, sleep: async (d) => { w.clock += d; if (w.server > T0 + 60_000) src.stop(); await null; } });
  src.on('message', (m) => got.push(m));
  await src.start();
  while (w.server < T0 + 60_000) await new Promise(setImmediate);
  const have = ids(got);
  assert.ok(w.msgs.filter((m) => m.at > T0 + 35_000 && m.at < T0 + 55_000).every((m) => have.has(m.id)));
});

test('start() öncesi mesajlar gelmez, ilk saniyedekiler kaybolmaz', async () => {
  const w = new World();
  w.msgs = [-5000, -900, 200, 500].map((d) => ({ at: T0 + d, lands: T0 + d, id: `x${d}`, user: 1, text: 'T' }));
  const { got } = await w.run(6000);
  assert.ok(!ids(got).has('x-5000'));
  assert.ok(ids(got).has('x200') && ids(got).has('x500'));
});

test('404, 403, doğrulama sayfası, çevrimdışı: açık Türkçe hata; error olayı yok', async () => {
  const cases = [
    [(x) => x.res(404, '{}'), 'yok', /diye bir kanal yok/, 1],
    [(x) => x.res(403, '<html>'), 'engel', /izin vermedi/, 1],
    [(x) => x.res(200, '<!doctype html>'), 'engel', /doğrulama/, 1],
    [() => new TypeError('fetch failed'), 'ag', /internet/, 3],
    [(x) => x.res(429, '', { 'retry-after': '3' }), 'sinir', /yavaş gel/, 3],
  ];
  for (const [reply, code, re, tries] of cases) {
    const w = new World();
    w.hook = (_, x) => reply(x);
    const status = [];
    const src = new KickSource({ slug: 'yokboyle', fetch: w.fetch, now: w.now, sleep: async (d) => { w.clock += d; } });
    src.on('status', (s) => status.push(s));
    await assert.rejects(src.start(), (e) => e.code === code && re.test(e.message));
    assert.equal(status.at(-1).state, 'hata');
    assert.match(status.at(-1).detail, re);
    assert.equal(w.log.length, tries);
  }
});

test('gerçek zamanlayıcıyla stop(): bekleyen istek iptal olur, sonra tek olay yayılmaz', async () => {
  const w = new World({ rtt: 0 });
  let aborted = false; let events = 0;
  const src = new KickSource({
    slug: 'deneme', fetch: (u, o) => (u.includes('/messages')
      ? new Promise((_, no) => { o.signal.addEventListener('abort', () => { aborted = true; no(new Error('abort')); }); }) : w.fetch(u, o)),
  });
  await src.start();
  await new Promise((r) => { setTimeout(r, 20); });
  src.on('status', () => events++); src.on('message', () => events++);
  src.stop();
  await new Promise((r) => { setTimeout(r, 20); });
  assert.ok(aborted);
  assert.equal(events, 0);
});

test('bağlantı yeniden denenirken stop(): yeni istek ve olay yok, start() reddedilir', async () => {
  let calls = 0; let events = 0;
  const src = new KickSource({ slug: 'deneme', fetch: async () => { calls++; throw new TypeError('fetch failed'); } });
  const p = src.start();
  await new Promise((r) => { setTimeout(r, 20); });
  src.on('status', () => events++); src.on('message', () => events++);
  src.stop();
  await assert.rejects(p, /iptal/);
  assert.equal(calls, 1);
  assert.equal(events, 0);
});
