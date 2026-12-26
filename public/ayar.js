// Tank türleri ve silahlar. Dengeyi buradan değiştir.
// alev, havan, mayinci, gizli, carpar: türün özel savaşma biçimi.
export const TURLER = {
  1: { ad: 'Çevik', can: 14, hiz: 150, hasar: 4, atis: 1.5, menzil: 330, mermi: 330, boy: 0.85, kursun: 'bulletSand1' },
  2: { ad: 'Klasik', can: 26, hiz: 100, hasar: 7, atis: 2, menzil: 400, mermi: 330, boy: 1, kursun: 'bulletGreen2' },
  3: { ad: 'Nişancı', can: 16, hiz: 80, hasar: 11, atis: 3.2, menzil: 660, mermi: 560, boy: 0.95, kursun: 'bulletDark1' },
  4: { ad: 'Roketçi', can: 24, hiz: 82, hasar: 12, atis: 3.4, menzil: 480, mermi: 210, guduml: true, boy: 1, kursun: 'bulletRed3' },
  5: { ad: 'Dev', can: 70, hiz: 52, hasar: 14, atis: 3, menzil: 360, mermi: 270, boy: 1.15, kursun: 'bulletDark3' },
  6: { ad: 'Alevci', can: 32, hiz: 120, hasar: 3, atis: 1.2, menzil: 165, mermi: 1, boy: 1, alev: 1.7 /* püskürtme süresi */ },
  7: { ad: 'Obüs', can: 24, hiz: 60, hasar: 15, atis: 4.8, menzil: 640, mermi: 1, boy: 1.1, havan: 1.7 /* merminin düşme süresi */ },
  8: { ad: 'Mayıncı', can: 24, hiz: 140, hasar: 5, atis: 2.4, menzil: 300, mermi: 330, boy: 0.95, mayinci: 2.6 /* kaç saniyede bir mayın */, kursun: 'bulletSand1' },
  9: { ad: 'Hayalet', can: 18, hiz: 130, hasar: 11, atis: 2.5, menzil: 440, mermi: 600, boy: 0.95, gizli: true, kursun: 'bulletMor' },
  10: { ad: 'Dozer', can: 42, hiz: 112, hasar: 8, atis: 3.6, menzil: 60, mermi: 1, boy: 1.1, carpar: true, hucum: 1.75 },
};
export const SILAHLAR = {
  top: { ad: 'Ana top', yazi: ['Güçlü mermi', 'Daha hızlı atış', 'Çift namlu', 'Daha sert vurur', 'Üç namlu, deler geçer'] },
  sacma: { ad: 'Saçma', yazi: ['Önüne saçma saçar', 'Daha çok saçma', 'Daha sık atar', 'Daha sert', 'Saçma yağmuru'] },
  roket: { ad: 'Güdümlü roket', yazi: ['En yakına roket yollar', 'İki roket', 'Büyük patlama', 'Üç roket', 'Beş roket'] },
  drone: { ad: 'Drone', yazi: ['Tepende uçar, kendi ateş eder', 'İki drone', 'Daha sert vurur', 'Üç drone', 'Dört drone, daha hızlı ateş'] },
  lazer: { ad: 'Lazer', yazi: ['Sıradaki herkesi delip geçer', 'Daha sık ateşler', 'Daha kalın ışın', 'Daha sık ateşler', 'Yok edici ışın'] },
  kalkan: { ad: 'Enerji kalkanı', yazi: ['Bir vuruşu yutar, sonra dolar', 'Daha çabuk dolar', 'İki vuruş yutar', 'Daha çabuk dolar', 'Üç vuruş yutar'] },
  hava: { ad: 'Hava saldırısı', yazi: ['Uçak gelir, kalabalığı bombalar', 'Daha çok bomba', 'Daha sık gelir', 'Daha büyük patlama', 'Halı bombardımanı'] },
  mayin: { ad: 'Mayın', yazi: ['Arkana mayın bırakır', 'Daha sık', 'Büyük patlama', 'Daha sık', 'İkişer mayın'] },
  simsek: { ad: 'Şimşek', yazi: ['Yakındakini çarpar', 'İki kişiye sıçrar', 'Üçe sıçrar', 'Beşe sıçrar', 'Sekize sıçrar'] },
  hiz: { ad: 'Turbo motor', yazi: Array(5).fill('%12 daha hızlı sürersin') },
  zirh: { ad: 'Kalın zırh', yazi: Array(5).fill('+30 can ve hemen 30 onarım') },
  drift: { ad: 'Drift', super: true, yazi: ['Xdestrys tankları ezer, 5 saniye 5x XP', 'Daha sık gelir', '5x XP 7 saniye sürer', 'Daha sık gelir', 'Çok sık gelir, 5x XP 10 saniye'] },
  motor: { ad: 'Yettim Abi', super: true, yazi: ['nurquenn motorla dalar, kalabalığı patlatır', 'Daha sık gelir', 'Daha büyük patlama', 'Daha sık gelir', 'Dev patlama, çok sık gelir'] },
  tamir: { ad: 'Tamirci', yazi: Array(5).fill('Saniyede 1 can yenilersin') },
};
export const EN_COK_TANK = 45;
/** Drift arabası süper yükseltmeyle açılır. `her`: seviyeye göre kaç saniyede bir gelir. Açıkken kim listesindeki biri yazarsa sırasını beklemez. */
export const DRIFT = { kim: ['xdestrys'], ad: 'Xdestrys', her: [45, 36, 36, 27, 20], acilSv: 3 /* soru işareti bu seviyeden sonra çıkar */, sans: 0.4, laf: 'Driftime bak Osco!', sure: 3 /* tank avladığı süre */, giris: 1.3 /* gelişi ve gidişi, ayrı ayrı */, hiz: 360, donus: 3.6 /* tankların peşinde ne kadar keskin kırar */, ara: 15, bonus: 5 /* XP çarpanı */, bonusSn: [5, 5, 7, 7, 10] /* seviyeye göre süre */, sarkiBas: 0 /* public/drift.mp3 kaçıncı saniyeden başlasın */ };
/** Motorlu baskın: en kalabalık yere sürer, sürücü atlar, patlayıcı yüklü motor patlar. */
export const MOTOR = { kim: ['nurquenn'], ad: 'nurquenn', laf: 'Yettim abi!', her: [45, 36, 36, 27, 20], ara: 15, hiz: 430, yaricap: [190, 190, 245, 245, 310], hasar: [260, 300, 420, 520, 800] };
