/** Hayalet: alçak, köşeli gövdeli görünmez tank. [ana renk, (k: gövde, u: kule, s: gelişim 0-2, H: yardımcılar)] */
const BUZ = '#0f93bd'; const KARA = '#08080c';
const top = (a, b, m = 1) => [a[0] + b[0] * m, a[1] + b[1] * m, a[2] + b[2] * m]; const fark = (a, b) => top(a, b, -1); const orta = (a, b, t) => top(a, fark(b, a), t);
const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const birim = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const ayna = (p) => [p[0], p[1], -p[2]];
export default ['#201e38', (k, u, s, H) => {
  const { BOYA, METAL, LASTIK, CAM, ISIK, PARLAK, THREE: T } = H;
  const koy = (b, p, tip, renk) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); return b.ekle(g, tip, renk); };
  /** Yarım halkaları (önden arkaya, z >= 0) aynalayıp üst üste örer: her yüz tek düz plaka. */
  const kabuk = (b, halkalar, tip = BOYA, renk = null) => { const R = halkalar.map((h) => [...h, ...[...h].reverse().filter((p) => p[2]).map(ayna)]); const n = R[0].length; const p = []; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const q = (i + 1) % n; p.push(R[j][i], R[j + 1][q], R[j][q], R[j][i], R[j + 1][i], R[j + 1][q]); } const A = R[0]; const U = R[R.length - 1]; for (let i = 1; i < n - 1; i++) p.push(U[0], U[i + 1], U[i], A[0], A[i], A[i + 1]); return koy(b, p, tip, renk); };
  /** Dışbükey plaka: P dış yüz, v içeri doğru kalınlık. */
  const levha = (b, P, v, tip = BOYA, renk = null, arka = true) => { const n = capraz(fark(P[1], P[0]), fark(P[2], P[0])); if (nokta(n, v) > 0) P = [...P].reverse(); const Q = P.map((x) => top(x, v)); const p = []; for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; p.push(Q[i], Q[j], P[j], Q[i], P[j], P[i]); if (i && j) { p.push(P[0], P[i], P[j]); if (arka) p.push(Q[0], Q[j], Q[i]); } } return koy(b, p, tip, renk); };
  /** p'den q'ya ince ışık dikişi; n yüzeyin dışı. */
  const dikis = (b, p, q, n, w = 0.04, tip = ISIK, renk = BUZ, kalk = 0.015) => { n = birim(n); const y = birim(capraz(fark(q, p), n)); const h = top([0, 0, 0], n, kalk); return levha(b, [top(top(p, h), y, w / 2), top(top(q, h), y, w / 2), top(top(q, h), y, -w / 2), top(top(p, h), y, -w / 2)], top([0, 0, 0], n, -0.03), tip, renk, false); };
  const altigen = (b, c, e, n, r, h = 0.022, tip = BOYA, renk = null) => { const f = capraz(n, e); return levha(b, [0, 1, 2, 3, 4, 5].map((i) => { const a = (i + 0.5) * Math.PI / 3; return top(top(top(c, e, Math.cos(a) * r), f, Math.sin(a) * r), n, h); }), top([0, 0, 0], n, -h - 0.004), tip, renk, false); };
  const iki = (f) => { f((p) => p); f(ayna); };

  /* gövde */
  const A = [[0.62, 0.9, 0.14], [0.3, 0.9, 0.5], [-0.62, 0.9, 0.55], [-0.86, 0.9, 0.3]]; const B = [[1.0, 1.0, 0.14], [0.36, 1.0, 0.68], [-0.74, 1.0, 0.72], [-1.1, 1.0, 0.36]]; const C = [[0.28, 1.27, 0.17], [0.12, 1.27, 0.35], [-0.6, 1.27, 0.42], [-0.86, 1.27, 0.24]];
  H.palet(k, 2.5, 0.5, 0.34, 0.72, 5, 0);
  k.kesit([[-1.42, 0.3], [1.1, 0.24], [1.5, 0.5], [-1.5, 0.56]], 1.0);
  const Y = [[1.84, 0.52, 0.26], [1.28, 0.58, 1.0], [-1.15, 0.62, 1.16], [-1.62, 0.62, 0.86], [-1.44, 0.62, 0.42], [-1.64, 0.62, 0]]; // keskin bel çizgisi
  const G = [[0.92, 0.85, 0.3], [0.72, 0.85, 0.69], [-1.0, 0.85, 0.84], [-1.42, 0.85, 0.66], [-1.3, 0.85, 0.38], [-1.46, 0.85, 0]]; // güverte
  kabuk(k, [Y.map(([x, y, z]) => [x * 0.965, y - 0.1, z * 0.955]), Y]); kabuk(k, [Y, G], PARLAK); // eğimli yüzler radar soğurucu kaplama
  const yn = birim(capraz(fark(G[2], Y[1]), fark(Y[2], Y[1]))).map((x, i, a) => (a[1] < 0 ? -x : x)); const ye = birim(fark(Y[2], Y[1]));
  iki((m) => {
    const n = m(yn); const e = m(ye); // yan yüz: altıgen soğurucu döşeme
    levha(k, [orta(Y[1], G[1], 0.08), orta(Y[2], G[2], 0.08), orta(Y[2], G[2], 0.94), orta(Y[1], G[1], 0.94)].map((p, i) => m(top(top(p, ye, [0.14, -0.1, -0.04, 0.0][i]), yn, 0.006))), top([0, 0, 0], n, -0.02), LASTIK, KARA, false);
    const yf = birim(fark(orta(G[1], G[2], 0.5), orta(Y[1], Y[2], 0.5))); const c0 = orta(orta(Y[1], G[1], 0.5), orta(Y[2], G[2], 0.5), 0.5);
    for (let j = -1; j < 2; j++) for (let i = 0; i < 10 - j; i++) altigen(k, m(top(top(c0, ye, (i - (9 - j) / 2) * 0.186), yf, j * 0.112)), e, birim(top(n, e, ((i * 7 + j * 3 + 10) % 5 - 2) * 0.05)), 0.068, 0.02, PARLAK);
    // etek: eğik ekli dört plaka
    const E = (x, y) => m([x, y, 0.985 + (1 - x) * 0.045 - (0.54 - y) * 0.12]); const ic = [0, 0, m([0, 0, 1])[2] * -0.035];
    levha(k, [E(1.14, 0.54), E(0.98, 0.24), E(-1.1, 0.24), E(-1.26, 0.54)].map((p) => top(p, ic, 0.6)), ic, LASTIK, KARA, false);
    for (let i = 0; i < 4; i++) { const x = 1.18 - i * 0.62; const a = i ? 0 : 0.1; levha(k, i < 3 ? [E(x, 0.54), E(x - 0.59, 0.54), E(x - 0.73, 0.17), E(x - 0.14 - a, 0.17)] : [E(x, 0.54), E(x - 0.62, 0.54), E(x - 0.5, 0.17), E(x - 0.14, 0.17)], ic, BOYA, null, false); }
    // ön yarıklar: kısık göz gibi
    const g1 = orta(Y[0], G[0], 0.36); const g2 = orta(Y[1], G[1], 0.42); const gn = birim(capraz(fark(G[1], Y[0]), fark(Y[1], Y[0]))).map((x, i, a) => (a[1] < 0 ? -x : x)); dikis(k, m(orta(g1, g2, 0.12)), m(orta(g1, g2, 0.72)), m(gn), 0.045);
    k.kutu([0.12, 0.012, 0.22], m([0.8, 0.857, 0.2]), CAM, '#12202c', [0, m([0, 0, 0.35])[2], 0], 0);
  });
  for (const z of [-0.2, 0.2]) k.kutu([0.14, 0.05, 0.05], [1.82, 0.45, z], METAL, '#2a2a30'); // çeki kancaları
  for (const z of [-0.25, 0.25]) k.kutu([0.05, 0.1, 0.3], [-1.49, 0.45, z], METAL, '#1c1a1c'); // egzoz yarıkları
  { // plaka ekleri ve sürücü kapağı
    const ek = (b, p, q, n) => dikis(b, p, q, n, 0.016, METAL, KARA, 0.007); const gn = birim([0.33, 0.92, 0]); const F = (a, c) => top(top(Y[0], fark(Y[1], Y[0]), a), fark(G[1], Y[0]), c); const fn = birim(capraz(fark(G[1], Y[0]), fark(Y[1], Y[0]))).map((x, i, a) => (a[1] < 0 ? -x : x));
    altigen(k, [1.36, 0.692, 0], [0, 0, 1], gn, 0.17, 0.012, METAL, KARA); altigen(k, [1.365, 0.7, 0], [0, 0, 1], gn, 0.15, 0.02, PARLAK);
    iki((m) => { ek(k, m(F(0.38, 0.62)), m(F(0.02, 0.62)), m(fn)); ek(k, m(F(0.2, 0.62)), m(F(0.12, 0.86)), m(fn)); ek(k, m(F(0.72, 0.02)), m(F(0.68, 0.26)), m(fn));
      const yn2 = [0.05, 0.75, 0.66]; ek(u, m(orta(B[1], B[2], 0.36)), m(orta(C[1], C[2], 0.3)), m(yn2)); ek(u, m(orta(B[1], B[2], 0.72)), m(orta(C[1], C[2], 0.78)), m(yn2)); });
    levha(u, [[0.62, 1.155, 0.3], [0.5, 1.2, 0.31], [0.44, 1.2, 0.42], [0.54, 1.155, 0.43]], [-0.05, -0.08, 0], CAM, '#1b3a4a', false); // nişancı görüşü
  }
  H.izgara(k, -1.18, 0.858, 0, 0.26, 0.95, 5);

  /* kule */
  u.boru(0.6, 0.62, 0.07, [-0.12, 0.88, 0], 'y', METAL, '#1d1d24', 22, 2);
  kabuk(u, [A, B, C], PARLAK);
  const yk = [0, 1, 0]; for (const [x, z, r] of [[-0.12, 0.19, 0.15], [-0.12, -0.17, 0.1], [-0.52, -0.2, 0.17]].slice(0, s > 1 ? 2 : 3)) { altigen(u, [x, 1.27, z], [0, 0, 1], yk, r, 0.02, METAL, '#15151d'); altigen(u, [x, 1.29, z], [0, 0, 1], yk, r * 0.84, 0.018, PARLAK); }
  const ks = s > 1 ? 0.56 : 0.32; u.kesit([[0.1, 0.98], [1.08, 0.95], [1.2, 1.03], [1.1, 1.25], [0.2, 1.27]], ks, 0, PARLAK);

  /* namlu: kare kesitli kılıf, 2. gelişimde iki ray */
  const n = H.namluKur(u); const y = 1.1;
  if (s < 2) {
    const L = [2.15, 2.6][s]; const w = 0.17; n.kutu([L - 0.7, w * 0.86, w * 0.86], [(L + 0.5) / 2 - 0.1, y, 0], PARLAK, null, null, 0, 61);
    n.kutu([0.012, w * 0.86, w * 0.86], [L - 0.035, y, 0], LASTIK, '#030304', null, 0, 1);
    for (const e of [-1, 1]) n.kutu([0.5, 0.04, w + 0.06], [L - 0.25, y + e * (w / 2 + 0.01), 0], PARLAK).kutu([0.5, w - 0.02, 0.04], [L - 0.25, y, e * (w / 2 + 0.01)], PARLAK);
    if (s) n.kutu([0.55, w + 0.02, w + 0.03], [1.5, y, 0], PARLAK);
  } else {
    for (const z of [-1, 1]) for (const [P, a, d, tip] of [[[[0.6, 1.0], [2.62, 1.03], [2.95, 1.1], [2.62, 1.17], [0.6, 1.2]], 0.15, 0.09, PARLAK], [[[0.7, 0.97], [1.75, 0.97], [1.95, 1.1], [1.75, 1.23], [0.7, 1.23]], 0.2, 0.09, PARLAK]]) n.ekle(new T.ExtrudeGeometry(new T.Shape(P.map((p) => new T.Vector2(...p))), { depth: d, bevelEnabled: false }), tip, null, 0, 0, z * a - d / 2);
    n.kutu([2.0, 0.05, 0.12], [1.62, y - 0.04, 0], ISIK, BUZ, null, 0, 61).kutu([0.95, 0.2, 0.22], [1.1, y, 0], METAL, '#1a1a24', null, 0, 61);
    for (const x of [2.05, 2.4]) n.kutu([0.07, 0.17, 0.42], [x, y, 0], METAL, '#1a1a24');
  }

  if (s >= 1) { // yan aktif zırh kanatları
    iki((m) => { for (let i = 0; i < 3; i++) { const x = 1.02 - i * 0.74; const K = (q, d, y0) => m([q, y0, 1.0 + (1.28 - q) * 0.066 + d]); levha(k, [K(x, -0.03, 0.615), K(x - 0.7, -0.03, 0.64), K(x - 0.94, 0.33, 0.5), K(x - 0.38, 0.33, 0.48)], [0, -0.06, 0], PARLAK); } });
    iki((m) => dikis(k, m(orta(G[1], G[2], 0.04)), m(orta(G[1], G[2], 0.96)), [0, 1, 0], 0.04));
  }
  if (s >= 2) { // algılayıcı ibik
    const I = (g, y0) => [[-0.28 - g, y0, 0], [-0.66 - g, y0, 0.58 - g], [-1.04 + g, y0, 0.6 - g], [-0.95 + g, y0, 0]];
    kabuk(u, [[[-0.3, 1.25, 0.2], [-0.84, 1.25, 0.24]], [[-0.46, 1.42, 0.2], [-0.86, 1.42, 0.24]]], PARLAK); kabuk(u, [I(0.1, 1.36), I(0, 1.44), I(0.13, 1.58)], PARLAK);
    iki((m) => { const a = orta(I(0, 1.44)[0], I(0.13, 1.58)[0], 0.35); const b = orta(I(0, 1.44)[1], I(0.13, 1.58)[1], 0.35); dikis(u, m(orta(a, b, 0.05)), m(orta(a, b, 0.92)), m([0.66, 0.6, 0.44]), 0.05); dikis(u, m(orta(B[1], C[1], 0.5)), m(orta(B[2], C[2], 0.5)), m([0, 0.75, 0.66]), 0.04); });
  }
}];
