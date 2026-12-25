// İsimler, can çubukları, uçan yazılar: ayrı 2B tuval yerine sahnenin tuvaline tek çağrıda basılır.
// Her yazı bir kez çizilip atlasa konur; karede yalnız konum ve saydamlık yollanır.
import * as T from 'three';

const PAY = 1; // etiket çevresindeki boş piksel: komşu sızmasın
const ALAN = 12; // örnek başına sayı: kutu(4) atlas(4) renk(4)
const DIS = '#15181a'; // yazı kenarlığı

const TEPE = `precision highp float;
uniform vec4 gorus; uniform float tuvalBoy; in vec3 position; in vec4 kutu; in vec4 yer; in vec4 renk;
out vec2 p; flat out vec4 k; flat out vec4 a; flat out vec4 c;
void main() { // dörtgen tam piksellere taşar, kenarı parça gölgelendirici yumuşatır
  p = mix(floor(kutu.xy), ceil(kutu.xy + kutu.zw), position.xy); k = kutu; a = yer; c = renk;
  gl_Position = vec4((vec2(p.x, tuvalBoy - p.y) - gorus.xy) / gorus.zw * 2. - 1., 0., 1.); // görüş alanı yuvarlamadan tuvalden 1 piksel farklı olabilir
}`;
const PARCA = `precision highp float;
uniform sampler2D atlas; uniform vec2 atlasBoy;
in vec2 p; flat in vec4 k; flat in vec4 a; flat in vec4 c; out vec4 cikti;
void main() {
  if (a.w > .5) { vec2 o = clamp(min(p + .5, k.xy + k.zw) - max(p - .5, k.xy), 0., 1.); cikti = c * o.x * o.y; }
  else { vec2 t = clamp((p - k.xy) * a.z, vec2(-.5), k.zw * a.z + .5); cikti = texture(atlas, (a.xy + t) / atlasBoy) * c; }
}`;

