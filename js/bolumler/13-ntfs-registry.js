(function () {
  var SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';
  function hx(n) { return n.toString(16).toUpperCase(); }
  var RUN = [0x21, 0x18, 0x34, 0x56, 0x11, 0x08, 0xF0, 0x00], R = Aygit.run(RUN);

  function mftSahne(g) {
    var S = { h: tablo(g, 'MFT RECORD: HEADER', 4, 13, 0, 6.1, { y: .46 }), a: tablo(g, 'ATTRIBUTE\'LAR', 3, 13, 0, 3.55, { y: .46 }), acik: true };
    S.ciz = function () {
      [['00', '46 49 4C 45', 'signature: "FILE"'], ['14', '38 00', 'ilk attribute\'un offset\'i: 38h'], ['16', S.acik ? '01 00' : '00 00', S.acik ? 'flag\'ler: kullanımda' : 'flag\'ler: kullanımda DEĞİL'], ['1C', '00 04 00 00', 'record\'un ayrılan boyu: 400h = 1024']].forEach(function (x, i) { S.h[i].yaz([[x[0], .02, SOLUK], [x[1], .1], [x[2], .4, BUZ]]).isik(i === 2 ? (S.acik ? YESIL : KIRMIZI) : 0, .16); });
      [['10', '$STANDARD_INFORMATION', 'timestamp\'ler, dosya flag\'leri'], ['30', '$FILE_NAME', 'rapor.docx, üst klasör'], ['80', '$DATA', '21 18 34 56 11 08 F0 00']].forEach(function (x, i) { S.a[i].yaz([[x[0], .02, SOLUK], [x[1], .1, AMBER], [x[2], .48]]); });
    }; S.ciz(); return S;
  }

  var LOG = [[1, 'MFT record 57: kullanımda'], [2, 'bitmap: 5634h dolu'], [1, 'directory index: +not.txt'], [1, 'commit'], [2, 'MFT record 58: kullanımda']];
  function logSahne(g) { var S = { t: tablo(g, '$LogFile (yukarıdan aşağıya zaman)', 6, 11.4, 0, 6, { y: .5 }) }; LOG.forEach(function (x, i) { S.t[i].yaz([['txn ' + x[0], .03, x[0] === 1 ? AMBER : BUZ], [x[1], .22, x[1] === 'commit' ? IYI : '#fff']]); }); S.t[5].yaz([['elektrik kesildi', .22, KOTU]]).isik(KIRMIZI, .2); return S; }

  var YOL = [['HKLM\\SYSTEM', 'C:\\Windows\\System32\\config\\SYSTEM'], ['HKLM\\SOFTWARE', 'C:\\Windows\\System32\\config\\SOFTWARE'], ['HKCU', 'C:\\Users\\<ad>\\NTUSER.DAT'], ['HKLM\\HARDWARE', 'dosyası yok, boot\'ta RAM\'de kurulur']];
  function hiveSahne(g) { var S = { t: tablo(g, 'REGISTRY PATH → HIVE DOSYASI', 4, 13.4, 0, 6, { y: .54 }) }; S.ciz = function (n) { YOL.forEach(function (y, i) { S.t[i].yaz([[y[0], .02, AMBER], [i < n ? y[1] : '?', .34, i < n ? '#fff' : SOLUK]]).isik(i === n ? SARI : i < n ? MAVI : 0, .18); }); }; S.ciz(0); return S; }

  var SRV = [['stornvme', 0, 'Boot', 'winload.exe, Windows başlamadan'], ['Dhcp', 2, 'Automatic', 'services.exe, boot\'ta'], ['usbxhci', 3, 'Demand', 'device bulununca'], ['EskiDriver', 4, 'Disabled', 'hiçbir zaman']];
  function srvSahne(g) { var S = { t: tablo(g, 'HKLM\\SYSTEM\\CurrentControlSet\\Services', 5, 13.4, 0, 6, { y: .52 }) }; S.t[0].yaz([['Key', .02, SOLUK], ['Start (REG_DWORD)', .22, SOLUK], ['Byte\'lar', .46, SOLUK], ['Kim, ne zaman yükler?', .64, SOLUK]]); S.ciz = function (n) { SRV.forEach(function (x, i) { S.t[i + 1].yaz([[x[0], .02, AMBER], [x[1] + (i < n ? ' = ' + x[2] : ''), .22], ['0' + x[1] + ' 00 00 00', .46, BUZ], [i < n ? x[3] : '?', .64]]).isik(i === n ? SARI : 0, .25); }); }; S.ciz(0); return S; }

  Oyun.ekle({ ad: 'NTFS ve Registry', ozet: 'Bir dosyanın MFT record\'unu byte\'larından çöz, crash sonrası diski onar, registry\'nin nerede durduğunu bul.',
    ogren: ['MFT record\'unda bir dosyanın nasıl tutulduğunu', 'Data run byte\'larını cluster address\'lerine çevirmeyi', 'Dosya silinince gerçekte neyin değiştiğini', '$LogFile\'ın crash\'ten sonra file system\'i nasıl tutarlı yaptığını', 'Registry\'nin hive dosyalarını ve service\'lerin Start değerini'],
    kartlar: [['MFT nedir?', 'NTFS\'in ana tablosu. Her dosya ve klasörün en az bir record\'u vardır, record çoğunlukla 1024 byte\'tır.'], ['Data run 21 18 34 56 ne demek?', '21: uzunluk 1 byte, başlangıç 2 byte. Uzunluk 18h = 24 cluster, başlangıç 5634h numaralı cluster.'], ['Resident dosya nedir?', 'İçeriği MFT record\'unun içine sığan küçük dosya. Ayrı cluster kullanmaz.'], ['NTFS\'te dosya silinince ne olur?', 'MFT record\'unun "kullanımda" (in use) flag\'i kapanır, cluster\'lar bitmap\'te boşa çıkar. İçerik, üstüne yazılana ya da TRIM uygulanana kadar kalabilir.'], ['NTFS journal\'ı neyi korur?', 'File system\'in yapısını (metadata). Son yazdığın dosya içeriğinin diske ulaştığını garanti etmez.'], ['Hive nedir?', 'Registry\'nin diskte tek dosya olarak tutulan parçası. Örneğin HKCU, kullanıcının NTUSER.DAT dosyasıdır.'], ['Service Start değerleri nelerdir?', '0 Boot, 1 System, 2 Automatic, 3 Demand, 4 Disabled.']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S, i;
      S = await lab.ac(mftSahne, 14.2, 6.2, 3.9);
      await b.soyle('Disk yalnızca numaralı block\'lar tanır. Dosyayı var eden şey <b>NTFS</b>\'in tuttuğu record\'dur (kayıt). Bütün record\'lar <b>MFT</b> (Master File Table) içinde durur. Bu, rapor.docx\'in record\'u.', { gercek: 'örnek record kısaltıldı. $DATA satırında yalnızca data run listesi gösteriliyor, attribute header\'ları atlandı.' });
      await lab.sor('Header\'daki 1Ch offset\'inde <span class="mono">00 04 00 00</span> var. Kaç byte?', [['1024', true], ['4', false, 'Little-endian: least significant byte (en anlamsız) önce. 00000400h.'], ['262144', false, '00 04 00 00 → 00000400h, 00040000h değil.']], 'Little-endian');
      await b.soyle('Dosyanın içeriği $DATA\'da. İçerik record\'a sığarsa doğrudan orada durur: <b>resident</b>. Sığmazsa record\'da yalnızca <b>nerede olduğu</b> yazar: <b>data run</b> listesi. Bunu çözeceksin.');
      await lab.sor('İlk byte <span class="mono">21</span>. Sağdaki hane uzunluğun, soldaki hane başlangıcın kaç byte olduğunu söyler. Uzunluk hangisi?', [['18h = 24 cluster', true], ['1834h cluster', false, 'Sağdaki hane 1: uzunluk yalnızca bir byte.'], ['5634h cluster', false, 'O, başlangıç alanı.']], '21 18 34 56');
      await lab.sor('Kalan iki byte <span class="mono">34 56</span>. Başlangıç cluster\'ı (LCN)?', [['5634h', true], ['3456h', false, 'Little-endian: byte\'ları ters sırada oku.'], ['8Ah', false, 'Toplanmaz, yan yana okunur.']], '21 18 34 56');
      await lab.sor('İkinci run: <span class="mono">11 08 F0</span>. Uzunluk 8. Başlangıç <b>signed</b>\'dır (işaretli) ve <b>öncekinin başına göre</b> verilir. F0 = −16. LCN?', [['5624h', true], ['F0h', false, 'Mutlak değil, öncekine göre: 5634h + (−10h).'], ['5644h', false, 'F0\'ın most significant biti 1, yani sayı negatif.']], '11 08 F0');
      await b.soyle('Dosya iki parçada: ' + R[0].uz + ' cluster ' + hx(R[0].lcn) + 'h\'de, ' + R[1].uz + ' cluster ' + hx(R[1].lcn) + 'h\'de. 32 × 4096 = 128 KB. Birden çok run, dosyanın <b>fragmented</b> (parçalanmış) olması demektir. 00 listeyi bitirir.', { tur: 'iyi' });
      await lab.sor('Program dosyanın <b>26. cluster\'ını</b> (0\'dan sayarak) okuyor. Diskte hangi cluster?', [['5626h', true], ['564Eh', false, 'İlk run yalnızca 0-23 arasını kapsar. 26, ikinci run\'da.'], ['5624h', false, 'Bu ikinci run\'ın başı, yani dosyanın 24. cluster\'ı.']], 'Dosya offset\'i → disk');

      await b.soyle('Şimdi dosyayı kalıcı olarak siliyorsun (Shift+Delete).'); S.acik = false; S.ciz(); M.ses.tak();
      await lab.sor('Flag 01\'den 00\'a döndü, cluster\'lar bitmap\'te boşa çıktı. 5634h\'deki içerik?', [['Hâlâ orada olabilir', true], ['Sıfırlandı', false, 'NTFS silerken 128 KB sıfır yazmaz, yalnızca record\'ları değiştirir.'], ['Recycle Bin\'de', false, 'Shift+Delete, Recycle Bin\'i atlar.']], 'Silme');
      await b.soyle('Recovery programları kullanılmayan MFT record\'larını arayıp data run\'ları okur. SSD\'de ise <b>TRIM</b> kısa sürede bu yolu kapatır. Forensics\'te (adli inceleme) diske yazmamanın nedeni budur: her yazma boş görünen bir cluster\'ı ezebilir.', { tur: 'iyi' });

      S = await lab.ac(logSahne, 12.8, 5.8, 4.1);
      await b.soyle('Dosya oluşturmak birkaç ayrı yeri değiştirir: MFT, bitmap, directory index. Bu değişikliklerin bütünü bir <b>transaction</b>\'dır (işlem, tabloda txn). Ortasında elektrik giderse yapı bozulur. NTFS bu yüzden değişikliği <b>önce $LogFile\'a</b> yazar (write-ahead logging). Bilgisayar yeniden açıldı, onarım sende.');
      var K = Aygit.kurtar(LOG);
      for (i = 1; i <= 2; i++) { LOG.forEach(function (x, j) { S.t[j].isik(x[0] === i ? SARI : 0, .28); }); await lab.sor('Transaction ' + i + ' için ne yaparsın?', [['Redo: değişiklikleri yeniden uygula', K[i] === 'redo', 'Bu transaction\'ın commit record\'u yok, yarım kalmış.'], ['Undo: değişiklikleri geri al', K[i] === 'undo', 'Commit record\'u var. Transaction tamamlanmış sayılır.']], 'Recovery'); }
      await b.soyle('Commit\'i olan transaction tamamlanır, olmayan geri alınır. Sonuçta dosya ya tam vardır ya hiç yoktur. Ama dikkat: log <b>yapıyı</b> korur, dosyanın <b>içeriğini</b> değil. Az önce yazdığın metin yine kaybolmuş olabilir.', { tur: 'iyi' });

      S = await lab.ac(hiveSahne, 14.6, 5.2, 4.4);
      await b.soyle('<b>Registry</b>, Windows\'un ayar database\'idir. Ağaç gibi görünür ama diskte birkaç dosyadır: <b>hive</b>. Her path\'in hangi dosyada durduğunu bul.');
      var IPUC = ['Bilgisayara ait sistem ve driver ayarları.', 'Bilgisayara kurulu programların ayarları.', 'CU = Current User. Ayar kullanıcıyla birlikte gelmeli.', 'Hardware listesi her boot\'ta yeniden bulunur.'];
      for (i = 0; i < 4; i++) { S.ciz(i); await lab.sor('<span class="mono">' + YOL[i][0] + '</span> nerede?', YOL.map(function (y, j) { return [y[1], j === i, IPUC[i]]; }), 'Hive'); S.ciz(i + 1); }
      await b.soyle('HKCU ayrı bir dosya olduğu için iki kullanıcının ayarları karışmaz. Registry de kendi log\'unu tutar (.LOG1, .LOG2): aynı write-ahead fikri.', { tur: 'iyi' });

      S = await lab.ac(srvSahne, 14.6, 5.6, 4.2);
      await b.soyle('2. bölümde Windows boot\'unda driver\'lar yükleniyordu. Hangisinin ne zaman yükleneceği burada yazar: <b>Start</b> değeri.', { gercek: 'CurrentControlSet gerçek bir kopya değil, ControlSet001 gibi bir key\'e link\'tir. Tablodaki EskiDriver uydurma bir örnektir. Diğerlerinin değerleri de sisteme göre değişebilir.' });
      for (i = 0; i < 4; i++) { S.ciz(i); await lab.sor('<b>' + SRV[i][0] + '</b>, Start = ' + SRV[i][1] + '. Kim, ne zaman yükler?', SRV.map(function (y, j) { return [y[3], j === i, ['Windows bu driver olmadan kendi diskini bile okuyamaz.', 'Kullanıcı istemeden, boot\'ta başlaması gereken bir service.', '3 = Demand: gerektiğinde.', '4 = Disabled.'][i]]; }), 'Start değeri'); S.ciz(i + 1); }

      await lab.sinav([
        { s: 'Disk controller\'ı değişti, Windows boot olurken <span class="mono">INACCESSIBLE_BOOT_DEVICE</span> verdi. En olası neden?', o: [['Yeni controller\'ın driver\'ı Boot (0) olarak ayarlı değil', true], ['Dosyalar silindi', false, 'Dosyalar yerinde, ama Windows onlara ulaşamıyor.'], ['RAM yetersiz', false, 'Hatanın adı boot device\'ına erişilemediğini söylüyor.']], son: 'Disk driver\'ı diskte duruyor. Onu diskten okumak için driver gerekir: bu düğümü, Boot driver\'larını önceden memory\'ye alan winload çözer.' },
        { kod: 'kurulum.exe:Zone.Identifier\n[ZoneTransfer]\nZoneId=3', s: 'Bu ne?', o: [['Dosyanın ikinci bir $DATA stream\'i: internetten indi bilgisi', true], ['Gizli bir virus', false, 'Windows\'un kendi koyduğu işarettir.'], ['Ayrı bir dosya', false, 'İki noktadan sonrası aynı MFT record\'undaki named stream\'dir (ADS).']], son: 'SmartScreen uyarısı bu işarete bakar. Aynı özellik veri saklamak için kötüye de kullanılabilir, savunmacı bu yüzden stream\'leri de listeler: dir /r.' },
        { s: 'C:\\\'de 50 GB boş yer var, 100 byte\'lık bir dosya "diskte 0 byte" görünüyor. Neden?', o: [['İçerik MFT record\'unun içinde (resident)', true], ['Dosya bozuk', false, 'Dosya açılıyor. Küçük içeriğin nerede durduğunu düşün.'], ['Dosya compressed', false, 'Bu boyutta gerek yok, record\'a zaten sığıyor.']] },
        { s: 'Bir programın açılışta kendiliğinden başladığını fark ettin. Bakılacak ilk registry yeri?', o: [['HKCU ve HKLM altındaki ...\\CurrentVersion\\Run', true], ['HKLM\\HARDWARE', false, 'Orası boot\'ta kurulan hardware listesi.'], ['Yalnızca SAM', false, 'SAM local account\'ları tutar.']], son: 'Service\'ler ve scheduled task\'lar da bakılacak yerlerdir. Sysinternals Autoruns hepsini tek listede gösterir. Son modülde buna döneceğiz.' }]);
      await b.soyle('Bir dosyayı window\'dan byte\'a, byte\'tan flash page\'ine kadar izleyebiliyorsun artık. Sıradaki parça görüntü: binlerce core\'lu <b>GPU</b>.', { dugme: 'Bölümü bitir' });
    } });
})();
