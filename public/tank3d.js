// Gerçekçi zırhlılar. Her araç kodla kurulur; gövde, kule ve namlu ayrı ayrı tek geometriye kaynatılır (araç başına en çok 3 çizim).
// Ön +X, yukarı +Y. Yüzey türü (boya, metal, lastik, cam, ışık) köşelerde taşınır; kamuflaj ve çamuru gölgelendirici sürer.
// Hız: gürültü bir kez 3B dokuya pişer, köşeler doğrudan diziye yazılır, hiç görünmeyen yüzler hiç üretilmez.
import * as T from 'three';
import { RoundedBoxGeometry } from './kutuphane/RoundedBoxGeometry.js';
import alevci from './tanklar/alevci.js';
import obus from './tanklar/obus.js';
import mayinci from './tanklar/mayinci.js';
import hayalet from './tanklar/hayalet.js';
import dozer from './tanklar/dozer.js';
const PI = Math.PI; const BOYA = 0; const METAL = 1; const LASTIK = 2; const CAM = 3; const ISIK = 4; const PARLAK = 5;
const CELIK = '#4a4b4a'; const SIYAH = '#161716'; const BEZ = '#5d5640';

/* ---------- gürültü dokuları ---------- */
const fr = Math.fround; const kes = (x) => x - Math.floor(x);
/** Gölgelendiricideki eski h3 ile aynı köşe değeri: kamuflaj lekeleri aynı yerde kalır. */
const h3 = (x, y, z) => { const a = fr(kes(fr(x * 0.3183099 + 0.1)) * 17); const b = fr(kes(fr(y * 0.3183099 + 0.1)) * 17); const c = fr(kes(fr(z * 0.3183099 + 0.1)) * 17); return kes(fr(fr(fr(a * b) * c) * fr(fr(a + b) + c))); };
/** Değer gürültüsünü ızgaraya ekler. bol > 0 ise o kadar hücrede bir tekrarlar. */
function gurEkle(F, kanal, kac, boy, bas, adim, f, kay, w, bol = 0) {
  const e = boy.map((n, k) => { const c = new Int32Array(n); const t = new Float32Array(n); for (let i = 0; i < n; i++) { const q = (bas[k] + (i + 0.5) * adim) * f + kay; c[i] = Math.floor(q); const u = q - c[i]; t[i] = u * u * (3 - 2 * u); } return { c, t, a: c[0], n: c[n - 1] - c[0] + 2 }; });
  const [X, Y, Z] = e; const m = (v) => (bol ? ((v % bol) + bol) % bol : v); const K = new Float32Array(X.n * Y.n * Z.n); let o = 0;
  for (let z = 0; z < Z.n; z++) for (let y = 0; y < Y.n; y++) for (let x = 0; x < X.n; x++) K[o++] = h3(m(x + X.a), m(y + Y.a), m(z + Z.a));
  const sat = new Float32Array(X.n); o = kanal;
  for (let z = 0; z < boy[2]; z++) for (let y = 0; y < boy[1]; y++) {
    const p = ((Z.c[z] - Z.a) * Y.n + Y.c[y] - Y.a) * X.n; const r = p + Y.n * X.n; const ty = Y.t[y]; const tz = Z.t[z];
    for (let x = 0; x < X.n; x++) { const a = K[p + x] + (K[p + X.n + x] - K[p + x]) * ty; const b = K[r + x] + (K[r + X.n + x] - K[r + x]) * ty; sat[x] = a + (b - a) * tz; }
    for (let x = 0; x < boy[0]; x++, o += kac) { const i = X.c[x] - X.a; F[o] += (sat[i] + (sat[i + 1] - sat[i]) * X.t[x]) * w; }
  }
}
function doku3(F, boy, bicim) { const d = new Uint8Array(F.length); for (let i = 0; i < d.length; i++) d[i] = F[i] * 255 + 0.5; const t = new T.Data3DTexture(d, ...boy); t.format = bicim; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
let dokular = null;
/** iri: iki kamuflaj katmanı, x[-4,4] y[0,3] z[-1.5,1.5] kutusunu kaplar. ince: kir, 1 birimde bir tekrarlar (13 ve 31 tam hücre). */
function gurultu() {
  if (dokular) return dokular; const b = [128, 48, 48]; const s = [-4, 0, -1.5]; const F = new Float32Array(128 * 48 * 48 * 2);
  gurEkle(F, 0, 2, b, s, 1 / 16, 1.7, 3, 0.7); gurEkle(F, 0, 2, b, s, 1 / 16, 4.1, 0, 0.3); gurEkle(F, 1, 2, b, s, 1 / 16, 1.5, 21, 0.7); gurEkle(F, 1, 2, b, s, 1 / 16, 4.7, 9, 0.3);
  const c = [64, 64, 64]; const I = new Float32Array(64 ** 3); gurEkle(I, 0, 1, c, [0, 0, 0], 1 / 64, 13, 0, 0.6, 13); gurEkle(I, 0, 1, c, [0, 0, 0], 1 / 64, 31, 0, 0.4, 31);
  for (let i = 0; i < I.length; i++) I[i] = 0.5 + (I[i] - 0.507) * 1.08; // ara değer okuması tepeleri törpüler: kor ve kir oranı eskisiyle aynı kalsın
  return (dokular = { iri: doku3(F, b, T.RGFormat), ince: doku3(I, c, T.RedFormat) });
}

/** parla: vurulunca akkor, yanik: enkaz. Piksel başına en çok 2 doku okuması. */
export function zirhMalzeme(parla = false, yanik = false) {
  // Enkaz kulesi havada takla atar: içi görünebilir, o yüzden yalnız o çift yüzlü. Gölgeyi hep ışığa bakan yüz düşürür.
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, side: yanik ? T.DoubleSide : T.FrontSide, shadowSide: yanik ? T.DoubleSide : T.FrontSide });
  m.onBeforeCompile = (s) => {
    const g = gurultu(); s.uniforms.gIri = { value: g.iri }; s.uniforms.gInce = { value: g.ince };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tip; varying float vTip; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTip = tip; vP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTip; varying vec3 vP; uniform highp sampler3D gIri; uniform highp sampler3D gInce;\n#define IRI textureLod(gIri, (vP + vec3(4., 0., 1.5)) / vec3(8., 3., 3.), 0.).rg')
      .replace('#include <color_fragment>', `#include <color_fragment>
float ince = textureLod(gInce, mat3(0.7045,0.6262,-0.3340,-0.2978,0.6880,0.6617,0.6442,-0.3667,0.6712) * vP, 0.).r; // eğik okuma: tekrar eden döşeme yüzeylerde seçilmez
${yanik ? '' : `if (vTip < .5) { vec2 k2 = IRI; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.34,.36,.33), smoothstep(.53,.56,k2.x)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.45,1.22,.92) + vec3(.025,.012,0.), smoothstep(.57,.6,k2.y)); }
if (vTip < 2.5) { diffuseColor.rgb *= .78 + ince * .42; float cam = smoothstep(.95,.1,vP.y + (ince - .5) * .75) * .72; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.105,.075,.045) * (.7 + ince * .6), cam); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16,.13,.09), smoothstep(.62,.9,ince) * .22); }
if (vTip > 3.5 && vTip < 4.5) totalEmissiveRadiance += diffuseColor.rgb * 2.2;`}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vTip < .5 ? .62 + ince * .3 : vTip < 1.5 ? .34 + ince * .3 : vTip < 2.5 ? .95 : vTip < 3.5 ? .06 : .22;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vTip > .5 && vTip < 1.5 ? .85 : vTip > 4.5 ? .55 : vTip > 2.5 && vTip < 3.5 ? .3 : .06;')
      .replace('#include <emissivemap_fragment>', `${yanik ? 'diffuseColor.rgb = mix(vec3(.018,.016,.015), vec3(.075,.04,.022), smoothstep(.45,.75,IRI.x)); totalEmissiveRadiance = vec3(1.6,.32,.03) * smoothstep(.72,.8,ince) * .35;' : ''}${parla ? '\ntotalEmissiveRadiance += vec3(.75,.32,.1);' : ''}`);
  };
  m.customProgramCacheKey = () => `zirh2${parla}${yanik}`; return m;
}

/* ---------- kurucu ---------- */
// Yüz maskesi: +x 1, -x 2, +y 4, -y 8, +z 16, -z 32. Boru kapakları: üst uç 1, alt uç 2.
const HEP = 63; const ALTSIZ = 55; const YUZ = [];
for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const u = (a + 1) % 3; const v = (a + 2) % 3; const k = []; for (const [p, q] of s > 0 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[-1, -1], [-1, 1], [1, 1], [1, -1]]) { const c = [0, 0, 0]; c[a] = s; c[u] = p; c[v] = q; k.push(c); } const n = [0, 0, 0]; n[a] = s; YUZ.push([n, k]); }
const DUZ = [1, 0, 0, 0, 1, 0, 0, 0, 1]; const EKSEN = { y: DUZ, x: [0, 1, 0, -1, 0, 0, 0, 0, 1], z: [1, 0, 0, 0, 0, -1, 0, 1, 0] };
const don = (x, y, z) => { if (!x && !y && !z) return DUZ; const a = Math.cos(x); const b = Math.sin(x); const c = Math.cos(y); const d = Math.sin(y); const e = Math.cos(z); const f = Math.sin(z); return [c * e, -c * f, d, a * f + b * e * d, a * e - b * f * d, -b * c, b * f - a * e * d, b * e + a * f * d, a * c]; };
const memo = (kur) => { const m = new Map(); return (ad, ...x) => { let v = m.get(ad); if (v === undefined) m.set(ad, (v = kur(ad, ...x))); return v; }; };
const cember = memo((n) => { const a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = Math.sin(i / n * PI * 2); a[i * 2 + 1] = Math.cos(i / n * PI * 2); } return a; });
const renkler = memo((ad) => { const c = new T.Color(ad); return [c.r, c.g, c.b]; });
/** Hazır biçim: bir kez kurulur, aynı köşeler birleştirilir, sıfır alanlı üçgenler atılır. */
const hazir = memo((ad, kur) => {
  const g = kur(); const P = g.attributes.position.array; const N = g.attributes.normal.array; const I = g.index?.array; const n = I ? I.length : P.length / 3; const ko = new Map(); const p = []; const no = []; const ix = [];
  const kose = (i) => { const k = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]; const s = k.map((v) => Math.round(v * 1e4)).join(); let q = ko.get(s); if (q === undefined) { ko.set(s, (q = p.length / 3)); p.push(k[0], k[1], k[2]); no.push(k[3], k[4], k[5]); } return q; };
  for (let i = 0; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map((j) => kose(I ? I[i + j] : i + j)); if (a !== b && b !== c && a !== c) ix.push(a, b, c); }
  return { p, n: no, i: ix };
});
class Kur {
  /** gizle: yüzey normali bundan daha aşağı bakıyorsa üretilmez (kamera hep yukarıda). Takla atan parçalarda kullanılmaz. */
  constructor(renk, gizle = -2) { this.renk = renk; this.gizle = gizle; this.nv = 0; this.ni = 0; this.P = new Float32Array(9216); this.N = new Float32Array(9216); this.C = new Float32Array(9216); this.V = new Float32Array(3072); this.I = new Uint32Array(6144); }
  yer(v, i) { const b = (a, n) => { const y = new a.constructor(Math.max(a.length * 2, n)); y.set(a); return y; }; if ((this.nv + v) * 3 > this.P.length) { const n = (this.nv + v) * 3; this.P = b(this.P, n); this.N = b(this.N, n); this.C = b(this.C, n); this.V = b(this.V, n / 3); } if (this.ni + i > this.I.length) this.I = b(this.I, this.ni + i); }
  boya(tip, renk) { this.r = renkler(renk ?? (tip === METAL ? CELIK : tip === LASTIK ? SIYAH : this.renk)); this.tip = tip; }
  /** Dönüş M, konum K ile tek köşe yazar. */
  kose(M, x, y, z, a, b, c, n, m, o) { const i = this.nv++; const j = i * 3; const { P, N, C, r } = this; P[j] = M[0] * a + M[1] * b + M[2] * c + x; P[j + 1] = M[3] * a + M[4] * b + M[5] * c + y; P[j + 2] = M[6] * a + M[7] * b + M[8] * c + z; N[j] = M[0] * n + M[1] * m + M[2] * o; N[j + 1] = M[3] * n + M[4] * m + M[5] * o; N[j + 2] = M[6] * n + M[7] * m + M[8] * o; C[j] = r[0]; C[j + 1] = r[1]; C[j + 2] = r[2]; this.V[i] = this.tip; return i; }
  uc(a, b, c) { const { N, gizle: g } = this; if (N[a * 3 + 1] < g && N[b * 3 + 1] < g && N[c * 3 + 1] < g) return; const I = this.I; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; }
  ekle(g, tip = BOYA, renk = null, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.isBufferGeometry) { if (!g.attributes.normal) g.computeVertexNormals(); g = { p: g.attributes.position.array, n: g.attributes.normal.array, i: g.index?.array }; }
    const { p, n, i } = g; const v = p.length / 3; const t = i ? i.length : v; this.yer(v, t); this.boya(tip, renk); const M = don(rx, ry, rz); const b = this.nv;
    for (let j = 0; j < p.length; j += 3) this.kose(M, x, y, z, p[j], p[j + 1], p[j + 2], n[j], n[j + 1], n[j + 2]);
    for (let j = 0; j < t; j += 3) this.uc(b + (i ? i[j] : j), b + (i ? i[j + 1] : j + 1), b + (i ? i[j + 2] : j + 2)); return this;
  }
  kutu([w, h, d], [x, y, z], tip = BOYA, renk = null, rot = null, r = 0.018, yuz = HEP) {
    if (r > 0.05) return this.ekle(hazir(`y|${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1))), tip, renk, x, y, z, ...(rot ?? []));
    this.yer(24, 36); this.boya(tip, renk); const M = rot ? don(rot[0], rot[1], rot[2]) : DUZ; w /= 2; h /= 2; d /= 2;
    for (let f = 0; f < 6; f++) { if (!(yuz >> f & 1)) continue; const [n, k] = YUZ[f]; if (M[3] * n[0] + M[4] * n[1] + M[5] * n[2] < this.gizle) continue; const b = this.nv; for (let j = 0; j < 4; j++) this.kose(M, x, y, z, k[j][0] * w, k[j][1] * h, k[j][2] * d, n[0], n[1], n[2]); this.uc(b, b + 1, b + 2); this.uc(b, b + 2, b + 3); } return this;
  }
  boru(r1, r0, u, [x, y, z], eksen = 'y', tip = BOYA, renk = null, n = 16, kap = 3) { const R = Math.max(r1, r0); return this.silindir(EKSEN[eksen], r1, r0, u, x, y, z, tip, renk, Math.min(n, R < 0.04 ? 5 : R < 0.12 ? 8 : R < 0.32 ? 11 : 22), kap); }
  /** yan: 1 dış yüz, -1 iç yüz (boru ağzı), 0 yalnız kapak. */
  silindir(M, r1, r0, u, x, y, z, tip, renk, n, kap = 3, yan = 1) {
    this.yer(n * 4, n * 12); this.boya(tip, renk); const c = cember(n); u /= 2;
    if (yan) { const e = (r0 - r1) / (u * 2); const l = yan / Math.hypot(1, e); const b = this.nv; for (let i = 0; i < n; i++) { const s = c[i * 2]; const k = c[i * 2 + 1]; this.kose(M, x, y, z, s * r1, u, k * r1, s * l, e * l, k * l); this.kose(M, x, y, z, s * r0, -u, k * r0, s * l, e * l, k * l); } for (let i = 0; i < n; i++) { const a = b + i * 2; const d = b + (i + 1) % n * 2; if (yan > 0) { this.uc(a, a + 1, d); this.uc(a + 1, d + 1, d); } else { this.uc(a, d, a + 1); this.uc(a + 1, d, d + 1); } } }
    for (const [bit, q, r] of [[1, 1, r1], [2, -1, r0]]) { if (!(kap & bit) || M[4] * q < this.gizle) continue; const b = this.nv; for (let i = 0; i < n; i++) this.kose(M, x, y, z, c[i * 2] * r, u * q, c[i * 2 + 1] * r, 0, q, 0); for (let i = 1; i < n - 1; i++) if (q > 0) this.uc(b, b + i, b + i + 1); else this.uc(b, b + i + 1, b + i); } return this;
  }
  /** Yan kesiti z boyunca uzatır: eğimli zırh plakaları böyle çıkar. */
  kesit(nok, en, z = 0, tip, renk, pah = 0.025) { return this.ekle(hazir(`k|${nok}|${en}|${pah}`, () => new T.ExtrudeGeometry(new T.Shape(nok.map(([x, y]) => new T.Vector2(x, y))), { depth: en - pah * 2, bevelEnabled: true, bevelSize: pah, bevelThickness: pah, bevelSegments: 1 })), tip, renk, 0, 0, z - en / 2 + pah); }
  /** Üstten görünüş kesiti, yukarı doğru daralan kule. Tabanı kapalıdır: havaya uçunca içi görünmesin. */
  kule(nok, y, h, dar = 0.82, tip, renk) { return this.ekle(hazir(`u|${nok}|${y}|${h}|${dar}`, () => { const p = []; const n = nok.length; const v = (i, u) => { const [x, z] = nok[(i + n) % n]; return u ? [x * dar - 0.03, y + h, z * dar] : [x, y, z]; }; for (let i = 0; i < n; i++) { const [a, b, c, d] = [v(i, 0), v(i + 1, 0), v(i + 1, 1), v(i, 1)]; p.push(...a, ...c, ...b, ...a, ...d, ...c); if (i > 0 && i < n - 1) p.push(...v(0, 1), ...v(i + 1, 1), ...v(i, 1), ...v(0, 0), ...v(i, 0), ...v(i + 1, 0)); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }), tip, renk); }
  /** Kullanılmayan köşeleri ayıklayıp geometriyi verir. */
  bitir() {
    const { P, N, C, V, I, nv, ni } = this; const yeni = new Int32Array(nv).fill(-1); let m = 0; for (let i = 0; i < ni; i++) if (yeni[I[i]] < 0) yeni[I[i]] = m++;
    const p = new Float32Array(m * 3); const n = new Float32Array(m * 3); const c = new Float32Array(m * 3); const v = new Float32Array(m); const ix = new (m > 65535 ? Uint32Array : Uint16Array)(ni);
    for (let i = 0; i < nv; i++) { const j = yeni[i]; if (j < 0) continue; for (let q = 0; q < 3; q++) { p[j * 3 + q] = P[i * 3 + q]; n[j * 3 + q] = N[i * 3 + q]; c[j * 3 + q] = C[i * 3 + q]; } v[j] = V[i]; } for (let i = 0; i < ni; i++) ix[i] = yeni[I[i]];
    const g = new T.BufferGeometry(); for (const [ad, a, k] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['tip', v, 1]]) g.setAttribute(ad, new T.BufferAttribute(a, k)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere(); return g;
  }
}
/** Palet: tek tek baklalar, cer dişlisi, istikamet tekeri, yol tekerleri. Gövdeye, içe ve yere bakan yüzler üretilmez. */
function palet(k, L, H, en, z, teker, etek = 0) {
  const a = L / 2 - H * 0.72; const b = L / 2; const yol = [[-a, 0.04], [a, 0.04], [b - 0.05, H * 0.42], [b - 0.04, H * 0.72], [b - 0.2, H], [-b + 0.2, H], [-b + 0.03, H * 0.7], [-b + 0.05, H * 0.42]];
  const ks = yol.map((p, i) => { const q = yol[(i + 1) % yol.length]; return [p, q, Math.hypot(q[0] - p[0], q[1] - p[1])]; }); const top = ks.reduce((s, x) => s + x[2], 0); const n = Math.round(top / 0.16);
  for (const s of [-1, 1]) {
    const Z = z * s; const dis = s > 0 ? 16 : 32; let i = 0; let d = 0;
    // Alt sıra: üst ve yanlar. Üst sıra çamurluğun altında: yalnız dış yan. Uçlar burnun altından görünür: içi hariç hepsi.
    for (let j = 0; j < n; j++) { const u = j * top / n; while (u > d + ks[i][2]) d += ks[i++][2]; const [p, q, l] = ks[i]; const o = (u - d) / l; k.kutu([0.135, 0.06, en], [p[0] + (q[0] - p[0]) * o, p[1] + (q[1] - p[1]) * o, Z], METAL, '#2e2b28', [0, 0, Math.atan2(q[1] - p[1], q[0] - p[0])], 0, i === 0 ? 4 | 48 : i === 4 ? dis : 11 | 48); }
    const r = H * 0.33; const T0 = s > 0 ? 1 : 2; // tekerler iç içe dizili: etek varsa sırtları görünmez, içe bakan kapakları yalnız baştaki ve sondakinde
    for (let j = 0; j < teker; j++) { const x = -a * 1.03 + j * 2.06 * a / (teker - 1); const y = r + 0.07; k.silindir(EKSEN.z, r, r, en * 0.78, x, y, Z, LASTIK, null, 11, j && j < teker - 1 ? T0 : 3, etek < 0.25 ? 1 : 0).silindir(EKSEN.z, r * 0.76, r * 0.76, en * 0.9, x, y, Z, BOYA, null, 11, T0, 0).silindir(EKSEN.z, r * 0.3, r * 0.3, en * 1.04, x, y, Z, METAL, null, 8, T0, 0); }
    for (const e of [-1, 1]) k.boru(H * 0.27, H * 0.27, en * 0.8, [e * (b - H * 0.33), H * 0.62, Z], 'z', METAL, '#3b3835', 14);
    k.kutu([L - 0.1, 0.035, en + 0.09], [0, H + 0.07, Z + s * 0.02], BOYA); for (const e of [-1, 1]) k.kutu([0.24, 0.03, en + 0.07], [e * (b + 0.02), H - 0.01, Z + s * 0.02], BOYA, null, [0, 0, -e * 0.75]);
    if (etek) { const m = 6; const g = (L - 0.35) / m; const f = 7 | dis; k.kutu([L - 0.37, etek, 0.02], [0, H + 0.05 - etek / 2, Z + s * (en / 2 + 0.036)], LASTIK, null, null, 0, dis); for (let j = 0; j < m; j++) { const x = -(L - 0.35) / 2 + (j + 0.5) * g; k.kutu([g - 0.03, etek, 0.045], [x, H + 0.05 - etek / 2, Z + s * (en / 2 + 0.07)], BOYA, null, null, 0, f); if (etek > 0.4) for (let c = 0; c < 2; c++) k.kutu([g - 0.1, etek * 0.36, 0.07], [x, H - 0.05 - etek * (0.22 + c * 0.42), Z + s * (en / 2 + 0.12)], BOYA, null, null, 0, f); } }
  }
}
// Aşağıdaki parçalar bir yüzeye oturur: oturan yüzleri takla atarken bile görünmez.
function kapak(k, x, y, z, r = 0.17) { k.boru(r, r * 1.05, 0.06, [x, y, z], 'y', BOYA, null, 18, 1).boru(r * 0.8, r * 0.82, 0.035, [x, y + 0.045, z], 'y', BOYA, null, 18, 1).kutu([0.12, 0.025, 0.025], [x, y + 0.08, z], METAL, null, null, 0, ALTSIZ); for (let i = 0; i < 3; i++) { const a = i * PI / 1.5 + 0.3; k.kutu([0.05, 0.05, 0.08], [x + Math.cos(a) * r * 1.1, y + 0.015, z + Math.sin(a) * r * 1.1], CAM, '#1a2f38', [0, -a, 0], 0, ALTSIZ & ~2); } }
function makineli(k, x, y, z) { k.boru(0.025, 0.03, 0.16, [x - 0.05, y + 0.07, z], 'y', METAL, null, 5, 0).kutu([0.34, 0.09, 0.07], [x, y + 0.18, z], METAL, '#2b2c2c').boru(0.018, 0.022, 0.5, [x + 0.4, y + 0.19, z], 'x', METAL, '#2b2c2c', 8, 1).kutu([0.12, 0.12, 0.09], [x - 0.02, y + 0.16, z + 0.1], BOYA, null, null, 0, 31).kutu([0.03, 0.2, 0.32], [x + 0.13, y + 0.17, z], BOYA); }
function far(k, x, y, z) { k.boru(0.06, 0.05, 0.07, [x, y, z], 'x', METAL, null, 8, 1).silindir(EKSEN.x, 0.048, 0.048, 0.02, x + 0.04, y, z, ISIK, '#ffe9b8', 8, 1); }
function sis(k, x, y, z, s, n = 4) { const M = don(s * 0.65, 0, -0.75); for (let i = 0; i < n; i++) k.silindir(M, 0.036, 0.036, 0.17, x + i * 0.085, y, z, METAL, '#3a3d38', 6, 1); }
function anten(k, x, y, z, u = 1.1) { k.boru(0.03, 0.04, 0.08, [x, y, z], 'y', METAL, null, 5, 1).boru(0.006, 0.011, u, [x - 0.04, y + u / 2, z], 'y', METAL, SIYAH, 4, 0); }
function izgara(k, x, y, z, w, d, n = 7) { k.kutu([w, 0.02, d], [x, y, z], METAL, '#252626', null, 0, ALTSIZ); for (let i = 0; i < n; i++) k.kutu([0.022, 0.04, d * 0.95], [x - w / 2 + (i + 0.5) * w / n, y + 0.012, z], BOYA, null, [0, 0, 0.5], 0, 7); }
function yuk(k, x, y, z, w, d) { for (const e of [0, 0.13, 0.26]) { k.kutu([w, 0.018, 0.018], [x, y + e, z + d / 2], METAL, null, null, 0, 60).kutu([w, 0.018, 0.018], [x, y + e, z - d / 2], METAL, null, null, 0, 60).kutu([0.018, 0.018, d], [x - w / 2, y + e, z], METAL, null, null, 0, 15); } for (let i = 0; i < 3; i++) k.boru(0.1, 0.1, d / 3 - 0.05, [x + (i % 2) * 0.05, y + 0.1, z - d / 3 + i * d / 3], 'z', LASTIK, [BEZ, '#4a4a35', '#6b5f45'][i], 10); }
const halka = (r, t, a, b, yay = PI * 2) => hazir(`h|${r}|${t}|${a}|${b}|${yay}`, () => new T.TorusGeometry(r, t, a, b, yay));
function kablo(k, x0, x1, y, z) { k.boru(0.022, 0.022, x1 - x0, [(x0 + x1) / 2, y, z], 'x', METAL, '#33322f', 7, 0); for (const x of [x0, x1]) k.ekle(halka(0.05, 0.018, 4, 8), METAL, null, x, y, z, PI / 2); }
/** Tank topu: kalkan, ısı kılıfı kelepçeleri, duman tahliye silindiri, namlu ağzı freni. */
function topu(k, x, y, z, r, u, { fren = 2, tahliye = true, kalkan = true } = {}) {
  if (kalkan) k.kutu([0.28, r * 4.6, r * 6.4], [x + 0.03, y, z], BOYA, null, [0, 0, 0], 0.06).boru(r * 1.5, r * 2, 0.24, [x + 0.24, y, z], 'x', BOYA, null, 16, 1);
  k = k.n ??= new Kur(k.renk); // namlu ayrı parça: atışta geri teper
  k.boru(r * 0.88, r * 1.12, u, [x + u / 2, y, z], 'x', BOYA, null, 18, 0); for (let i = 1; i < 5; i++) k.boru(r * 1.13, r * 1.13, 0.025, [x + u * i / 5.2, y, z], 'x', METAL, null, 16, 0);
  if (tahliye) k.boru(r * 1.5, r * 1.5, u * 0.15, [x + u * 0.56, y, z], 'x', BOYA, null, 18); const uc = x + u;
  if (fren) { for (let i = 0; i < fren; i++) { const q = uc - 0.03 + i * r * 1.9; k.boru(r * 1.45, r * 1.45, r * 0.8, [q, y, z], 'x', METAL, '#30312f', 16).boru(r * 0.8, r * 0.8, r * 1.9, [q + r * 0.7, y, z], 'x', METAL, '#30312f', 12, 0); } const s = uc + fren * r * 1.9; k.boru(r * 1.4, r * 1.4, r * 0.5, [s, y, z], 'x', METAL, '#30312f', 16).silindir(EKSEN.x, r * 0.68, r * 0.68, 0.02, s + r * 0.27, y, z, LASTIK, '#050505', 8, 1, 0); } else k.boru(r * 1.05, r * 1.05, 0.1, [uc - 0.02, y, z], 'x', METAL, '#30312f').silindir(EKSEN.x, r * 0.62, r * 0.62, 0.02, uc + 0.035, y, z, LASTIK, '#050505', 8, 1, 0);
}
function era(k, x, y, z, nx, nz, a = 0) { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.kutu([0.17, 0.065, 0.21], [x + i * 0.185 * Math.cos(a), y + i * 0.185 * Math.sin(a), z + (j - (nz - 1) / 2) * 0.23], BOYA, null, [0, 0, a], 0, 5 | (i ? 0 : 2) | (j < nz - 1 ? 0 : 16) | (j ? 0 : 32)); }
function fuzeKutu(k, x, y, z) { k.kutu([0.7, 0.25, 0.25], [x, y, z], BOYA).silindir(EKSEN.x, 0.095, 0.095, 0.02, x + 0.355, y, z, LASTIK, '#0b0b0b', 8, 1, 0); for (const e of [-0.25, 0.25]) k.kutu([0.04, 0.28, 0.28], [x + e, y, z], METAL, null, null, 0); }
const simet = (n) => [...n.map(([x, z]) => [x, z]), ...[...n].reverse().filter(([, z]) => z).map(([x, z]) => [x, -z])];

