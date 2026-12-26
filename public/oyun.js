import { sohbetAc } from './sohbet/bagla.js';
import { TURLER, SILAHLAR, EN_COK_TANK, DRIFT, MOTOR } from './ayar.js';
import { ses, sesAc, sesKapat, motorSes, sesIzin, sesKapaliMi, driftSarki, driftDur, driftHazirla, sesAyar, sesDene } from './ses.js';
import { sahneKur } from './sahne3d.js';
import { yayinciGeo } from './tank3d.js';
const $ = (x) => document.getElementById(x); const S3 = sahneKur($('saha'), localStorage.kalite ?? 'orta');
const TAU = Math.PI * 2; const rst = (a, b) => a + Math.random() * (b - a); const kis = (x, a, b) => Math.max(a, Math.min(b, x));
const uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* ---------- durum ---------- */
const kisiler = new Map(); // bu oyunda yazan herkes
let D; let asama = 'giris'; const tus = new Set(); const fare = { x: 0, y: 0 }; const G = 2000; const Y = 1300; let w = 0; let h = 0;
function yeni() {
  for (const k of kisiler.values()) Object.assign(k, { sv: 1, xp: 0, hasar: 0, sahada: false, donus: rst(0, 4), dev: false });
  D = { v: 0, gaz: 0, t: 0, x: 0, y: 0, a: 0, na: 0, can: 100, enCan: 100, xp: 0, sv: 1, oldu: 0, silah: { top: 1 }, bekle: {}, tanklar: [], mermi: [], dusman: [], mayin: [], havan: [], dMayin: [], bomba: [], ucak: null, motor: null, surucu: null, kalkanN: 0, kalkanT: 0, kalkanParla: 0, efekt: [], iz: [], xpT: [], yazi: [], don: 0, sars: 0, devT: 75, botT: 1, titre: 0, bekleyenSv: 0 };
}
const xpGerek = () => Math.floor(3 + D.sv * 2.2 + D.sv ** 1.45);
const zorluk = () => 1 + D.t / 170 + (D.t / 330) ** 2;
const acik = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)); const don = (a, hedef, enCok) => a + kis(acik(hedef, a), -enCok, enCok);
const nerede = (o) => [o.x - D.x, o.y - D.y];
// Ağırlık: gövde dönüşü (rad/sn), ivme (px/sn²), kule dönüşü (rad/sn)
const AGIR = { 1: [2.6, 190, 3.4], 2: [1.7, 105, 2.3], 3: [1.5, 85, 1.7], 4: [1.5, 80, 1.9], 5: [0.95, 45, 1.25], 6: [2.1, 130, 3], 7: [1.1, 60, 1.1], 8: [2.3, 150, 3], 9: [2.2, 150, 3], 10: [1.35, 125, 2] };
const TUR_SAYI = Object.keys(TURLER).length;
const kademe = (sv) => (sv >= 7 ? 2 : sv >= 4 ? 1 : 0);

