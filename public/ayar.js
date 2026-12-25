// Tank türleri ve silahlar. Dengeyi buradan değiştir.
// govde/namlu: seviye 1-3, 4-6, 7+ görünümü (Kenney paketindeki parçalar).
export const TURLER = {
  1: { ad: 'Çevik', can: 14, hiz: 150, hasar: 4, atis: 1.5, menzil: 330, mermi: 330, boy: 0.85, govde: ['tankBody_sand', 'tankBody_sand', 'tankBody_sand'], namlu: ['tankSand_barrel2', 'tankSand_barrel3', 'specialBarrel7'], kursun: 'bulletSand1' },
  2: { ad: 'Klasik', can: 26, hiz: 100, hasar: 7, atis: 2, menzil: 400, mermi: 330, boy: 1, govde: ['tankBody_green', 'tankBody_green', 'tankBody_green'], namlu: ['tankGreen_barrel2', 'tankGreen_barrel1', 'specialBarrel5'], kursun: 'bulletGreen2' },
  3: { ad: 'Nişancı', can: 16, hiz: 80, hasar: 11, atis: 3.2, menzil: 660, mermi: 560, boy: 0.95, govde: ['tankBody_dark', 'tankBody_dark', 'tankBody_dark'], namlu: ['tankDark_barrel3', 'tankDark_barrel2', 'specialBarrel4'], kursun: 'bulletDark1' },
  4: { ad: 'Roketçi', can: 24, hiz: 82, hasar: 12, atis: 3.4, menzil: 480, mermi: 210, guduml: true, boy: 1, govde: ['tankBody_red', 'tankBody_bigRed', 'tankBody_bigRed'], namlu: ['tankRed_barrel2', 'tankRed_barrel1', 'specialBarrel1'], kursun: 'bulletRed3' },
  5: { ad: 'Dev', can: 70, hiz: 52, hasar: 14, atis: 3, menzil: 360, mermi: 270, boy: 1.15, govde: ['tankBody_darkLarge', 'tankBody_darkLarge', 'tankBody_huge'], namlu: ['tankDark_barrel1', 'specialBarrel2', 'specialBarrel3'], kursun: 'bulletDark3' },
};
export const SILAHLAR = {
  top: { ad: 'Ana top', yazi: ['Güçlü mermi', 'Daha hızlı atış', 'Çift namlu', 'Daha sert vurur', 'Üç namlu, deler geçer'] },
  sacma: { ad: 'Saçma', yazi: ['Önüne saçma saçar', 'Daha çok saçma', 'Daha sık atar', 'Daha sert', 'Saçma yağmuru'] },
  roket: { ad: 'Güdümlü roket', yazi: ['En yakına roket yollar', 'İki roket', 'Büyük patlama', 'Üç roket', 'Beş roket'] },
  testere: { ad: 'Testere', yazi: ['Çevrende döner, biçer', 'İki testere', 'Üç testere', 'Daha geniş', 'Beş testere'] },
  mayin: { ad: 'Mayın', yazi: ['Arkana mayın bırakır', 'Daha sık', 'Büyük patlama', 'Daha sık', 'İkişer mayın'] },
  simsek: { ad: 'Şimşek', yazi: ['Yakındakini çarpar', 'İki kişiye sıçrar', 'Üçe sıçrar', 'Beşe sıçrar', 'Sekize sıçrar'] },
  hiz: { ad: 'Turbo motor', yazi: Array(5).fill('%12 daha hızlı sürersin') },
  zirh: { ad: 'Kalın zırh', yazi: Array(5).fill('+30 can ve hemen 30 onarım') },
  drift: { ad: 'Drift', super: true, yazi: ['Xdestrys tankları ezer, 5 saniye 5x XP', 'Daha sık gelir', '5x XP 7 saniye sürer', 'Daha sık gelir', 'Çok sık gelir, 5x XP 10 saniye'] },
  tamir: { ad: 'Tamirci', yazi: Array(5).fill('Saniyede 1 can yenilersin') },
};
export const EN_COK_TANK = 45;
/** Drift arabası süper yükseltmeyle açılır. `her`: seviyeye göre kaç saniyede bir gelir. Açıkken kim listesindeki biri yazarsa sırasını beklemez. */
export const DRIFT = { kim: ['xdestrys'], ad: 'Xdestrys', her: [45, 36, 36, 27, 20], acilSv: 3 /* soru işareti bu seviyeden sonra çıkar */, sans: 0.4, laf: 'Driftime bak Osco!', sure: 3 /* tank avladığı süre */, giris: 1.3 /* gelişi ve gidişi, ayrı ayrı */, hiz: 360, donus: 3.6 /* tankların peşinde ne kadar keskin kırar */, ara: 15, bonus: 5 /* XP çarpanı */, bonusSn: [5, 5, 7, 7, 10] /* seviyeye göre süre */, sarkiBas: 0 /* public/drift.mp3 kaçıncı saniyeden başlasın */ };
