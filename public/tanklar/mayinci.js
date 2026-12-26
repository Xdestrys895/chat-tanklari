// Mayıncı: alçak paletli mayın döşeyici. Önde yana kaçık dar kabin, ortada küçük silah kulesi, arkada geriye doğru yükselen V rampalar ve bırakma oluğu.
// Rampalar kendi eğik eksenlerinde kurulur: q rampa boyunca geriye, n yüzeyden dışarı, w enine.
const SARI = '#e0a80c'; const KARA = '#121212'; const MAYIN = '#7d7748'; const KOYU = '#2c302f'; const R = 0.165;

/** Eğik parça ekseni. kutu dönüşü [0, ry, rz] ile aynı matris. */
function eksen(x0, y0, z0, ry, rz) {
  const c = Math.cos(ry); const d = Math.sin(ry); const e = Math.cos(rz); const f = Math.sin(rz); const M = [c * e, -c * f, d, f, e, 0, -d * e, d * f, c];
  return { M, rot: [0, ry, rz], P: (q, n, w) => [x0 - M[0] * q + M[1] * n + M[2] * w, y0 - M[3] * q + M[4] * n, z0 - M[6] * q + M[7] * n + M[8] * w] };
}
/** Tanksavar mayını: gövde, basınç plakası, kırmızı nokta. p gövdenin tabanı. ust: üstü görünüyor mu. */
function mayin(k, H, E, q, n, w, ust = true, r = R) {
  const a = E.P(q, n + 0.045, w); k.silindir(E.M, r * 0.94, r, 0.09, ...a, H.LASTIK, MAYIN, ust ? 10 : 8, ust ? 1 : 0); if (!ust) return;
  k.silindir(E.M, r * 0.5, r * 0.56, 0.035, ...E.P(q, n + 0.107, w), H.LASTIK, '#33321f', 6, 1).silindir(E.M, 0.058, 0.058, 0.02, ...E.P(q, n + 0.122, w), H.LASTIK, '#e01005', 7, 1, 0);
}
/** Sarı siyah tehlike şeridi: w boyunca n parça. */
function serit(k, H, E, q, n, en, h, boy, adet) { const g = en / adet; for (let i = 0; i < adet; i++) k.kutu([boy, h, g], E.P(q, n, -en / 2 + (i + 0.5) * g), H.PARLAK, i % 2 ? KARA : SARI, E.rot, 0, 7 | (i ? 0 : 32) | (i < adet - 1 ? 0 : 16)); }