/* ---------- izleyiciler ---------- */
export function mesaj({ id, ad, tur }) {
  const sade = ad.toLowerCase().replace(/[\s_-]/g, ''); if (DRIFT.kim.includes(sade)) { arabaCagir(ad); return; } if (MOTOR.kim.includes(sade)) { motorCagir(ad); return; }
  let k = kisiler.get(id);
  if (!k) { k = { id, ad, tur: tur ?? 1 + Math.floor(Math.random() * TUR_SAYI), sv: 1, xp: 0, hasar: 0, sahada: false, donus: 0, sonXp: -99, dev: false }; kisiler.set(id, k); }
  k.ad = ad; if (tur) k.tur = tur;
  if (!D || asama === 'son') return;
  k.donus = Math.min(k.donus, 1.5); // yazan sırada öne geçer
  if (D.t - k.sonXp > 4 || k.sonXp > D.t) { k.sonXp = D.t; kisiXp(k, 2); }
}
/** Drift arabası: ateş etmez, çarpmaz. Dalar, yayıncının çevresinde kayarak döner, çıkar. */
const DRIFT_TOPLAM = DRIFT.sure + DRIFT.giris * 2;
function arabaCagir(ad) { if (!D?.silah.drift || D.menu || asama === 'son' || D.araba || D.t < (D.arabaT ?? 0)) return; if (asama !== 'oyun') { D.arabaOto = D.t; return; } /* oyun donukken yazıldıysa devam edince gelir */ D.arabaT = D.t + DRIFT_TOPLAM + DRIFT.ara; D.arabaOto = D.t + DRIFT.her[D.silah.drift - 1]; const b = arabaGiris(); D.araba = { ad, t: 0, s: Math.random() < 0.5 ? 1 : -1, x: D.x + Math.cos(b) * 760, y: D.y + Math.sin(b) * 760, yon: b + Math.PI, bak: b + Math.PI, hiz: 480, kay: 0 }; driftSarki(DRIFT.sarkiBas, DRIFT_TOPLAM); }
/** Tankların en kalabalık olduğu taraftan girer. */
function arabaGiris() { let x = 0; let y = 0; for (const o of D.tanklar) { const u = uz(o, D) || 1; if (u < 620) { x += (o.x - D.x) / u; y += (o.y - D.y) / u; } } return Math.hypot(x, y) > 0.3 ? Math.atan2(y, x) + rst(-0.3, 0.3) : rst(0, TAU); }
/** En uygun av: yakın ve fazla kırmadan yetişilebilen. Dönüş çemberinin içinde kalan tankın peşinde dönüp durmaz. */
function arabaAv(A) { let en = null; let ep = 1e9; for (const o of D.tanklar) { if (o.can <= 0 || Math.abs(o.x - D.x) > 460 || Math.abs(o.y - D.y) > 260) continue; const u = uz(o, A); const f = Math.abs(acik(Math.atan2(o.y - A.y, o.x - A.x), A.yon)); if (u < 150 && f > 1.1) continue; const p = u + f * 130; if (p < ep) { ep = p; en = o; } } return en; }
function arabaAdim(dt) {
  if (D.silah.drift && D.t > (D.arabaOto ?? 0)) arabaCagir(DRIFT.ad);
  const A = D.araba; if (!A) return;
  A.t += dt; if (A.t >= DRIFT_TOPLAM) { D.araba = null; return; }
  const cikis = A.t > DRIFT.giris + DRIFT.sure; const m = uz(A, D) || 1; const disari = Math.atan2(A.y - D.y, A.x - D.x); const av = cikis ? null : arabaAv(A);
  // Çıkışta dışarı, av varsa ona, yoksa yayıncının çevresinde çembere kırar
  const hedef = cikis ? disari : av ? Math.atan2(av.y - A.y, av.x - A.x) : disari + A.s * (Math.PI / 2 + kis((m - 215) / 90, -1, 1.35));
  const f = acik(hedef, A.yon); const don_ = kis(f * 5, -DRIFT.donus, DRIFT.donus); A.yon += don_ * dt;
  const iv = cikis ? 640 : A.t < DRIFT.giris * 0.7 ? 480 : DRIFT.hiz; A.hiz += kis(iv - A.hiz, -420 * dt, 420 * dt); A.x += Math.cos(A.yon) * A.hiz * dt; A.y += Math.sin(A.yon) * A.hiz * dt;
  // Yayıncının içinden geçmez, yanından sıyrılır
  const m2 = uz(A, D) || 1; if (m2 < 92) { A.x = D.x + (A.x - D.x) / m2 * 92; A.y = D.y + (A.y - D.y) / m2 * 92; }
  // Kuyruk savrulması: ne kadar kırıyorsa o kadar yan gider
  if (Math.abs(don_) > 0.5) A.s = Math.sign(don_); const guc_ = cikis ? 0.15 : 0.45 + Math.abs(don_) / DRIFT.donus * 0.6; A.kay += (A.s * guc_ - A.kay) * Math.min(1, dt * 6); A.bak = A.yon + A.kay;
  if (!A.ses && A.t > DRIFT.giris * 0.6) { A.ses = true; ses('drift', 700); }
  // Üstünden geçtiği tankı patlatır
  for (const o of [...D.tanklar]) if (o.can > 0 && uz(o, A) < o.r + 40) { yazi(o.x, o.y - 40, 'EZDİ!', '#d79bff'); vur(o, o.can + 1); }
  // Kaymaya başlayınca XP çarpanı açılır
  if (!A.bonus && A.t >= DRIFT.giris) { A.bonus = true; D.bonusT = D.t + DRIFT.bonusSn[D.silah.drift - 1]; duyur(`${DRIFT.bonus}x XP!`); }
}
function kisiXp(k, n) {
  k.xp += n; if (k.sv >= 10 || k.xp < k.sv * 5) return;
  k.xp = 0; k.sv++; const t = D.tanklar.find((x) => x.k === k); if (!t) return;
  const oran = t.can / t.enCan; guc(t); t.can = t.enCan * Math.min(1, oran + 0.3); yazi(t.x, t.y - 50, `Seviye ${k.sv}!`, '#ffd35c');
}
function guc(t) { const T = TURLER[t.tur]; const sv = t.k.sv; const b = t.dev ? 9 : 1; t.enCan = T.can * (1 + (sv - 1) * 0.28) * zorluk() * b; t.boy = T.boy * (1 + (sv - 1) * 0.045) * (t.dev ? 2.1 : 1); t.r = 23 * t.boy; t.hasar = T.hasar * (1 + (sv - 1) * 0.12) * (0.25 + zorluk() * 0.25) * (t.dev ? 1.4 : 1); }
function cikar(k, dev = false) {
  const a = rst(0, TAU); const m = Math.hypot(G, Y) / 2 + 70; const t = { k, tur: k.tur, dev, x: D.x + Math.cos(a) * m, y: D.y + Math.sin(a) * m, a: a + Math.PI, na: 0, v: 0, ates: rst(0.5, 2), yon: Math.random() < 0.5 ? 1 : -1, vur: 0, kes: 0, carp: 0, alev: 0, gor: 1, mayinT: rst(1, 3) };
  guc(t); t.can = t.enCan; t.na = t.a; k.sahada = true; D.tanklar.push(t); return t;
}
function dogur(dt) {
  const sinir = Math.min(EN_COK_TANK, 6 + D.t / 7);
  const sira = [...kisiler.values()].filter((k) => !k.sahada && (k.donus -= dt) <= 0).sort((a, b) => a.donus - b.donus);
  for (const k of sira) { if (D.tanklar.length >= sinir) break; cikar(k); }
  if ((D.botT -= dt) <= 0) { D.botT = Math.max(0.5, 2 - D.t / 200); if (D.tanklar.length < Math.min(sinir, 5 + D.t / 14)) cikar({ bot: true, ad: '', tur: 1 + Math.floor(Math.random() * Math.min(TUR_SAYI, 3 + D.t / 30)), sv: 1 + Math.floor(D.t / 100), xp: 0, hasar: 0 }); }
  if ((D.devT -= dt) <= 0) {
    const aday = [...kisiler.values()].filter((k) => !k.sahada).sort((a, b) => b.hasar - a.hasar || b.sv - a.sv)[0];
    if (aday || !kisiler.size) { D.devT = 75; const t = cikar(aday ?? { bot: true, ad: 'Paslı', tur: 5, sv: 3, xp: 0, hasar: 0 }, true); duyur(`DEV ${t.k.ad} geliyor!`); ses('dev'); } else D.devT = 2;
  }
}

