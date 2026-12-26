/** Alevci: kısa ve kalın alev püskürtücü, yuvarlak döküm kule, arkada basınçlı yakıt tüpleri. [ana renk, (k: gövde, u: kule, s: gelişim 0-2, H: yardımcılar)] */
const X = [0, 1, 0, -1, 0, 0, 0, 0, 1]; const CEPERLER = [-1, 1];
const TUP = '#7f7a69'; const IS = '#1b1613'; const BORU = '#8f8a7c'; const VANA = '#b8861a'; const ALEV = '#d63a04';

export default ['#83431f', (k, u, s, H) => {
  const { BOYA, METAL, LASTIK, CAM, ISIK, PARLAK, THREE: T, halka } = H;
  /** Döner cisim: nok = [yarıçap, yükseklik], aşağıdan yukarı. */
  const torna = (nok, n, ...yay) => new T.LatheGeometry(nok.map(([a, b]) => new T.Vector2(a, b)), n, ...yay);
  /** Kıvrımlı boru hattı. */
  const hat = (g, nok, r, renk = BORU, adim = 9) => g.ekle(new T.TubeGeometry(new T.CatmullRomCurve3(nok.map((p) => new T.Vector3(...p)), false, 'catmullrom', 0.25), adim, r, 6), METAL, renk);
  /** Kubbe uçlu basınçlı tüp, boyalı zırh kuşakları. Ön ucu x1, arka ucu x0. */
  const tup = (x0, x1, y, z, r) => {
    const L = x1 - x0; const b = r * 0.55; const o = (x0 + x1) / 2; k.ekle(torna([[0.001, -L / 2], [r * 0.62, -L / 2 + b * 0.22], [r * 0.93, -L / 2 + b * 0.66], [r, -L / 2 + b], [r, L / 2 - b], [r * 0.85, L / 2 - b * 0.5], [0.001, L / 2]], s > 1 ? 10 : 11, Math.PI * 0.68, Math.PI * 1.64), METAL, TUP, o, y, z, 0, 0, -Math.PI / 2);
    for (const e of CEPERLER) k.silindir(X, r + 0.022, r + 0.022, 0.12, o + e * (L / 2 - b - 0.08), y, z, BOYA, null, 12, 0); k.silindir(X, r + 0.012, r + 0.012, 0.07, o, y, z, PARLAK, '#b57f14', 12, 0);
    k.boru(0.055, 0.07, 0.09, [x0 - 0.02, y, z], 'x', METAL, '#4a4640', 5, 0);
  };
  const vana = (x, y, z, r = 0.085) => k.ekle(halka(r, 0.018, 3, 7), PARLAK, VANA, x, y, z, 0, Math.PI / 2).kutu([0.015, r * 2, 0.02], [x, y, z], PARLAK, VANA, null, 0, 6).kutu([0.02, 0.02, r * 2], [x, y, z], PARLAK, VANA, null, 0, 6);

  // Yürüyen aksam ve gövde: kulenin arkası, tüpler paletlerin arasına otursun diye alçalır.
  H.palet(k, 3.05, 0.62, 0.4, 0.8, 5, [0.22, 0, 0][s]);
  k.kesit([[-1.44, 0.34], [1.05, 0.26], [1.52, 0.5], [0.86, 0.9], [-0.56, 0.93], [-0.6, 0.56], [-1.46, 0.56]], 1.16).kutu([1.48, 0.2, 1.94], [0.12, 0.8, 0], BOYA);
  for (const z of CEPERLER) { H.far(k, 1.12, 0.84, z * 0.44); k.kutu([0.02, 0.2, 0.2], [1.085, 0.84, z * 0.44], BOYA, null, null, 0).kutu([0.05, 0.1, 0.05], [1.5, 0.5, z * 0.36], METAL, null, null, 0).kutu([0.02, 0.05, 0.12], [-1.5, 0.5, z * 0.45], ISIK, '#b1170c'); }
  H.kapak(k, 0.76, 0.93, -0.22, 0.12); H.izgara(k, 0.5, 0.91, 0.78, 0.5, 0.28, 5); k.boru(0.06, 0.06, 0.52, [0.5, 0.98, -0.8], 'x', METAL, '#4b2f20', 8).boru(0.035, 0.035, 0.12, [0.8, 0.98, -0.8], 'x', METAL, IS, 6);
  for (let i = 0; i < 4; i++) k.kutu([0.12, 0.05, 0.24], [1.24, 0.74, -0.39 + i * 0.26], METAL, '#2e2b28', [0, 0, -0.54], 0);

  // Yakıt tüpleri, vanalar ve kulenin yanındaki dağıtım kutusuna giden borular.
  const x1 = -0.66; const x0 = [-1.72, -1.95, -1.98][s]; const r = [0.27, 0.335, 0.25][s]; const y = [0.87, 0.88, 0.965][s]; const sira = [[0.29], [0.36], [0.27, 0.8]][s];
  for (const e of CEPERLER) {
    for (const z of sira) { tup(x0, x1, y, z * e, r); vana(x0 - 0.075, y, z * e, s === 1 ? 0.11 : 0.085); }
    k.kutu([0.36, 0.13, 0.17], [-0.2, 0.96, e * 0.8], BOYA).boru(0.045, 0.05, 0.05, [-0.12, 1.04, e * 0.8], 'y', METAL, BORU, 8, 1);
    if (s < 2) { const z = e * [0.68, 0.82][s]; const b = e * sira[0]; hat(k, [[x0 + 0.06, y + 0.12, b + e * 0.1], [x0 - 0.02, y + 0.1, b + e * 0.24], [x0 + 0.2, 0.86, z], [-0.9, 0.86, z], [-0.55, 0.96, e * 0.8], [-0.36, 0.96, e * 0.8]], 0.036, BORU, 11); for (const q of [-1.3, -0.85]) k.kutu([0.06, 0.16, 0.1], [q, 0.79, z], METAL, null, null, 0); }
    else k.boru(0.045, 0.045, 0.36, [-0.53, 0.965, e * 0.8], 'x', METAL, BORU, 8, 0);
  }
  k.kutu([0.12, 0.2, [1.1, 1.3, 2.06][s]], [x1 - 0.3, 0.66, 0], METAL, '#3a3733', null, 0).kutu([0.12, 0.2, [1.1, 1.3, 2.06][s]], [x0 + 0.3, 0.66, 0], METAL, '#3a3733', null, 0);

  // Kule: basık döküm kubbe.
  const G = [1, 1.04, 1.08][s]; const kub = torna([[0.5, 0.97], [0.555, 1.06], [0.56, 1.2], [0.52, 1.36], [0.42, 1.5], [0.27, 1.575], [0.001, 1.59]].map(([a, b]) => [a * G, b]), 18).scale(1.04, 1, 0.95); u.ekle(kub, BOYA).boru(0.57, 0.59, 0.06, [0, 0.965, 0], 'y', METAL, null, 22);
  H.kapak(u, -0.12, 1.585, 0.14, 0.15); u.kutu([0.18, 0.13, 0.15], [0.14, 1.59, -0.2], BOYA).kutu([0.02, 0.08, 0.11], [0.235, 1.6, -0.2], CAM, '#16323c'); H.anten(u, -0.3, 1.52, -0.26, 0.8);
  for (const e of s ? [0, 1] : [0]) u.silindir([1, 0, 0, 0, 0, -1, 0, 1, 0], 0.075, 0.075, 0.5, -0.6 * G - e * 0.03, 1.36 + e * 0.16, 0, METAL, '#77807c', 7); for (const z of [-0.17, 0.17]) u.kutu([0.2, 0.05, 0.05], [-0.55 * G, 1.36, z], METAL, null, null, 0).kutu([0.17, s ? 0.34 : 0.18, 0.035], [-0.61 * G, s ? 1.44 : 1.36, z], BOYA, null, null, 0);

  for (const q of s ? [0.72, 1.24] : [0.8]) for (const e of CEPERLER) u.kutu([0.05, 0.3, 0.32], [Math.cos(q) * 0.585 * G, 1.24, Math.sin(q) * 0.555 * G * e], BOYA, null, [0, -q * e, 0.2], 0); for (const q of [2.2, -2.2]) u.kutu([0.09, 0.05, 0.03], [Math.cos(q) * 0.42, 1.52, Math.sin(q) * 0.4], METAL, null, [0, -q, 0], 0);

  // Püskürtücü: zırhlı yatak, delikli kılıf, isli meme, pilot alev.
  const Y = [1.41, 1.46, 1.45][s]; // tüplerin üstünden engelsiz döner
  const uc = [1.42, 1.56, 1.62][s]; const R = [0.135, 0.155, 0.135][s]; const yer = s < 2 ? [0] : [-0.23, 0.23]; const n = H.namluKur(u);
  if (s < 2) u.kutu([0.3, 0.36, 0.52], [0.5, Y - 0.05, 0], BOYA, null, null, 0.08); else u.kutu([0.36, 0.36, 0.94], [0.5, Y - 0.02, 0], BOYA, null, null, 0.09);
  for (const z of yer) {
    u.silindir(X, R * 1.15, R * 1.4, 0.18, 0.72, Y, z, BOYA, null, 14, 1); hat(u, [[0.2, 1.5, z + 0.22 * (z < 0 ? -1 : 1)], [0.42, Y + 0.18, z + 0.15 * (z < 0 ? -1 : 1)], [0.62, Y + 0.17, z + 0.08 * (z < 0 ? -1 : 1)], [0.76, Y + 0.09, z]], 0.028, BORU, 5);
    const a = 0.7; const L = uc - a; n.silindir(X, R * 0.62, R * 0.62, L, a + L / 2, Y, z, METAL, '#4a4038', 8, 0);
    const m = s > 1 ? 2 : 3; for (let i = 0; i <= m; i++) n.silindir(X, R, R, 0.06, a + 0.14 + i * (L - 0.24) / m, Y, z, METAL, i > m / 2 ? IS : '#3b3029', 11, i ? 3 : 1);
    for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + Math.PI / 6; n.kutu([L - 0.14, 0.02, 0.045], [a + 0.05 + L / 2, Y + Math.sin(q) * R * 0.95, z + Math.cos(q) * R * 0.95], METAL, '#2a221d', [Math.PI / 2 - q, 0, 0], 0, 52); }
    n.silindir(X, R * 0.7, R * 0.7, (L - 0.24) / m - 0.06, uc - 0.1 - (L - 0.24) / m / 2, Y, z, ISIK, ALEV, 8, 0);
    n.silindir(X, R * 1.3, R * 0.95, 0.17, uc + 0.02, Y, z, METAL, IS, 12, 2).silindir(X, R * 1.3, R * 0.8, 0.15, uc + 0.03, Y, z, LASTIK, '#0c0908', 12, 0, -1).silindir(X, R * 0.8, R * 0.8, 0.01, uc - 0.04, Y, z, ISIK, '#c02a02', 10, 1, 0);
    n.silindir(X, 0.004, R * 0.5, 0.26, uc + 0.09, Y, z, ISIK, ALEV, 7, 0);
  }

  // 1: gövdeden ayrık duran geniş yan kalkanlar, arkadakiler yükselip tüpleri örter.
  if (s) for (const e of CEPERLER) for (let i = 0; i < 4; i++) { const uz = i === 3 && s > 1 ? 1.25 : 0.73; const x = 1.45 - i * 0.77 - uz / 2; const h = i > 1 ? 0.8 : 0.48; const o = i > 1 ? 0.76 : 0.62; k.kutu([uz, h, 0.05], [x, o, e * 1.2], BOYA, null, [-e * 0.16, 0, 0]).kutu([uz * 0.7, 0.05, 0.2], [x, 0.7, e * 1.11], METAL, null, null, 0, 7).kutu([0.06, h * 0.9, 0.03], [x, o, e * 1.236], METAL, null, [-e * 0.16, 0, 0], 0, e > 0 ? 23 : 39); }
  if (s) { k.kutu([0.56, 0.08, s > 1 ? 2.3 : 1.2], [s > 1 ? -1.82 : -1.7, 0.59, 0], METAL, '#3a3733', null, 0); H.sis(u, -0.12, 1.3, 0.56, 1, 2); H.sis(u, -0.12, 1.3, -0.56, -1, 2); }
  // 2: dörtlü tüp bataryası, arka zırh, çift püskürtücü.
  if (s > 1) { k.kutu([0.06, 0.4, 2.42], [-2.13, 0.64, 0], BOYA); for (const z of [-0.8, 0, 0.8]) k.kutu([0.05, 0.36, 0.08], [-2.18, 0.64, z], METAL, null, null, 0, 54); for (const e of CEPERLER) k.kutu([0.02, 0.07, 0.16], [-2.17, 0.74, e * 1.05], ISIK, '#b1170c'); H.makineli(u, -0.12, 1.65, 0.14); }
}];