export default ['#115058', (k, u, s, H) => {
  const { BOYA, METAL, LASTIK, CAM, ISIK, PARLAK } = H;
  /* gövde */
  H.palet(k, 2.75, 0.6, 0.36, 0.8, 6, [0.2, 0.28, 0.36][s]);
  k.kesit([[-1.36, 0.38], [0.95, 0.28], [1.44, 0.52], [0.86, 0.8], [-1.34, 0.84], [-1.42, 0.62]], 1.22).kutu([2.2, 0.16, 1.86], [-0.27, 0.77, 0], BOYA);
  for (const z of [-0.5, 0.5]) H.far(k, 1.24, 0.7, z);
  // Dar kabin solda, sağda ızgara ve kapak
  k.kesit([[0.54, 0.82], [1.12, 0.74], [0.93, 1.08], [0.82, 1.2], [0.54, 1.2]], 0.66, -0.42, BOYA); k.kutu([0.02, 0.1, 0.46], [1.055, 0.965, -0.42], CAM, '#0f2329', [0, 0, 0.51]).kutu([0.2, 0.1, 0.02], [0.76, 1.06, -0.752], CAM, '#0f2329', null, 0, 32).kutu([0.2, 0.1, 0.02], [0.76, 1.06, -0.088], CAM, '#0f2329', null, 0, 16);
  H.kapak(k, 0.68, 1.21, -0.42, 0.13); H.izgara(k, 0.68, 0.862, 0.4, 0.4, 0.5, 6);

  /* arka rampalar */
  const egim = s ? 0.52 : 0.36; const sira = s ? 4 : 3; const L = sira * 0.35 + 0.06; const W = 0.74; const x0 = -0.62; const y0 = 0.93;
  const T = Math.tan(egim); k.kesit([[x0 - 0.06, 0.82], [x0 - 0.06, y0 - 0.03], [-1.36, y0 + (x0 + 1.36) * T - 0.05], [-1.36, 0.82]].reverse(), 1.42, 0, BOYA); // rampaların altındaki besleme kasası
  for (const y of [-1, 1]) {
    const E = eksen(x0, y0, y * 0.45, y * 0.17, -egim); const { rot, P } = E;
    k.kutu([L, 0.04, W], P(L / 2, 0, 0), METAL, KOYU, rot, 0, 55);
    for (const w of [-W / 2, 0, W / 2]) k.kutu([L, w ? 0.13 : 0.06, w ? 0.035 : 0.03], P(L / 2, w ? 0.055 : 0.05, w), BOYA, null, rot, 0, 55);
    k.kutu([0.04, 0.12, W], P(0, 0.05, 0), BOYA, null, rot, 0); serit(k, H, E, L, 0.07, W + 0.06, 0.2, 0.07, 5);
    for (let i = 0; i < sira; i++) for (const w of [-0.18, 0.18]) { const q = 0.2 + i * 0.35; const cift = s && i > 1; mayin(k, H, E, q, 0.022, w, !cift); if (cift) mayin(k, H, E, q, 0.115, w); }
    // Ayaklar güverteye iner
    for (const w of [-W / 2 + 0.05, W / 2 - 0.05]) { const p = P(L * 0.86, 0, w); const a = [-1.3, 0.9]; const dx = p[0] - a[0]; const dy = p[1] - a[1]; k.kutu([Math.hypot(dx, dy), 0.07, 0.07], [(p[0] + a[0]) / 2, (p[1] + a[1]) / 2, p[2]], METAL, KOYU, [0, 0, Math.atan2(dy, dx)], 0, 60); }
  }
  /* ortadaki bırakma oluğu */
  const C = eksen(-1.28, 0.98, 0, 0, 0.55); k.kutu([0.86, 0.035, 0.44], C.P(0.43, 0, 0), METAL, '#585b58', C.rot, 0, 55); for (const w of [-0.235, 0.235]) k.kutu([0.86, 0.14, 0.03], C.P(0.43, 0.05, w), BOYA, null, C.rot, 0, 55); serit(k, H, C, 0.88, 0.03, 0.5, 0.1, 0.06, 5); mayin(k, H, C, 0.55, 0.018, 0);
  for (const z of [-0.95, 0.95]) k.kutu([0.02, 0.07, 0.12], [-1.44, 0.6, z * 0.55], ISIK, '#b1170c');

  /* silah kulesi */
  const g = s ? 1.6 : 1.4; u.boru(0.44, 0.47, 0.06, [0, 0.87, 0], 'y', METAL, null, 20, 1).kule(H.simet([[0.44, 0.16], [0.2, 0.42], [-0.26, 0.4], [-0.44, 0.2]]), 0.9, 0.26, 0.84); if (s) u.boru(0.27, 0.3, g - 1.36, [-0.04, (g + 0.96) / 2, 0], 'y', BOYA, null, 11, 1);
  u.kutu([0.58, 0.16, 0.26], [-0.05, g, 0], BOYA).kutu([0.2, 0.2, 0.2], [0, g - 0.17, 0], METAL, KOYU).kutu([0.2, 0.19, 0.13], [-0.02, g, 0.19], METAL, KOYU).kutu([0.035, 0.3, 0.5], [0.26, g, 0], BOYA, null, [0, 0, 0.2]);
  H.anten(u, -0.31, 1.16, 0.2, 0.8); if (!s) H.kapak(u, -0.2, 1.17, -0.2, 0.1); const nb = s > 1 ? 0.8 : 0.85;
  for (const z of s > 1 ? [-0.07, 0.07] : [0]) { H.topu(u, 0.2, g, z, 0.036, nb, { fren: 1, tahliye: false, kalkan: false }); H.namluKur(u).boru(0.027, 0.027, 0.08, [0.22 + nb, g, z], 'x', METAL, '#30312f', 8, 0); } // ince namluda frenin iki halkası arası boş kalmasın

  /* 1: yan atıcılar */
  if (s) { for (const y of [-1, 1]) { const E = { M: [1, 0, 0, 0, Math.cos(0.75), -Math.sin(0.75) * y, 0, Math.sin(0.75) * y, Math.cos(0.75)], rot: [0.75 * y, 0, 0] }; E.P = (q, n, w) => [0.42 - q, 0.93 + E.M[4] * n + E.M[5] * w, y * 1.08 + E.M[7] * n + E.M[8] * w];
    k.kutu([1.2, 0.2, 0.42], E.P(0.6, 0, 0), BOYA, null, E.rot).kutu([1.1, 0.2, 0.2], [-0.18, 0.86, y * 0.97], BOYA, null, null, 0, 55); // kutu ve güverteye bağlayan ayağı
      for (let i = 0; i < 3; i++) mayin(k, H, E, 0.22 + i * 0.38, 0.1, 0); } H.sis(u, 0, 1.08, 0.4, 1, 3); H.sis(u, 0, 1.08, -0.4, -1, 3); }
  /* 2: döner mayın tamburu ve öndeki mayın silindiri */
  if (s > 1) {
    const D = eksen(x0, y0, 0, 0, -egim); const q = 1.4; const kol = D.P(q, 0.24, 0); const dx = kol[0] + 1.2; const dy = kol[1] - 0.95; k.kutu([Math.hypot(dx, dy), 0.2, 0.24], [(kol[0] - 1.2) / 2, (kol[1] + 0.95) / 2, 0], BOYA, null, [0, 0, Math.atan2(dy, dx)]);
    k.silindir(D.M, 0.55, 0.55, 0.2, ...D.P(q, 0.33, 0), BOYA, null, 12, 1); // on iki kenarlı tambur, her kenarda bir şerit
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) * Math.PI / 6; const p = D.P(q - Math.sin(a) * 0.537, 0.33, Math.cos(a) * 0.537); const S = new H.THREE.Euler().setFromRotationMatrix(new H.THREE.Matrix4().makeRotationZ(-egim).multiply(new H.THREE.Matrix4().makeRotationY(a))); k.kutu([0.24, 0.13, 0.03], p, PARLAK, i % 2 ? KARA : SARI, [S.x, S.y, S.z], 0, 20); }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; mayin(k, H, D, q + Math.cos(a) * 0.36, 0.43, Math.sin(a) * 0.36); } k.silindir(D.M, 0.1, 0.15, 0.14, ...D.P(q, 0.5, 0), METAL, '#8a8a86', 8, 1);
    serit(k, H, eksen(1.52, 0.56, 0, 0, 0), 0, 0, 1.62, 0.09, 0.11, 10); k.kutu([0.2, 0.08, 0.9], [1.4, 0.53, 0], METAL, KOYU, null, 0, 55); // itme çerçevesi burna bağlı
    for (const z of [-0.62, 0.62]) { k.boru(0.05, 0.05, 0.76, [1.78, 0.27, z], 'z', METAL, null, 8); for (const e of [-0.355, 0.355]) k.kutu([0.42, 0.08, 0.05], [1.65, 0.415, z + e], BOYA, null, [0, 0, -0.84]); for (let i = 0; i < 4; i++) k.boru(0.25, 0.25, 0.11, [1.78, 0.27, z - 0.24 + i * 0.16], 'z', METAL, '#5a5650', 11); }
  }
}];