/** Ayrı dosyadaki tasarımlara verilen araç takımı. namluKur: atışta geri tepen parça. */
const H = { palet, kapak, makineli, far, sis, anten, izgara, yuk, kablo, topu, era, fuzeKutu, simet, halka, namluKur: (u) => (u.n ??= new Kur(u.renk)), BOYA, METAL, LASTIK, CAM, ISIK, PARLAK, THREE: T };
const TASARIM = { 6: alevci, 7: obus, 8: mayinci, 9: hayalet, 10: dozer,
  1: ['#7d7046', (k, u, s) => { // Hafif keşif tankı, otomatik top
    palet(k, 2.5, 0.56, 0.32, 0.66, 6, s ? 0.24 : 0); k.kesit([[-1.2, 0.34], [0.8, 0.26], [1.24, 0.5], [0.55, 0.84], [-1.14, 0.88], [-1.27, 0.6]], 1.02).kutu([1.55, 0.2, 1.52], [-0.36, 0.77, 0], BOYA);
    izgara(k, -0.88, 0.9, 0, 0.5, 0.9); for (const z of [-0.42, 0.42]) far(k, 1.0, 0.72, z); k.boru(0.05, 0.05, 0.42, [-1.12, 0.8, 0.62], 'x', METAL, '#3f2f24'); kapak(k, 0.42, 0.87, 0.24, 0.13); kablo(k, -0.6, 0.35, 0.9, -0.66);
    u.kule(simet([[0.56, 0], [0.5, 0.26], [0.1, 0.5], [-0.5, 0.46], [-0.66, 0.24]]), 0.89, 0.36, 0.78); kapak(u, -0.22, 1.27, 0.16, 0.14); u.kutu([0.18, 0.14, 0.16], [0.2, 1.31, -0.2], BOYA).kutu([0.02, 0.09, 0.11], [0.3, 1.31, -0.2], CAM, '#16323c'); anten(u, -0.48, 1.25, -0.26, 0.9); sis(u, 0.0, 1.05, 0.52, 1, 3); sis(u, 0.0, 1.05, -0.52, -1, 3);
    if (s < 2) topu(u, 0.48, 1.06, 0, 0.05, [0.95, 1.15][s], { fren: 1, tahliye: false }); else for (const z of [-0.12, 0.12]) topu(u, 0.48, 1.06, z, 0.05, 1.2, { fren: 1, tahliye: false, kalkan: z > 0 });
    if (s >= 1) { era(k, 0.68, 0.82, 0, 3, 4, -0.46); fuzeKutu(u, 0.0, 1.12, 0.66); } if (s >= 2) { fuzeKutu(u, 0.0, 1.12, -0.66); fuzeKutu(u, 0.0, 1.38, 0.66); yuk(u, -0.76, 0.98, 0, 0.3, 0.8); makineli(u, -0.2, 1.33, 0.16); }
  }],
  2: ['#59653f', (k, u, s) => { // Ana muharebe tankı, kama kule
    palet(k, 3.15, 0.68, 0.4, 0.83, 7, [0.3, 0.44, 0.52][s]); k.kesit([[-1.52, 0.42], [1.05, 0.3], [1.62, 0.58], [0.72, 0.93], [-1.5, 0.97], [-1.6, 0.72]], 1.28).kutu([2.1, 0.22, 1.96], [-0.45, 0.88, 0], BOYA);
    izgara(k, -1.15, 1.0, 0.36, 0.52, 0.5); izgara(k, -1.15, 1.0, -0.36, 0.52, 0.5); for (const z of [-0.6, 0.6]) { far(k, 1.26, 0.78, z); k.boru(0.06, 0.06, 0.1, [-1.62, 0.8, z * 0.7], 'x', METAL, '#3f2f24').kutu([0.02, 0.05, 0.12], [-1.62, 0.7, z], ISIK, '#b1170c'); } kapak(k, 0.72, 0.95, 0.3, 0.15); kablo(k, -0.9, 0.3, 1.01, 0.88); k.kutu([0.62, 0.15, 0.2], [-0.3, 1.07, -0.86], BOYA).boru(0.02, 0.02, 0.7, [0.45, 1.03, -0.88], 'x', LASTIK, '#5a4630', 6);
    u.boru(0.66, 0.7, 0.07, [-0.05, 1.0, 0], 'y', METAL, null, 28, 2).kule(simet([[0.98, 0.14], [0.42, 0.72], [-0.7, 0.68], [-1.02, 0.5]]), 1.03, 0.43, 0.86); kapak(u, -0.22, 1.49, 0.3, 0.17); kapak(u, -0.25, 1.48, -0.28, 0.15); u.kutu([0.24, 0.2, 0.22], [0.26, 1.53, 0.34], BOYA).kutu([0.02, 0.13, 0.16], [0.385, 1.54, 0.34], CAM, '#173742'); yuk(u, -1.1, 1.08, 0, 0.32, 1.1); anten(u, -0.8, 1.46, 0.42); anten(u, -0.8, 1.46, -0.42, 0.9); sis(u, 0.0, 1.24, 0.74, 1); sis(u, 0.0, 1.24, -0.74, -1);
    topu(u, 0.78, 1.24, 0, [0.075, 0.085, 0.1][s], [1.55, 1.75, 1.95][s], { fren: s === 2 ? 1 : 0 }); if (s >= 1) { makineli(u, -0.18, 1.55, 0.3); era(k, 0.78, 0.94, 0, 4, 5, -0.38); }
    if (s >= 2) { for (const z of [-1, 1]) for (let i = 0; i < 4; i++) u.kutu([0.22, 0.24, 0.09], [0.5 - i * 0.25, 1.24, z * (0.74 - i * 0.012)], BOYA, null, [0, z * (i < 1 ? 0.75 : 0), 0]); u.boru(0.1, 0.1, 0.26, [-0.55, 1.6, 0], 'y', BOYA).boru(0.105, 0.105, 0.07, [-0.55, 1.66, 0], 'y', CAM, '#173742'); }
  }],
  3: ['#4c504b', (k, u, s) => { // Tank avcısı, alçak ve upuzun namlu
    palet(k, 2.95, 0.58, 0.36, 0.76, 6, s ? 0.34 : 0.16); k.kesit([[-1.42, 0.36], [1.1, 0.26], [1.52, 0.46], [0.2, 0.82], [-1.4, 0.8], [-1.48, 0.58]], 1.18).kutu([1.8, 0.16, 1.78], [-0.5, 0.74, 0], BOYA); izgara(k, 0.2, 0.84, -0.32, 0.4, 0.42); for (const z of [-0.5, 0.5]) far(k, 1.22, 0.62, z); kapak(k, 0.42, 0.79, 0.3, 0.13); kablo(k, -0.8, 0.25, 0.86, 0.82);
    u.kesit([[0.42, 0.86], [0.5, 1.0], [0.12, 1.24], [-1.02, 1.28], [-1.16, 0.9]], 1.02).kesit([[0.3, 0.88], [0.2, 1.14], [-0.95, 1.18], [-1.05, 0.9]], 1.3); kapak(u, -0.42, 1.3, 0.28, 0.15); u.kutu([0.3, 0.18, 0.2], [-0.1, 1.35, -0.26], BOYA).boru(0.07, 0.07, 0.02, [0.06, 1.36, -0.26], 'x', CAM, '#2b1650'); anten(u, -0.95, 1.28, 0.38); yuk(u, -1.28, 0.94, 0, 0.26, 0.95);
    topu(u, 0.4, 1.06, 0, [0.07, 0.078, 0.088][s], [2.0, 2.35, 2.7][s], { fren: 2 + (s > 1), tahliye: false });
    if (s >= 1) { for (const z of [-0.5, 0.5]) k.kutu([0.6, 0.07, 0.09], [-1.62, 0.46, z], METAL, null, [0, 0, 0.55]).kutu([0.06, 0.32, 0.36], [-1.88, 0.24, z], METAL, null, [0, 0, 0.3]); makineli(u, -0.4, 1.35, 0.28); } if (s >= 2) { for (let i = 0; i < 60; i++) { const h = (n) => { const q = Math.sin(i * 91.7 + n * 47.3) * 9173.1; return q - Math.floor(q); }; u.kutu([0.16 + h(1) * 0.16, 0.012, 0.05 + h(2) * 0.07], [-0.95 + h(3) * 1.35, 1.2 + h(4) * 0.12, (h(5) - 0.5) * 1.35], LASTIK, ['#3c4a24', '#5d6230', '#2d3a1e'][i % 3], [h(6) - 0.5, h(7) * 6, h(8) - 0.5], 0, 12); } }
  }],
  4: ['#6a5c3e', (k, u, s) => { // Paletli çok namlulu roketatar
    palet(k, 3.1, 0.66, 0.38, 0.82, 6, s > 1 ? 0.4 : 0.2); k.kesit([[-1.5, 0.4], [1.2, 0.3], [1.56, 0.56], [1.48, 0.84], [-1.5, 0.86]], 1.26).kutu([2.95, 0.1, 1.98], [0, 0.82, 0], BOYA).kesit([[0.62, 0.86], [1.54, 0.86], [1.36, 1.34], [0.62, 1.38]], 1.72);
    for (const z of [-0.5, 0, 0.5]) k.kutu([0.025, 0.24, 0.42], [1.45, 1.15, z], CAM, '#142a31', [0, 0, 0.36]); for (const z of [-0.87, 0.87]) k.kutu([0.4, 0.22, 0.02], [1.04, 1.15, z], CAM, '#142a31'); for (const z of [-0.72, 0.72]) far(k, 1.55, 0.72, z); kapak(k, 0.95, 1.38, 0.42, 0.15); anten(k, 0.7, 1.38, -0.7); if (s) makineli(k, 0.95, 1.42, 0.42); if (s > 1) sis(k, 0.75, 1.42, -0.6, -1);
    const [n, m] = [[4, 2], [5, 3], [6, 4]][s]; const c = 0.225; const W = n * c + 0.1; const H = m * c + 0.1; u.boru(0.5, 0.56, 0.12, [-0.5, 0.92, 0], 'y', METAL, null, 24); const e = 0.16; const oy = 1.06 + H / 2; const L = 1.75; const cx = -0.5; const D = don(0, 0, e - PI / 2);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const y = (j - (m - 1) / 2) * c; const z = (i - (n - 1) / 2) * c; const X = (q) => cx + q * Math.cos(e) - y * Math.sin(e); const Yy = (q) => oy + 0.05 + q * Math.sin(e) + y * Math.cos(e); u.silindir(D, 0.098, 0.098, L, X(0), Yy(0), z, BOYA, null, 12, 0); u.gizle = -0.3; for (const [b, q] of [[0.12, L / 2 - 0.06], [0.2, 0.1 - L / 2]]) u.silindir(D, 0.098, 0.098, b, X(q), Yy(q), z, BOYA, null, 12, 0, -1); u.gizle = -2; u.silindir(D, 0.098, 0.098, 0.02, X(L / 2 - 0.12), Yy(L / 2 - 0.12), z, LASTIK, '#070707', 12, 1, 0).silindir(D, 0.098, 0.098, 0.02, X(0.2 - L / 2), Yy(0.2 - L / 2), z, LASTIK, '#070707', 12, 2, 0).silindir(D, 0.001, 0.066, 0.2, X(L / 2 - 0.03), Yy(L / 2 - 0.03), z, PARLAK, '#7a1b12', 8, 0); }
    for (const q of [-0.62, 0, 0.62]) { const x = cx + q * Math.cos(e); const y = oy + 0.05 + q * Math.sin(e); for (const g of [-1, 1]) u.kutu([0.09, H, 0.04], [x, y, g * W / 2], METAL, null, [0, 0, e]).kutu([0.09, 0.04, W], [x - g * H / 2 * Math.sin(e), y + g * H / 2, 0], METAL, null, [0, 0, e]); } for (const z of [-0.3, 0.3]) u.boru(0.045, 0.06, 0.5, [-0.02, 1.08, z], 'y', METAL, '#8a8a86');
  }],
  5: ['#4f5338', (k, u, s) => { // Ağır tank
    palet(k, 3.7, 0.84, 0.54, 1.0, 8, [0.3, 0.5, 0.62][s]); k.kesit([[-1.8, 0.48], [1.3, 0.34], [1.86, 0.72], [1.22, 1.14], [-1.76, 1.2], [-1.9, 0.86]], 1.5).kutu([2.7, 0.26, 2.42], [-0.35, 1.08, 0], BOYA); for (const z of [-0.5, 0.5]) { izgara(k, -1.32, 1.23, z, 0.62, 0.68, 9); k.boru(0.1, 0.11, 0.5, [-1.94, 1.12, z * 0.8], 'y', METAL, '#3c2c22').kutu([0.02, 0.06, 0.14], [-1.92, 0.86, z * 1.5], ISIK, '#b1170c'); } for (const z of [-0.72, 0.72]) far(k, 1.42, 1.02, z); kapak(k, 0.95, 1.19, 0.42, 0.17); kapak(k, 0.95, 1.19, -0.42, 0.17); kablo(k, -1.0, 0.6, 1.25, 1.1); kablo(k, -1.0, 0.6, 1.25, -1.1); for (let i = 0; i < 7; i++) k.kutu([0.1, 0.16, 0.24], [1.68, 0.8, -0.75 + i * 0.25], METAL, '#2e2b28', [0, 0, -0.55]);
    u.boru(0.86, 0.92, 0.09, [-0.15, 1.24, 0], 'y', METAL, null, 30, 2).kule(simet([[0.86, 0.42], [0.55, 0.86], [-0.95, 0.88], [-1.3, 0.6]]), 1.28, 0.62, 0.86); u.boru(0.25, 0.27, 0.22, [-0.42, 1.98, 0.42], 'y', BOYA, null, 20); kapak(u, -0.42, 2.09, 0.42, 0.2); kapak(u, -0.35, 1.93, -0.35, 0.18); anten(u, -1.05, 1.88, 0.55, 1.3); anten(u, -1.05, 1.88, -0.55, 1.1); yuk(u, -1.42, 1.36, 0, 0.36, 1.35); sis(u, 0.05, 1.6, 0.9, 1); sis(u, 0.05, 1.6, -0.9, -1);
    if (s < 2) topu(u, 0.78, 1.6, 0, [0.125, 0.14][s], [1.8, 2.0][s], { fren: 2 }); else for (const z of [-0.24, 0.24]) topu(u, 0.78, 1.6, z, 0.12, 2.1, { fren: 2, kalkan: false });
    if (s) { makineli(u, -0.4, 2.12, 0.42); era(k, 1.0, 1.2, 0, 4, 6, -0.6); for (const z of [-1, 1]) for (let i = 0; i < 5; i++) u.kutu([0.26, 0.4, 0.11], [0.35 - i * 0.29, 1.56, z * 0.93], BOYA); } if (s > 1) { fuzeKutu(u, -0.6, 2.06, -0.62); fuzeKutu(u, -0.6, 2.06, -0.34); }
  }],
};
/** Yayıncının tankı: takılan her silah üstünde görünür. */
function yayinci(k, u, silah, sv) {
  const q = (x) => silah[x] ?? 0; const s = sv >= 14 ? 2 : sv >= 6 ? 1 : 0;
  palet(k, 3.3, 0.72, 0.44, 0.88, 7, 0.26 + q('zirh') * 0.075); k.kesit([[-1.6, 0.44], [1.1, 0.32], [1.7, 0.62], [0.8, 1.0], [-1.58, 1.04], [-1.68, 0.76]], 1.36).kutu([2.25, 0.24, 2.08], [-0.45, 0.94, 0], BOYA); izgara(k, -1.2, 1.07, 0, 0.55, 1.1, 8); for (const z of [-0.62, 0.62]) { far(k, 1.34, 0.84, z); k.kutu([0.02, 0.06, 0.13], [-1.7, 0.78, z], ISIK, '#c21a0e'); } kapak(k, 0.8, 1.02, 0.32, 0.15); kablo(k, -0.9, 0.3, 1.09, 0.92);
  if (q('zirh')) era(k, 0.84, 1.02, 0, 4, 6, -0.4); if (q('hiz')) for (const z of [-0.5, 0.5]) { const b = 0.09 + q('hiz') * 0.012; k.boru(b, b, 0.5, [-1.72, 1.0, z], 'x', METAL, '#5b4030').boru(b * 0.75, b * 0.75, 0.02, [-1.98, 1.0, z], 'x', ISIK, '#ff5a14'); }
  if (q('mayin')) for (let i = 0; i < 1 + q('mayin'); i++) k.boru(0.17, 0.18, 0.08, [-1.0 + (i % 2) * 0.38, 1.13 + Math.floor(i / 2) * 0.09, -0.86], 'y', METAL, '#4b4a2c', 18); if (q('tamir')) k.kutu([0.55, 0.24, 0.26], [-0.55, 1.18, 0.9], BOYA).kutu([0.2, 0.01, 0.06], [-0.55, 1.305, 0.9], PARLAK, '#d8d8d0').kutu([0.06, 0.01, 0.2], [-0.55, 1.305, 0.9], PARLAK, '#d8d8d0'); if (q('drone')) k.boru(0.36, 0.38, 0.05, [-1.12, 1.12, 0], 'y', METAL, '#2b2f31', 20).boru(0.2, 0.2, 0.06, [-1.12, 1.125, 0], 'y', PARLAK, '#e0a21c', 16); if (q('kalkan')) for (const z of [-1, 1]) for (const x of [-0.9, 0.6]) k.boru(0.07, 0.1, 0.26, [x, 1.2, z * 0.98], 'y', METAL).boru(0.055, 0.055, 0.05, [x, 1.35, z * 0.98], 'y', ISIK, '#3fa8ff', 8);
  const g = 1 + s * 0.07; u.boru(0.7, 0.74, 0.08, [-0.05, 1.08, 0], 'y', METAL, null, 28, 2).kule(simet([[1.02, 0.2], [0.5, 0.78], [-0.74, 0.74], [-1.06, 0.54]]).map(([x, z]) => [x * g, z * g]), 1.11, 0.46, 0.85); kapak(u, -0.24, 1.61, 0.32, 0.18); kapak(u, -0.28, 1.6, -0.3, 0.15); u.kutu([0.26, 0.2, 0.24], [0.28, 1.65, 0.36], BOYA).kutu([0.02, 0.13, 0.17], [0.415, 1.66, 0.36], CAM, '#1c4a5a'); yuk(u, -1.16 * g, 1.16, 0, 0.32, 1.15); anten(u, -0.84, 1.58, 0.46); if (s) { makineli(u, -0.2, 1.67, 0.32); sis(u, 0.0, 1.34, 0.82, 1); sis(u, 0.0, 1.34, -0.82, -1); }
  const n = [1, 1, 1, 2, 2, 3][q('top') || 1]; for (let i = 0; i < n; i++) topu(u, 0.82, 1.34, (i - (n - 1) / 2) * 0.27, (n > 1 ? 0.068 : 0.082) + q('top') * 0.005, 1.6 + s * 0.12, { fren: q('top') > 1 ? 1 : 0, kalkan: n === 1 }); if (n > 1) u.kutu([0.26, 0.4, n * 0.32], [0.86, 1.34, 0], BOYA);
  if (q('sacma')) for (const z of q('sacma') > 2 ? [-1, 1] : [1]) { u.kutu([0.5, 0.2, 0.2], [0.0, 1.36, z * 0.95], BOYA); for (let i = 0; i < 6; i++) u.boru(0.024, 0.024, 0.62, [0.5, 1.36 + Math.sin(i * PI / 3) * 0.06, z * 0.95 + Math.cos(i * PI / 3) * 0.06], 'x', METAL, '#2b2c2c', 7); u.boru(0.095, 0.095, 0.04, [0.72, 1.36, z * 0.95], 'x', METAL); }
  if (q('lazer')) { const g = 0.1 + q('lazer') * 0.012; u.kutu([0.62, g * 2.4, g * 2.8], [0.12, 1.74, -0.02], BOYA).boru(g * 0.8, g, 0.5, [0.62, 1.74, -0.02], 'x', METAL, '#2a2d30', 11).boru(g * 0.62, g * 0.62, 0.03, [0.885, 1.74, -0.02], 'x', ISIK, '#29f0d6', 11); } if (q('hava')) u.boru(0.03, 0.04, 0.34, [-0.86, 1.74, -0.34], 'y', METAL).ekle(new T.SphereGeometry(0.2, 12, 5, 0, PI * 2, 0, PI / 2.6), METAL, '#9a9c98', -0.8, 1.86, -0.34, 0, 0, PI + 0.8);
  if (q('roket')) { const m = q('roket'); for (const z of [-1, 1]) for (let i = 0; i < Math.ceil((m + (z > 0 ? 1 : 0)) / 2); i++) fuzeKutu(u, -0.5, 1.7 + Math.floor(i / 2) * 0.27, z * (0.42 + (i % 2) * 0.28)); } if (q('simsek')) { u.boru(0.05, 0.08, 0.62, [-0.72, 1.86, 0], 'y', METAL, '#4a3a2c'); for (let i = 0; i < 4; i++) u.ekle(halka(0.13 - i * 0.017, 0.026, 6, 12), METAL, '#a5673a', -0.72, 1.7 + i * 0.13, 0, PI / 2); u.ekle(hazir(`s|${q('simsek')}`, () => new T.SphereGeometry(0.1 + q('simsek') * 0.01, 12, 8)), ISIK, '#86cfff', -0.72, 2.24, 0); }
}
/** Drift arabası: alçak kupe, geniş çamurluklar, spoyler. */
export function arabaGeo() {
  const k = new Kur('#5a0fa8', GIZLE); const R = '#5a0fa8'; const K = '#0c0d0f'; const teker = (x, z) => { const s = Math.sign(z); const T0 = s > 0 ? 1 : 2; k.boru(0.36, 0.36, 0.28, [x, 0.36, z], 'z', LASTIK, '#101010', 28, T0).silindir(EKSEN.z, 0.26, 0.26, 0.285, x, 0.36, z, LASTIK, '#050505', 16, T0, 0); for (let i = 0; i < 10; i++) { const a = i * PI / 5; k.kutu([0.035, 0.24, 0.03], [x + Math.cos(a) * 0.125, 0.36 + Math.sin(a) * 0.125, z + s * 0.145], PARLAK, '#c9cbd0', [0, 0, a - PI / 2], 0, 3 | (s > 0 ? 16 : 32)); } k.ekle(halka(0.25, 0.017, 4, 20), PARLAK, '#d6d8dc', x, 0.36, z + s * 0.145).boru(0.045, 0.045, 0.04, [x, 0.36, z + s * 0.15], 'z', PARLAK, '#c21a0e', 10, T0); };
  const govde = [[-2.08, 0.3], [-2.16, 0.62], [-2.1, 0.86], [-1.45, 0.93], [-0.6, 0.93], [0.75, 0.88], [1.6, 0.74], [2.1, 0.56], [2.2, 0.36], [2.12, 0.22], [1.72, 0.22], [1.66, 0.52], [1.36, 0.72], [1.06, 0.52], [1.0, 0.2], [-0.98, 0.2], [-1.04, 0.52], [-1.34, 0.72], [-1.64, 0.52], [-1.7, 0.26]];
  k.kesit(govde, 1.72, 0, PARLAK, R, 0.09).kesit(govde.map(([x, y]) => [x * 0.97, y * 0.96]), 1.2, 0, LASTIK, K); k.kesit([[-1.62, 0.9], [-0.92, 1.3], [-0.1, 1.36], [0.78, 0.88]], 1.36, 0, CAM, '#0b1417', 0.07).kesit([[-0.98, 1.285], [-0.86, 1.33], [-0.1, 1.385], [0.06, 1.33]], 1.24, 0, PARLAK, R, 0.03);
  for (const z of [-1, 1]) { for (const [a, b] of [[[0.8, 0.9], [0.0, 1.35]], [[-0.45, 0.92], [-0.42, 1.34]], [[-1.6, 0.92], [-0.95, 1.3]]]) { const dx = b[0] - a[0]; const dy = b[1] - a[1]; k.kutu([Math.hypot(dx, dy), 0.06, 0.05], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z * 0.665], PARLAK, R, [0, 0, Math.atan2(dy, dx)]); } k.kutu([1.95, 0.07, 0.12], [0.02, 0.19, z * 0.87], LASTIK, K).kutu([0.16, 0.12, 0.2], [0.55, 0.98, z * 0.9], PARLAK, R).kutu([0.16, 0.035, 0.02], [-0.3, 0.8, z * 0.865], METAL); k.kutu([0.12, 0.09, 0.42], [2.08, 0.55, z * 0.58], CAM, '#20262b', [0, 0, -0.4]).kutu([0.05, 0.04, 0.34], [2.13, 0.56, z * 0.58], ISIK, '#f3f7ff', [0, 0, -0.4]).kutu([0.03, 0.08, 0.5], [-2.16, 0.72, z * 0.52], ISIK, '#e01208').boru(0.06, 0.06, 0.16, [-2.13, 0.3, z * 0.4], 'x', PARLAK, '#b9bbc0'); teker(1.36, z * 0.82); teker(-1.34, z * 0.84); for (const x of [1.36, -1.34]) k.ekle(halka(0.44, 0.05, 6, 16, PI), PARLAK, R, x, 0.38, z * 0.87); k.kutu([0.06, 0.3, 0.05], [-1.86, 1.05, z * 0.5], LASTIK, K); }
  k.kutu([0.36, 0.035, 1.75], [-1.9, 1.22, 0], LASTIK, K, [0, 0, 0.13]).kutu([0.4, 0.035, 1.72], [2.12, 0.18, 0], LASTIK, K).kutu([0.05, 0.16, 1.0], [2.19, 0.34, 0], LASTIK, K).kutu([0.3, 0.12, 1.2], [-2.1, 0.24, 0], LASTIK, K); for (const z of [-0.24, 0.24]) k.kutu([1.15, 0.008, 0.16], [1.3, 0.855, z], PARLAK, '#e6e6e6', [0, 0, -0.155]); for (const z of [-0.3, 0.3]) k.kutu([0.3, 0.02, 0.18], [1.0, 0.9, z * 1.7], LASTIK, K, [0, 0, -0.1]);
  return k.bitir();
}
const GIZLE = -0.93; // gövde altı: kamera ufkun en az 32 derece üstünde, gövde en çok 10 derece yatar
const bitir = (k, u) => { const g = [k.bitir(), u.bitir()]; if (u.n) { g.push(u.n.bitir()); g[2].computeBoundingBox(); } g.uc = u.n ? g[2].boundingBox.max.x : 0.55; g.yuk = u.n ? (g[2].boundingBox.max.y + g[2].boundingBox.min.y) / 2 : 1.65; return g; };
const onbellek = new Map();
export function tankGeo(tur, s, dev = false) { const ad = `${tur}|${s}|${dev}`; if (!onbellek.has(ad)) { const [r, f] = TASARIM[tur]; const renk = dev ? '#5e1d17' : r; const k = new Kur(renk, GIZLE); const u = new Kur(renk); f(k, u, s, H); onbellek.set(ad, bitir(k, u)); } return onbellek.get(ad); }
const yayDepo = new Map(); // son 8 kurulum saklanır: seçilen önizleme yeniden kurulmaz. dispose() edilse de three yeniden yükler.
export function yayinciGeo(silah, sv) {
  const ad = `${sv >= 14 ? 2 : sv >= 6 ? 1 : 0}|${Object.keys(silah).filter((x) => silah[x]).sort().map((x) => x + silah[x])}`; let g = yayDepo.get(ad);
  if (g) yayDepo.delete(ad); else { const k = new Kur('#38464f', GIZLE); const u = new Kur('#38464f'); yayinci(k, u, silah, sv); g = bitir(k, u); }
  yayDepo.set(ad, g); if (yayDepo.size > 8) yayDepo.delete(yayDepo.keys().next().value); return g;
}
/** Serbest parça. gizle verilirse (ör. -0.93) yere bakan yüzler üretilmez; yalnız devrilmeyen şeylerde kullan. */
export function parca(renk, kur, gizle = -2) { const k = new Kur(renk, gizle); kur(k); return k.bitir(); }
export const TIP = { BOYA, METAL, LASTIK, CAM, ISIK, PARLAK };
