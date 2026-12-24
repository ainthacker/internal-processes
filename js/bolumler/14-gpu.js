(function () {
  var T = THREE, SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';
  var U = [[1, .6], [7.4, 3.1], [2.2, 5.7]], KN = ['AB', 'BC', 'CA'];
  function tr(n, k) { return n.toFixed(k == null ? 1 : k).replace('.', ','); }

  function bellekSahne(g) {
    var S = { a: tablo(g, 'VERİ YOLLARI (örnek kart)', 3, 13, 0, 6, { y: .54 }), t: tablo(g, 'BİR DOKU (texture)', 3, 13, 0, 3.5, { y: .54 }) };
    [['RAM → GPU', 'PCIe 4.0 x16', 'yaklaşık 31,5 GB/s, tek yönde'], ['VRAM → GPU', '256 bit × 16 Gbit/s GDDR6', '512 GB/s'], ['Kare süresi', '60 kare/s', '16,67 ms']].forEach(function (x, i) { S.a[i].yaz([[x[0], .02, AMBER], [x[1], .22], [x[2], .58, BUZ]]); });
    [['Boyut', '2048 × 2048 piksel'], ['Piksel', '4 byte (R, G, B, A)'], ['Toplam', '?']].forEach(function (x, i) { S.t[i].yaz([[x[0], .02, AMBER], [x[1], .22]]); }); return S;
  }

  function rasterSahne(g) {
    var S = { p: {}, t: tablo(g, 'EDGE FUNCTION', 4, 5.4, 4.1, 5.9, { y: .54 }) }, a = .86, x0 = -6.5, y0 = 6.2;
    for (var y = 0; y < 6; y++) for (var x = 0; x < 8; x++) S.p['p' + x + '_' + y] = Lab.satir(g, .8, .8, x0 + (x + .5) * a, y0 - (y + .5) * a);
    U.forEach(function (n, i) { var m = U[(i + 1) % 3], ax = x0 + n[0] * a, ay = y0 - n[1] * a, bx = x0 + m[0] * a, by = y0 - m[1] * a, c = new T.Mesh(new T.BoxGeometry(Math.hypot(bx - ax, by - ay), .05, .05), Lab.isikli(SARI, .9)); c.position.set((ax + bx) / 2, (ay + by) / 2, .16); c.rotation.z = Math.atan2(by - ay, bx - ax); g.add(c); Lab.levha(.5, .4, g, ax + (i === 1 ? .3 : -.3), ay + (i === 0 ? .25 : -.1), .2).yaz('ABC'[i], '', '#ffcf94'); });
    S.goster = function (x, y) { var e = Sinyal.raster(U, x, y), ic = Sinyal.icinde(e); KN.forEach(function (k, i) { S.t[i].yaz([['kenar ' + k, .04, AMBER], [tr(e[i], 2), .4, e[i] > 0 ? IYI : KOTU], [e[i] > 0 ? 'iç taraf' : 'dış taraf', .68, SOLUK]]); }); S.t[3].yaz([['piksel ' + x + ',' + y, .04, SOLUK], [ic ? 'kaplandı' : 'dışarıda', .5, ic ? IYI : KOTU]]); return ic; };
    return S;
  }

  var FR = [['gökyüzü', .98], ['duvar', .4], ['duvarın arkasındaki sandık', .62], ['elindeki alet', .05], ['yerdeki taş', .3]], GEC = Sinyal.derinlik(FR.map(function (f) { return f[1]; }));
  function zSahne(g) { var S = { t: tablo(g, 'AYNI PİKSELE GELEN FRAGMENT\'LAR (çizim sırasıyla)', 6, 12, 0, 6, { y: .5 }), b: tablo(g, 'PİKSELİN ŞU ANKİ DURUMU', 1, 12, 0, 2.2, { y: .54 }) }; S.ciz = function (n) { var z = 1, r = 'boş'; S.t[0].yaz([['Nesne', .02, SOLUK], ['Derinlik', .5, SOLUK], ['Sonuç', .7, SOLUK]]); FR.forEach(function (f, i) { if (i < n && GEC[i]) { z = f[1]; r = f[0]; } S.t[i + 1].yaz([[f[0], .02, AMBER], [tr(f[1], 2), .5], [i < n ? (GEC[i] ? 'yazıldı' : 'atıldı') : '', .7, GEC[i] ? IYI : KOTU]]).isik(i === n ? SARI : 0, .28); }); S.b[0].yaz([['depth buffer: ' + tr(z, 2), .02, BUZ], ['renk: ' + r, .5]]); }; S.ciz(-1); return S; }

  function fenceSahne(g) { var S = { b: tablo(g, 'CPU\'NUN YAZDIĞI BUFFER\'LAR', 3, 7.6, -2.9, 6, { y: .54 }), f: tablo(g, 'FENCE', 2, 5, 4, 6, { y: .54 }) }; S.ciz = function (son, bit, sec) { son.forEach(function (n, i) { S.b[i].yaz([['buffer ' + i, .03, AMBER], ['son kullanan kare: ' + n, .3]]).isik(i === sec ? SARI : 0, .28); }); S.f[0].yaz([['GPU bitirdi', .04, SOLUK], [String(bit), .6, IYI]]); S.f[1].yaz([['CPU hazırlıyor', .04, SOLUK], [String(Math.max.apply(null, son) + 1), .6, AMBER]]); }; S.ciz([41, 42, 43], 40, -1); return S; }

  Oyun.ekle({ ad: 'GPU', ozet: 'Bir üçgeni piksellere çevir, derinlik testini elle yap, CPU ile GPU\'yu fence\'le eşzamanla.',
    ogren: ['Bir draw call\'un oyundan ekrana kadar geçtiği adımları', 'VRAM ile PCIe arasındaki hız farkının neden önemli olduğunu', 'Rasterizer\'ın hangi pikselleri seçtiğini', 'Depth buffer\'ın öndekini nasıl bulduğunu', 'Fence\'in ne işe yaradığını ve TDR\'ın ne olduğunu'],
    kartlar: [['Command list nedir?', 'CPU\'nun hazırladığı GPU komutları listesi. Kuyruğa gönderilir, GPU onu CPU\'dan bağımsız ve daha sonra işler.'], ['Vertex shader ve pixel shader farkı nedir?', 'Vertex shader her köşe için çalışır ve yerini hesaplar. Pixel shader kaplanan her piksel için çalışır ve rengini hesaplar.'], ['Rasterizer bir pikseli ne zaman seçer?', 'Pikselin merkezi üçgenin içindeyse. Kenara tam denk gelirse top-left kuralı karar verir.'], ['Depth buffer nedir?', 'Her piksel için şimdiye kadarki en yakın derinliği tutan bellek. Daha uzaktaki fragment atılır.'], ['Fence nedir?', 'GPU\'nun ilerledikçe artırdığı sayaç. CPU, bir buffer\'ı yeniden yazmadan önce GPU\'nun onunla işinin bittiğini buradan anlar.'], ['TDR nedir?', 'Timeout Detection and Recovery. GPU varsayılan 2 saniye içinde yanıt vermezse Windows display driver\'ını yeniden başlatır.']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S, i;
      var Z = await lab.sirala('BİR DRAW CALL\'UN YOLU', [['Oyun', 'komutları command list\'e kaydeder', 'Önce ne çizileceğine karar veren program.'], ['Oyun', 'listeyi command queue\'ya gönderir', 'Liste hazır, GPU\'nun haberi yok.'], ['GPU', 'komutları okur, vertex\'leri alır', 'Komut geldi. Boru hattı köşelerin okunmasıyla başlar.'], ['Vertex shader', 'köşelerin ekrandaki yerini bulur', 'Pikselden önce köşelerin yeri bilinmeli.'], ['Rasterizer', 'üçgenin kapladığı pikselleri bulur', 'Köşeler belli. Hangi pikseller etkileniyor?'], ['Pixel shader', 'her pikselin rengini hesaplar', 'Pikseller belli, renkleri belli değil.'], ['Output merger', 'derinliğe bakar, rengi yazar', 'Son adım: sonuç belleğe yazılır.']]);
      await b.soyle('GPU ekrana "çiz" denince çizen bir kutu değil, kendi belleği olan ayrı bir işlemcidir. CPU ona <b>komut listesi</b> yollar. Tek bir çizim komutunun yolunu kur.', { gercek: 'aradaki driver, komutları kartın kendi makine diline çevirir. İsteğe bağlı aşamalar (tessellation, geometry shader) atlandı. Birçok GPU derinlik testini mümkünse pixel shader\'dan önce yapar.' }); await Z.basla();
      await b.soyle('Dikkat: CPU listeyi gönderdiği anda işine devam eder. GPU o komutları <b>daha sonra</b> çalıştırır. İkisi farklı karelerle uğraşır.', { tur: 'iyi' });

      S = await lab.ac(bellekSahne, 14.2, 6, 4);
      await b.soyle('GPU\'nun kendi belleği var: <b>VRAM</b>. Neden RAM yetmiyor? Hesaplayalım.');
      await lab.sor('2048 × 2048 piksellik doku, piksel başına 4 byte. Kaç MB?', [['16 MB', true], ['4 MB', false, '4 milyon piksel var, her biri 4 byte.'], ['128 MB', false, 'Byte\'ı bitle çarpma: 2048 × 2048 × 4 byte.']], 'Doku boyu');
      S.t[2].yaz([['Toplam', .02, AMBER], ['16 777 216 byte = 16 MB', .22, IYI]]).isik(YESIL, .2);
      await lab.sor('16 MB\'ı PCIe üzerinden (31,5 GB/s) getirmek yaklaşık ne kadar sürer?', [['0,5 ms', true], ['0,03 ms', false, 'Bu, VRAM\'in 512 GB/s hızıyla çıkan süre.'], ['50 ms', false, '16 MB / 31 500 MB/s ≈ 0,0005 s.']], 'PCIe');
      await b.soyle('Bir karede yüzlerce doku okunur ve süre toplam 16,67 ms. VRAM aynı işi yaklaşık 16 kat hızlı yapar. VRAM dolunca Windows dokuları RAM\'e taşır, oyun bu yüzden <b>takılır</b>.', { tur: 'iyi', gercek: 'gerçek oyun dokuları çoğunlukla sıkıştırılmıştır (BC biçimleri) ve GPU\'nun kendi cache\'leri de vardır.' });

      S = await lab.ac(rasterSahne, 14.4, 6.4, 3.7);
      await b.soyle('Vertex shader üç köşenin yerini buldu: A, B, C. <b>Rasterizer</b> sensin. Kural: bir piksel, <b>merkezi</b> üçgenin içindeyse seçilir. İlk iki satırı elle yap.', { gercek: 'her kenar için bir edge function hesaplanır, işareti merkezin hangi tarafta olduğunu söyler. Üçü de pozitifse merkez içeridedir.' });
      var iste = []; for (var y = 1; y < 3; y++) for (var x = 0; x < 8; x++) if (Sinyal.icinde(Sinyal.raster(U, x, y))) iste.push('p' + x + '_' + y); var kal = iste.slice();
      b.gorev('2. ve 3. satırda kaplanan pikselleri seç.', 'Pikselin ortasına bak, köşesine değil.'); Oyun.ipucu = function () { return kal[0]; };
      await b.koru(new Promise(function (ok) { for (var y = 1; y < 3; y++) for (var x = 0; x < 8; x++) (function (x, y) { var id = 'p' + x + '_' + y; M.sec(id, S.p[id], 'Piksel ' + x + ', ' + y, function () { var ic = S.goster(x, y), k = kal.indexOf(id); if (!ic) return b.uyar('Merkez dışarıda. Sağdaki tabloda negatif çıkan kenara bak.', 'kotu'); if (k < 0) return; kal.splice(k, 1); S.p[id].isik(YESIL, .5); M.ses.tik(); b.uyar('Merkez içeride. Kalan: ' + kal.length, 'iyi'); if (!kal.length) { M.secme(); setTimeout(ok, 500); } }); })(x, y); }));
      Oyun.ipucu = null; b.gorev(''); b.sus(); var top = 0; for (y = 0; y < 6; y++) for (x = 0; x < 8; x++) if (Sinyal.icinde(Sinyal.raster(U, x, y))) { top++; S.p['p' + x + '_' + y].isik(YESIL, .5); }
      await b.soyle('Kalan satırları donanım doldurdu: toplam ' + top + ' piksel. Pixel shader şimdi bu ' + top + ' piksel için ayrı ayrı çalışacak. Kenardaki basamaklar <b>aliasing</b>: piksel ya seçilir ya seçilmez.', { tur: 'iyi' });
      await lab.sor('İki üçgen bir kenarı paylaşıyor ve bir pikselin merkezi tam o kenarda. Kaç kez çizilir?', [['Bir kez: top-left kuralı hangisinin alacağını belirler', true], ['İki kez', false, 'Saydam yüzeylerde çift renk oluşurdu. Kural bunu önler.'], ['Hiç', false, 'Yüzeyde delik kalırdı.']], 'Ortak kenar');
      await lab.sor('1920 × 1080 ekranda her piksel karede bir kez hesaplansa, saniyede 60 karede kaç pixel shader çalışır?', [['Yaklaşık 124 milyon', true], ['Yaklaşık 2 milyon', false, 'Bu tek bir kare: 1920 × 1080.'], ['Yaklaşık 124 bin', false, '2 073 600 × 60 işlemini yeniden yap.']], 'Neden GPU?');
      await b.soyle('Her piksel birbirinden bağımsız, yapılan iş aynı. GPU\'nun binlerce basit hesap birimi olmasının nedeni bu. CPU\'nun az sayıda çekirdeği ise dallanan, sıralı işlerde hızlıdır.', { tur: 'iyi' });
      await lab.sor('GPU pikselleri gruplar hâlinde aynı komutla yürütür. Bir gruptaki piksellerin yarısı <span class="mono">if</span>, yarısı <span class="mono">else</span> yoluna girerse?', [['Grup iki yolu da sırayla yürütür, yavaşlar', true], ['Hız değişmez', false, 'Aynı anda tek komut yürütülebiliyor. İki farklı yol var.'], ['Else yolu atlanır', false, 'O zaman sonuç yanlış olurdu.']], 'Divergence');

      S = await lab.ac(zSahne, 13.2, 6.4, 3.8);
      await b.soyle('Aynı piksele beş farklı yüzey düşüyor. Hangisi görünecek? <b>Depth buffer</b> şimdiye kadarki en yakın derinliği tutar. 0 en yakın, 1 en uzak. <b>Daha yakınsa yaz, değilse at.</b>', { gercek: 'birçok modern oyun hassasiyet için bunu ters çevirir (reversed-Z): 1 yakın, 0 uzak olur. Mantık aynıdır.' });
      for (i = 0; i < FR.length; i++) { S.ciz(i); b.gorev('Fragment ' + (i + 1) + '/5', FR[i][0] + ', derinlik ' + tr(FR[i][1], 2)); await b.secenek('<b>' + FR[i][0] + '</b>: derinlik ' + tr(FR[i][1], 2), [['Yaz', GEC[i], 'Buffer\'daki değer daha küçük: önde başka bir yüzey var.'], ['At', !GEC[i], 'Bu yüzey buffer\'dakinden daha yakın.']]); S.ciz(i + 1); await b.bekle(400); }
      b.gorev(''); await b.soyle('Çizim sırası karışıktı ama sonuç doğru: en öndeki alet göründü. Yazılıp sonra ezilen renkler ise boşa hesaplandı: <b>overdraw</b>. Oyunlar bu yüzden katı nesneleri önden arkaya çizmeye çalışır.', { tur: 'iyi' });

      S = await lab.ac(fenceSahne, 14, 5, 4.4);
      await b.soyle('CPU her karede kamera ve nesne konumlarını bir buffer\'a yazar. GPU geriden gelir. GPU hâlâ okurken üstüne yazarsan görüntü bozulur. Çözüm: <b>fence</b>. GPU her kareyi bitirince sayacı o karenin numarasına çıkarır.');
      var F = [[[41, 42, 43], 40, 0], [[41, 42, 43], 41, 0], [[44, 42, 43], 41, 1], [[44, 42, 43], 43, 1]];
      for (i = 0; i < 4; i++) { var f = F[i], yaz = f[1] >= f[0][f[2]]; S.ciz(f[0], f[1], f[2]); b.gorev('Buffer ' + f[2] + '\'e yazılabilir mi? (' + (i + 1) + '/4)'); await b.secenek('Buffer ' + f[2] + ' en son ' + f[0][f[2]] + '. karede kullanıldı. GPU ' + f[1] + '. kareyi bitirdi.', [['Yaz', yaz, 'GPU o kareye henüz gelmedi, buffer\'ı okuyacak.'], ['Bekle', !yaz, 'GPU o kareyi bitirdi. Beklemek boşa süre harcar.']]); }
      b.gorev(''); await b.soyle('Kural: <span class="mono">bitirilen ≥ son kullanan</span>. Beklerken CPU boşa dönmez, thread Waiting\'e geçer: 9. bölüm.', { tur: 'iyi' });

      await lab.sinav([
        { s: 'Kare başına CPU 6 ms, GPU 22 ms çalışıyor ve ikisi paralel ilerliyor. Yaklaşık kaç FPS?', o: [['45', true], ['36', false, 'Süreleri toplama: iki işlemci aynı anda çalışıyor.'], ['167', false, 'Bu, sınır yalnızca CPU olsaydı çıkardı.']], son: '1000 / 22 ≈ 45. Yavaş olan belirler. Buna GPU bound denir.' },
        { s: 'Aynı oyunda FPS\'i artırmak için ilk ne yaparsın?', o: [['Çözünürlüğü ya da gölge kalitesini düşürürüm', true], ['Daha hızlı CPU takarım', false, 'CPU zaten 16 ms boş bekliyor.'], ['RAM eklerim', false, 'Sınır GPU\'nun hesap süresi.']], son: 'Çözünürlük düşünce FPS hiç değişmiyorsa sınır büyük olasılıkla CPU\'dur. İyi bir teşhis yöntemi.' },
        { s: 'Ekran bir an karardı, geri geldi: "Görüntü sürücüsü yanıt vermiyordu ve düzeldi." Ne oldu?', o: [['GPU süresinde yanıt vermedi, Windows driver\'ı yeniden başlattı (TDR)', true], ['Monitör kapandı', false, 'Mesaj driver\'dan söz ediyor.'], ['RAM doldu', false, 'Süre aşımı GPU\'nun yanıt vermemesiyle ilgili.']], son: 'Varsayılan süre 2 saniye. Kurtarma başarısız olursa mavi ekran gelir: VIDEO_TDR_FAILURE (0x116). Sık tekrarlanıyorsa driver, overclock, ısı ve güç kontrol edilir.' },
        { s: '8 GB VRAM\'li kartta doku kalitesi "ultra" yapılınca FPS ortalaması yakın, ama düzenli takılmalar var. Neden?', o: [['VRAM taştı, dokular PCIe üzerinden gidip geliyor', true], ['Pixel shader sayısı arttı', false, 'Çözünürlük aynı, piksel sayısı değişmedi.'], ['Depth buffer yanlış', false, 'O zaman görüntü bozulurdu, takılma olmazdı.']] }]);
      await b.soyle('Kare hazır. Peki arkadaşın aynı anda aynı oyunda nasıl görünüyor? Sıradaki: byte\'ların kablodan ve havadan geçtiği yer, <b>ağ</b>.', { dugme: 'Bölümü bitir' });
    } });
})();