/* ---------- savaş ---------- */
function yazi(x, y, m, renk = '#fff') { if (D.yazi.length < 60) D.yazi.push({ x, y, m, renk, t: 0 }); }
function patla(x, y, boy = 1, renk) { D.efekt.push({ x, y, boy, renk, t: 0 }); }
/** Dozerin bıçağı önden gelen mermiyi sektirir. */
const bicak = (t, a) => TURLER[t.tur].carpar && Math.cos(a + Math.PI - t.a) > 0.6;
function vur(t, h) { if (t.can <= 0) return; t.can -= h; if (TURLER[t.tur].gizli) t.gor = 1.6; t.vur = 0.1; if (t.can <= 0) olduTank(t); }
function alan(x, y, r, h) { patla(x, y, r / 55); ses('patla', x - D.x, y - D.y, 0.7); for (const t of [...D.tanklar]) if (uz(t, { x, y }) < r + t.r) vur(t, h); }
function olduTank(t) {
  D.tanklar.splice(D.tanklar.indexOf(t), 1); D.oldu++; t.oldu = D; patla(t.x, t.y, t.boy); ses('patla', ...nerede(t), t.dev ? 1.4 : 0.8); D.sars = Math.min(16, D.sars + 900 / (150 + uz(t, D)) * t.boy);
  const n = t.dev ? 14 : 1; for (let i = 0; i < n; i++) D.xpT.push({ x: t.x + rst(-30, 30) * (t.dev ? 3 : 0.4), y: t.y + rst(-30, 30) * (t.dev ? 3 : 0.4), n: 1 + Math.floor(t.k.sv / 3) });
  D.iz.push({ x: t.x, y: t.y, leke: true, t: 0 });
  if (!t.k.bot) { t.k.sahada = false; t.k.donus = 5; if (t.dev) duyur(`DEV ${t.k.ad} patladı!`); }
}
function yaralan(h, k, pa = 0) { if (D.t < D.kalkanT) return; if (D.kalkanN > 0) { D.kalkanN--; D.kalkanT = D.t + 0.5; D.kalkanParla = 1; ses('kalkan'); return; } D.can -= h; D.sars = Math.min(14, D.sars + h * 0.6); D.titre = 0.15; ses('yara'); D.efekt.push({ isabet: true, x: D.x - Math.cos(pa) * 22, y: D.y - Math.sin(pa) * 22, a: pa, t: 0 }); if (!k.bot) { k.hasar += h; kisiXp(k, 3); yazi(D.x + rst(-30, 30), D.y - 55, `${k.ad} -${Math.round(h)}`, '#ff8d84'); } if (D.can <= 0) bitir(k); }
const yakin = (p, m = 1e9, haric = null) => { let e = null; for (const t of D.tanklar) { const u = uz(p, t); if (u < m && !haric?.has(t)) { m = u; e = t; } } return e; };
function at(a, h, ek = {}) { D.mermi.push({ x: D.x + Math.cos(a) * 34, y: D.y + Math.sin(a) * 34, a, hiz: 1150, h, om: 0.72, r: 7, del: 0, gor: 'bulletBlue2', boy: 0.75, ...ek }); }
function silahlar(dt) {
  const s = D.silah; const b = D.bekle; const hazir = (ad, sure) => { b[ad] = (b[ad] ?? 0) - dt; if (b[ad] > 0) return false; b[ad] = sure; return true; };
  if (hazir('top', [0.8, 0.62, 0.62, 0.55, 0.46][s.top - 1])) { const n = [1, 1, 2, 2, 3][s.top - 1]; for (let i = 0; i < n; i++) at(D.na + (i - (n - 1) / 2) * 0.09, [32, 36, 36, 48, 55][s.top - 1], { del: s.top === 5 ? 2 : 0 }); ses('top', 0, 0, 0.9); D.tep = 0.36; D.v -= Math.cos(acik(D.na, D.a)) * 32; D.sars = Math.min(12, D.sars + 5); }
  if (s.sacma && hazir('sacma', [1.5, 1.4, 1, 1, 0.8][s.sacma - 1])) { const n = [6, 9, 9, 10, 15][s.sacma - 1]; ses('sacma'); D.efekt.push({ namlu: true, x: D.x, y: D.y, a: D.na, t: 0 }); for (let i = 0; i < n; i++) at(D.na + rst(-0.42, 0.42), [6, 6, 7, 11, 12][s.sacma - 1], { om: 0.42, hiz: rst(560, 760), boy: 0.5, gor: 'bulletSand1' }); }
  if (s.roket && D.tanklar.length && hazir('roket', 2)) { ses('roket'); for (let i = 0; i < [1, 2, 2, 3, 5][s.roket - 1]; i++) at(D.na + rst(-1.5, 1.5), 24 + s.roket * 4, { hiz: 400, om: 3, roket: s.roket >= 3 ? 105 : 70, gor: 'bulletRed3', boy: 0.8 }); }
  if (s.mayin && hazir('mayin', [2.2, 1.6, 1.6, 1.1, 1.1][s.mayin - 1])) for (let i = 0; i < (s.mayin === 5 ? 2 : 1); i++) ses('mayin'), D.mayin.push({ x: D.x - Math.cos(D.a) * 40 + i * rst(-60, 60), y: D.y - Math.sin(D.a) * 40 + i * rst(-60, 60), t: 0 });
  if (s.simsek && hazir('simsek', 1.3)) { const g = new Set(); let p = D; for (let i = 0; i < [1, 2, 3, 5, 8][s.simsek - 1]; i++) { const t = yakin(p, i ? 230 : 430, g); if (!t) break; if (!i) ses('simsek', ...nerede(t)); g.add(t); D.efekt.push({ simsek: [p.x, p.y, t.x, t.y], t: 0 }); p = { x: t.x, y: t.y }; } for (const t of g) vur(t, 16 + s.simsek * 5); }
  if (s.drone && hazir('drone', [0.5, 0.5, 0.46, 0.46, 0.34][s.drone - 1])) for (const d of droneler()) if (d.e) { D.mermi.push({ x: d.x, y: d.y, a: d.a + rst(-0.04, 0.04), hiz: 950, h: [8, 8, 13, 14, 18][s.drone - 1], om: 0.55, r: 9, del: 0, gor: 'bulletBlue2', boy: 0.5 }); ses('mg', 260, 0); }
  if (s.lazer && D.tanklar.length && hazir('lazer', [3, 2.4, 2.4, 1.7, 1.2][s.lazer - 1])) { const g = [1, 1, 1.6, 1.6, 2.4][s.lazer - 1]; const c = Math.cos(D.na); const n = Math.sin(D.na); D.efekt.push({ lazer: [D.x + c * 40, D.y + n * 40, D.x + c * 860, D.y + n * 860, g], t: 0 }); ses('lazer'); for (const o of [...D.tanklar]) { const dx = o.x - D.x; const dy = o.y - D.y; const u = dx * c + dy * n; if (u > 0 && u < 860 && Math.abs(dy * c - dx * n) < o.r + 9 * g) { D.efekt.push({ isabet: true, x: o.x, y: o.y, a: D.na, t: 0 }); vur(o, [38, 46, 66, 84, 150][s.lazer - 1] * (0.7 + zorluk() * 0.3)); } } }
  if (s.kalkan) { const cok = [1, 1, 2, 2, 3][s.kalkan - 1]; if (D.kalkanN < cok) { if (hazir('kalkan', [11, 8, 8, 6, 5][s.kalkan - 1])) { D.kalkanN++; D.kalkanParla = 0.5; } } else b.kalkan = [11, 8, 8, 6, 5][s.kalkan - 1]; } D.kalkanParla *= Math.exp(-dt * 5);
  if (s.hava && D.tanklar.length && hazir('hava', [13, 12, 9, 8, 5.5][s.hava - 1])) { const y = yogunluk(200); if (!y) b.hava = 1; else { const a = rst(0, TAU); const n = [4, 6, 6, 7, 12][s.hava - 1]; D.ucak = { x: y.x - Math.cos(a) * 1500, y: y.y - Math.sin(a) * 1500, a, t: 0 }; ses('jet'); for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * 62; D.bomba.push({ x: y.x + Math.cos(a) * q + rst(-14, 14), y: y.y + Math.sin(a) * q + rst(-14, 14), a, om: 0.65, t: -(1500 + q) / 1350 + 0.4, r: s.hava >= 4 ? 105 : 80, h: [40, 44, 52, 70, 85][s.hava - 1] * (0.6 + zorluk() * 0.4) }); } } }
  if (D.ucak) { const J = D.ucak; J.t += dt; J.x += Math.cos(J.a) * 1350 * dt; J.y += Math.sin(J.a) * 1350 * dt; if (J.t > 2.6) D.ucak = null; }
  for (const x of D.bomba) { x.t += dt; if (x.t >= x.om) alan(x.x, x.y, x.r, x.h); } D.bomba = D.bomba.filter((x) => x.t < x.om);
}
const droneler = () => { const v = D.silah.drone ?? 0; const n = [0, 1, 2, 2, 3, 4][v]; return Array.from({ length: n }, (_, i) => { const a = D.don * 0.28 + i * TAU / n; const x = D.x + Math.cos(a) * 82; const y = D.y + Math.sin(a) * 82; const e = yakin({ x, y }, 470); return { i, x, y, e, a: e ? Math.atan2(e.y - y, e.x - x) : a + Math.PI / 2 }; }); };
/** Ekrandaki tankların en sık durduğu nokta. */
function yogunluk(r) { let en = null; let ep = 0; for (const o of D.tanklar) { if (o.can <= 0 || Math.abs(o.x - D.x) > 470 || Math.abs(o.y - D.y) > 270) continue; let p = 0; let x = 0; let y = 0; for (const q of D.tanklar) if (uz(o, q) < r) { const w = q.dev ? 4 : 1; p += w; x += q.x * w; y += q.y * w; } if (p > ep) { ep = p; en = { x: x / p, y: y / p, n: p }; } } return en; }
/* ---------- motorlu baskın ---------- */
function motorCagir(ad) { if (!D?.silah.motor || D.menu || asama === 'son' || D.motor || D.t < (D.motorT ?? 0)) return; if (asama !== 'oyun') { D.motorOto = D.t; return; } const y = yogunluk(190); if (!y) return; D.motorT = D.t + 5 + MOTOR.ara; D.motorOto = D.t + MOTOR.her[D.silah.motor - 1]; const b = Math.atan2(D.y - y.y, D.x - y.x) + rst(-0.7, 0.7); D.motor = { ad, t: 0, x: D.x + Math.cos(b) * 760, y: D.y + Math.sin(b) * 760, yon: b + Math.PI, yat: 0, teker: 0.35, hedef: y, surucu: null }; ses('motosiklet'); }
function motorAdim(dt) {
  if (D.silah.motor && D.t > (D.motorOto ?? 0)) motorCagir(MOTOR.ad);
  const R = D.surucu; if (R) { R.t += dt; const ac = R.t > 0.75; R.vz -= (ac ? 0 : 26) * dt; if (ac) { R.vz = -2.1; R.x += R.rx * 30 * dt; R.y += R.ry * 30 * dt; } else { R.x += R.rx * 150 * dt; R.y += R.ry * 150 * dt; } R.z += R.vz * dt; if (R.z < 0.8 || R.t > 6) D.surucu = null; }
  const M = D.motor; if (!M) return; M.t += dt;
  if (M.t < 5 && uz(M, M.hedef) > 150) M.hedef = yogunluk(190) ?? M.hedef;
  // Yayıncının üstünden değil yanından geçer
  let yon = Math.atan2(M.hedef.y - M.y, M.hedef.x - M.x); const m = uz(M, D); if (m < 190 && uz(M, M.hedef) > m) { const f = acik(Math.atan2(D.y - M.y, D.x - M.x), yon); if (Math.abs(f) < 0.8) yon -= (f >= 0 ? 1 : -1) * (0.9 - Math.abs(f)); }
  const f = kis(acik(yon, M.yon) * 6, -4.4, 4.4); M.yon += f * dt; M.yat += (f * 0.13 - M.yat) * Math.min(1, dt * 8); M.teker += ((uz(M, M.hedef) < 210 ? 0.5 : 0) - M.teker) * Math.min(1, dt * 4); M.x += Math.cos(M.yon) * MOTOR.hiz * dt; M.y += Math.sin(M.yon) * MOTOR.hiz * dt;
  const u = uz(M, M.hedef);
  if (!M.surucu && (u < 125 || M.t > 6)) { M.surucu = true; const y2 = M.yon + (Math.random() < 0.5 ? 2.2 : -2.2); D.surucu = { ad: M.ad, x: M.x, y: M.y, z: 2, vz: 15, rx: Math.cos(y2), ry: Math.sin(y2), a: M.yon, t: 0 }; }
  if (u < 26 || M.t > 6.6) {
    const v = D.silah.motor - 1; const r = MOTOR.yaricap[v]; const { x, y } = M; D.motor = null; patla(x, y, r / 34); D.iz.push({ x, y, leke: true, t: 0 }); ses('patla', x - D.x, y - D.y, 1.6); D.sars = 16;
    for (let i = 0; i < 7; i++) { const a = i * TAU / 7; patla(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, 1.9); }
    let n = 0; for (const o of [...D.tanklar]) if (o.can > 0 && uz(o, { x, y }) < r + o.r * 0.6) { const c = D.tanklar.length; vur(o, MOTOR.hasar[v] * zorluk()); if (D.tanklar.length < c) n++; } if (n > 1) duyur(`${n} tank birden!`);
  }
}

