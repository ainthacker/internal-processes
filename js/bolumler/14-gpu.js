(function () {
  var T = THREE, SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';
  var U = [[1, .6], [7.4, 3.1], [2.2, 5.7]], KN = ['AB', 'BC', 'CA'];
  function tr(n, k) { return n.toFixed(k == null ? 1 : k).replace('.', ','); }

  function bellekSahne(g) {
    var S = { a: tablo(g, 'DATA BUS (örnek kart)', 3, 13, 0, 6, { y: .54 }), t: tablo(g, 'BİR TEXTURE (doku)', 3, 13, 0, 3.5, { y: .54 }) };
    [['RAM → GPU', 'PCIe 4.0 x16', 'yaklaşık 31,5 GB/s, tek yönde'], ['VRAM → GPU', '256 bit × 16 Gbit/s GDDR6', '512 GB/s'], ['Frame time', '60 FPS', '16,67 ms']].forEach(function (x, i) { S.a[i].yaz([[x[0], .02, AMBER], [x[1], .22], [x[2], .58, BUZ]]); });
    [['Boyut', '2048 × 2048 pixel'], ['Pixel', '4 byte (R, G, B, A)'], ['Toplam', '?']].forEach(function (x, i) { S.t[i].yaz([[x[0], .02, AMBER], [x[1], .22]]); }); return S;
  }

  function rasterSahne(g) {
    var S = { p: {}, t: tablo(g, 'EDGE FUNCTION', 4, 5.4, 4.1, 5.9, { y: .54 }) }, a = .86, x0 = -6.5, y0 = 6.2;
    for (var y = 0; y < 6; y++) for (var x = 0; x < 8; x++) S.p['p' + x + '_' + y] = Lab.satir(g, .8, .8, x0 + (x + .5) * a, y0 - (y + .5) * a);
    U.forEach(function (n, i) { var m = U[(i + 1) % 3], ax = x0 + n[0] * a, ay = y0 - n[1] * a, bx = x0 + m[0] * a, by = y0 - m[1] * a, c = new T.Mesh(new T.BoxGeometry(Math.hypot(bx - ax, by - ay), .05, .05), Lab.isikli(SARI, .9)); c.position.set((ax + bx) / 2, (ay + by) / 2, .16); c.rotation.z = Math.atan2(by - ay, bx - ax); g.add(c); Lab.levha(.5, .4, g, ax + (i === 1 ? .3 : -.3), ay + (i === 0 ? .25 : -.1), .2).yaz('ABC'[i], '', '#ffcf94'); });
    S.goster = function (x, y) { var e = Sinyal.raster(U, x, y), ic = Sinyal.icinde(e); KN.forEach(function (k, i) { S.t[i].yaz([['edge ' + k, .04, AMBER], [tr(e[i], 2), .4, e[i] > 0 ? IYI : KOTU], [e[i] > 0 ? 'iç taraf' : 'dış taraf', .68, SOLUK]]); }); S.t[3].yaz([['pixel ' + x + ',' + y, .04, SOLUK], [ic ? 'kaplandı' : 'dışarıda', .5, ic ? IYI : KOTU]]); return ic; };
    return S;
  }

  var FR = [['gökyüzü', .98], ['duvar', .4], ['duvarın arkasındaki sandık', .62], ['elindeki alet', .05], ['yerdeki taş', .3]], GEC = Sinyal.derinlik(FR.map(function (f) { return f[1]; }));
  function zSahne(g) { var S = { t: tablo(g, 'AYNI PIXEL\'E GELEN FRAGMENT\'LAR (çizim sırasıyla)', 6, 12, 0, 6, { y: .5 }), b: tablo(g, 'PIXEL\'İN ŞU ANKİ DURUMU', 1, 12, 0, 2.2, { y: .54 }) }; S.ciz = function (n) { var z = 1, r = 'boş'; S.t[0].yaz([['Object', .02, SOLUK], ['Depth', .5, SOLUK], ['Sonuç', .7, SOLUK]]); FR.forEach(function (f, i) { if (i < n && GEC[i]) { z = f[1]; r = f[0]; } S.t[i + 1].yaz([[f[0], .02, AMBER], [tr(f[1], 2), .5], [i < n ? (GEC[i] ? 'yazıldı' : 'atıldı') : '', .7, GEC[i] ? IYI : KOTU]]).isik(i === n ? SARI : 0, .28); }); S.b[0].yaz([['depth buffer: ' + tr(z, 2), .02, BUZ], ['renk: ' + r, .5]]); }; S.ciz(-1); return S; }

  function fenceSahne(g) { var S = { b: tablo(g, 'CPU\'NUN YAZDIĞI BUFFER\'LAR', 3, 7.6, -2.9, 6, { y: .54 }), f: tablo(g, 'FENCE', 2, 5, 4, 6, { y: .54 }) }; S.ciz = function (son, bit, sec) { son.forEach(function (n, i) { S.b[i].yaz([['buffer ' + i, .03, AMBER], ['son kullanan frame: ' + n, .3]]).isik(i === sec ? SARI : 0, .28); }); S.f[0].yaz([['GPU bitirdi', .04, SOLUK], [String(bit), .6, IYI]]); S.f[1].yaz([['CPU hazırlıyor', .04, SOLUK], [String(Math.max.apply(null, son) + 1), .6, AMBER]]); }; S.ciz([41, 42, 43], 40, -1); return S; }

  Oyun.ekle({ ad: 'GPU', ozet: 'Bir triangle\'ı pixel\'lere çevir, depth test\'i elle yap, CPU ile GPU\'yu fence\'le eşzamanla.',
    ogren: ['Bir draw call\'un oyundan ekrana kadar geçtiği adımları', 'VRAM ile PCIe arasındaki hız farkının neden önemli olduğunu', 'Rasterizer\'ın hangi pixel\'leri seçtiğini', 'Depth buffer\'ın öndekini nasıl bulduğunu', 'Fence\'in ne işe yaradığını ve TDR\'ın ne olduğunu'],
    kartlar: [['Command list nedir?', 'CPU\'nun hazırladığı GPU command\'ları listesi. Queue\'ya gönderilir, GPU onu CPU\'dan bağımsız ve daha sonra işler.'], ['Vertex shader ve pixel shader farkı nedir?', 'Vertex shader her vertex (köşe) için çalışır ve yerini hesaplar. Pixel shader kaplanan her pixel için çalışır ve rengini hesaplar.'], ['Rasterizer bir pixel\'i ne zaman seçer?', 'Pixel\'in merkezi triangle\'ın içindeyse. Edge\'e tam denk gelirse top-left rule karar verir.'], ['Depth buffer nedir?', 'Her pixel için şimdiye kadarki en yakın depth\'i (derinliği) tutan memory. Daha uzaktaki fragment atılır.'], ['Fence nedir?', 'GPU\'nun ilerledikçe artırdığı counter. CPU, bir buffer\'ı yeniden yazmadan önce GPU\'nun onunla işinin bittiğini buradan anlar.'], ['TDR nedir?', 'Timeout Detection and Recovery. GPU varsayılan 2 saniye içinde yanıt vermezse Windows display driver\'ını yeniden başlatır.']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S, i;
      var Z = await lab.sirala('BİR DRAW CALL\'UN YOLU', [['Oyun', 'command\'ları command list\'e kaydeder', 'Önce ne çizileceğine karar veren program.'], ['Oyun', 'listeyi command queue\'ya gönderir', 'Liste hazır, GPU\'nun haberi yok.'], ['GPU', 'command\'ları okur, vertex\'leri alır', 'Command geldi. Pipeline vertex\'lerin okunmasıyla başlar.'], ['Vertex shader', 'vertex\'lerin ekrandaki yerini bulur', 'Pixel\'den önce vertex\'lerin yeri bilinmeli.'], ['Rasterizer', 'triangle\'ın kapladığı pixel\'leri bulur', 'Vertex\'ler belli. Hangi pixel\'ler etkileniyor?'], ['Pixel shader', 'her pixel\'in rengini hesaplar', 'Pixel\'ler belli, renkleri belli değil.'], ['Output merger', 'depth\'e bakar, rengi yazar', 'Son adım: sonuç memory\'ye yazılır.']]);
      await b.soyle('GPU ekrana "çiz" denince çizen bir kutu değil, kendi memory\'si olan ayrı bir processor\'dır. CPU ona <b>command list</b> yollar. Tek bir draw command\'ın yolunu kur.', { gercek: 'aradaki driver, command\'ları kartın kendi machine code\'una çevirir. İsteğe bağlı stage\'ler (tessellation, geometry shader) atlandı. Birçok GPU depth test\'i mümkünse pixel shader\'dan önce yapar.' }); await Z.basla();
      await b.soyle('Dikkat: CPU listeyi gönderdiği anda işine devam eder. GPU o command\'ları <b>daha sonra</b> çalıştırır. İkisi farklı frame\'lerle uğraşır.', { tur: 'iyi' });

      S = await lab.ac(bellekSahne, 14.2, 6, 4);
      await b.soyle('GPU\'nun kendi memory\'si var: <b>VRAM</b>. Neden RAM yetmiyor? Hesaplayalım.');
      await lab.sor('2048 × 2048 pixel\'lik texture, pixel başına 4 byte. Kaç MB?', [['16 MB', true], ['4 MB', false, '4 milyon pixel var, her biri 4 byte.'], ['128 MB', false, 'Byte\'ı bitle çarpma: 2048 × 2048 × 4 byte.']], 'Texture boyu');
      S.t[2].yaz([['Toplam', .02, AMBER], ['16 777 216 byte = 16 MB', .22, IYI]]).isik(YESIL, .2);
      await lab.sor('16 MB\'ı PCIe üzerinden (31,5 GB/s) getirmek yaklaşık ne kadar sürer?', [['0,5 ms', true], ['0,03 ms', false, 'Bu, VRAM\'in 512 GB/s hızıyla çıkan süre.'], ['50 ms', false, '16 MB / 31 500 MB/s ≈ 0,0005 s.']], 'PCIe');
      await b.soyle('Bir frame\'de yüzlerce texture okunur ve süre toplam 16,67 ms. VRAM aynı işi yaklaşık 16 kat hızlı yapar. VRAM dolunca Windows texture\'ları RAM\'e taşır, oyun bu yüzden <b>takılır</b>.', { tur: 'iyi', gercek: 'gerçek oyun texture\'ları çoğunlukla compressed\'tir (BC formatları) ve GPU\'nun kendi cache\'leri de vardır.' });

      S = await lab.ac(rasterSahne, 14.4, 6.4, 3.7);
      await b.soyle('Vertex shader üç vertex\'in yerini buldu: A, B, C. <b>Rasterizer</b> sensin. Kural: bir pixel, <b>merkezi</b> triangle\'ın içindeyse seçilir. Kaplanan ilk iki satırı elle yap.', { gercek: 'her edge (kenar) için bir edge function hesaplanır, işareti merkezin hangi tarafta olduğunu söyler. Üçü de pozitifse merkez içeridedir.' });
      var iste = []; for (var y = 1; y < 3; y++) for (var x = 0; x < 8; x++) if (Sinyal.icinde(Sinyal.raster(U, x, y))) iste.push('p' + x + '_' + y); var kal = iste.slice();
      b.gorev('2. ve 3. satırda kaplanan pixel\'leri seç.', 'Pixel\'in ortasına bak, köşesine değil.'); Oyun.ipucu = function () { return kal[0]; };
      await b.koru(new Promise(function (ok) { for (var y = 1; y < 3; y++) for (var x = 0; x < 8; x++) (function (x, y) { var id = 'p' + x + '_' + y; M.sec(id, S.p[id], 'Pixel ' + x + ', ' + y, function () { var ic = S.goster(x, y), k = kal.indexOf(id); if (!ic) return b.uyar('Merkez dışarıda. Sağdaki tabloda negatif çıkan edge\'e bak.', 'kotu'); if (k < 0) return; kal.splice(k, 1); S.p[id].isik(YESIL, .5); M.ses.tik(); b.uyar('Merkez içeride. Kalan: ' + kal.length, 'iyi'); if (!kal.length) { M.secme(); setTimeout(ok, 500); } }); })(x, y); }));
      Oyun.ipucu = null; b.gorev(''); b.sus(); var top = 0; for (y = 0; y < 6; y++) for (x = 0; x < 8; x++) if (Sinyal.icinde(Sinyal.raster(U, x, y))) { top++; S.p['p' + x + '_' + y].isik(YESIL, .5); }
      await b.soyle('Kalan satırları hardware doldurdu: toplam ' + top + ' pixel. Pixel shader şimdi bu ' + top + ' pixel için ayrı ayrı çalışacak. Edge\'deki basamaklar <b>aliasing</b>: pixel ya seçilir ya seçilmez.', { tur: 'iyi' });
      await lab.sor('İki triangle bir edge\'i paylaşıyor ve bir pixel\'in merkezi tam o edge\'de. Kaç kez çizilir?', [['Bir kez: top-left rule hangisinin alacağını belirler', true], ['İki kez', false, 'Transparent yüzeylerde çift renk oluşurdu. Kural bunu önler.'], ['Hiç', false, 'Yüzeyde delik kalırdı.']], 'Ortak edge');
      await lab.sor('1920 × 1080 ekranda her pixel frame başına bir kez hesaplansa, 60 FPS\'te saniyede kaç pixel shader çalışır?', [['Yaklaşık 124 milyon', true], ['Yaklaşık 2 milyon', false, 'Bu tek bir frame: 1920 × 1080.'], ['Yaklaşık 124 bin', false, '2 073 600 × 60 işlemini yeniden yap.']], 'Neden GPU?');
      await b.soyle('Her pixel birbirinden bağımsız, yapılan iş aynı. GPU\'nun binlerce basit ALU\'su (hesap birimi) olmasının nedeni bu. CPU\'nun az sayıda core\'u ise branch içeren, sıralı işlerde hızlıdır.', { tur: 'iyi' });
      await lab.sor('GPU pixel\'leri gruplar hâlinde aynı instruction\'la yürütür. Bir gruptaki pixel\'lerin yarısı <span class="mono">if</span>, yarısı <span class="mono">else</span> yoluna girerse?', [['Grup iki yolu da sırayla yürütür, yavaşlar', true], ['Hız değişmez', false, 'Aynı anda tek instruction yürütülebiliyor. İki farklı yol var.'], ['Else yolu atlanır', false, 'O zaman sonuç yanlış olurdu.']], 'Divergence');

      S = await lab.ac(zSahne, 13.2, 6.4, 3.8);
      await b.soyle('Aynı pixel\'e beş farklı yüzey düşüyor. Hangisi görünecek? <b>Depth buffer</b> şimdiye kadarki en yakın depth\'i tutar. 0 en yakın, 1 en uzak. <b>Daha yakınsa yaz, değilse at.</b>', { gercek: 'birçok modern oyun precision için bunu ters çevirir (reversed-Z): 1 yakın, 0 uzak olur. Mantık aynıdır.' });
      for (i = 0; i < FR.length; i++) { S.ciz(i); b.gorev('Fragment ' + (i + 1) + '/5', FR[i][0] + ', depth ' + tr(FR[i][1], 2)); await b.secenek('<b>' + FR[i][0] + '</b>: depth ' + tr(FR[i][1], 2), [['Yaz', GEC[i], 'Buffer\'daki değer daha küçük: önde başka bir yüzey var.'], ['At', !GEC[i], 'Bu yüzey buffer\'dakinden daha yakın.']]); S.ciz(i + 1); await b.bekle(400); }
      b.gorev(''); await b.soyle('Çizim sırası karışıktı ama sonuç doğru: en öndeki alet göründü. Yazılıp sonra ezilen renkler ise boşa hesaplandı: <b>overdraw</b>. Oyunlar bu yüzden opaque object\'leri önden arkaya çizmeye çalışır.', { tur: 'iyi' });

      S = await lab.ac(fenceSahne, 14, 5, 4.4);
      await b.soyle('CPU her frame\'de kamera ve object konumlarını bir buffer\'a yazar. GPU geriden gelir. GPU hâlâ okurken üstüne yazarsan görüntü bozulur. Çözüm: <b>fence</b>. GPU her frame\'i bitirince counter\'ı o frame\'in numarasına çıkarır.');
      var F = [[[41, 42, 43], 40, 0], [[41, 42, 43], 41, 0], [[44, 42, 43], 41, 1], [[44, 42, 43], 43, 1]];
      for (i = 0; i < 4; i++) { var f = F[i], yaz = f[1] >= f[0][f[2]]; S.ciz(f[0], f[1], f[2]); b.gorev('Buffer ' + f[2] + ' yazılabilir mi? (' + (i + 1) + '/4)'); await b.secenek('Buffer ' + f[2] + ' en son ' + f[0][f[2]] + '. frame\'de kullanıldı. GPU ' + f[1] + '. frame\'i bitirdi.', [['Yaz', yaz, 'GPU o frame\'e henüz gelmedi, buffer\'ı okuyacak.'], ['Bekle', !yaz, 'GPU o frame\'i bitirdi. Beklemek boşa süre harcar.']]); }
      b.gorev(''); await b.soyle('Kural: <span class="mono">bitirilen ≥ son kullanan</span>. Beklerken CPU boşa dönmez, thread Waiting\'e geçer: 9. bölüm.', { tur: 'iyi' });

      await lab.sinav([
        { s: 'Frame başına CPU 6 ms, GPU 22 ms çalışıyor ve ikisi paralel ilerliyor. Yaklaşık kaç FPS?', o: [['45', true], ['36', false, 'Süreleri toplama: iki processor aynı anda çalışıyor.'], ['167', false, 'Bu, sınır yalnızca CPU olsaydı çıkardı.']], son: '1000 / 22 ≈ 45. Yavaş olan belirler. Buna GPU bound denir.' },
        { s: 'Aynı oyunda FPS\'i artırmak için ilk ne yaparsın?', o: [['Resolution\'ı ya da shadow kalitesini düşürürüm', true], ['Daha hızlı CPU takarım', false, 'CPU zaten 16 ms boş bekliyor.'], ['RAM eklerim', false, 'Sınır GPU\'nun hesap süresi.']], son: 'Resolution düşünce FPS hiç değişmiyorsa sınır büyük olasılıkla CPU\'dur. İyi bir teşhis yöntemi.' },
        { s: 'Ekran bir an karardı, geri geldi: "Display driver stopped responding and has recovered." Ne oldu?', o: [['GPU süresinde yanıt vermedi, Windows driver\'ı yeniden başlattı (TDR)', true], ['Monitör kapandı', false, 'Mesaj driver\'dan söz ediyor.'], ['RAM doldu', false, 'Timeout GPU\'nun yanıt vermemesiyle ilgili.']], son: 'Varsayılan süre 2 saniye. Kurtarma başarısız olursa blue screen gelir: VIDEO_TDR_FAILURE (0x116). Sık tekrarlanıyorsa driver, overclock, temperature ve güç kontrol edilir.' },
        { s: '8 GB VRAM\'li kartta texture kalitesi "ultra" yapılınca FPS ortalaması yakın, ama düzenli takılmalar var. Neden?', o: [['VRAM taştı, texture\'lar PCIe üzerinden gidip geliyor', true], ['Pixel shader sayısı arttı', false, 'Resolution aynı, pixel sayısı değişmedi.'], ['Depth buffer yanlış', false, 'O zaman görüntü bozulurdu, takılma olmazdı.']] }]);
      await b.soyle('Frame hazır. Peki arkadaşın aynı anda aynı oyunda nasıl görünüyor? Sıradaki: byte\'ların kablodan ve havadan geçtiği yer, <b>Network</b>.', { dugme: 'Bölümü bitir' });
    } });
})();