export function etiketKur(r) {
  const tuval = r.domElement; const enBuyuk = Math.min(4096, r.capabilities.maxTextureSize); const EN = enBuyuk; // atlas eni: uzun adlar da tek parça sığar
  let w = 1; let h = 1; let istPo = 1; // istenen
  let po = 0; let ox = 1; let oy = 1; let tw = 0; let th = 0; // gerçek: tuvalin o anki piksel oranı
  let kare = 0; let n = 0; let boy = 1024;

  /* ---------- atlas ---------- */
  const dokuYap = () => { const d = new T.DataTexture(null, EN, boy); d.source.dataReady = false; d.minFilter = d.magFilter = T.LinearFilter; d.generateMipmaps = false; d.flipY = false; d.premultiplyAlpha = true; d.needsUpdate = true; return d; };
  let atlas = dokuYap();
  let raflar; // { y, h, dolu, bos: [[x, en], ...] } y sırasında, boşluksuz
  const depo = new Map(); // yazı -> etiketler
  const hepsi = new Set();
  const temizle = () => { depo.clear(); hepsi.clear(); raflar = [{ y: 0, h: boy, dolu: 0, bos: [[0, EN]] }]; };
  temizle();

  const rafta = (raf, en) => { for (let i = 0; i < raf.bos.length; i++) { const b = raf.bos[i]; if (b[1] < en) continue; const x = b[0]; b[0] += en; b[1] -= en; if (!b[1]) raf.bos.splice(i, 1); raf.dolu++; return x; } return -1; };
  function yerBul(e, en, yuk) {
    // Önce boyu yakın, yeri olan raf; yoksa boş raftan yeni raf kes
    for (const raf of raflar) if (raf.dolu && raf.h >= yuk && raf.h <= yuk * 1.25 + 2) { const x = rafta(raf, en); if (x >= 0) { e.raf = raf; e.x = x; return true; } }
    let sec = -1; for (let i = 0; i < raflar.length; i++) if (!raflar[i].dolu && raflar[i].h >= yuk && (sec < 0 || raflar[i].h < raflar[sec].h)) sec = i;
    if (sec >= 0) { const raf = raflar[sec]; if (raf.h > yuk) { raflar.splice(sec + 1, 0, { y: raf.y + yuk, h: raf.h - yuk, dolu: 0, bos: [[0, EN]] }); raf.h = yuk; } e.raf = raf; e.x = rafta(raf, en); return true; }
    for (const raf of raflar) if (raf.h >= yuk) { const x = rafta(raf, en); if (x >= 0) { e.raf = raf; e.x = x; return true; } }
    return false;
  }
  function at(e) {
    hepsi.delete(e); const l = depo.get(e.m); l.splice(l.indexOf(e), 1); if (!l.length) depo.delete(e.m);
    const raf = e.raf; const bos = raf.bos; raf.dolu--;
    if (raf.dolu) { let i = 0; while (i < bos.length && bos[i][0] < e.x) i++; bos.splice(i, 0, [e.x, e.en]); if (i + 1 < bos.length && bos[i][0] + bos[i][1] === bos[i + 1][0]) { bos[i][1] += bos[i + 1][1]; bos.splice(i + 1, 1); } if (i && bos[i - 1][0] + bos[i - 1][1] === bos[i][0]) { bos[i - 1][1] += bos[i][1]; bos.splice(i, 1); } return; }
    // Raf boşaldı: komşu boş raflarla birleşsin
    raf.bos = [[0, EN]]; const i = raflar.indexOf(raf); const alt = raflar[i + 1]; const ust = raflar[i - 1];
    if (alt && !alt.dolu) { raf.h += alt.h; raflar.splice(i + 1, 1); } if (ust && !ust.dolu) { ust.h += raf.h; raflar.splice(i, 1); }
  }
  function yerAc(e, en, yuk) {
    if (yerBul(e, en, yuk)) return true;
    // En uzun süredir görünmeyenler çıkar; bu karede kullanılana dokunulmaz
    const eski = [...hepsi].filter((x) => x.kare < kare).sort((x, y) => x.kare - y.kare);
    for (let i = 0; i < eski.length;) { for (const son = Math.min(eski.length, i + 16); i < son; i++) at(eski[i]); if (yerBul(e, en, yuk)) return true; }
    // Hepsi ekranda: atlas uzar, yerler aynı kalır
    while (boy * 2 <= enBuyuk) { const son = raflar.at(-1); if (son.dolu) raflar.push({ y: boy, h: boy, dolu: 0, bos: [[0, EN]] }); else son.h += boy; boy *= 2; atlas.dispose(); atlas = mat.uniforms.atlas.value = dokuYap(); mat.uniforms.atlasBoy.value.set(EN, boy); for (const x of hepsi) bas(x); if (yerBul(e, en, yuk)) return true; }
    return false;
  }

  /* ---------- yazıyı atlasa basma ---------- */
  const kalem = document.createElement('canvas'); const g = kalem.getContext('2d', { willReadFrequently: true });
  const kaynak = new T.Texture(kalem); const bolge = new T.Box2(); const hedef = new T.Vector3();
  const font = (b) => `800 ${b}px "Trebuchet MS",sans-serif`;
  function bas(e) {
    const b = e.px * po * e.s; kalem.width = e.w + PAY * 2; kalem.height = e.h + PAY * 2; const x = PAY + e.w / 2; const y = PAY + b * 1.2;
    g.font = font(b); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = b / 4; g.strokeStyle = DIS; g.strokeText(e.m, x, y); g.fillStyle = e.renk; g.fillText(e.m, x, y);
    bolge.min.set(0, 0); bolge.max.set(kalem.width, kalem.height); hedef.set(e.x, e.raf.y, 0); r.copyTextureToTexture(kaynak, atlas, bolge, hedef);
  }
  function etiketYap(m, px, renk) {
    const b = px * po; g.font = font(b); let en = Math.ceil(g.measureText(m).width + b * 0.7); let yuk = Math.ceil(b * 1.7); let s = 1;
    // Atlasa sığmayan dev yazı küçük basılıp büyütülür
    const sig = Math.min((EN - PAY * 2) / en, (512 - PAY * 2) / yuk); if (sig < 1) { s = sig; en = Math.max(1, Math.floor(en * s)); yuk = Math.max(1, Math.floor(yuk * s)); }
    const e = { m, px, renk, w: en, h: yuk, s, en: en + PAY * 2, x: 0, raf: null, kare }; if (!yerAc(e, e.en, yuk + PAY * 2)) return null;
    const l = depo.get(m); if (l) l.push(e); else depo.set(m, [e]); hepsi.add(e); bas(e); return e;
  }

  /* ---------- tek çağrılık çizim ---------- */
  const mat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: TEPE, fragmentShader: PARCA, uniforms: { gorus: { value: new T.Vector4(0, 0, 1, 1) }, tuvalBoy: { value: 1 }, atlas: { value: atlas }, atlasBoy: { value: new T.Vector2(EN, boy) } }, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
  let veri; let tampon; const mesh = new T.Mesh(undefined, mat); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const sahne = new T.Scene(); sahne.matrixWorldAutoUpdate = false; sahne.add(mesh); const kam = new T.Camera();
  function yerAyir(adet) {
    const eski = veri; veri = new Float32Array(adet * ALAN); if (eski) { veri.set(eski); mesh.geometry.dispose(); }
    tampon = new T.InstancedInterleavedBuffer(veri, ALAN).setUsage(T.DynamicDrawUsage); const geo = new T.InstancedBufferGeometry(); geo.setIndex([0, 1, 2, 2, 1, 3]);
    geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0], 3)); ['kutu', 'yer', 'renk'].forEach((ad, i) => geo.setAttribute(ad, new T.InterleavedBufferAttribute(tampon, 4, i * 4))); geo.instanceCount = 0; mesh.geometry = geo;
  }
  yerAyir(256);
  // İlk kullanımda takılmasın
  r.initTexture(atlas); r.compile(sahne, kam);
  tuval.addEventListener('webglcontextrestored', temizle);

  const ekle = (x, y, en, yuk, ax, ay, s, tur, kr, kg, kb, ka) => {
    if ((n + 1) * ALAN > veri.length) yerAyir(veri.length / ALAN * 2);
    let i = n++ * ALAN; veri[i++] = x; veri[i++] = y; veri[i++] = en; veri[i++] = yuk; veri[i++] = ax; veri[i++] = ay; veri[i++] = s; veri[i++] = tur; veri[i++] = kr; veri[i++] = kg; veri[i++] = kb; veri[i] = ka;
  };
  // Renk sRGB olarak kalır; çarpılmış saydamlık
  const renkler = new Map();
  function renkCoz(renk) {
    let c = renkler.get(renk); if (c) return c; if (renkler.size > 500) renkler.clear();
    g.fillStyle = '#000'; g.fillStyle = renk; const s = g.fillStyle; const v = s[0] === '#' ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) : s.match(/[\d.]+/g).map(Number); const a = v[3] ?? 1;
    c = [v[0] / 255 * a, v[1] / 255 * a, v[2] / 255 * a, a]; renkler.set(renk, c); return c;
  }
  function olc() { // tuvalin gerçek boyu; oran değiştiyse yazılar yeni oranda basılır
    tw = tuval.width; th = tuval.height; ox = tw / w; oy = th / h; const yeni = Math.abs(ox - istPo) * w < 1.5 ? istPo : ox; if (yeni !== po) { po = yeni; temizle(); }
  }

  return {
    /** w, h: CSS boyu; po: tuvalin piksel oranı (r.getPixelRatio()). */
    boyut(yw, yh, ypo) { w = Math.max(1, yw); h = Math.max(1, yh); istPo = ypo || r.getPixelRatio(); olc(); },
    basla() { kare++; n = 0; if (tuval.width !== tw || tuval.height !== th) olc(); },
    /** x yazının ortası, y taban çizgisi (CSS pikseli). */
    yaz(metin, x, y, px, renk, alfa = 1) {
      if (!(alfa > 0)) return; const m = String(metin); px = Math.round(px); if (!m || !(px > 0)) return; if (alfa > 1) alfa = 1; let e = null;
      const l = depo.get(m); if (l) for (const o of l) if (o.px === px && o.renk === renk) { e = o; break; }
      if (!e && !(e = etiketYap(m, px, renk))) return; e.kare = kare; const en = e.w / e.s; const yuk = e.h / e.s;
      ekle(x * ox - en / 2, y * oy - px * po * 1.2, en, yuk, e.x + PAY, e.raf.y + PAY, e.s, 0, alfa, alfa, alfa, alfa);
    },
    kutu(x, y, en, yuk, renk, alfa = 1) {
      if (!(en > 0 && yuk > 0 && alfa > 0)) return; if (alfa > 1) alfa = 1; const c = renkCoz(renk);
      ekle(x * ox, y * oy, en * ox, yuk * oy, 0, 0, 1, 1, c[0] * alfa, c[1] * alfa, c[2] * alfa, c[3] * alfa);
    },
    /** Sahne çizildikten hemen sonra, aynı karede çağrılır. */
    ciz() {
      if (!n) return; tampon.clearUpdateRanges(); tampon.addUpdateRange(0, n * ALAN); tampon.needsUpdate = true; mesh.geometry.instanceCount = n; r.getCurrentViewport(mat.uniforms.gorus.value); mat.uniforms.tuvalBoy.value = th;
      const sil = r.autoClear; const sifir = r.info.autoReset; r.autoClear = false; r.info.autoReset = false; r.render(sahne, kam); r.autoClear = sil; r.info.autoReset = sifir;
    },
    /** Test için. */
    bilgi: () => ({ adet: n, etiket: hepsi.size, raf: raflar.length, atlas: [EN, boy], po }),
  };
}