/** Türe özel davranış. true dönerse sıradan atış yapılmaz. */
function ozel(t, T, m, hedef, dt) {
  t.carp -= dt; if (T.gizli) t.gor = Math.max(0, t.gor - dt * 1.1);
  if (T.mayinci && m < 620 && (t.mayinT -= dt) <= 0) { t.mayinT = T.mayinci * (t.dev ? 0.35 : kademe(t.k.sv) === 2 ? 0.7 : 1); D.dMayin.push({ x: t.x - Math.cos(t.a) * t.r * 1.5, y: t.y - Math.sin(t.a) * t.r * 1.5, t: 0, h: t.hasar * 2.2, k: t.k }); ses('mayin', ...nerede(t)); }
  if (T.carpar) { if (m < 34 + t.r && t.carp <= 0 && Math.abs(acik(hedef, t.a)) < 0.7) { t.carp = T.atis; const c = Math.cos(t.a); const s = Math.sin(t.a); D.x += c * 46; D.y += s * 46; D.v *= 0.2; t.v = -70; ses('isabet', 0, 0, 1); yaralan(t.hasar, t.k, t.a); } return true; }
  if (T.alev) {
    const mz = T.menzil * (t.dev ? 1.8 : 1) * (1 + kademe(t.k.sv) * 0.12);
    if (t.alev > 0) { t.alev -= dt; if ((t.alevT = (t.alevT ?? 0) - dt) <= 0) { t.alevT = 0.35; ses('alev', ...nerede(t)); if (m < mz + 26 && Math.abs(acik(hedef, t.na)) < 0.34) yaralan(t.hasar, t.k, t.na); } if (t.alev <= 0) t.ates = T.atis; } else if ((t.ates -= dt) <= 0 && m < mz && Math.abs(acik(hedef, t.na)) < 0.25) t.alev = T.alev;
    t.alevU = mz; return true;
  }
  return false;
}
export function adim(dt) {
  D.t += dt; D.don += dt * 3.2; D.sars *= Math.exp(-dt * 6); D.titre -= dt;
  let dx = (tus.has('KeyD') || tus.has('ArrowRight')) - (tus.has('KeyA') || tus.has('ArrowLeft')); let dy = (tus.has('KeyS') || tus.has('ArrowDown')) - (tus.has('KeyW') || tus.has('ArrowUp'));
  if (D.oto) { const e = yakin(D); let kx = Math.cos(D.t / 3) * 0.6; let ky = Math.sin(D.t / 3) * 0.6; for (const t of D.tanklar) { const u = uz(t, D) + 1; if (u < 330) { kx += (D.x - t.x) / u * 90 / u; ky += (D.y - t.y) / u * 90 / u; } } dx = kx; dy = ky; if (e) D.na = don(D.na, Math.atan2(e.y - D.y, e.x - D.x), 4 * dt); } else { const z = S3.zemin(fare.x, fare.y); D.na = don(D.na, Math.atan2(z.y - D.y, z.x - D.x), 4 * dt); }
  // Sürüş: palet yalnız gövde yönünde iter. Ters yöne basınca geri vites, geniş açıda yavaşlayarak döner.
  const u = Math.hypot(dx, dy); const enV = 205 * (1 + 0.12 * (D.silah.hiz ?? 0)); let istV = 0;
  if (u > 0.05) { const y = Math.atan2(dy, dx); const f = Math.abs(acik(y, D.a)); const geri = f > 2.25; D.a = don(D.a, geri ? y + Math.PI : y, (3 - Math.abs(D.v) / enV * 0.7) * dt); istV = geri ? -enV * 0.6 : enV * Math.max(0.12, Math.cos(Math.min(1.45, f))); }
  const iv = (Math.abs(istV) < Math.abs(D.v) || istV * D.v < 0 ? 520 : 330) * dt; D.v += kis(istV - D.v, -iv, iv); D.gaz = istV ? 1 : 0; D.x += Math.cos(D.a) * D.v * dt; D.y += Math.sin(D.a) * D.v * dt;
  D.can = Math.min(D.enCan, D.can + (D.silah.tamir ?? 0) * dt);
  silahlar(dt); dogur(dt); arabaAdim(dt); motorAdim(dt);
  for (const t of [...D.tanklar]) {
    if (t.can <= 0) continue; const T = TURLER[t.tur]; const m = uz(t, D); const hedef = Math.atan2(D.y - t.y, D.x - t.x); const [gd, gi, kd2] = AGIR[t.tur]; t.na = don(t.na, hedef, kd2 * (t.dev ? 0.7 : 1) * dt); t.vur -= dt; t.kes -= dt;
    if (m > Math.hypot(G, Y) * 0.95) { const a = rst(0, TAU); const w = Math.hypot(G, Y) / 2 + 60; t.x = D.x + Math.cos(a) * w; t.y = D.y + Math.sin(a) * w; continue; }
    const istek = T.carpar ? hedef : m > T.menzil * 0.75 ? hedef : m < T.menzil * 0.4 && (t.tur === 3 || T.havan) ? hedef + Math.PI : hedef + t.yon * 1.35;
    const fk = Math.abs(acik(istek, t.a)); t.a = don(t.a, istek, gd * dt); const hucum = T.carpar && t.carp <= 0 && m < 380 && fk < 0.6 ? T.hucum : 1; const eV = T.hiz * 1.12 * hucum * (t.dev ? 0.75 : 1) * (1 + (t.k.sv - 1) * 0.03); const iV = t.carp > T.atis - 0.8 && T.carpar ? -eV * 0.55 : t.ates < 0.35 && m < T.menzil && !T.carpar && !T.alev ? eV * 0.25 : eV * Math.max(0.1, Math.cos(Math.min(1.47, fk))); t.v += kis(iV - t.v, -gi * 1.8 * dt, gi * (hucum > 1 ? 2.2 : 1) * dt); t.x += Math.cos(t.a) * t.v * dt; t.y += Math.sin(t.a) * t.v * dt;
    for (const o of D.tanklar) if (o !== t) { const q = uz(o, t) || 1; const f = o.r + t.r - q; if (f > 0) { t.x += (t.x - o.x) / q * f * 0.3; t.y += (t.y - o.y) / q * f * 0.3; } }
    const f = 26 + t.r - m; if (f > 0 && m) { t.x += (t.x - D.x) / m * f; t.y += (t.y - D.y) / m * f; }

    if (ozel(t, T, m, hedef, dt)) { if (asama === 'son') return; continue; }
    if ((t.ates -= dt) <= 0 && m < T.menzil * 1.1 && Math.abs(acik(hedef, t.na)) < 0.09) {
      const kd = kademe(t.k.sv); t.tep = 0.36; t.v -= Math.cos(acik(t.na, t.a)) * 26; ses(T.guduml ? 'roket' : (t.tur === 1 || T.mayinci) && !t.dev ? 'mg' : 'top', ...nerede(t), t.dev ? 1.3 : [0, 0.4, 0.62, 0.72, 1, 0.95, 0.4, 1.05, 0.35, 0.62, 0.7][t.tur]); if (T.gizli) t.gor = 1.8; t.ates = T.atis * rst(0.85, 1.2) * (t.dev ? 0.6 : 1); const n = t.dev ? 5 : kd === 2 ? 2 : 1;
      if (T.havan) { for (let i = 0; i < n; i++) D.havan.push({ x0: t.x, y0: t.y, x: D.x + Math.cos(D.a) * D.v * 0.8 + rst(-1, 1) * (30 + i * 60), y: D.y + Math.sin(D.a) * D.v * 0.8 + rst(-1, 1) * (30 + i * 60), t: 0, om: T.havan + i * 0.18, r: t.dev ? 105 : 78, h: t.hasar / (n > 1 ? 1.4 : 1), k: t.k }); continue; }
      for (let i = 0; i < n; i++) { const a = t.na + (i - (n - 1) / 2) * (t.dev ? 0.25 : 0.14) + rst(-0.05, 0.05); D.dusman.push({ x: t.x + Math.cos(a) * t.r * 1.9, y: t.y + Math.sin(a) * t.r * 1.9, a, hiz: T.mermi * 1.15, h: t.hasar / (n > 1 ? 1.5 : 1), om: T.menzil * 1.4 / T.mermi, k: t.k, gud: T.guduml, gor: T.kursun, boy: t.dev ? 1.1 : 0.75 }); }
    }
  }
  for (const p of D.mermi) {
    p.om -= dt; if (p.roket) { const e = yakin(p, 700); if (e) { const w = Math.atan2(e.y - p.y, e.x - p.x) - p.a; p.a += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 7); } }
    p.x += Math.cos(p.a) * p.hiz * dt; p.y += Math.sin(p.a) * p.hiz * dt;
    for (const t of D.tanklar) if (t.can > 0 && !p.vurdu?.has(t) && uz(p, t) < t.r + p.r) { if (p.roket) { p.om = 0; alan(p.x, p.y, p.roket, p.h); } else { D.efekt.push({ isabet: true, x: p.x, y: p.y, a: p.a, t: 0 }); ses('isabet', ...nerede(p)); vur(t, bicak(t, p.a) ? p.h * 0.3 : p.h); (p.vurdu ??= new Set()).add(t); if (p.del-- <= 0) p.om = 0; } break; }
  }
  D.mermi = D.mermi.filter((p) => { if (p.om <= 0 && !p.vurdu && !p.roket && p.boy > 0.6) { D.efekt.push({ isabet: true, toprak: true, x: p.x, y: p.y, a: p.a, t: 0 }); ses('toprak', ...nerede(p)); } return p.om > 0; });
  for (const p of D.dusman) {
    p.om -= dt; if (p.gud) { const w = Math.atan2(D.y - p.y, D.x - p.x) - p.a; p.a += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 1.6); }
    p.x += Math.cos(p.a) * p.hiz * dt; p.y += Math.sin(p.a) * p.hiz * dt; if (uz(p, D) < 28) { p.om = 0; yaralan(p.h, p.k, p.a); if (asama === 'son') return; }
  }
  D.dusman = D.dusman.filter((p) => { if (p.om <= 0 && uz(p, D) > 32) D.efekt.push({ isabet: true, toprak: true, x: p.x, y: p.y, a: p.a, t: 0 }); return p.om > 0; });
  for (const m of D.mayin) { m.t += dt; if (m.t > 0.3 && yakin(m, 48)) { m.t = 99; alan(m.x, m.y, D.silah.mayin >= 3 ? 125 : 85, 28 + D.silah.mayin * 8); } } D.mayin = D.mayin.filter((m) => m.t < 14);
  for (const b of D.havan) { b.t += dt; if (b.t < b.om) continue; const u = uz(b, D); patla(b.x, b.y, 1.5); ses('patla', ...nerede(b), 0.8); if (u < b.r) { yaralan(b.h * (1 - 0.45 * u / b.r), b.k, Math.atan2(D.y - b.y, D.x - b.x)); if (asama === 'son') return; } }
  D.havan = D.havan.filter((b) => b.t < b.om);
  for (const b of D.dMayin) { b.t += dt; if (b.t > 0.9 && uz(b, D) < 46) { b.t = 99; patla(b.x, b.y, 1.1); ses('patla', ...nerede(b), 0.8); yaralan(b.h, b.k); if (asama === 'son') return; } }
  D.dMayin = D.dMayin.filter((b) => b.t < 16).slice(-60);
  for (const x of D.xpT) { const q = uz(x, D); x.t = (x.t ?? 0) + dt; if (x.t > 0.5) { x.x += (D.x - x.x) / q * 620 * dt; x.y += (D.y - x.y) / q * 620 * dt; } if (q < 24) { x.al = true; D.xp += x.n * (D.t < (D.bonusT ?? 0) ? DRIFT.bonus : 1); } }
  D.xpT = D.xpT.filter((x) => !x.al); while (D.xp >= xpGerek()) { D.xp -= xpGerek(); D.sv++; D.bekleyenSv++; D.can = Math.min(D.enCan, D.can + 8); }
  for (const l of ['efekt', 'iz', 'yazi']) { for (const x of D[l]) x.t += dt; D[l] = D[l].filter((x) => x.t < (l === 'efekt' ? 0.45 : l === 'iz' ? (x.leke ? 12 : 3) : 1.1)); }
  if (D.bekleyenSv && !D.araba) seviye(); // drift sürerken yükseltme ekranı bekler: araba da müzik de bölünmesin
}

