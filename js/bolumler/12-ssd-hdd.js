(function () {
  var SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';
  var IST = [90, 10, 80, 20], BAS = 50;

  function hddSahne(g) {
    var S = { q: tablo(g, 'BEKLEYEN OKUMALAR', 4, 5.6, -3.7, 6, { y: .52 }), d: tablo(g, 'HEAD', 4, 6, 3.5, 6, { y: .52 }), sira: [] };
    S.ciz = function () { var bas = S.sira.length ? S.sira[S.sira.length - 1] : BAS;
      IST.forEach(function (t, i) { var k = S.sira.indexOf(t); S.q[i].yaz([['track ' + t, .04, k < 0 ? '#fff' : '#55606c'], [k < 0 ? 'uzaklık ' + Math.abs(t - bas) : (k + 1) + '. okundu', .4, k < 0 ? BUZ : '#55606c']]).isik(k < 0 ? 0 : MAVI, .12); });
      S.d[0].yaz([['Head\'in yeri', .04, SOLUK], ['track ' + bas, .55, AMBER]]); S.d[1].yaz([['Okunan', .04, SOLUK], [S.sira.length + ' / 4', .55]]); S.d[2].yaz([['Toplam yol', .04, SOLUK], [Aygit.yol(BAS, S.sira) + ' track', .55, AMBER]]); S.d[3].yaz([['Geliş sırasıyla', .04, SOLUK], [Aygit.yol(BAS, IST) + ' track', .55]]); }; S.ciz(); return S;
  }

  function flashSahne(g) {
    var S = { f: new Aygit.Ftl(3, 4), b: [], m: tablo(g, 'FTL: LBA → physical page', 5, 5.4, -3.6, 2.7, { y: .44 }), s: tablo(g, 'COUNTER\'LAR', 3, 5.4, 3.6, 2.7, { y: .44 }) };
    for (var i = 0; i < 3; i++) S.b.push(tablo(g, 'BLOCK ' + i, 4, 4, -4.4 + i * 4.4, 6, { y: .5 }));
    S.ciz = function () {
      S.b.forEach(function (t, i) { t.forEach(function (r, j) { var x = S.f.s[i][j]; r.yaz([['p' + j, .05, SOLUK], [x ? 'LBA ' + x.lba : 'boş', .24, x ? (x.eski ? '#7d8894' : '#fff') : '#55606c'], [x && x.eski ? 'stale' : '', .7, KOTU]]).isik(x ? (x.eski ? KIRMIZI : YESIL) : 0, .16); }); });
      ['A', 'B', 'C', 'D', 'E'].forEach(function (l, i) { var y = S.f.harita[l]; S.m[i].yaz([['LBA ' + l, .05, AMBER], [y ? 'block ' + y[0] + ', page ' + y[1] : '-', .36]]); });
      S.s[0].yaz([['Windows\'un yazdığı', .04, SOLUK], [S.f.host + ' page', .64]]); S.s[1].yaz([['Flash\'a yazılan', .04, SOLUK], [S.f.nand + ' page', .64]]); S.s[2].yaz([['Write amplification', .04, SOLUK], [S.f.host ? (S.f.nand / S.f.host).toFixed(3).replace('.', ',') : '-', .64, AMBER]]);
    }; S.ciz(); return S;
  }

  Oyun.ekle({ ad: 'SSD ve HDD', ozet: 'Disk head\'ini en kısa yoldan yürüt, sonra bir SSD controller olarak page\'leri ve block\'ları yönet.',
    ogren: ['HDD\'de random okumanın neden yavaş olduğunu', 'Flash\'ın page page yazılıp block block silindiğini', 'FTL, garbage collection ve write amplification\'ı', 'TRIM\'in ne işe yaradığını ve silinen dosyaya etkisini', 'NVMe queue\'larının bir okumayı nasıl taşıdığını'],
    kartlar: [['7200 rpm diskte ortalama rotational latency (dönme gecikmesi) nedir?', 'Bir tur 60 / 7200 = 8,33 ms. Ortalama yarım tur beklenir: yaklaşık 4,17 ms. Head\'in track\'e gitme süresi (seek) buna eklenir.'], ['SSD bir page\'in üstüne neden doğrudan yazamaz?', 'Flash page\'i yazılmadan önce silinmiş olmalıdır. Silme ise tek page\'e değil, bütün block\'a uygulanır.'], ['FTL ne yapar?', 'Windows\'un gördüğü block numarasını (LBA) flash\'taki gerçek page\'e eşler. Üstüne yazmada veri yeni page\'e gider, mapping (eşleme) güncellenir.'], ['Write amplification nedir?', 'Flash\'a fiilen yazılan verinin, bilgisayarın yazdığı veriye oranı. Garbage collection\'ın taşıdığı page\'ler bunu büyütür.'], ['TRIM nedir?', 'Operating system\'in SSD\'ye "bu LBA\'lardaki veri artık gerekmiyor" demesi. Böylece SSD o page\'leri boşuna taşımaz.'], ['NVMe doorbell nedir?', 'Driver\'ın "queue\'ya yeni command koydum" ya da "tamamlananları okudum" demek için yazdığı MMIO register\'ı.']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S, i;
      S = await lab.ac(hddSahne, 14, 5.6, 4.2);
      await b.soyle('Önce <b>HDD</b>. Veri, dönen platter\'lardaki (plaka) dairesel <b>track</b>\'lerde (iz) durur. Okumak için head (kafa) doğru track\'e gider (<b>seek</b>), sonra aranan sector\'ün dönüp altına gelmesi beklenir (<b>rotational latency</b>).');
      await lab.sor('Disk dakikada 7200 tur dönüyor. Ortalama yarım tur beklenir. Kaç ms?', [['Yaklaşık 4,17 ms', true], ['Yaklaşık 8,33 ms', false, 'Bu tam bir tur: 60 000 / 7200. Ortalama bekleme yarım tur.'], ['Yaklaşık 0,1 ms', false, '60 000 ms / 7200 tur = tur başına 8,33 ms. Yarısını al.']], 'Rotational latency');
      await lab.sor('Aynı sürede 4 GHz\'lik bir CPU yaklaşık kaç clock geçirir?', [['17 milyon', true], ['17 bin', false, '4 GHz, milisaniyede 4 milyon clock demektir.'], ['4', false, '4 GHz = saniyede 4 milyar clock.']], '4,17 ms');
      await b.soyle('Bu yüzden diski bekleyen thread Waiting\'e alınır ve CPU başka işe verilir. Dört okuma request\'i sırada, head 50. track\'te. <b>Hangi sırayla</b> okunacağını sen seç, toplam yolu en kısa yap.', { gercek: 'track numaraları örnektir. Gerçek diskler sıralarken dönme açısını da hesaba katar (NCQ).' });
      for (;;) {
        S.sira = []; S.ciz(); b.gorev('Request\'leri sırayla seç.', 'Hedef: toplam en çok 120 track.');
        Oyun.ipucu = function () { return 't' + [80, 90, 20, 10].filter(function (t) { return S.sira.indexOf(t) < 0; })[0]; };
        await b.koru(new Promise(function (ok) { IST.forEach(function (t, k) { M.sec('t' + t, S.q[k], 'track ' + t, function () { if (S.sira.indexOf(t) >= 0) return; S.sira.push(t); M.ses.tik(); S.ciz(); if (S.sira.length === 4) { M.secme(); setTimeout(ok, 700); } }); }); })); Oyun.ipucu = null; b.gorev('');
        var yol = Aygit.yol(BAS, S.sira); if (yol <= 120) break;
        await b.soyle('Toplam ' + yol + ' track. Head ileri geri gitti. Bir yöndeki request\'leri bitir, sonra öbür yöne dön.', { tur: 'kotu' });
      }
      await b.soyle('250 yerine 120 track. Ama en iyi sıralama bile head\'i hareket ettirir. HDD <b>sequential</b> (ardışık) okumada iyi, <b>random</b> (rastgele) okumada yavaştır: saniyede yaklaşık yüz random okuma.', { tur: 'iyi' });

      S = await lab.ac(flashSahne, 14.4, 6.6, 3.6);
      await b.soyle('<b>SSD</b>\'de hareketli parça yok. Veri, NAND flash cell\'lerinde electric charge (elektrik yükü) olarak durur. Karşılığında tuhaf bir kural var: <b>page page yazılır, block block silinir</b>. Silinmemiş page\'e yazılamaz.', { gercek: 'burada block\'ta 4 page var. Gerçekte bir page çoğunlukla 4-16 KB, bir block yüzlerce ya da binlerce page\'dir.' });
      'ABCD'.split('').forEach(function (x) { S.f.yaz(x); }); S.f.acik = 1; S.ciz(); M.ses.tak();
      await b.soyle('Windows A, B, C, D block\'larını yazdı. Windows bunlara <b>LBA</b> numarasıyla ulaşır. Physical yeri yalnızca SSD içindeki <b>FTL</b> (Flash Translation Layer) bilir. Controller artık sensin.');
      var o = { eski: S.b[0][0], yeni: S.b[1][0], ileri: S.b[1][2] }, ad = { eski: 'Block 0, page 0', yeni: 'Block 1, page 0', ileri: 'Block 1, page 2' };
      await b.tikla('Windows, LBA A\'nın üstüne yeni veri yazıyor. Hangi page\'e koyarsın?', o, 'yeni', { eski: 'O page dolu. Yeniden yazmak için bütün block silinmeli, B, C ve D de giderdi.', ileri: 'Block\'taki page\'ler baştan sona sırayla yazılır.', genel: 'Silinmiş ve sıradaki ilk page\'i seç.' }, ad); b.gorev('');
      S.f.yaz('A'); S.ciz(); M.ses.tak();
      await b.soyle('Yeni A başka page\'e gitti, mapping değişti, eski kopya <b>stale</b> (geçersiz) sayıldı ama hâlâ yerinde. Şimdi B, C ve yeni bir E yazılıyor.', { tur: 'iyi' });
      'BCE'.split('').forEach(function (x) { S.f.yaz(x); }); S.ciz();
      await lab.sor('Boş yer azaldı. Hangi block\'u temizlemek <b>en az</b> kopyalama gerektirir?', [['Block 0: yalnızca D hâlâ valid', true], ['Block 1: daha yeni', false, 'Block 1\'deki dört page de valid, dördünü de taşıman gerekir.'], ['Block 2: zaten boş', false, 'Boş block\'u silmek yer kazandırmaz.']], 'Garbage collection');
      var tasi = S.f.topla(0, 2); S.ciz(); M.ses.tak();
      await b.soyle('Valid ' + tasi + ' page (D) block 2\'ye taşındı, sonra block 0 silindi. Buna <b>garbage collection</b> denir. Counter\'lara bak: Windows ' + S.f.host + ' page yazdı, flash\'a ' + S.f.nand + ' page yazıldı. Oran, yani <b>write amplification</b>: 9 / 8 = 1,125.', { tur: 'iyi' });
      await lab.sor('Kullanıcı E\'yi içeren dosyayı sildi. NTFS yalnızca kendi record\'larını değiştirdi. SSD, E\'nin gereksiz olduğunu nereden bilir?', [['Windows TRIM gönderirse bilir', true], ['File system\'i okuyup anlar', false, 'SSD genelde dosyaları değil, yalnızca LBA\'ları görür.'], ['Veri kendiliğinden silinir', false, 'Kimse silmedikçe cell\'deki charge kalır.']], 'TRIM');
      S.f.trim('E'); S.ciz(); await b.soyle('TRIM ile E\'nin mapping\'i kalktı, page\'i stale sayıldı. Sonraki garbage collection onu taşımaz. Yan etkisi: TRIM\'den sonra silinen dosyayı <b>kurtarmak çoğu zaman mümkün olmaz</b>.', { tur: 'iyi', gercek: 'TRIM sonrası okumada ne döneceği drive\'a göre değişir, veri fiziksel olarak hemen silinmeyebilir.' });
      await lab.sor('Her block sınırlı sayıda silinebilir. Controller sürekli aynı block\'u kullanırsa?', [['O block erken yıpranır (wear), bu yüzden silmeler block\'lara yayılır', true], ['Daha hızlı olur', false, 'Hız değil ömür sorunu doğar.'], ['Bir şey olmaz', false, 'Her silme cell\'in insulator\'ünü biraz yıpratır.']], 'Wear leveling');

      var Z = await lab.sirala('BİR NVMe OKUMASI', [['Driver', 'command\'ı submission queue\'ya koyar', 'Önce command RAM\'deki queue\'ya yazılmalı.'], ['Driver', 'SQ tail doorbell\'e yazar', 'Command hazır, controller\'ın henüz haberi yok.'], ['Controller', 'command\'ı DMA ile RAM\'den alır', 'Doorbell çaldı. Controller önce ne istendiğini öğrenir.'], ['Controller', 'flash\'ı okur, veriyi RAM\'e yazar', 'Command belli, sıra veride.'], ['Controller', 'completion queue\'ya entry yazar', 'Veri yerinde. Sonuç bildirilmeli.'], ['Controller', 'MSI-X interrupt\'ı yollar', 'Entry hazır, CPU\'nun haberi yok.'], ['Driver', 'entry\'yi okur, CQ head doorbell\'e yazar', 'En son driver sonucu işler ve queue\'da yer açar.']]);
      await b.soyle('Bu SSD\'ye command nasıl gelir? <b>NVMe</b>, RAM\'deki iki ring queue (halka kuyruk) kullanır: command\'lar için <b>submission</b>, sonuçlar için <b>completion</b>. 11. bölümün parçalarıyla (MMIO, DMA, interrupt) yolu kur.'); await Z.basla();
      await b.soyle('SATA/AHCI\'de 32 command\'lık tek queue vardır. NVMe\'de her core\'a ayrı queue verilebilir, böylece core\'lar aynı lock\'u beklemez.', { tur: 'iyi', gercek: 'standart, 65 535\'e kadar I/O queue\'suna izin verir. Gerçek drive\'lar çok daha azını sunar.' });

      await lab.sinav([
        { s: 'SSD\'yi HDD gibi <b>defrag</b> etmek (parçaları birleştirmek) neden önerilmez?', o: [['Kazanç küçük, fazladan yazma ömrü tüketir', true], ['SSD\'de fragmentation olmaz', false, 'Dosyalar NTFS düzeyinde SSD\'de de fragmented olur.'], ['Veriyi bozar', false, 'Bozmaz, yalnızca çoğunlukla gereksizdir.']], son: 'Windows\'un drive optimize etme aracı SSD\'de esas olarak TRIM gönderir (retrim).' },
        { s: 'Neredeyse tam dolu bir SSD\'de yazma yavaşladı. Neden?', o: [['Boş block az, her yazmadan önce daha çok page taşınıyor', true], ['Head daha uzağa gidiyor', false, 'SSD\'de head yok.'], ['LBA\'lar tükendi', false, 'LBA sayısı değişmez.']], son: 'Boş alan bırakmak garbage collection\'ı kolaylaştırır, write amplification düşer.' },
        { s: 'Gizli dosyanın üstüne aynı dosya adıyla sıfır yazdın. SSD\'de eski veri kesin yok oldu mu?', o: [['Hayır, sıfırlar başka page\'e gitmiş olabilir', true], ['Evet, üstüne yazıldı', false, 'LBA aynı, ama FTL yazmayı yeni page\'e yönlendirir.']], son: 'Güvenli yol: baştan disk encryption (BitLocker) ya da drive\'ın kendi sanitize / secure erase command\'ı.' },
        { s: 'Program fsync / FlushFileBuffers çağırmadan "kaydedildi" dedi ve elektrik gitti. Veri neredeydi?', o: [['Büyük olasılıkla RAM\'deki dosya cache\'inde', true], ['Kesinlikle flash\'ta', false, 'WriteFile dönmüş olması verinin diske ulaştığını göstermez.'], ['CPU register\'ında', false, 'Dosya verisi RAM\'de bekletilir.']], son: 'Windows yazmaları birleştirip sonra gönderir. Yarım kalan işi düzelten mekanizma sıradaki bölümde.' }]);
      await b.soyle('Disk yalnızca numaralı block\'lar tanır. "Rapor.docx" nerede başlar, kime aittir, elektrik giderse ne olur? Sıradaki: <b>NTFS ve Registry</b>.', { dugme: 'Bölümü bitir' });
    } });
})();
