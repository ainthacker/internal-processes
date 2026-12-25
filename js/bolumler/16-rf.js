(function () {
  var T = THREE, SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';
  // Grafik levhası: ciz(f) ile 1024 piksel genişliğinde canvas'a çizilir
  function grafik(g, w, y, x, yy) { var c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * y / w); var d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; var m = new T.Mesh(new T.PlaneGeometry(w, y), new T.MeshBasicMaterial({ map: d })); m.position.set(x, yy, .05); g.add(m); m.ciz = function (f) { var k = c.getContext('2d'); k.fillStyle = '#111a28'; k.fillRect(0, 0, c.width, c.height); f(k, c.width, c.height); d.needsUpdate = true; }; return m; }

  function modSahne(g) {
    var S = { g: grafik(g, 13, 3, 0, 4.7) }; Lab.levha(13, .42, g, 0, 6.5, .05).yaz('ALINAN SIGNAL (her aralık 1 bit)', '', '#ffcf94'); S.b = Lab.satir(g, 13, .56, 0, 2.8);
    S.ciz = function (tip, bit, ac) { S.g.ciz(function (k, W, H) { k.strokeStyle = '#33435a'; k.lineWidth = 2; for (var i = 1; i < 8; i++) { k.beginPath(); k.moveTo(i * W / 8, 0); k.lineTo(i * W / 8, H); k.stroke(); } k.strokeStyle = '#ffb45e'; k.lineWidth = 4; k.beginPath(); for (var x = 0; x <= W; x++) { var v = H / 2 - Sinyal.modul(tip, bit, x / W * 8) * H * .4; if (x) k.lineTo(x, v); else k.moveTo(x, v); } k.stroke(); }); S.b.yaz(bit.map(function (v, i) { return [ac || (tip === 'PSK' && !i) ? String(v) : '?', (i + .46) / 8, ac ? IYI : SOLUK]; })); }; return S;
  }

  function takimSahne(g) {
    var S = { t: tablo(g, 'TRANSMITTER VE RECEIVER', 4, 5.4, 4.2, 6, { y: .54 }), n: [], grup: new T.Group() }, X = -3.2, Y = 3.9, O = 2.35; g.add(S.grup); grafik(g, 6.2, 6.2, X, Y).ciz(function (k, W, H) { k.strokeStyle = '#33435a'; k.lineWidth = 4; k.beginPath(); k.moveTo(W / 2, 0); k.lineTo(W / 2, H); k.moveTo(0, H / 2); k.lineTo(W, H / 2); k.stroke(); k.fillStyle = '#8a97a5'; k.font = '600 34px sans-serif'; k.fillText('I', W - 40, H / 2 - 16); k.fillText('Q', W / 2 + 16, 42); });
    var al = new T.Mesh(new T.SphereGeometry(.13, 20, 14), Lab.isikli(KIRMIZI, 1)); al.visible = false; g.add(al); S.al = al;
    S.kur = function (n) { S.l = Sinyal.takim(n); S.grup.clear(); S.n = S.l.map(function (p) { var s = Lab.satir(S.grup, .92, .46, X + p.x * O, Y + p.y * O, 0x2c4262); s.yaz([[p.bit, n === 4 ? .32 : .1]]); return s; }); };
    S.nokta = function (x, y) { al.visible = true; al.position.set(X + x * O, Y + y * O, .3); };
    S.yaz = function (a) { ['Modulation', 'Bit / symbol', 'Gönderilen', 'Receiver kararı'].forEach(function (x, i) { S.t[i].yaz([[x, .03, SOLUK], [a[i] || '', .55, i === 3 ? AMBER : '#fff']]); }); }; return S;
  }

  function gucSahne(g) { var S = { t: tablo(g, 'LINK BUDGET (2437 MHz, 20 MHz bandwidth)', 6, 12.6, 0, 6, { y: .52 }) }; S.ciz = function (m, duvar, ac) { var k = Math.round(Sinyal.yolKaybi(m, 2437)), a = 20 - k - duvar; [['Transmit power', '20 dBm', '100 mW'], ['Path loss', '-' + k + ' dB', m + ' metre, boşlukta'], ['Duvar', '-' + duvar + ' dB', duvar ? 'örnek bir tuğla duvar' : 'yok'], ['Received power', ac ? a + ' dBm' : '?', ''], ['Noise floor', '-95 dBm', 'receiver\'ın kendi noise\'uyla'], ['SNR', ac ? a + 95 + ' dB' : '?', 'signal noise\'dan ne kadar yukarıda']].forEach(function (x, i) { S.t[i].yaz([[x[0], .02, AMBER], [x[1], .3], [x[2], .52, SOLUK]]).isik(i === 3 ? MAVI : i === 5 ? YESIL : 0, .16); }); }; S.ciz(10, 0); return S; }

  var AG = [['Ev A', 1, -45], ['Ev B', 6, -50], ['Ev C', 6, -62], ['Ev D', 11, -83]], KAN = [1, 3, 6, 11];
  function kanalSahne(g) {
    var S = { g: grafik(g, 13, 3, 0, 4.7), k: [] }; Lab.levha(13, .42, g, 0, 6.5, .05).yaz('2,4 GHz BAND: komşu network\'ler', '', '#ffcf94');
    S.g.ciz(function (k, W, H) { var fx = function (m) { return (m - 2397) / 80 * W; }, fy = function (db) { return H - 26 - (db + 95) / 60 * (H - 40); }; AG.forEach(function (a, i) { var m = 2407 + a[1] * 5; k.fillStyle = ['rgba(255,180,94,.45)', 'rgba(74,168,255,.45)', 'rgba(74,168,255,.3)', 'rgba(95,224,160,.5)'][i]; k.fillRect(fx(m - 10), fy(a[2]), fx(m + 10) - fx(m - 10), H - 26 - fy(a[2])); k.fillStyle = '#fff'; k.font = '600 24px sans-serif'; k.fillText(a[0] + ' ' + a[2] + ' dBm', fx(m) - 82, fy(a[2]) + (i === 2 ? 28 : i === 3 ? -8 : 26)); }); k.fillStyle = '#8a97a5'; k.font = '600 20px sans-serif'; for (var c = 1; c < 12; c += 1) k.fillText(c, fx(2407 + c * 5) - 6, H - 5); });
    KAN.forEach(function (c, i) { S.k.push(Lab.satir(g, 3, .6, -4.8 + i * 3.2, 2.7).yaz([['channel ' + c, .25]])); }); return S;
  }

  Oyun.ekle({ ad: 'RF', ozet: 'Bir wave\'in içindeki bitleri oku, noise içinde symbol çöz, Wi-Fi connection\'ın hızını hesapla.',
    ogren: ['Frequency ile wavelength ve antenna boyu arasındaki ilişkiyi', 'ASK, FSK ve PSK ile bitin wave\'e nasıl bindiğini', 'Constellation ve noise\'un hatayı nasıl doğurduğunu', 'dBm ile hesap yapmayı ve uzaklığın etkisini', 'Channel width ile SNR\'ın hızı nasıl sınırladığını'],
    kartlar: [['2,4 GHz signal\'in wavelength\'i nedir?', 'Işık hızı / frequency: yaklaşık 12,5 cm. Quarter-wave antenna yaklaşık 3,1 cm.'], ['ASK, FSK ve PSK farkı nedir?', 'Bit, wave\'in sırasıyla amplitude\'unu (genlik), frequency\'sini (frekans) ya da phase\'ini (faz) değiştirir.'], ['16-QAM bir symbol\'de kaç bit taşır?', '4 bit: 16 farklı amplitude ve phase bileşimi. Yoğun constellation daha hızlıdır ama daha yüksek SNR ister.'], ['3 dB ve 10 dB ne demek?', '3 dB yaklaşık 2 kat, 10 dB tam 10 kat güç demektir. 20 dBm = 100 mW.'], ['Uzaklık iki katına çıkınca ne olur?', 'Boşlukta received power 6 dB düşer, yani dörtte birine iner.'], ['Shannon limit nedir?', 'C = B × log2(1 + SNR). Verilen bandwidth ve SNR\'da hatasız ulaşılabilecek en yüksek hız.']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S, i;
      S = await lab.ac(modSahne, 14, 5.6, 4.6); var B1 = [1, 0, 1, 1, 0, 0, 1, 0], B2 = [0, 1, 1, 0, 1, 0, 0, 1], B3 = [1, 1, 0, 1, 0, 0, 0, 1]; S.ciz('ASK', B1);
      await b.soyle('Bir antenna\'da current hızla ileri geri giderse etrafa <b>electromagnetic wave</b> yayılır, ışık hızında. Saniyedeki cycle (salınım) sayısı <b>frequency</b>\'dir (frekans). Tek düze bir wave bilgi taşımaz. Bilgi, wave\'i <b>değiştirerek</b> bindirilir: modulation.', { gercek: 'çizimde bit başına birkaç cycle var. Gerçek radyoda bir symbol boyunca binlerce cycle geçebilir.' });
      await lab.sor('Işık hızı 300 000 km/s. 2,4 GHz\'lik wave\'in wavelength\'i (dalga boyu)?', [['12,5 cm', true], ['12,5 m', false, '3 × 10⁸ / 2,4 × 10⁹ = 0,125 metre.'], ['1,25 mm', false, '0,125 metre kaç santimetre?']], 'Wavelength');
      await b.soyle('Verimli basit bir antenna wavelength\'in yaklaşık dörtte biridir. 2,4 GHz\'de 3,1 cm: telefona sığar. 1 MHz\'lik radyo yayınında ise 75 metre.', { tur: 'iyi' });
      var MO = [['ASK', B1, 'Amplitude değişiyor: büyük = 1, küçük = 0.'], ['FSK', B2, 'Frequency değişiyor: sık = 1, seyrek = 0.'], ['PSK', B3, 'Phase değişiyor: ters dönen wave öbür bit. İlk bitin 1 olduğu biliniyor.']];
      for (i = 0; i < 3; i++) { var m = MO[i], ters = m[1].map(function (v) { return 1 - v; }), kay = m[1].slice(1).concat(m[1][0]); S.ciz(m[0], m[1]); b.gorev('Wave\'deki 8 biti oku (' + (i + 1) + '/3)', m[2]); await lab.sor('<b>' + m[0] + '</b>. ' + m[2], [[m[1].join(''), true], [ters.join(''), false, 'Bitleri ters okudun. İlk aralıktan başla.'], [kay.join(''), false, 'Bir bit kaydırdın. İlk aralık ilk bittir.']], m[0]); S.ciz(m[0], m[1], true); await b.bekle(900); }
      b.gorev(''); await b.soyle('Receiver da bunu yapar: her aralıkta wave\'i ölçer ve karar verir. Receiver\'ın aralıkların <b>nerede başladığını</b> da bulması gerekir, bu yüzden her transmission bilinen bir pattern\'la (preamble) başlar.', { tur: 'iyi' });

      S = await lab.ac(takimSahne, 14.4, 6.8, 3.7); S.kur(4); S.yaz(['QPSK', '2', '', '']);
      await b.soyle('Amplitude ve phase\'i birlikte bir <b>nokta</b> olarak çizebiliriz: constellation. QPSK\'de 4 nokta var, her biri 2 bit. Noise, alınan noktayı yerinden kaydırır. Receiver sensin: kırmızı noktaya <b>en yakın</b> işareti seç.');
      var AL = [[2, .2, -.24], [1, -.26, -.2], [3, .18, .27]];
      for (i = 0; i < 3; i++) { var p = S.l[AL[i][0]], x = p.x + AL[i][1], y = p.y + AL[i][2], e = Sinyal.enYakin(S.l, x, y), o = {}, ad = {}; S.yaz(['QPSK', '2', '?', '?']); S.nokta(x, y); S.n.forEach(function (r, j) { r.isik(0); o['n' + j] = r; ad['n' + j] = S.l[j].bit; }); await b.tikla('Hangi symbol? (' + (i + 1) + '/3)', o, 'n' + e, { genel: 'En yakın noktayı seç.' }, ad); S.n[e].isik(YESIL, .5); S.yaz(['QPSK', '2', S.l[AL[i][0]].bit, S.l[e].bit]); await b.bekle(600); }
      S.kur(16); S.al.visible = false; S.yaz(['16-QAM', '4', '', '']); b.gorev('');
      await b.soyle('Aynı sürede daha çok bit için noktaları çoğalt: <b>16-QAM</b>, symbol başına 4 bit. Transmit power aynı, bu yüzden noktalar <b>birbirine yaklaştı</b>. Şimdi biraz daha noisy (gürültülü) bir symbol.');
      var g0 = S.l[10], hx = g0.x + .4, hy = g0.y - .1, he = Sinyal.enYakin(S.l, hx, hy); o = {}; ad = {}; S.nokta(hx, hy); S.n.forEach(function (r, j) { o['n' + j] = r; ad['n' + j] = S.l[j].bit; }); await b.tikla('Hangi symbol?', o, 'n' + he, { genel: 'En yakın noktayı seç.' }, ad); S.n[he].isik(KIRMIZI, .5); S.n[10].isik(YESIL, .5); S.yaz(['16-QAM', '4', g0.bit, S.l[he].bit]); b.gorev('');
      await b.soyle('Kuralı doğru uyguladın ama gönderilen <b>' + g0.bit + '</b> idi. Noise noktayı komşusuna itti. Komşu kodlar yalnızca bir bit farklı (<b>Gray code</b>), bu yüzden 4 bitin yalnızca 1\'i bozuldu. Error correction code bunu onarabilir.', { tur: 'iyi' });
      await lab.sor('Signal\'in zayıfladı. Wi-Fi adapter ne yapar?', [['Daha seyrek constellation\'a iner: yavaşlar ama hata azalır', true], ['Daha yoğun constellation\'a geçer', false, 'Noktalar yakınlaşır, hatalar artar.'], ['Frequency\'yi iki katına çıkarır', false, 'Channel değişimi bu sorunu çözmez.']], 'Rate adaptation');

      S = await lab.ac(gucSahne, 13.8, 5.8, 4.1);
      await b.soyle('Radyoda güçler milyarlarca kat değişir, bu yüzden <b>dB</b> kullanılır. Çarpma toplamaya döner. dBm, 1 mW\'a göre güçtür: 20 dBm = 100 mW. Uzaklık <b>10 metre</b>.');
      await lab.sor('Received power: 20 dBm − 60 dB = ?', [['-40 dBm', true], ['80 dBm', false, 'Kayıp çıkarılır.'], ['0,33 dBm', false, 'dB\'ler bölünmez, çıkarılır.']], '10 metre'); S.ciz(10, 0, true);
      await b.soyle('-40 dBm, 0,0001 mW demek. Yine de çok iyi bir Wi-Fi signal\'idir.', { tur: 'iyi' });
      await lab.sor('Uzaklık 20 metreye çıktı ve araya 10 dB\'lik duvar girdi. Received power?', [['-56 dBm', true], ['-50 dBm', false, 'Duvarı saydın, uzaklığı unuttun: iki kat uzaklık 6 dB.'], ['-80 dBm', false, 'İki kat uzaklık kaybı ikiye katlamaz, 6 dB ekler.']], '20 metre + duvar'); S.ciz(20, 10, true);
      await lab.sor('SNR 39 dB, channel 20 MHz. Shannon limit yaklaşık 259 Mbit/s. SNR 10 dB\'e düşerse?', [['Yaklaşık 69 Mbit/s', true], ['Değişmez, channel aynı', false, 'C = B × log2(1 + SNR). SNR de formülde.'], ['0', false, '10 dB\'de signal noise\'dan hâlâ 10 kat güçlü.']], 'Shannon');
      await b.soyle('Hızı artırmanın iki yolu: <b>daha geniş channel</b> ya da <b>daha yüksek SNR</b>. Bandwidth doğrudan çarpar, SNR logaritmanın içinde kalır. Wi-Fi\'ın 80 ve 160 MHz channel\'lara geçmesinin nedeni bu.', { tur: 'iyi', gercek: 'formüle 39 dB değil, karşılığı olan 7943 kat girer. Birden çok antenna\'yla (MIMO) aynı channel\'da paralel stream\'ler da kullanılır.' });

      S = await lab.ac(kanalSahne, 14, 5.6, 4.5);
      await b.soyle('Hava ortaktır. 2,4 GHz\'de channel numaraları 5 MHz arayla gelir, ama bir network 20 MHz kaplar. Yeni router\'ına channel seç.');
      var ok = {}, ka = {}; KAN.forEach(function (c, j) { ok['k' + c] = S.k[j]; ka['k' + c] = 'Channel ' + c; }); await b.tikla('En az interference (girişim) hangi channel\'da?', ok, 'k11', { k1: 'Ev A burada çok güçlü: -45 dBm.', k3: 'En kötüsü: hem 1 hem 6 ile kısmen çakışır.', k6: 'Burada iki network birden var.', genel: 'En zayıf komşuyu ara.' }, ka); b.gorev(''); S.k[3].isik(YESIL, .5);
      await b.soyle('Channel 11\'deki Ev D yalnızca -83 dBm. Channel 3 boş görünür ama kötüdür: aynı channel\'daki network\'ler <b>birbirini duyup sıra bekler</b>, kısmen çakışanlar ise birbirini noise sanır.', { tur: 'iyi' });
      await lab.sor('Aynı channel\'da iki device aynı anda konuşursa signal\'ler bozulur. Wireless device collision\'ı (çarpışma) neden kabloda olduğu gibi anında göremez?', [['Kendi transmission\'ı, gelen zayıf signal\'i bastırır', true], ['Işık hızı yetmez', false, 'Uzaklıklar küçük, sorun hız değil.'], ['Antenna kapalıdır', false, 'Antenna açık. Kendi signal\'inin gücünü düşün.']], 'CSMA/CA');
      await b.soyle('Bu yüzden Wi-Fi önce dinler, channel boşsa rastgele kısa bir süre bekler, sonra gönderir ve <b>ack</b> (onay) bekler. Kalabalıkta hız bu beklemeler yüzünden düşer.', { tur: 'iyi' });

      await lab.sinav([
        { s: '5 GHz Wi-Fi yan odada 2,4 GHz\'den hızlı, iki oda ötede yavaş. Neden?', o: [['Channel\'lar daha geniş, ama duvarlarda ve uzaklıkta kayıp daha fazla', true], ['5 GHz daha hızlı yayılır', false, 'İkisi de ışık hızında yayılır.'], ['Router bozuk', false, 'Bu beklenen davranış.']] },
        { s: 'Transmit power\'ı 100 mW\'tan 200 mW\'a çıkardın. Received power kaç dB artar?', o: [['3 dB', true], ['100 dB', false, 'dB orandır: 2 kat ≈ 3 dB.'], ['6 dB', false, '6 dB dört kat güçtür.']], son: 'Uzaklığı iki katına çıkarmak 6 dB ister. Yani gücü iki katlamak range\'i iki katlamaz.', g: 'transmit power yasayla sınırlıdır, sınırlar ülkeye ve band\'e göre değişir.' },
        { s: 'Mikrodalga fırın çalışınca 2,4 GHz Wi-Fi yavaşladı. Hangi değer bozuldu?', o: [['SNR: noise yükseldi', true], ['Received signal power', false, 'Router ve uzaklık aynı. Paydaya bak.'], ['Channel width', false, 'Width değişmedi.']], son: 'Fırın da yaklaşık 2,45 GHz kullanır, küçük bir sızıntı bile Wi-Fi signal\'inden güçlü olabilir.' },
        { s: 'Signal çubukları dolu ama hız çok düşük. İlk şüphe?', o: [['Channel kalabalık, herkes sıra bekliyor', true], ['Uzaklık fazla', false, 'O zaman çubuklar azalırdı.'], ['Antenna kopuk', false, 'O zaman signal zayıf görünürdü.']], son: 'Çubuklar signal power\'ı gösterir, havanın ne kadar meşgul olduğunu değil.' }]);
      await b.soyle('Radyonun en önemli özelliğini fark ettin mi? Wave <b>herkese</b> ulaşır. Kapı kumandanı komşu da duyabilir. Bu nasıl korunur? Sıradaki: <b>RF Security</b>.', { dugme: 'Bölümü bitir' });
    } });
})();
