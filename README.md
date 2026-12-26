# Chat Tankları

**Oyna:** https://xdestrys895.github.io/chat-tanklari/


Chatte yazan herkes kendi adıyla tank olup yayıncıya saldırır. Yayıncı ne kadar dayanabilirse.

## Başlat
1. `baslat.bat` dosyasına çift tıkla, oyun tarayıcıda açılır.
2. Kick kanal adını yaz, **Bağlan ve başla**'ya bas. Şifre istemez. Kick'siz denemek için **Kick olmadan dene**.
3. OBS'te **Pencere Yakalama** ile oyunun tarayıcı penceresini seç. Tam ekran için F11.

## Yayıncı
WASD ile sür, fareyle nişan al; tank kendi ateş eder. Seviye atlayınca 1, 2, 3 ile silah seç. P durdurur, M sesi kapatır.

## Chat
Ne yazarsan yaz tankın gelir. Tür seçmek için: 1 Çevik, 2 Klasik, 3 Nişancı, 4 Roketçi, 5 Dev, 6 Alevci, 7 Obüs, 8 Mayıncı, 9 Hayalet, 10 Dozer.
Yazdıkça ve yayıncıyı vurdukça seviye atlar, tankın büyür ve namlusu değişir. Patlarsan birkaç saniye sonra geri gelirsin.
Her 75 saniyede en çok vuran izleyici dev olarak döner.

## Süper yükseltme
Yükseltme ekranında bazen sarı bir soru işareti çıkar, içinden ikisinden biri gelir. **Drift:** Xdestrys arabasıyla tankları ezer ve 5 saniye 5x XP verir. **Yettim Abi:** nurquenn motorla en kalabalık yere dalar, son anda atlar, patlayıcı yüklü motor patlar. İkisine de silah işlemez, seviyeleri arttıkça daha sık gelirler. Ayarları `public/ayar.js` içindeki `DRIFT` ve `MOTOR` satırlarında.

## Ayarlar
Ana menüden ya da oyunu durdurunca (P) açılır: ana ses, efekt, motor ve müzik seviyesi, telifli müzikleri kapatma, kalite, pencere ya da tam ekran. Telifli müzik kapalıyken driftte şarkı yerine lastik ve motor sesi çalar.

## Bil
- Chat, Kick'in herkese açık ama belgelenmemiş bir adresinden okunur; Kick değiştirirse bağlantı bozulabilir.
- Denge ayarları `public/ayar.js` içinde.
- Tanklar kodla modellenmiş özgün 3D araçlar (`public/tank3d.js`). 3D motoru: three.js, MIT.