/* ---------- seviye, son ---------- */
let secenek = [];
function seviye() {
  secenek = Object.keys(SILAHLAR).filter((k) => !SILAHLAR[k].super && (D.silah[k] ?? 0) < 5); secenek = secenek.sort(() => Math.random() - 0.5).slice(0, 3); D.bekleyenSv--;
  // Süper yükseltme: ilk uygun seviyede kesin, sonra arada bir üçüncü kart olur.
  const sup = Object.keys(SILAHLAR).filter((k) => SILAHLAR[k].super && (D.silah[k] ?? 0) < 5); if (sup.length && D.sv >= DRIFT.acilSv && !D.menu && (!D.superGoruldu || Math.random() < DRIFT.sans)) { D.superGoruldu = true; secenek[Math.min(2, secenek.length)] = sup[Math.floor(Math.random() * sup.length)]; }
  if (!secenek.length) { D.can = Math.min(D.enCan, D.can + 30); return; }
  if (D.oto) return sec(0);
  asama = 'secim'; ses('seviye'); tus.clear();
  $('kartlar').replaceChildren(...secenek.map((k, i) => { const v = D.silah[k] ?? 0; const gizem = SILAHLAR[k].super && !v; const b = document.createElement('button'); if (SILAHLAR[k].super) b.className = 'super'; for (const [e, y] of [['b', gizem ? 'Süper yükseltme' : SILAHLAR[k].ad], ['em', v ? `Seviye ${v + 1}` : gizem ? 'Sürpriz' : 'Yeni!'], ['span', gizem ? 'Ne çıkacağını seçince görürsün' : SILAHLAR[k].yazi[v]], ['em', `${i + 1} tuşu`]]) { const x = document.createElement(e); x.textContent = y; b.append(x); } if (gizem) { const s = document.createElement('i'); s.className = 'soru'; s.textContent = '?'; b.prepend(s); } else if (SILAHLAR[k].super) b.prepend(S3.kucukResim(0, 0, 230, [k === 'drift' ? S3.arabaGeo() : S3.motorGeo()])); else { const g = yayinciGeo({ ...D.silah, [k]: v + 1 }, D.sv); b.prepend(S3.kucukResim(0, 0, 230, g)); g.forEach((x) => x.dispose()); } b.onclick = () => sec(i); return b; }));
  $('secim').hidden = false;
}
function sec(i) {
  const k = secenek[i]; if (!k) return; D.silah[k] = (D.silah[k] ?? 0) + 1; if (k === 'zirh') { D.enCan += 30; D.can += 30; } if (k === 'drift') { D.arabaT = 0; D.arabaOto = D.t; duyur(D.silah.drift === 1 ? 'Süper yükseltme: DRIFT!' : `Drift seviye ${D.silah.drift}!`); } if (k === 'motor') { D.motorT = 0; D.motorOto = D.t; duyur(D.silah.motor === 1 ? 'Süper yükseltme: YETTİM ABİ!' : `Yettim Abi seviye ${D.silah.motor}!`); }
  $('secim').hidden = true; asama = D.menu ? 'giris' : 'oyun'; $('silahlar').replaceChildren(...Object.entries(D.silah).map(([s, v]) => { const d = document.createElement('div'); d.textContent = `${SILAHLAR[s].ad} `; const b = document.createElement('b'); b.textContent = v; d.append(b); if (SILAHLAR[s].super) d.className = 'super'; return d; })); if (D.bekleyenSv) seviye();
}
const saat = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const enler = (n) => [...kisiler.values()].filter((k) => k.hasar > 0).sort((a, b) => b.hasar - a.hasar).slice(0, n);
const satirlar = (n) => enler(n).map((k) => { const l = document.createElement('li'); l.textContent = k.ad; const s = document.createElement('span'); s.textContent = Math.round(k.hasar); l.append(' ', s); return l; });
function bitir(k) {
  if (D.menu) { D.can = D.enCan; return; }
  driftDur(0.6);
  asama = 'son'; D.can = 0; patla(D.x, D.y, 4, '#2387f5'); ses('patla', 0, 0, 1.5); const eski = Number(localStorage.rekor) || 0; const rekor = D.t > eski; if (rekor && !D.oto) localStorage.rekor = D.t;
  $('katil').textContent = k.ad ? `${k.ad} seni patlattı!` : 'Patladın!'; $('ozet').textContent = `${saat(D.t)} dayandın, ${D.oldu} tank patlattın.${rekor ? ' Yeni rekor!' : ` Rekorun ${saat(eski)}.`}`; $('enler').replaceChildren(...satirlar(5)); setTimeout(() => { $('son').hidden = false; }, D.oto ? 0 : 900);
}
function duyur(m) { if (D.menu) return; const d = $('duyuru'); d.textContent = m; d.classList.remove('goster'); void d.offsetWidth; d.classList.add('goster'); }
const HUD = ['ust', 'sure', 'liste', 'silahlar', 'davet'];
/** Ana menü: arkada kendi kendine süren bir savaş döner. */
function menu() { kisiler.clear(); yeni(); D.menu = D.oto = true; D.t = 25; D.devT = 1e9; D.silah = { top: 3, roket: 2 }; asama = 'giris'; sesIzin(false); driftDur(); tus.clear(); for (const x of ['son', 'secim', 'mola', 'kopuk', 'ayarlar', ...HUD]) $(x).hidden = true; $('duyuru').classList.remove('goster'); $('giris').hidden = false; $('hata').textContent = ''; const k = Number(localStorage.rekor) || 0; $('rekor').textContent = k ? `Rekorun ${saat(k)}` : 'Henüz rekorun yok'; }
function basla() { sesIzin(true); yeni(); asama = 'oyun'; for (const x of ['giris', 'son', 'secim', 'mola']) $(x).hidden = true; for (const x of HUD) $(x).hidden = false; $('silahlar').replaceChildren(); sesAc(); driftDur(); driftHazirla(); duyur('Dayan!'); }

