// Kick'e bağlanmadan denemek için sahte sohbet.
import { Olay } from './olay.js';
const ON = ['uykucu', 'deli', 'gizli', 'minik', 'turbo', 'çılgın', 'sessiz', 'kral', 'paslı', 'tatlı', 'gececi', 'acemi'];
const SON = ['patates', 'börek', 'kaptan', 'hamsi', 'martı', 'simit', 'kedi', 'tostçu', 'ayran', 'panda', 'turşu', 'dayı'];
const LAF = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'geliyorum', 'kaç kaç', 'arkanda', 'beni vurma ya', 'topla kendini', 'intikam', 'dev geliyor', 'gg'];
export class SahteSohbet extends Olay {
  constructor(kisi = 40) {
    super();
    this.kisiler = Array.from({ length: kisi }, (_, i) => ({ id: `s${i}`, name: `${ON[i % ON.length]}_${SON[(i * 5 + Math.floor(i / 12)) % SON.length]}${i > 11 ? i : ''}` }));
    this.channel = { slug: 'deneme', broadcasterId: '' };
  }
  async start() {
    this.emit('status', { state: 'bagli', detail: 'Deneme sohbeti' });
    const s = () => {
      // İzleyiciler birer birer ısınır: ilk dakikada azı konuşur.
      const n = Math.min(this.kisiler.length, 4 + Math.floor((Date.now() - t0) / 1500));
      const k = this.kisiler[Math.floor(Math.random() * n)];
      this.emit('message', { userId: k.id, name: k.name, text: LAF[Math.floor(Math.random() * LAF.length)], badges: [] });
      this.t = setTimeout(s, 150 + Math.random() * 700);
    };
    const t0 = Date.now(); s();
    this.x = setInterval(() => { this.emit('message', { userId: 'x', name: 'Xdestrys', text: 'driftime bak', badges: [] }); this.emit('message', { userId: 'n', name: 'nurquenn', text: 'yettim abi', badges: [] }); }, 30_000);
  }
  stop() { clearTimeout(this.t); clearInterval(this.x); }
}
