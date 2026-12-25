// İsim ve metin süzgeci. Kural: kaba söz sahneye çıkmaz, sıradan Türkçe kelime de yanmaz.
export const GIZEMLI = 'Gizemli Seyirci';

const GORUNMEZ = /[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zl}\p{Zp}\u115F\u1160\u3164\uFFA0]/gu;
const EMOTE = /\[emote:\d+:[^\]]*\]/gi;
const LINK = /(?:[a-z][a-z0-9+.-]{1,9}:\/\/|www\.)\S+/giu;
const ALAN = /(?<![\p{L}\d])(?:[\p{L}\d-]{1,63}\.){1,4}(?:com|net|org|tv|gg|io|co|me|ly|tr|xyz|info|biz|ru|to|cc|link|live|shop|site|store|online|app|dev|bet|casino|club|vip|pro|fun)(?![\p{L}\d])(?:[/:?#]\S*)?/giu;

// Başka alfabeden benzer harfler ve rakamla yazılanlar.
const BENZER = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', к: 'k', і: 'i', м: 'm', т: 't', ѕ: 's', ο: 'o', α: 'a', ι: 'i', κ: 'k' };
const SAYI = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '€': 'e', '!': 'i', '|': 'i' };
const KATLA = { ı: 'i', ş: 's', ğ: 'g', ç: 'c', ö: 'o', ü: 'u' };

const kucult = (s) => s.normalize('NFKC').replace(/İ/g, 'i').toLocaleLowerCase('tr-TR')
  .normalize('NFKD').replace(/([cgosu])([\u0327\u0306\u0308])/g, (m) => m.normalize('NFC'))
  .replace(/\p{M}/gu, '').replace(/[а-яѕіα-ω]/g, (c) => BENZER[c] ?? c);
const harfle = (s) => s.replace(/[01345789@$€!|]/g, (c) => SAYI[c] ?? c);
const katla = (s) => s.replace(/[ışğçöü]/g, (c) => KATLA[c]);

// Harfleri katlanmış kelimenin başında arananlar.
const BAS = new RegExp('^(?:' + [
  '(?:ha|hadi|lan|as)?siktir', 'sikt(?:im|in|ik|iler|igi|imin)', 'sik(?:er|erim|ersin|erler|ey|em|ecem|ecegim|icem|ip|ise|ism)', 'sikik', 'sikmis',
  'sokugun', 'amk', 'amq', 'amcik', 'amsalak', 'ammina',
  'yarrak', 'yarrag', 'yarak', 'dalyarak', 'tasak', 'tassak', 'dassak', 'ibne', 'gavat', 'kaltak', 'kancik', 'yavsak', 'kevase', 'surtuk',
  'gotver', 'gotlek', 'gotos', 'gotun[eu]', 'gotcu', 'pust', 'picler', 'picin', 'serefsiz', 'fahise', 'porno', 'hitler',
  'nigg(?:a|er)', 'shit(?!a)', 'puss(?:y|ies)', 'whore', 'dickhead', 'retard', 'rapist', 'tranny', 'faggot',
].join('|') + ')');
// İki kelimelik kalıp; araya boşluk, alt çizgi, nokta girebilir. "Amina Koç", "Amina Koyuncu" isimdir.
const KALIP = /(?<![a-z])ami?na ?(?:ko(?:y(?!unc)|d[ui])|g[oi]y|s[io]k|k(?![a-z]))/;
// Kelimenin neresinde olursa olsun.
const ICINDE = /orospu|orosbu|orospi|pezeven[kg]|kahpe|yarrak|fuck|bitch|nigger|faggot|avradini|motherf/;
// Yalnız tek başına: yanlış yakalamaya açık kısa kelimeler.
const TEK = /^(?:aq|fag|cunts?|dick|cock|slut|rape|kike|nazi|penis|vajina|got(?:unu|une)|mq|sikis(?:me|mek)?|anani)$/;
// Türkçe harf ayrımı korunarak: "sık" serbest, "sik" değil; "götür" serbest, "göt" değil.
const HARFI = /^(?:sik(?:im|imi|imin|ime|in|ini|ler|leri|lik)?|göt(?:ü|ün|üm|e|ünü|üne|ümü|üme|ler|leri|lük)?|piç(?:i|in|e|ler|leri|lik|siniz|sin)?|oç(?:lar)?|amına|amını|amın)$/;
// Kabaya benzeyen temizler (katlanmış, kelime başı).
const TEMIZ = /^(?:sikke|sikkim|sikin|sikinti|sikil[ai]|yarakl?as|tasaker|ibnez|ibneh|ibnes)/;

// Yıldızla kapatılmış hali yine de okunanlar: "or*spu".
const YILDIZLI = ['orospu', 'siktir', 'sikerim', 'sikeyim', 'sikim', 'yarrak', 'amcik', 'pezevenk', 'amk', 'göt', 'piç', 'sik', 'fuck', 'bitch'];

const kalipVar = (k) => [k, harfle(k)].some((x) => KALIP.test(katla(tekrar(x, 1)).replace(/[^a-z]+/g, ' ')));
const tekrar = (s, en) => s.replace(new RegExp(`(\\p{L})\\1{${en},}`, 'gu'), '$1');

function kotuKelime(ham) {
  if (!ham) return false;
  for (const h of new Set([ham, tekrar(ham, 2), tekrar(ham, 1)])) {
    const f = katla(h);
    if (HARFI.test(h)) { if (ham !== h && TEMIZ.test(katla(ham))) continue; return true; }
    if (ICINDE.test(f) || TEK.test(f)) return true;
    if (BAS.test(f) && !TEMIZ.test(f) && !TEMIZ.test(katla(ham))) return true;
  }
  return false;
}

/** Bir sözcüğün olası okunuşları: rakamlar harf, rakamlar ayraç, işaretler yok. */
function kotuParca(parca) {
  const k = kucult(parca);
  if (!/\p{L}/u.test(k)) return false;
  // "sıktın" temiz, "siktin" değil; büyük harfle SIKTIR ise hangisi olduğu belli.
  if (/^[^\p{L}]*sık(?!tır)/u.test(parca.toLowerCase()) && /ı/.test(parca)) return false;
  if (kalipVar(k)) return true;
  if (/\p{L}\*+\p{L}/u.test(k)) {
    const kalip = new RegExp(`^${k.replace(/[^\p{L}*]/gu, '').replace(/\*/g, '\\p{L}')}$`, 'u');
    if (YILDIZLI.some((w) => kalip.test(w))) return true;
  }
  const uc = k.replace(/^[^\p{L}\d@$€]+|[^\p{L}\d@$€]+$/gu, '');
  const okunus = new Set([
    ...harfle(uc).split(/[^\p{L}]+/u),
    ...k.split(/[^\p{L}]+/u),
  ]);
  // s.i.k.t.i.r ya da s_i_k: yalnız tek harflik parçalar birleşir, "musik_tir" birleşmez.
  const birler = harfle(uc).split(/[^\p{L}]+/u);
  if (birler.length > 1 && birler.every((x) => x.length <= 1)) okunus.add(birler.join(''));
  // si*tir, o.rospu: araya tek işaret konmuş uzun ve kesin sözler
  const bitisik = katla(harfle(uc).replace(/[^\p{L}]/gu, ''));
  if (ICINDE.test(bitisik) || /^(?:ha)?siktir|^am[ck]i?k$|^amk$/.test(bitisik)) return true;
  for (const w of okunus) if (kotuKelime(w)) return true;
  return false;
}

/** Yan yana tek harfleri birleştirir: "s i k t i r". */
function harfDizileri(metin) {
  return metin.replace(/(?<!\S)\S(?:[ .\-_*]+\S(?!\S)){1,}(?!\S)/gu, (dizi) => (
    kotuParca(dizi.replace(/[ .\-_*]+/g, '')) ? '***' : dizi));
}

const kirp = (s, en) => { const a = [...s]; return a.length > en ? a.slice(0, en - 1).join('').trimEnd() + '…' : s; };
const temizle = (s, en) => String(s ?? '').slice(0, en).normalize('NFC').replace(EMOTE, ' ')
  .replace(/[\r\n\t]/g, ' ').replace(GORUNMEZ, '').replace(/(\p{M}{2})\p{M}+/gu, '$1');

/** Sahneye çıkacak isim. Kaba, boş ya da link olan isim 'Gizemli Seyirci' olur. */
export function isim(name) {
  const s = temizle(name, 200).replace(/\s+/g, ' ').trim();
  if (!/[\p{L}\p{N}]/u.test(s)) return GIZEMLI;
  if (s.search(LINK) >= 0 || s.search(ALAN) >= 0) return GIZEMLI;
  const parcalar = [s, ...s.split(/\s+/), s.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')].flatMap((x) => x.split(/\s+/));
  if (parcalar.some(kotuParca) || harfDizileri(s) !== s || kalipVar(kucult(s))) return GIZEMLI;
  return kirp(s, 25);
}

/** Balon metni: linkler silinir, kaba kelimeler yıldızlanır, uzunu kırpılır. Boş dönebilir. */
export function metin(text, en = 120) {
  let s = temizle(text, 600).replace(LINK, ' ').replace(ALAN, ' ').replace(/\s+/g, ' ').trim();
  s = harfDizileri(s);
  const k = s.split(' ');
  const out = [];
  for (let i = 0; i < k.length; i++) {
    const ikili = i + 1 < k.length && !kalipVar(kucult(k[i])) && !kotuParca(k[i + 1]) && kalipVar(kucult(k[i] + ' ' + k[i + 1]));
    if (ikili) { out.push('***'); i++; } else out.push(kotuParca(k[i]) ? '***' : k[i]);
  }
  return kirp(out.join(' '), en);
}