/* ---------- çizim ---------- */
function boyut() { w = innerWidth; h = innerHeight; S3.boyut(w, h); }

function sahne(dt = 0.016) {
  S3.ciz(D, dt, { olu: asama === 'son', kademe, droneler });
  const E = S3.etiket; E.basla(); const b = Math.max(0.7, h / 1080);
  // İsimler en üstte: yayında okunmalı. Önce uzaktakiler, sonra yakındakiler, en son devler.
  for (const t of [...D.tanklar].sort((x, y) => (x.dev - y.dev) || x.y - y.y)) {
    const [x, y] = S3.ekran(t.x, t.y, 2.9 * t.boy); if (x < -80 || x > w + 80 || y < -20 || y > h + 40) continue;
    if (t.k.ad) E.yaz(t.k.ad, x, y - 12 * b, (t.dev ? 38 : 22) * b, t.dev ? '#ff8a5c' : t.k.sv >= 7 ? '#ffd27a' : t.k.sv >= 4 ? '#cfe3a0' : '#fff', TURLER[t.tur].gizli ? 0.45 + 0.55 * Math.min(1, t.gor) : 1);
    if (t.can < t.enCan) { const g = 52 * t.boy * b; E.kutu(x - g / 2 - 2, y - 6 * b, g + 4, 9 * b, '#24303d'); E.kutu(x - g / 2, y - 4 * b, g * kis(t.can / t.enCan, 0, 1), 5 * b, '#ff5a4d'); }
  }
  if (D.araba) { const [x, y] = S3.ekran(D.araba.x, D.araba.y, 2.4); E.yaz(DRIFT.laf, x, y - 34 * b, 36 * b, '#ffffff'); E.yaz(D.araba.ad, x, y - 6 * b, 26 * b, '#d79bff'); }
  if (D.motor) { const [x, y] = S3.ekran(D.motor.x, D.motor.y, 3.4); E.yaz(MOTOR.laf, x, y - 34 * b, 38 * b, '#ffffff'); E.yaz(D.motor.ad, x, y - 6 * b, 26 * b, '#ff9a8a'); }
  if (D.surucu) { const [x, y] = S3.ekran(D.surucu.x, D.surucu.y, D.surucu.z + 4.4); E.yaz(D.surucu.ad, x, y, 24 * b, '#ff9a8a'); }
  for (const m of D.yazi) { const [x, y] = S3.ekran(m.x, m.y, 2.5 + m.t * 2); E.yaz(m.m, x, y, 25 * b, m.renk, kis(2.2 - m.t * 2, 0, 1)); } E.ciz();
}
let hudT = 0;
function hud() { $('can').firstElementChild.style.transform = `scaleX(${kis(D.can / D.enCan, 0, 1)})`; $('can').lastElementChild.textContent = `${Math.ceil(D.can)} / ${D.enCan}`; $('xp').firstElementChild.style.transform = `scaleX(${kis(D.xp / xpGerek(), 0, 1)})`; const bn = (D.bonusT ?? 0) - D.t; $('xp').classList.toggle('bonus', bn > 0); $('xp').lastElementChild.textContent = bn > 0 ? `Seviye ${D.sv}, ${DRIFT.bonus}x XP: ${Math.ceil(bn)} sn` : `Seviye ${D.sv}`; const s = $('sure'); s.textContent = saat(D.t); const k = document.createElement('small'); k.textContent = `${D.oldu} tank patladı`; s.append(k); const l = satirlar(5); $('liste').replaceChildren(...l); $('liste').hidden = !l.length; }
let onceki = 0; let sonCiz = 0;
const EN_AZ_ARA = 10.5; // 165 Hz ekranda gereksiz yere 165 kare çizme: 82 kare yeter, 60 Hz ekran etkilenmez
function dongu(z) { if (z - onceki < EN_AZ_ARA) { requestAnimationFrame(dongu); return; } const ham = z - onceki; const dt = Math.min(0.2, ham / 1000); onceki = z; // kare düşse de oyun ağır çekime girmez
  // Bekleme ekranlarında saniyede 10, menüde 30 kare yeter.
  const bek = asama === 'mola' || asama === 'secim' ? 95 : asama === 'giris' ? 31 : 0; if (bek && z - sonCiz < bek) { if (asama === 'giris' && D) adim(dt); motorSes(null); requestAnimationFrame(dongu); return; } sonCiz = z;
  if (D) { if (asama === 'oyun' || asama === 'giris') { const ilk = asama; const n = Math.ceil(dt / 0.034) || 1; for (let i = 0; i < n && asama === ilk; i++) adim(dt / n); } else if (asama === 'son') { for (const e of D.efekt) e.t += dt; D.efekt = D.efekt.filter((e) => e.t < 0.45); } motorSes(asama === 'oyun' ? Math.abs(D.v) / 205 : null, D.gaz); sahne(asama === 'mola' || asama === 'secim' ? 0 : dt); if (z - hudT > 250) { hudT = z; hud(); } } requestAnimationFrame(dongu); }

