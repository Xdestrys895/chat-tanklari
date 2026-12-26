// Yeni geliştirmelerin ve motosikletli baskının 3D parçaları: drone, lazer, kalkan, savaş uçağı, bomba, motor, sürücü.
import * as T from 'three';
import { parca, TIP } from './tank3d.js';
const { BOYA, METAL, LASTIK, CAM, ISIK, PARLAK } = TIP; const PI = Math.PI;
const duzlem = (nok, kal) => { const s = new T.Shape(nok.map(([x, y]) => new T.Vector2(x, y))); return new T.ExtrudeGeometry(s, { depth: kal, bevelEnabled: false }).rotateX(PI / 2); };

const droneGeo = () => parca('#3d444a', (k) => {
  k.kutu([0.62, 0.17, 0.34], [0, 0, 0], PARLAK, null, null, 0.06).kutu([0.2, 0.12, 0.2], [0.22, -0.1, 0], CAM, '#142a31').boru(0.025, 0.03, 0.5, [0.45, -0.12, 0], 'x', METAL, '#222', 6).kutu([0.05, 0.04, 0.05], [-0.31, 0.03, 0], ISIK, '#37ff6a');
  for (const x of [-1, 1]) for (const z of [-1, 1]) { k.kutu([0.62, 0.045, 0.06], [x * 0.26, 0.04, z * 0.24], METAL, '#2a2d2f', [0, -x * z * 0.75, 0]).boru(0.045, 0.05, 0.13, [x * 0.48, 0.1, z * 0.45], 'y', METAL).ekle(new T.TorusGeometry(0.27, 0.022, 5, 18), PARLAK, '#191b1c', x * 0.48, 0.14, z * 0.45, PI / 2); }
});
const pervaneGeo = () => new T.BoxGeometry(0.5, 0.012, 0.055);
const jetGeo = () => parca('#59626b', (k) => {
  k.boru(0.3, 0.36, 4.4, [-0.2, 0, 0], 'x', PARLAK, null, 12).ekle(new T.ConeGeometry(0.3, 1.5, 12), PARLAK, null, 2.75, 0, 0, 0, 0, -PI / 2).ekle(new T.SphereGeometry(0.3, 12, 8), CAM, '#1c3a46', 1.35, 0.24, 0, 0, 0, 0).kutu([1.5, 0.34, 0.62], [0.2, -0.22, 0], PARLAK, null, null, 0.1);
  for (const s of [-1, 1]) { k.ekle(duzlem([[0.9, 0], [-1.3, s * 2.5], [-1.85, s * 2.5], [-1.5, 0]].map(([x, z]) => [x, z]), 0.07), PARLAK, null, 0, 0.03, 0).ekle(duzlem([[-1.75, 0], [-2.55, s * 1.25], [-2.95, s * 1.25], [-2.65, 0]], 0.06), PARLAK, null, 0, 0.05, 0); k.boru(0.06, 0.06, 1.1, [-1.1, -0.08, s * 1.5], 'x', METAL, '#d9d9d2', 7); }
  k.kutu([0.95, 1.05, 0.07], [-2.1, 0.7, 0], PARLAK, null, [0, 0, -0.45]).boru(0.27, 0.31, 0.3, [-2.5, 0, 0], 'x', METAL, '#2b2623', 12).boru(0.2, 0.2, 0.05, [-2.66, 0, 0], 'x', ISIK, '#ff8a3a', 12);
});
const bombaGeo = () => parca('#4a5038', (k) => { k.boru(0.17, 0.17, 0.75, [0, 0, 0], 'x', PARLAK, null, 9).ekle(new T.ConeGeometry(0.17, 0.4, 9), PARLAK, null, 0.57, 0, 0, 0, 0, -PI / 2).kutu([0.06, 0.18, 0.18], [0.3, 0, 0], PARLAK, '#d8b01e'); for (const e of [0.785, -0.785]) k.kutu([0.26, 0.5, 0.03], [-0.4, 0, 0], METAL, null, [e, 0, 0]); });
/** Motor: arkasına patlayıcı bağlanmış enduro. */
export const motorGeo = () => parca('#b3161c', (k) => {
  for (const x of [-0.78, 0.8]) { k.ekle(new T.TorusGeometry(0.34, 0.085, 7, 20), LASTIK, '#111', x, 0.42, 0).boru(0.09, 0.09, 0.2, [x, 0.42, 0], 'z', METAL); for (let i = 0; i < 4; i++) k.kutu([0.02, 0.62, 0.02], [x, 0.42, 0], METAL, '#a8a8a4', [0, 0, i * PI / 4]); }
  for (const z of [-0.11, 0.11]) k.boru(0.028, 0.032, 0.86, [0.63, 0.78, z], 'y', METAL, '#b9bcc0', 6).kutu([0.75, 0.05, 0.04], [-0.42, 0.46, z], METAL);
  k.kutu([0.5, 0.36, 0.26], [0.0, 0.55, 0], METAL, '#33363a', null, 0.05).boru(0.13, 0.15, 0.3, [0.08, 0.78, 0], 'y', METAL, '#55585c', 10).kutu([0.62, 0.24, 0.3], [0.2, 0.98, 0], PARLAK, '#c4161d', [0, 0, 0.12], 0.08).kutu([0.95, 0.1, 0.24], [-0.5, 1.0, 0], LASTIK, '#17181a', [0, 0, -0.06], 0.04).kutu([0.42, 0.05, 0.2], [0.86, 0.88, 0], PARLAK, '#c4161d', [0, 0, 0.1]).kutu([0.1, 0.24, 0.26], [0.72, 1.1, 0], PARLAK, '#e9e6dc', null, 0.04).kutu([0.05, 0.13, 0.16], [0.78, 1.1, 0], ISIK, '#fff2cc').kutu([0.05, 0.05, 0.78], [0.5, 1.24, 0], METAL, '#1d1e20');
  k.boru(0.05, 0.06, 0.95, [-0.45, 0.62, 0.2], 'x', METAL, '#8d8f92', 8); // egzoz
  for (const z of [-0.27, 0.27]) for (let i = 0; i < 3; i++) k.boru(0.085, 0.085, 0.56, [-0.72, 0.72 + i * 0.165, z], 'x', PARLAK, '#b3201a', 8).boru(0.09, 0.09, 0.05, [-0.72, 0.72 + i * 0.165, z], 'x', LASTIK, '#1a1a1a', 8);
  k.kutu([0.2, 0.13, 0.2], [-0.88, 1.13, 0], METAL, '#22252a').kutu([0.1, 0.04, 0.1], [-0.88, 1.21, 0], ISIK, '#ff1d10');
});
const surucuGeo = () => parca('#1f2126', (k) => { // orijin: kalça
  k.kutu([0.3, 0.6, 0.42], [0.14, 0.32, 0], PARLAK, '#23252b', [0, 0, -0.42], 0.09).ekle(new T.SphereGeometry(0.19, 12, 9), PARLAK, '#d7262b', 0.38, 0.76, 0).kutu([0.1, 0.13, 0.28], [0.52, 0.76, 0], CAM, '#10171c', null, 0.04).kutu([0.1, 0.4, 0.3], [0.0, 0.42, 0], PARLAK, '#4a4f3a', [0, 0, -0.42]);
  for (const z of [-0.2, 0.2]) k.kutu([0.5, 0.13, 0.13], [0.42, 0.42, z * 1.25], PARLAK, '#23252b', [0, 0, -0.25], 0.05).kutu([0.46, 0.17, 0.17], [0.16, -0.04, z], PARLAK, '#2d3140', [0, 0, -0.35], 0.06).kutu([0.15, 0.46, 0.15], [0.3, -0.32, z], PARLAK, '#2d3140', [0, 0, 0.35], 0.05).kutu([0.27, 0.11, 0.13], [0.26, -0.55, z], PARLAK, '#0e0e0f');
});
const parasutGeo = () => { const g = new T.SphereGeometry(1.35, 16, 6, 0, PI * 2, 0, PI / 2.3); const n = g.attributes.position.count; const c = new Float32Array(n * 3); const a = new T.Color('#d7262b'); const b = new T.Color('#f0ebdf'); const p = g.attributes.position; for (let i = 0; i < n; i++) { const d = Math.floor((Math.atan2(p.getZ(i), p.getX(i)) / PI + 1.001) * 8) % 2 ? a : b; c.set([d.r, d.g, d.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };

export function eklerKur({ s, O, coklu, koy, puf, parlat, zirh }) {
  const drone = coklu(droneGeo(), 6, zirh); const pervane = coklu(pervaneGeo(), 26, new T.MeshBasicMaterial({ color: '#15171a', transparent: true, opacity: 0.65 }), false);
  const isin = coklu(new T.BoxGeometry(1, 1, 1), 8, new T.MeshBasicMaterial({ color: '#e8fffb', toneMapped: false }), false); const hale = coklu(new T.BoxGeometry(1, 1, 1), 8, new T.MeshBasicMaterial({ color: '#19d8c0', transparent: true, opacity: 0.42, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), false);
  const jet = coklu(jetGeo(), 1, zirh); const bomba = coklu(bombaGeo(), 24, zirh); const motor = coklu(motorGeo(), 1, zirh); const surucu = coklu(surucuGeo(), 1, zirh); const parasut = coklu(parasutGeo(), 1, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }));
  const kalkanM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { g: { value: 0 }, z: { value: 0 } }, vertexShader: 'varying vec3 n; varying vec3 v; varying vec3 p; void main(){ p = position; n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform float g; uniform float z; varying vec3 n; varying vec3 v; varying vec3 p; void main(){ float f = pow(1. - abs(dot(normalize(n), normalize(v))), 2.4); float b = smoothstep(.9, 1., sin(p.y * 9. - z * 4.)) * .35; gl_FragColor = vec4(vec3(.18, .62, 1.) * (f + b) * g, 1.); }' });
  const kalkan = new T.Mesh(new T.SphereGeometry(2.5, 32, 18), kalkanM); kalkan.visible = false; s.add(kalkan);
  return {
    liste: [drone, pervane, isin, hale, jet, bomba, motor, surucu, parasut],
    ciz(D, dt, droneler, olu) {
      if (!olu) for (const d of droneler()) { const y = 3.5 + Math.sin(D.t * 3 + d.i * 2) * 0.16; koy(drone, d.x * O, y, d.y * O, -d.a, 1.25, 0, 1.25, Math.sin(D.t * 2 + d.i) * 0.08); const c = Math.cos(d.a); const n = Math.sin(d.a); for (const p of [-1, 1]) for (const q of [-1, 1]) koy(pervane, d.x * O + (c * p * 0.48 - n * q * 0.45) * 1.25, y + 0.2, d.y * O + (n * p * 0.48 + c * q * 0.45) * 1.25, D.t * 47 + p + q, 1.25); }
      kalkan.visible = !olu && !!D.silah.kalkan && (D.kalkanN > 0 || D.kalkanParla > 0.02); if (kalkan.visible) { kalkan.position.set(D.x * O, 0.8, D.y * O); kalkanM.uniforms.g.value = (D.kalkanN > 0 ? 0.5 : 0) + D.kalkanParla * 2.4; kalkanM.uniforms.z.value = D.t; kalkan.scale.setScalar(1 + D.kalkanParla * 0.12); }
      for (const e of D.efekt) if (e.lazer && e.t < 0.26) { const [x, y, x2, y2, g] = e.lazer; const k = 1 - e.t / 0.26; const u = Math.hypot(x2 - x, y2 - y) * O; const a = -Math.atan2(y2 - y, x2 - x); const mx = (x + x2) / 2 * O; const mz = (y + y2) / 2 * O; koy(isin, mx, 1.6, mz, a, 0.13 * g * k, 0, u); koy(hale, mx, 1.6, mz, a, 0.6 * g * k, 0, u); if (dt && Math.random() < 0.7) { const q = Math.random(); parlat((x + (x2 - x) * q) * O, 1, (y + (y2 - y) * q) * O, 30); } }
      const J = D.ucak; if (J) { const c = Math.cos(J.a); const n = Math.sin(J.a); koy(jet, J.x * O, 15, J.y * O, -J.a, 1.5, 0, 1.5, 0); if (dt) for (let i = 0; i < 2; i++) puf('ates', J.x * O - c * (4.3 + i * 0.6), 15, J.y * O - n * (4.3 + i * 0.6), 0.45, 0.07, { vy: 0, renk: [4, 1.7, 0.4] }); }
      for (const b of D.bomba) if (b.t >= 0) { const u = b.t / b.om; koy(bomba, b.x * O - Math.cos(b.a) * (1 - u) * 5, 14.5 * (1 - u * u), b.y * O - Math.sin(b.a) * (1 - u) * 5, -b.a, 1.35, -u * 1.3); }
      const M = D.motor; if (M) { const h = Math.abs(Math.sin(D.t * 17)) * 0.05; koy(motor, M.x * O, h, M.y * O, -M.yon, 1.35, M.teker, 1.35, M.yat); if (!M.surucu) koy(surucu, M.x * O - Math.cos(M.yon) * 0.5 - Math.sin(M.yon) * M.yat * 1.5, 1.52 + h, M.y * O - Math.sin(M.yon) * 0.5 + Math.cos(M.yon) * M.yat * 1.5, -M.yon, 1.35, M.teker, 1.35, M.yat); if (dt) puf('duman', M.x * O - Math.cos(M.yon) * 1.3, 0.35, M.y * O - Math.sin(M.yon) * 1.3, 0.3, 0.9, { vy: 0.6, renk: [0.32, 0.25, 0.17], a: 0.42, buyu: 3 }); }
      const R = D.surucu; if (R) { const ac = R.t > 0.75; koy(surucu, R.x * O, R.z, R.y * O, -R.a, 1.35, ac ? 0 : R.t * 9, 1.35, ac ? Math.sin(R.t * 3) * 0.15 : 0); if (ac) koy(parasut, R.x * O, R.z + 2.3, R.y * O, R.a, 1.2 * Math.min(1, (R.t - 0.75) * 4), 0); }
    },
  };
}
