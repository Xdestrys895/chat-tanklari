/** Kundağı motorlu obüs: motoru önde alçak gövde, dev kutu kule, 27 derece kalkık çok uzun namlu. Kışlık solgun boya. */
export default ['#9da587', (k, u, s, H) => {
  const { BOYA, METAL, LASTIK, CAM, ISIK, PARLAK, THREE: T } = H; const KOYU = '#30312f'; const E = 0.47; const C = Math.cos(E); const S = Math.sin(E); const px = 0.18; const py = 1.38;
  // Namlu ekseni: d eksen boyunca, v eksene dik yukarı. M silindiri bu eksene yatırır.
  const M = [S, C, 0, -C, S, 0, 0, 0, 1]; const X = (d, v = 0) => px + d * C - v * S; const Y = (d, v = 0) => py + d * S + v * C;
  const boru = (q, r1, r0, a, b, v, z, tip, renk, n = 12, kap = 0) => q.silindir(M, r1, r0, b - a, X((a + b) / 2, v), Y((a + b) / 2, v), z, tip, renk, n, kap);
  const kutu = (q, o, d, v, z, tip, renk, yuz) => q.kutu(o, [X(d, v), Y(d, v), z], tip, renk, [0, 0, E], 0, yuz);
  const mermi = (q, x, y, z, r, u2, yon, renk = '#5b5f3c') => { const m = yon === 'y' ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [0, -1, 0, 1, 0, 0, 0, 0, 1]; const f = (o) => (yon === 'y' ? [x, y + o, z] : [x - o, y, z]); q.silindir(m, r, r, u2 * 0.6, ...f(-u2 * 0.2), PARLAK, renk, 8, 2).silindir(m, r * 1.04, r * 1.04, u2 * 0.07, ...f(u2 * 0.02), PARLAK, '#c08a2c', 8, 0).silindir(m, r * 0.25, r, u2 * 0.4, ...f(u2 * 0.3), PARLAK, renk, 8, 1); };

  const cubuk = (q, x0, y0, x1, y1, z, c, renk) => { const l = Math.hypot(x1 - x0, y1 - y0); const a = (y1 - y0) / l; const b = (x1 - x0) / l; q.silindir([a, b, 0, -b, a, 0, 0, 0, 1], c, c, l, (x0 + x1) / 2, (y0 + y1) / 2, z, PARLAK, renk, 6, 0); };

  /* gövde */
  H.palet(k, 3.15, 0.64, 0.38, 0.82, 7, [0, 0.28, 0.44][s]);
  k.kesit([[-1.5, 0.4], [1.15, 0.28], [1.6, 0.5], [1.08, 0.83], [-1.5, 0.83], [-1.58, 0.66]], 1.26).kesit([[-1.5, 0.74], [1.08, 0.74], [0.86, 0.9], [-1.5, 0.9]], 1.9, 0, BOYA, null, 0.02);
  H.izgara(k, 0.74, 0.93, -0.5, 0.34, 0.6, 6); H.kapak(k, 0.72, 0.94, 0.5, 0.14); for (const z of [-0.5, 0.5]) { H.far(k, 1.36, 0.74, z); k.kutu([0.02, 0.06, 0.14], [-1.527, 0.82, z * 1.66], ISIK, '#b1170c', null, 0).kutu([0.1, 0.09, 0.05], [1.6, 0.5, z * 0.8], METAL); }
  k.boru(0.06, 0.07, 0.42, [1.0, 0.8, -0.8], 'x', METAL, '#4a3426', 8);
  // Yol kilidi: burunda dik duran çatal, ağzı açık kelepçe
  for (const z of [-1, 1]) k.kutu([0.055, 0.44, 0.055], [1.42, 0.86, z * 0.2], METAL, KOYU, [z * -0.42, 0, -0.2], 0).kutu([0.14, 0.05, 0.1], [1.36, 0.67, z * 0.29], BOYA, null, [0, 0, -0.56], 0);
  k.kutu([0.05, 0.05, 0.36], [1.42, 0.84, 0], METAL, KOYU, null, 0).ekle(H.halka(0.11, 0.028, 5, 9, Math.PI), METAL, KOYU, 1.475, 1.17, 0, Math.PI, Math.PI / 2);

  /* kule: iki kademeli, yanları içe yatık */
  const taban = [[0.66, 0.5], [0.44, 0.87], [-1.16, 0.87]]; const ust = taban.map(([x, z]) => [x * 0.97 - 0.03, z * 0.97]);
  u.boru(0.8, 0.84, 0.09, [-0.1, 0.96, 0], 'y', METAL, null, 22, 2).kule(H.simet(taban), 1.0, 0.5, 0.97).kule(H.simet(ust), 1.5, 0.38, 0.83);
  H.kapak(u, -0.38, 1.9, 0.36, 0.19); H.kapak(u, -0.62, 1.9, -0.34, 0.16); u.kutu([0.26, 0.2, 0.22], [0.08, 1.97, 0.42], BOYA).kutu([0.02, 0.13, 0.16], [0.215, 1.98, 0.42], CAM, '#173742', null, 0); H.anten(u, -0.9, 1.88, 0.5, 1.0);
  for (const z of [-1, 1]) u.kutu([0.42, 0.36, 0.05], [-0.28, 1.25, z * 0.865], BOYA, null, null, 0).kutu([0.1, 0.03, 0.03], [-0.16, 1.27, z * 0.9], METAL, null, null, 0);
  const G = [[0.4, 0.58, 0.46], [0.42, 0.62, 0.52], [0.46, 0.78, 0.68]][s]; // kalkan boyu: geri tepen namlu içinde kalır
  u.kutu(G, [X(0.46, 0.07), Y(0.46, 0.07), 0], BOYA, null, [0, 0, E], 0.06);

  /* namlu (geri tepen parça) */
  const n = H.namluKur(u); const r = [0.086, 0.09, 0.135][s]; const L = [2.2, 2.6, 2.42][s];
  boru(n, r * 1.35, r * 1.6, 0.4, 0.95, 0, 0, BOYA, null, 14, 1); boru(n, r * 0.92, r * 1.18, 0.9, L, 0, 0, BOYA, null, 14); for (const q of [0.3, 0.52, 0.74]) boru(n, r * 1.2, r * 1.2, 0.9 + (L - 0.9) * q, 0.93 + (L - 0.9) * q, 0, 0, METAL, null, 14, 3);
  if (s === 1) boru(n, r * 1.55, r * 1.55, 1.55, 1.9, 0, 0, BOYA, null, 14, 3);
  // Yarıklı ağız freni: sekizgen perdeler, aralarında açık yanlar
  const w = r * 2.1; const h = r * 1.45; const sekiz = new T.Shape([[w, h * 0.45], [w * 0.6, h], [-w * 0.6, h], [-w, h * 0.45], [-w, -h * 0.45], [-w * 0.6, -h], [w * 0.6, -h], [w, -h * 0.45]].map((p) => new T.Vector2(...p))); const perde = new T.ExtrudeGeometry(sekiz, { depth: r * 0.62, bevelEnabled: false }).rotateY(Math.PI / 2);
  const m = [2, 3, 3][s]; const ad = r * 1.35; for (let i = 0; i < m; i++) n.ekle(perde, METAL, KOYU, X(L + i * ad), Y(L + i * ad), 0, 0, 0, E); const uc = L + (m - 1) * ad + r * 0.62;
  boru(n, r * 1.05, r * 1.05, L - 0.02, uc, 0, 0, METAL, KOYU, 10); boru(n, r * 1.12, r * 1.12, uc - 0.01, uc + 0.05, 0, 0, METAL, KOYU, 12, 1); boru(n, r * 0.74, r * 0.74, uc + 0.04, uc + 0.056, 0, 0, LASTIK, '#050505', 10, 1);
  // Alev, namlu parçasının orta yüksekliğinden çıkar. Alansız üçgen kutuyu yukarı uzatır, alev ağızda patlar.
  const dip = py + 0.4 * S - r * 1.6 * C; const tepe = Y(uc) * 2 - dip; n.ekle({ p: [1, tepe, 0], n: [0, 1, 0], i: [0, 0, 0] });

  if (!s) H.yuk(u, -1.32, 1.12, 0, 0.3, 1.2);
  if (s < 2) for (const z of [-1, 1]) u.kutu([0.5, 0.26, 0.13], [-0.84, 1.24, z * 0.92], BOYA, null, null, 0).kutu([0.44, 0.03, 0.02], [-0.84, 1.3, z * 0.99], METAL, null, null, 0);
  if (s) { // uzun namlu beşiği, doldurucu çıkıntısı, mermi rafı, yer mahmuzları
    kutu(u, [0.56, 0.12, 0.26], 0.9, -r * 1.6 - 0.05, 0, BOYA, null); for (const z of [-0.09, 0.09]) cubuk(u, 0.56, 1.12, X(1.06, -r * 1.6 - 0.1), Y(1.06, -r * 1.6 - 0.1), z, 0.035, '#9a9a94');
    u.kesit([[-1.02, 1.24], [-1.6, 1.24], [-1.74, 1.4], [-1.74, 1.72], [-1.02, 1.8]], 1.44); for (const z of [-0.36, 0.36]) u.kutu([0.03, 0.3, 0.56], [-1.775, 1.55, z], BOYA, null, null, 0);
    for (let i = 0; i < 6; i++) mermi(u, -1.4, 1.87, -0.5 + i * 0.2, 0.075, 0.5, 'x'); for (const x of [-1.24, -1.52]) u.kutu([0.04, 0.05, 1.24], [x, 1.8, 0], METAL, null, null, 0); for (const z of [-0.62, 0.62]) u.kutu([0.44, 0.17, 0.03], [-1.38, 1.85, z], METAL, null, null, 0);
    for (const z of [-0.5, 0.5]) k.kutu([0.72, 0.09, 0.1], [-1.82, 0.5, z], METAL, null, [0, 0, 0.62], 0); for (const z of [-0.3, 0.3]) cubuk(k, -1.52, 0.78, -2.08, 0.42, z, 0.035, '#9a9a94');
    k.kutu([0.07, 0.42, 1.5], [-2.12, 0.24, 0], BOYA, null, [0, 0, 0.35], 0).kutu([0.16, 0.05, 1.5], [-2.12, 0.46, 0], METAL, null, [0, 0, 0.35], 0); for (const z of [-0.6, -0.2, 0.2, 0.6]) k.kutu([0.12, 0.34, 0.04], [-2.05, 0.27, z], METAL, null, [0, 0, 0.35], 0);
    H.sis(u, 0.1, 1.72, 0.77, 1, 3); H.sis(u, 0.1, 1.72, -0.77, -1, 3);
  }
  if (s > 1) { // dev çap: geri getirme silindirleri, zırh blokları, yan mermi rafları
    for (const z of [-0.13, 0.13]) { boru(n, 0.07, 0.07, 0.5, 1.35, 0.27, z, BOYA, null, 9, 1); boru(n, 0.035, 0.035, 1.35, 1.66, 0.27, z, PARLAK, '#b4b4ae', 6); } n.ekle(new T.ExtrudeGeometry(new T.Shape([[0.2, 0.2], [0.2, 0.3], [0.13, 0.37], [-0.13, 0.37], [-0.2, 0.3], [-0.2, 0.2], [-0.13, -0.2], [0.13, -0.2]].reverse().map((p) => new T.Vector2(...p))), { depth: 0.12, bevelEnabled: false }).rotateY(Math.PI / 2), METAL, KOYU, X(1.64), Y(1.64), 0, 0, 0, E);
    for (const z of [-1, 1]) {
      const yanak = [[1.0, 0.4], [0.5, 1.1], [0.12, 1.06], [0.4, 0.5]]; u.kule(z > 0 ? yanak : yanak.map(([x, q]) => [x, -q]).reverse(), 1.08, 0.58, 0.9);
      for (let i = 0; i < 2; i++) u.kutu([0.3, 0.46, 0.2], [-0.06 - i * 0.33, 1.3, z * 0.95], BOYA, null, null, 0);
      u.kutu([0.56, 0.04, 0.2], [-0.92, 1.1, z * 0.96], METAL, null, null, 0).kutu([0.56, 0.04, 0.03], [-0.92, 1.42, z * 1.06], METAL, null, null, 0); for (const x of [-0.65, -1.19]) u.kutu([0.03, 0.34, 0.2], [x, 1.27, z * 0.96], METAL, null, null, 0); for (let i = 0; i < 3; i++) mermi(u, -1.09 + i * 0.17, 1.4, z * 0.965, 0.075, 0.56, 'y');
    }
    H.makineli(u, -0.3, 1.94, 0.36);
  }
}];
