import { isim } from './filter.js';
const BOTLAR = new Set(['botrix', 'kickbot', 'streamelements', 'nightbot', 'streamlabs', 'fossabot', 'moobot', 'wizebot']);

/** Sohbet mesajını oyunun bilmesi gerekene indirir; botlar ve yayıncı için null. Mesaj metni tarayıcıya gitmez. */
export function oyuncuMesaji(m, yayinciId = '') {
  if (!m || m.userId === undefined || m.userId === null) return null;
  const id = String(m.userId); const ad = String(m.name ?? '');
  const drift = ad.toLowerCase() === 'xdestrys'; // drift arabası kendi kanalından da gelebilir
  if (drift) return { id, ad, tur: null };
  if (id === yayinciId || BOTLAR.has(ad.toLowerCase()) || m.badges?.some((b) => /^(bot|broadcaster)$/i.test(b))) return null;
  const yazi = String(m.text ?? '').trim();
  const tur = yazi.match(/^!?([1-5])(?!\d)/);
  return { id, ad: isim(ad), tur: tur ? Number(tur[1]) : null };
}
