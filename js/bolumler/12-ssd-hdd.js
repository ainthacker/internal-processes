(function () {
  var SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';
  var IST = [90, 10, 80, 20], BAS = 50;

  function hddSahne(g) {
    var S = { q: tablo(g, 'BEKLEYEN OKUMALAR', 4, 5.6, -3.7, 6, { y: .52 }), d: tablo(g, 'KAFA', 4, 6, 3.5, 6, { y: .52 }), sira: [] };
    S.ciz = function () { var bas = S.sira.length ? S.sira[S.sira.length - 1] : BAS;
      IST.forEach(function (t, i) { var k = S.sira.indexOf(t); S.q[i].yaz([['iz ' + t, .04, k < 0 ? '#fff' : '#55606c'], [k < 0 ? 'uzaklık ' + Math.abs(t - bas) : (k + 1) + '. okundu', .4, k < 0 ? BUZ : '#55606c']]).isik(k < 0 ? 0 : MAVI, .12); });
      S.d[0].yaz([['Kafanın yeri', .04, SOLUK], ['iz ' + bas, .55, AMBER]]); S.d[1].yaz([['Okunan', .04, SOLUK], [S.sira.length + ' / 4', .55]]); S.d[2].yaz([['Toplam yol', .04, SOLUK], [Aygit.yol(BAS, S.sira) + ' iz', .55, AMBER]]); S.d[3].yaz([['Geliş sırasıyla', .04, SOLUK], [Aygit.yol(BAS, IST) + ' iz', .55]]); }; S.ciz(); return S;
  }

  function flashSahne(g) {
    var S = { f: new Aygit.Ftl(3, 4), b: [], m: tablo(g, 'FTL: LBA → fiziksel sayfa', 5, 5.4, -3.6, 2.7, { y: .44 }), s: tablo(g, 'SAYAÇLAR', 3, 5.4, 3.6, 2.7, { y: .44 }) };
    for (var i = 0; i < 3; i++) S.b.push(tablo(g, 'BLOK ' + i, 4, 4, -4.4 + i * 4.4, 6, { y: .5 }));
    S.ciz = function () {
      S.b.forEach(function (t, i) { t.forEach(function (r, j) { var x = S.f.s[i][j]; r.yaz([['s' + j, .05, SOLUK], [x ? 'LBA ' + x.lba : 'boş', .24, x ? (x.eski ? '#7d8894' : '#fff') : '#55606c'], [x && x.eski ? 'eski' : '', .7, KOTU]]).isik(x ? (x.eski ? KIRMIZI : YESIL) : 0, .16); }); });
      ['A', 'B', 'C', 'D', 'E'].forEach(function (l, i) { var y = S.f.harita[l]; S.m[i].yaz([['LBA ' + l, .05, AMBER], [y ? 'blok ' + y[0] + ', sayfa ' + y[1] : '-', .36]]); });
      S.s[0].yaz([['Windows\'un yazdığı', .04, SOLUK], [S.f.host + ' sayfa', .64]]); S.s[1].yaz([['Flash\'a yazılan', .04, SOLUK], [S.f.nand + ' sayfa', .64]]); S.s[2].yaz([['Write amplification', .04, SOLUK], [S.f.host ? (S.f.nand / S.f.host).toFixed(3).replace('.', ',') : '-', .64, AMBER]]);
    }; S.ciz(); return S;
  }

  Oyun.ekle({ ad: 'SSD ve HDD', ozet: 'Disk kafasını en kısa yoldan yürüt, sonra bir SSD denetleyicisi olarak sayfaları ve blokları yönet.',
    ogren: ['HDD\'de rastgele okumanın neden yavaş olduğunu', 'Flash\'ın sayfa sayfa yazılıp blok blok silindiğini', 'FTL, garbage collection ve write amplification\'ı', 'TRIM\'in ne işe yaradığını ve silinen dosyaya etkisini', 'NVMe kuyruklarının bir okumayı nasıl taşıdığını'],
    kartlar: [['7200 rpm diskte ortalama dönme gecikmesi nedir?', 'Bir tur 60 / 7200 = 8,33 ms. Ortalama yarım tur beklenir: yaklaşık 4,17 ms. Kafanın ize gitme süresi (seek) buna eklenir.'], ['SSD bir sayfanın üstüne neden doğrudan yazamaz?', 'Flash sayfası yazılmadan önce silinmiş olmalıdır. Silme ise tek sayfaya değil, bütün bloğa uygulanır.'], ['FTL ne yapar?', 'Windows\'un gördüğü blok numarasını (LBA) flash\'taki gerçek sayfaya eşler. Üstüne yazmada veri yeni sayfaya gider, eşleme güncellenir.'], ['Write amplification nedir?', 'Flash\'a fiilen yazılan verinin, bilgisayarın yazdığı veriye oranı. Garbage collection\'ın taşıdığı sayfalar bunu büyütür.'], ['TRIM nedir?', 'İşletim sisteminin SSD\'ye "bu LBA\'lardaki veri artık gerekmiyor" demesi. Böylece SSD o sayfaları boşuna taşımaz.'], ['NVMe doorbell nedir?', 'Driver\'ın "kuyruğa yeni komut koydum" ya da "tamamlananları okudum" demek için yazdığı MMIO register\'ı.']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S, i;
      S = await lab.ac(hddSahne, 14, 5.6, 4.2);
      await b.soyle('Önce <b>HDD</b>. Veri, dönen plakalardaki dairesel <b>izlerde</b> durur. Okumak için kafa doğru ize gider (<b>seek</b>), sonra aranan sektörün dönüp altına gelmesi beklenir (<b>rotational latency</b>).');
      await lab.sor('Disk dakikada 7200 tur dönüyor. Ortalama yarım tur beklenir. Kaç ms?', [['Yaklaşık 4,17 ms', true], ['Yaklaşık 8,33 ms', false, 'Bu tam bir tur: 60 000 / 7200. Ortalama bekleme yarım tur.'], ['Yaklaşık 0,1 ms', false, '60 000 ms / 7200 tur = tur başına 8,33 ms. Yarısını al.']], 'Dönme gecikmesi');
      await lab.sor('Aynı sürede 4 GHz\'lik bir CPU yaklaşık kaç clock geçirir?', [['17 milyon', true], ['17 bin', false, '4 GHz, milisaniyede 4 milyon clock demektir.'], ['4', false, '4 GHz = saniyede 4 milyar clock.']], '4,17 ms');
      await b.soyle('Bu yüzden diski bekleyen thread Waiting\'e alınır ve CPU başka işe verilir. Dört okuma isteği sırada, kafa 50. izde. <b>Hangi sırayla</b> okunacağını sen seç, toplam yolu en kısa yap.', { gercek: 'iz numaraları örnektir. Gerçek diskler sıralarken dönme açısını da hesaba katar (NCQ).' });
      for (;;) {
        S.sira = []; S.ciz(); b.gorev('İstekleri sırayla seç.', 'Hedef: toplam en çok 120 iz.');
        Oyun.ipucu = function () { return 't' + [80, 90, 20, 10].filter(function (t) { return S.sira.indexOf(t) < 0; })[0]; };
        await b.koru(new Promise(function (ok) { IST.forEach(function (t, k) { M.sec('t' + t, S.q[k], 'iz ' + t, function () { if (S.sira.indexOf(t) >= 0) return; S.sira.push(t); M.ses.tik(); S.ciz(); if (S.sira.length === 4) { M.secme(); setTimeout(ok, 700); } }); }); })); Oyun.ipucu = null; b.gorev('');
        var yol = Aygit.yol(BAS, S.sira); if (yol <= 120) break;
        await b.soyle('Toplam ' + yol + ' iz. Kafa ileri geri gitti. Bir yöndeki istekleri bitir, sonra öbür yöne dön.', { tur: 'kotu' });
      }
      await b.soyle('250 yerine 120 iz. Ama en iyi sıralama bile kafayı hareket ettirir. HDD <b>ardışık</b> okumada iyi, <b>rastgele</b> okumada yavaştır: saniyede yaklaşık yüz rastgele okuma.', { tur: 'iyi' });

      S = await lab.ac(flashSahne, 14.4, 6.6, 3.6);
      await b.soyle('<b>SSD</b>\'de hareketli parça yok. Veri, NAND flash hücrelerinde elektrik yükü olarak durur. Karşılığında tuhaf bir kural var: <b>sayfa sayfa yazılır, blok blok silinir</b>. Silinmemiş sayfaya yazılamaz.', { gercek: 'burada blokta 4 sayfa var. Gerçekte bir sayfa çoğunlukla 4-16 KB, bir blok yüzlerce ya da binlerce sayfadır.' });
      'ABCD'.split('').forEach(function (x) { S.f.yaz(x); }); S.f.acik = 1; S.ciz(); M.ses.tak();
      await b.soyle('Windows A, B, C, D bloklarını yazdı. Windows bunlara <b>LBA</b> numarasıyla ulaşır. Fiziksel yeri yalnızca SSD içindeki <b>FTL</b> (Flash Translation Layer) bilir. Denetleyici artık sensin.');
      var o = { eski: S.b[0][0], yeni: S.b[1][0], ileri: S.b[1][2] }, ad = { eski: 'Blok 0, sayfa 0', yeni: 'Blok 1, sayfa 0', ileri: 'Blok 1, sayfa 2' };
      await b.tikla('Windows, LBA A\'nın üstüne yeni veri yazıyor. Hangi sayfaya koyarsın?', o, 'yeni', { eski: 'O sayfa dolu. Yeniden yazmak için bütün blok silinmeli, B, C ve D de giderdi.', ileri: 'Bloktaki sayfalar baştan sona sırayla yazılır.', genel: 'Silinmiş ve sıradaki ilk sayfayı seç.' }, ad); b.gorev('');
      S.f.yaz('A'); S.ciz(); M.ses.tak();
      await b.soyle('Yeni A başka sayfaya gitti, eşleme değişti, eski kopya <b>geçersiz</b> sayıldı ama hâlâ yerinde. Şimdi B, C ve yeni bir E yazılıyor.', { tur: 'iyi' });
      'BCE'.split('').forEach(function (x) { S.f.yaz(x); }); S.ciz();
      await lab.sor('Boş yer azaldı. Hangi bloğu temizlemek <b>en az</b> kopyalama gerektirir?', [['Blok 0: yalnızca D hâlâ geçerli', true], ['Blok 1: daha yeni', false, 'Blok 1\'deki dört sayfa da geçerli, dördünü de taşıman gerekir.'], ['Blok 2: zaten boş', false, 'Boş bloğu silmek yer kazandırmaz.']], 'Garbage collection');
      var tasi = S.f.topla(0, 2); S.ciz(); M.ses.tak();
      await b.soyle('Geçerli ' + tasi + ' sayfa (D) blok 2\'ye taşındı, sonra blok 0 silindi. Buna <b>garbage collection</b> denir. Sayaçlara bak: Windows ' + S.f.host + ' sayfa yazdı, flash\'a ' + S.f.nand + ' sayfa yazıldı. Oran, yani <b>write amplification</b>: 9 / 8 = 1,125.', { tur: 'iyi' });
      await lab.sor('Kullanıcı E\'yi içeren dosyayı sildi. NTFS yalnızca kendi kayıtlarını değiştirdi. SSD, E\'nin gereksiz olduğunu nereden bilir?', [['Windows TRIM gönderirse bilir', true], ['Dosya sistemini okuyup anlar', false, 'SSD genelde dosyaları değil, yalnızca LBA\'ları görür.'], ['Veri kendiliğinden silinir', false, 'Kimse silmedikçe hücredeki yük kalır.']], 'TRIM');
      S.f.trim('E'); S.ciz(); await b.soyle('TRIM ile E\'nin eşlemesi kalktı, sayfası geçersiz sayıldı. Sonraki garbage collection onu taşımaz. Yan etkisi: TRIM\'den sonra silinen dosyayı <b>kurtarmak çoğu zaman mümkün olmaz</b>.', { tur: 'iyi', gercek: 'TRIM sonrası okumada ne döneceği sürücüye göre değişir, veri fiziksel olarak hemen silinmeyebilir.' });
      await lab.sor('Her blok sınırlı sayıda silinebilir. Denetleyici sürekli aynı bloğu kullanırsa?', [['O blok erken yıpranır, bu yüzden silmeler bloklara yayılır', true], ['Daha hızlı olur', false, 'Hız değil ömür sorunu doğar.'], ['Bir şey olmaz', false, 'Her silme hücrenin yalıtımını biraz yıpratır.']], 'Wear leveling');

      var Z = await lab.sirala('BİR NVMe OKUMASI', [['Driver', 'komutu submission queue\'ya koyar', 'Önce komut RAM\'deki kuyruğa yazılmalı.'], ['Driver', 'SQ tail doorbell\'e yazar', 'Komut hazır, denetleyicinin henüz haberi yok.'], ['Denetleyici', 'komutu DMA ile RAM\'den alır', 'Doorbell çaldı. Denetleyici önce ne istendiğini öğrenir.'], ['Denetleyici', 'flash\'ı okur, veriyi RAM\'e yazar', 'Komut belli, sıra veride.'], ['Denetleyici', 'completion queue\'ya kayıt yazar', 'Veri yerinde. Sonuç bildirilmeli.'], ['Denetleyici', 'MSI-X interrupt\'ı yollar', 'Kayıt hazır, CPU\'nun haberi yok.'], ['Driver', 'kaydı okur, CQ head doorbell\'e yazar', 'En son driver sonucu işler ve kuyrukta yer açar.']]);
      await b.soyle('Bu SSD\'ye komut nasıl gelir? <b>NVMe</b>, RAM\'deki iki halka kuyruk kullanır: komutlar için <b>submission</b>, sonuçlar için <b>completion</b>. 11. bölümün parçalarıyla (MMIO, DMA, interrupt) yolu kur.'); await Z.basla();
      await b.soyle('SATA/AHCI\'de 32 komutluk tek kuyruk vardır. NVMe\'de her çekirdeğe ayrı kuyruk verilebilir, böylece çekirdekler aynı kilidi beklemez.', { tur: 'iyi', gercek: 'standart, 65 535\'e kadar I/O kuyruğuna izin verir. Gerçek sürücüler çok daha azını sunar.' });

      await lab.sinav([
        { s: 'SSD\'yi HDD gibi <b>birleştirmek</b> (defrag) neden önerilmez?', o: [['Kazanç küçük, fazladan yazma ömrü tüketir', true], ['SSD dosya parçalayamaz', false, 'Dosyalar NTFS düzeyinde SSD\'de de parçalanır.'], ['Veriyi bozar', false, 'Bozmaz, yalnızca çoğunlukla gereksizdir.']], son: 'Windows\'un sürücü iyileştirme aracı SSD\'de esas olarak TRIM gönderir (retrim).' },
        { s: 'Neredeyse tam dolu bir SSD\'de yazma yavaşladı. Neden?', o: [['Boş blok az, her yazmadan önce daha çok sayfa taşınıyor', true], ['Kafa daha uzağa gidiyor', false, 'SSD\'de kafa yok.'], ['LBA\'lar tükendi', false, 'LBA sayısı değişmez.']], son: 'Boş alan bırakmak garbage collection\'ı kolaylaştırır, write amplification düşer.' },
        { s: 'Gizli dosyanın üstüne aynı dosya adıyla sıfır yazdın. SSD\'de eski veri kesin yok oldu mu?', o: [['Hayır, sıfırlar başka sayfaya gitmiş olabilir', true], ['Evet, üstüne yazıldı', false, 'LBA aynı, ama FTL yazmayı yeni sayfaya yönlendirir.']], son: 'Güvenli yol: baştan disk şifreleme (BitLocker) ya da sürücünün kendi sanitize / secure erase komutu.' },
        { s: 'Program fsync / FlushFileBuffers çağırmadan "kaydedildi" dedi ve elektrik gitti. Veri neredeydi?', o: [['Büyük olasılıkla RAM\'deki dosya cache\'inde', true], ['Kesinlikle flash\'ta', false, 'WriteFile dönmüş olması verinin diske ulaştığını göstermez.'], ['CPU register\'ında', false, 'Dosya verisi RAM\'de bekletilir.']], son: 'Windows yazmaları birleştirip sonra gönderir. Yarım kalan işi düzelten mekanizma sıradaki bölümde.' }]);
      await b.soyle('Disk yalnızca numaralı bloklar tanır. "Rapor.docx" nerede başlar, kime aittir, elektrik giderse ne olur? Sıradaki: <b>NTFS ve Registry</b>.', { dugme: 'Bölümü bitir' });
    } });
})();
