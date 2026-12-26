/** Dozer: istihkâm tankı. Önde çelik kürek, yanda itme kirişleri, kısa kalın yıkım topu. [ana renk, (k: gövde, u: kule, s: gelişim 0-2, H: yardımcılar)] */
const SARI = '#cf920f'; const KARA = '#141311'; const KESKIN = '#aaa89f'; const ASINMA = '#a39c8d'; const KOYU = '#33312d'; const PAS = '#4a3527'; const KROM = '#d4d6d8';
const X_EKSEN = [0, 1, 0, -1, 0, 0, 0, 0, 1]; const Y_EKSEN = [1, 0, 0, 0, 1, 0, 0, 0, 1]; const Z_EKSEN = [1, 0, 0, 0, 0, -1, 0, 1, 0];
const carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const fark = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const birim = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const ara = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);

/** A ile B noktaları arasına gerilen yüzey. Normal yönü: (A boyunca) x (A'dan B'ye). */
function yuzey(k, A, B, yon, tip, renk) {
  const p = []; const n = []; const ix = []; const e = A.length - 1;
  A.forEach((a, i) => { const N = birim(carp(fark(A[Math.min(e, i + 1)], A[Math.max(0, i - 1)]), yon)); p.push(...a, ...B[i]); n.push(...N, ...N); if (i < e) { const q = i * 2; ix.push(q, q + 2, q + 3, q, q + 3, q + 1); } });
  k.ekle({ p, n, i: ix }, tip, renk);
}
/** A'dan B'ye uzanan çubuk. */
function cubuk(k, A, B, r1, r0, tip, renk, n = 8, kap = 1) {
  const y = birim(fark(B, A)); const x = birim(carp(y, Math.abs(y[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); const z = carp(x, y); const m = ara(A, B, 0.5);
  k.silindir([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], r1, r0, Math.hypot(...fark(B, A)), ...m, tip, renk, n, kap);
}
/** Dört yüzlü diken: tabanı x'te, ucu ileride. */
function diken(k, x, y, z, u, h, w, H, dy = 0, dz = 0, renk = KESKIN) {
  const c = [[x, y - h / 2, z - w / 2], [x, y - h / 2, z + w / 2], [x, y + h / 2, z + w / 2], [x, y + h / 2, z - w / 2]]; const t = [x + u, y + dy, z + dz]; const p = []; const n = [];
  for (let i = 0; i < 4; i++) { const a = c[i]; const b = c[(i + 1) % 4]; const N = birim(carp(fark(b, a), fark(t, a))); p.push(...a, ...t, ...b); const s = [-N[0], -N[1], -N[2]]; n.push(...s, ...s, ...s); }
  k.ekle({ p, n }, H.PARLAK, renk);
}
/** Kürek kesiti (öne içbükey): [x payı, yükseklik]. */
const KESIT = [[0.4, 0.07], [0.27, 0.2], [0.13, 0.38], [0.03, 0.6], [0, 0.82], [0.04, 1.0], [0.13, 1.12]];
const KALIN = 0.07;
/** kol: z'ye göre artan sütunlar [z, x, boy çarpanı, bu sütundan sonrakine kadar şerit yönü (0: düz çelik)]. */
function kurek(k, kol, H) {
  const { BOYA, METAL, PARLAK } = H; const on = ([z, x, b]) => KESIT.map(([a, y]) => [x + a, y * b, z]); const ar = ([z, x, b]) => KESIT.map(([a, y]) => [x + a - KALIN, y * b, z]);
  const N = KESIT.length - 1;
  for (let i = 0; i < kol.length - 1; i++) {
    const [a, b] = [kol[i], kol[i + 1]]; const [A, B, C, D] = [on(a), on(b), ar(a), ar(b)]; const yon = fark(B[3], A[3]); const ters = fark(A[3], B[3]); const s = a[3]; const y1 = [A[N], B[N]]; const y0 = [C[N], D[N]];
    yuzey(k, A.slice(0, 2), B.slice(0, 2), yon, PARLAK, KESKIN); // kesici ağız
    const kiris = (P, dx, dy) => [P[0] - dx, P[1] - dy, P[2]]; const T = [kiris(C[N], 0, 0.03), kiris(D[N], 0, 0.03)]; const U = [kiris(C[N], 0.17, 0.03), kiris(D[N], 0.17, 0.03)]; const V = [kiris(C[N], 0.17, 0.2), kiris(D[N], 0.17, 0.2)];
    if (!s) {
      yuzey(k, A.slice(1, 5), B.slice(1, 5), yon, METAL, ASINMA); yuzey(k, A.slice(4), B.slice(4), yon, BOYA);
      yuzey(k, U, T, [1, 0, 0], BOYA); yuzey(k, [V[1], U[1]], [V[0], U[0]], ters, BOYA); yuzey(k, y0, y1, [1, 0, 0], PARLAK, KESKIN);
    } else { // sarı-kara ikaz şeritleri: yüzey, üst kenar ve kirişin üstü
      const w = 0.125 / Math.abs(b[0] - a[0]); const e = 2.6; const u = (j, v) => Math.min(1, Math.max(0, (j - e * (s > 0 ? v : 1 - v)) * w)); const say = Math.ceil(1 / w + e);
      const ciz = (F, G, j, yn, tersi) => { const L = F.map((f, q) => ara(f, G[q], u(j, q / (F.length - 1)))); const R = F.map((f, q) => ara(f, G[q], u(j + 1, q / (F.length - 1)))); if (L.every((l, q) => Math.hypot(...fark(l, R[q])) < 1e-4)) return; if (tersi) yuzey(k, R, L, yn, PARLAK, j % 2 ? KARA : SARI); else yuzey(k, L, R, yn, PARLAK, j % 2 ? KARA : SARI); };
      for (let j = 0; j < say; j++) { ciz(A.slice(1), B.slice(1), j, yon); ciz([y1[0], y0[0], U[0]].map(([x, , z]) => [x, y1[0][1] + 0.002, z]), [y1[1], y0[1], U[1]].map(([x, , z]) => [x, y1[1][1] + 0.002, z]), j, yon); ciz([V[0], U[0]], [V[1], U[1]], j, ters, true); }
      yuzey(k, [U[1], [U[1][0], y1[1][1] + 0.002, U[1][2]]], [U[0], [U[0][0], y1[0][1] + 0.002, U[0][2]]], ters, PARLAK, KARA);
    }
    yuzey(k, D, C, ters, BOYA);
  }
  const son = kol[kol.length - 1]; for (const [c, z] of [[son, 1], [kol[0], -1]]) { const [F, G] = [on(c), ar(c)]; if (z > 0) yuzey(k, F, G, [-1, 0, 0], PARLAK, KARA); else yuzey(k, G, F, [1, 0, 0], PARLAK, KARA); k.kutu([0.17, 0.18, 0.02], [c[1] + KESIT[N][0] - KALIN - 0.085, KESIT[N][1] * c[2] - 0.09, c[0] - z * 0.01], PARLAK, KARA, null, 0, z > 0 ? 16 : 32); }
}
/** Yere yatık zincir: baklalar sırayla yatık ve dik. */
function zincir(k, A, B, n, H) { const a = Math.atan2(B[1] - A[1], B[0] - A[0]); for (let i = 0; i < n; i++) { const [x, y, z] = ara(A, B, i / (n - 1)); k.ekle(H.halka(0.05, 0.016, 3, 6), H.METAL, '#57544d', x, y, z, i % 2 ? Math.PI / 2 : 0.5, 0, i % 2 ? 0 : a); } }

export default ['#8f6815', (k, u, s, H) => {
  const { BOYA, METAL, LASTIK, CAM, ISIK, PARLAK } = H; const YAN = [-1, 1];
  // Gövde: kısa, yüksek, önü takviyeli
  H.palet(k, 2.7, 0.62, 0.4, 0.82, 6, 0.16);
  k.kesit([[-1.32, 0.4], [1.08, 0.3], [1.36, 0.5], [1.3, 0.8], [0.92, 1.02], [-1.3, 1.02], [-1.4, 0.7]], 1.24).kesit([[-1.3, 0.72], [0.98, 0.72], [0.62, 0.95], [-1.24, 0.95]], 1.94);
  k.kutu([0.09, 0.34, 1.32], [1.37, 0.62, 0], METAL, '#4b4840', null, 0).kutu([0.4, 0.05, 0.9], [1.12, 0.94, 0], BOYA, null, [0, 0, -0.525], 0);
  H.kapak(k, 0.68, 1.04, 0, 0.15); H.izgara(k, -1.08, 1.035, 0, 0.4, 1.0, 6);
  for (const z of YAN) {
    H.far(k, 1.16, 0.84, z * 0.8); k.kutu([0.14, 0.03, 0.2], [1.15, 0.905, z * 0.8], METAL, KOYU, null, 0).kutu([0.06, 0.12, 0.08], [1.14, 0.76, z * 0.8], METAL, KOYU, null, 0).kutu([0.02, 0.07, 0.16], [-1.41, 0.86, z * 0.32], ISIK, '#b1170c');
    // Egzoz bacaları: kulenin süpürme alanının dışında, arka köşelerde
    const bx = -1.5; const bz = z * 0.62; k.silindir(Y_EKSEN, 0.1, 0.1, 0.72, bx, 1.12, bz, METAL, PAS, 10, 0).silindir(Y_EKSEN, 0.125, 0.125, 0.36, bx, 1.08, bz, METAL, KOYU, 10, 1).silindir(Y_EKSEN, 0.085, 0.085, 0.16, bx, 1.4, bz, METAL, '#1b1613', 10, 0, -1).silindir(Y_EKSEN, 0.085, 0.085, 0.02, bx, 1.33, bz, LASTIK, '#060505', 10, 1, 0).kutu([0.16, 0.1, 0.22], [-1.42, 0.86, bz], BOYA, null, null, 0);
    // Çeki kancaları
    k.kutu([0.12, 0.12, 0.08], [-1.43, 0.58, z * 0.42], METAL, null, null, 0).ekle(H.halka(0.075, 0.024, 4, 8), METAL, '#6b675e', -1.52, 0.56, z * 0.42, Math.PI / 2, 0, 0);
  }
  k.boru(0.13, 0.13, 0.6, [-1.5, 0.78, 0], 'z', METAL, '#5a564d').boru(0.18, 0.18, 0.05, [-1.5, 0.78, 0.3], 'z', BOYA).boru(0.18, 0.18, 0.05, [-1.5, 0.78, -0.3], 'z', BOYA); // vinç tamburu
  k.kutu([0.62, 0.2, 0.26], [-0.62, 1.04, 0.84], BOYA).kutu([0.05, 0.06, 0.02], [-0.45, 1.06, 0.975], METAL); zincir(k, [-0.22, 0.975, 0.86], [0.5, 0.975, 0.86], 8, H);
  if (s < 2) H.kablo(k, -0.95, 0.45, 0.975, -0.86);

  // Kürek
  const dx = [1.72, 1.64, 2.2][s]; const egim = s === 2 ? 0.5 : 0; const X = (z) => dx - egim * Math.abs(z);
  if (s === 0) kurek(k, [[-1.3, dx, 0.94, 1], [-0.82, dx, 0.94, 0], [0.82, dx, 0.94, -1], [1.3, dx, 0.94]], H);
  if (s === 1) kurek(k, [[-1.54, dx + 0.32, 1.26, 1], [-1.14, dx, 1.08, 0], [1.14, dx, 1.08, -1], [1.54, dx + 0.32, 1.26]], H);
  if (s === 2) kurek(k, [[-1.9, X(1.9), 1.26, 1], [-1.3, X(1.3), 1.14, 0], [0, dx, 0.9, 0], [1.3, X(1.3), 1.14, -1], [1.9, X(1.9), 1.26]], H);
  for (const z of s === 2 ? [-1.2, -0.8, 0.8, 1.2] : [-0.98, -0.5, 0, 0.5, 0.98]) k.kutu([0.17, 0.58, 0.07], [X(z) - 0.1, 0.68, z], BOYA, null, null, 0);
  k.kutu([0.1, 0.14, s === 2 ? 0.02 : 1.96], [dx - 0.13, 0.58, 0], BOYA, null, null, 0);

  for (const z of YAN) {
    // İtme kirişi: paletin dışında, yürüyüş takımından küreğe
    const uc = X(1.275) + 0.02; k.kutu([uc + 0.5, 0.2, 0.15], [(uc - 0.5) / 2, 0.42, z * 1.2], BOYA, null, null, 0).kutu([uc + 0.3, 0.03, 0.19], [(uc - 0.3) / 2, 0.53, z * 1.2], METAL, '#5d5a52', null, 0);
    k.boru(0.19, 0.19, 0.2, [-0.5, 0.42, z * 1.2], 'z', BOYA).boru(0.09, 0.09, 0.24, [-0.5, 0.42, z * 1.2], 'z', METAL, '#6d6a62');
    // Hidrolik kaldırma silindirleri
    const [a, b] = [[0.62, 1.04, z * 0.5], [X(0.55) - 0.06, 0.86, z * 0.55]]; const o = ara(a, b, 0.62); cubuk(k, a, o, 0.08, 0.08, BOYA, null, 9); cubuk(k, ara(a, b, 0.56), ara(a, b, 0.63), 0.095, 0.095, METAL, KOYU, 9, 3); cubuk(k, o, b, 0.045, 0.045, PARLAK, KROM, 7);
    k.kutu([0.2, 0.14, 0.2], [0.6, 1.05, z * 0.5], METAL, KOYU, null, 0).kutu([0.14, 0.16, 0.18], [X(0.64) - 0.1, 0.86, z * 0.55], METAL, KOYU, null, 0);
  }
  if (s) for (const z of YAN) for (let i = 0; i < 3; i++) cubuk(k, [-0.02 + i * 0.42, 0.43, z * 1.27], [0.03 + i * 0.42, 0.47, z * 1.52], 0.004, 0.075, PARLAK, KESKIN, 6, 0); // kiriş mahmuzları
  if (s === 1) { // dişler ve yan koçbaşları
    for (let i = 0; i < 7; i++) diken(k, dx + 0.3, 0.13, -0.99 + i * 0.33, 0.44, 0.18, 0.17, H, -0.06);
    for (const z of YAN) { k.kutu([0.34, 0.22, 0.18], [dx + 0.3, 0.74, z * 1.61], BOYA, null, null, 0).kutu([0.06, 0.27, 0.23], [dx + 0.46, 0.74, z * 1.61], METAL, KOYU, null, 0); diken(k, dx + 0.49, 0.74, z * 1.61, 0.46, 0.24, 0.2, H, -0.06); }
  }
  if (s === 2) { // mızraklı kama pulluk
    k.kutu([0.8, 0.24, 0.34], [1.72, 0.6, 0], BOYA, null, null, 0); for (const z of YAN) { cubuk(k, [1.38, 0.62, z * 0.5], [2.0, 0.62, z * 0.16], 0.06, 0.06, METAL, KOYU, 7, 0); for (const q of [0.42, 0.86, 1.3, 1.74]) diken(k, X(q) + 0.26, 0.16, z * q, 0.36, 0.22, 0.18, H, -0.1, z * 0.06); }
    diken(k, dx + 0.02, 0.5, 0, 0.39, 0.8, 0.2, H, -0.36);
  }

  // Kule: basık, köşeli, geride
  u.boru(0.62, 0.66, 0.07, [-0.12, 1.05, 0], 'y', METAL, null, 22, 2).kule(H.simet([[0.52, 0.34], [0.3, 0.6], [-0.6, 0.64], [-0.88, 0.42]]), 1.09, 0.44, 0.84);
  H.kapak(u, -0.4, 1.55, 0.24, 0.17); u.kutu([0.22, 0.14, 0.2], [0.05, 1.59, -0.26], BOYA).kutu([0.02, 0.09, 0.14], [0.165, 1.6, -0.26], CAM, '#16323c'); u.kutu([0.2, 0.3, 0.8], [-0.92, 1.3, 0], BOYA); H.sis(u, 0.0, 1.36, 0.6, 1, 3); H.sis(u, 0.0, 1.36, -0.6, -1, 3); if (s < 2) H.anten(u, -0.72, 1.53, -0.36, 0.9);
  for (const z of YAN) for (let i = 0; i < 3; i++) u.kutu([0.17, 0.24, 0.06], [-0.24 - i * 0.2, 1.28, z * (0.598 + i * 0.011)], METAL, '#46423a', [-z * 0.21, 0, 0], 0, z > 0 ? 23 : 39); // yedek paletler
  // Yıkım topu: kısa ve kalın
  const r = [0.13, 0.145, 0.165][s]; const y = 1.33; const uc = 1.36; u.kutu([0.3, 0.42, 0.62], [0.5, y, 0], BOYA, null, null, 0.06).silindir(X_EKSEN, r * 1.25, r * 1.45, 0.16, 0.7, y, 0, METAL, KOYU, 14, 1);
  const n = H.namluKur(u); n.silindir(X_EKSEN, r, r * 1.06, uc - 0.55, (uc + 0.55) / 2, y, 0, BOYA, null, 14, 0).silindir(X_EKSEN, r * 1.24, r * 1.24, 0.2, uc - 0.1, y, 0, METAL, '#30312f', 14, 2).silindir(X_EKSEN, r * 0.76, r * 0.76, 0.16, uc - 0.08, y, 0, METAL, '#1a1a19', 14, 0, -1).silindir(X_EKSEN, r * 0.76, r * 0.76, 0.02, uc - 0.16, y, 0, LASTIK, '#050505', 14, 1, 0);
  { const p = []; const no = []; const ix = []; for (let i = 0; i < 14; i++) { const a = i / 7 * Math.PI; for (const q of [r * 1.24, r * 0.76]) { p.push(uc, y + Math.cos(a) * q, Math.sin(a) * q); no.push(1, 0, 0); } const j = (i + 1) % 14 * 2; ix.push(i * 2, j, i * 2 + 1, i * 2 + 1, j, j + 1); } n.ekle({ p, n: no, i: ix }, METAL, '#6a6963'); }

  if (s >= 1) H.makineli(u, -0.36, 1.61, 0.24);
  if (s === 2) {
    // Çatı kafesi
    const [x0, x1, w, t] = [-0.92, 0.42, 0.68, 2.0]; const cx = (x0 + x1) / 2; for (const z of YAN) { u.kutu([x1 - x0 + 0.05, 0.06, 0.05], [cx, t, z * w], METAL, KOYU, null, 0); for (const [x, xa, za] of [[x0 + 0.1, -0.72, 0.5], [x1 - 0.1, 0.18, 0.5]]) cubuk(u, [xa, 1.38, z * za], [x, t, z * w], 0.028, 0.028, METAL, KOYU, 5, 0); }
    for (let i = 0; i < 5; i++) u.kutu([0.045, 0.045, w * 2], [x0 + (x1 - x0) * i / 4, t, 0], METAL, KOYU, null, 0); for (let i = 1; i < 6; i++) u.kutu([x1 - x0, 0.03, 0.035], [cx, t + 0.03, -w + i * w / 3], METAL, '#4d4a44', null, 0);
    // Yana katlanmış vinç kolu, arkadan taşar
    const z = -1.13; k.boru(0.13, 0.15, 0.2, [0.62, 0.84, -0.98], 'y', METAL, KOYU, 11, 1).kutu([0.24, 0.16, 0.28], [0.62, 0.99, z + 0.04], BOYA, null, null, 0).kutu([1.5, 0.18, 0.16], [-0.1, 1.03, z], BOYA, null, null, 0).kutu([1.15, 0.12, 0.1], [-1.4, 1.03, z], PARLAK, SARI, null, 0).kutu([0.16, 0.2, 0.2], [-0.84, 1.03, z], METAL, KOYU, null, 0).kutu([0.1, 0.2, 0.22], [-1.0, 0.86, z + 0.06], METAL, KOYU, null, 0);
    for (let i = 0; i < 3; i++) k.kutu([0.12, 0.126, 0.106], [-1.2 - i * 0.26, 1.03, z], PARLAK, KARA, null, 0); k.silindir(Z_EKSEN, 0.12, 0.12, 0.14, -2.0, 1.0, z, METAL, KOYU, 10, 3).boru(0.015, 0.015, 0.34, [-2.1, 0.83, z], 'y', METAL, KOYU, 5, 0).kutu([0.1, 0.12, 0.08], [-2.1, 0.64, z], PARLAK, SARI, null, 0).ekle(H.halka(0.07, 0.022, 4, 8, 4.4), METAL, '#8a867c', -2.1, 0.52, z, 0, 0, 2.4);
  }
}];