/* ---------- girdi, bağlantı ---------- */
addEventListener('resize', boyut); boyut(); addEventListener('mousemove', (e) => { fare.x = e.clientX; fare.y = e.clientY; }); addEventListener('blur', () => tus.clear());
const mola = () => { if (asama === 'oyun' || asama === 'mola') { asama = asama === 'oyun' ? 'mola' : 'oyun'; $('mola').hidden = asama === 'oyun'; if (asama === 'mola') driftDur(); else if (D.araba) driftSarki(DRIFT.sarkiBas + D.araba.t, DRIFT_TOPLAM - D.araba.t); } };
addEventListener('keydown', (e) => { if (!$('ayarlar').hidden) { if (e.code === 'Escape') ayarKapat(); return; } if (e.target.tagName === 'INPUT') return; tus.add(e.code); if (/^Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.code === 'KeyP' || e.code === 'Escape') mola(); if (e.code === 'KeyM') sesKapat(); if (asama === 'secim' && /^(Digit|Numpad)[1-3]$/.test(e.code)) sec(Number(e.code.at(-1)) - 1); }); addEventListener('keyup', (e) => tus.delete(e.code));
document.addEventListener('visibilitychange', () => { if (document.hidden && asama === 'oyun' && !D.oto) mola(); });
async function bagla(g) { const b = [...$('giris').querySelectorAll('button')]; b.forEach((x) => { x.disabled = true; }); $('hata').textContent = 'Bağlanıyor…'; try { await sohbetAc(g, { mesaj, durum: sohbetDurum }); if (g.kanal) localStorage.kanal = g.kanal; kisiler.clear(); basla(); } catch (e) { $('hata').textContent = e.message; } b.forEach((x) => { x.disabled = false; }); }
$('kanal').value = localStorage.kanal ?? ''; $('form').onsubmit = (e) => { e.preventDefault(); if ($('kanal').value.trim()) bagla({ kanal: $('kanal').value.trim() }); else $('hata').textContent = 'Kanal adını yaz.'; }; $('dene').onclick = () => bagla({ deneme: true }); $('tekrar').onclick = basla; $('devam').onclick = mola; for (const b of document.querySelectorAll('.menuye')) b.onclick = menu; for (const b of document.querySelectorAll('[data-sayfa]')) b.onclick = () => { for (const p of document.querySelectorAll('.sayfa')) p.hidden = p.id !== b.dataset.sayfa; }; 
/* ---------- ayarlar ---------- */
const AYAR = { ana: 80, efekt: 100, motor: 70, muzik: 100, telifsiz: false }; try { Object.assign(AYAR, JSON.parse(localStorage.ayarlar ?? '{}')); } catch { /* bozuk kayıt: varsayılanlar */ }
let ayarAcan = null;
function ayarYaz() {
  for (const k of ['ana', 'efekt', 'motor', 'muzik']) { $('a-' + k).value = AYAR[k]; $('d-' + k).textContent = AYAR[k]; } $('a-telif').checked = AYAR.telifsiz; $('a-muzik').disabled = AYAR.telifsiz; $('a-sus').checked = sesKapaliMi();
  for (const x of document.querySelectorAll('[data-kalite]')) x.setAttribute('aria-pressed', x.dataset.kalite === (localStorage.kalite ?? 'orta')); for (const x of document.querySelectorAll('[data-ekran]')) x.setAttribute('aria-pressed', (x.dataset.ekran === 'tam') === !!document.fullscreenElement);
}
const ayarKaydet = () => { localStorage.ayarlar = JSON.stringify(AYAR); sesAyar(AYAR); ayarYaz(); };
function ayarAc(e) { ayarAcan = e.currentTarget.closest('section'); ayarAcan.hidden = true; $('ayarlar').hidden = false; ayarYaz(); $('ayarlar').querySelector('input').focus(); }
function ayarKapat() { $('ayarlar').hidden = true; if (ayarAcan) ayarAcan.hidden = false; ayarAcan = null; driftDur(); }
sesAyar(AYAR);
// Şarkı dosyası yoksa (internet sürümü) telifsiz drift sesi zorunlu olur.
fetch('./drift.mp3', { method: 'HEAD' }).then((r) => r.ok, () => false).then((var_) => { if (var_) return; sesAyar({ telifsiz: true }); AYAR.telifsiz = true; $('a-telif').disabled = true; $('telif-not').textContent = 'Bu sürümde telifli müzik yok, driftte lastik ve motor sesi çalar'; });
for (const x of document.querySelectorAll('.ayarac')) x.onclick = ayarAc; $('ayarkapat').onclick = ayarKapat;
for (const k of ['ana', 'efekt', 'motor', 'muzik']) { $('a-' + k).oninput = (e) => { AYAR[k] = Number(e.target.value); ayarKaydet(); }; if (k !== 'motor') $('a-' + k).onchange = () => sesDene(k === 'muzik' ? 'drift' : 'top'); }
$('a-telif').onchange = (e) => { AYAR.telifsiz = e.target.checked; ayarKaydet(); sesDene('drift'); }; $('a-sus').onchange = sesKapat; addEventListener('sesdegisti', ayarYaz); document.addEventListener('fullscreenchange', ayarYaz);
for (const x of document.querySelectorAll('[data-kalite]')) x.onclick = () => { localStorage.kalite = x.dataset.kalite; S3.kaliteSec(x.dataset.kalite); ayarYaz(); };
for (const x of document.querySelectorAll('[data-ekran]')) x.onclick = () => { const p = x.dataset.ekran === 'tam' ? document.documentElement.requestFullscreen() : document.fullscreenElement && document.exitFullscreen(); p?.catch?.(() => { $('ekran-not').textContent = 'Bu pencere tam ekrana izin vermiyor. Oyunu tarayıcıda açıp F11 ile dene.'; }); };
function sohbetDurum(d) { $('kopuk').hidden = !D || D.menu || d.state === 'bagli'; $('kopuk').textContent = `Chat bağlantısı: ${d.detail || 'bekleniyor'}`; }
for (const [n, T] of Object.entries(TURLER)) { const d = document.createElement('span'); d.append(S3.kucukResim(Number(n), 0), `${n} ${T.ad}`); $('turler').append(d); }
for (const [n, T] of Object.entries(TURLER)) { const d = document.createElement('figure'); const y = document.createElement('figcaption'); const b = document.createElement('b'); b.textContent = `${n}  ${T.ad}`; y.append(b, { 1: 'Hızlı ve küçük, seri ateş eder', 2: 'Dengeli, her işe yarar', 3: 'Uzaktan sert vurur', 4: 'Güdümlü roket yollar', 5: 'Yavaş, dayanıklı, ağır top', 6: 'Yaklaşır, alev püskürtür', 7: 'Uzaktan havan yağdırır', 8: 'Arkasına mayın döşer', 9: 'Görünmez gezer, ateş edince çıkar', 10: 'Önden vurulmaz, gelir çarpar' }[n]); d.append(S3.kucukResim(Number(n), 2, 260), y); $('garaj').append(d); }
menu(); S3.isit();
// Denge ölçümü ve test için: tarayıcı konsolundan oyunu kendi kendine, hızlandırılmış oynatır.
window.tankTest = { S3, menu, basla, adim, mesaj, durum: () => D, asama: () => asama, kisiler, sahne, hud };
requestAnimationFrame(dongu);
