(function () {
  var T = THREE;
  Oyun.ekle({ ad: 'İlk Saniyeler', ozet: 'Zamanı yavaşlat ve bilgisayarı güç düğmesinden masaüstüne kendin götür.',
    ogren: ['CPU\'nun ilk instruction\'ını (makine komutunu) RAM\'den değil, firmware çipinden okuduğunu', 'UEFI, Boot Manager, winload.efi ve kernel\'in birbirini hangi sırayla başlattığını', 'Masaüstünün de sıradan bir program (explorer.exe) olduğunu', 'Belirtiye bakıp boot\'un (açılışın) nerede durduğunu bulmayı'],
    kartlar: [['CPU ilk instruction\'ını nereden okur ve neden?', 'Motherboard\'daki firmware çipinden. O anda RAM henüz hazırlanmamıştır, CPU da SSD\'den okumayı bilmez.'], ['UEFI firmware boot sırasında ne yapar?', 'RAM\'i hazırlar, temel hardware\'i denetler, ilk görüntüyü verir ve diskteki Boot Manager\'ı başlatır.'], ['Boot Manager ile winload.efi\'nin görevleri nedir?', 'Boot Manager (bootmgfw.efi) hangi Windows\'un açılacağını seçer. winload.efi kernel\'i ve boot driver\'larını RAM\'e yükler.'], ['Neden her şey SSD\'den RAM\'e kopyalanır?', 'CPU instruction\'ları doğrudan SSD\'den çalıştırmaz. Program önce RAM\'e alınır, RAM ayrıca çok daha hızlıdır.'], ['smss.exe nedir?', 'Kernel\'in başlattığı ilk user mode process. Session\'ları hazırlar, wininit.exe ve winlogon.exe\'nin başlamasını sağlar.'], ['PWR_OK signal\'i neyi bildirir?', 'Power supply\'ın çıkış voltage\'larının sınırlar içinde ve kararlı olduğunu.']],
    oyna: async function (b) {
      var D = Dunya; D.kur(true); D.kasa.userData.cam.visible = false; hayalet(D.parcalar.sogutucu, .025);
      var ust = function (id, z) { return D.yer(id).add(new T.Vector3(0, 0, z == null ? .15 : z)); }, icerisi = [[1.9, 3.7, 6.4], [1.55, 2.5, -.5]];
      function yol(a, c, ust2) { var p = a.clone(), q = c.clone(), z = Math.max(p.z, q.z) + (ust2 || .18); return [p, new T.Vector3(p.x, p.y, z), new T.Vector3(q.x, p.y, z), new T.Vector3(q.x, q.y, z), q]; }
      M.kamera(b.V(-3, 5, 12), b.V(0, 2, 0), 10); await b.perde(false); await b.kamera([1.6, 5.4, 9], [1.2, 2.2, 0], 2200);
      await b.soyle('Güç düğmesinden masaüstüne kadar geçen birkaç saniyeyi şimdi ağır çekimde yaşayacaksın. Her adımı sen başlatacaksın. Görebilmen için CPU cooler\'ını transparent (saydam) yaptım.');
      await b.tikla('Güç düğmesine bas.', b.nesneler(['dugme', 'psu', 'monitor']), 'dugme');
      var dugme = D.nesne('dugme').getWorldPosition(new T.Vector3()), k24 = ust('k24', .2), psu = ust('psu', .85), cpu = ust('cpu', .1);
      await b.kamera([2.6, 4.4, 7.4], [1.7, 2.5, 0], 900); await b.paket([dugme, [3.75, 3.9, .3], [2.9, 3.2, -.2], k24], 0xffffff, 3, 900);
      await b.paket([k24, [3.1, 2.8, .3], [2.9, .9, .8], psu], 0xffffff, 3, 1000);
      await b.soyle('Düğme elektriği doğrudan açmadı. Motherboard\'a (anakart) küçük bir signal gönderdi, motherboard da power supply\'a (güç kaynağı) "uyan" dedi. Fiş takılı olduğu sürece küçük bir standby voltage (bekleme gerilimi, 5 V) bunun için hep hazırdır.', { gercek: 'power supply\'a giden bu signal\'in adı PS_ON#. Motherboard onu low seviyesine çekerek "aç" der.' });

      // Güç kaynağı: gerilimler oturunca PWR_OK
      b.gorev('Voltage\'lar yeşil aralığa oturunca "güç hazır" signal\'ini gönder.'); await b.kamera([.7, 1.7, 5], [.9, .8, 0], 1100);
      await b.koru(new Promise(function (ok) {
        var R = [['+12 V', 12, 2.6], ['+5 V', 5, 3.7], ['+3,3 V', 3.3, 4.8]], t = 0, hazir = false, gos = R.map(function (r) { var c = h('b'), y = h('span', {}, '0,0'); return { c: c, y: y, e: h('div', { cls: 'olcer' }, h('span', {}, r[0]), h('i', {}, c), y) }; }), p = b.panel('Power supply\'ın çıkışları'); gos.forEach(function (g) { p.append(g.e); });
        var bt = h('button', { cls: 'ana', onclick: function () { if (!hazir) return b.uyar('Voltage\'lar henüz oturmadı. CPU kararsız voltage ile uyanırsa yanlış hesaplar. Power supply bu yüzden bekler.', 'kotu'); dur(); b.panelKapat(); b.sus(); M.ses.iyi(); ok(); } }, 'Güç hazır (PWR_OK)'); p.append(h('p', {}, bt));
        var dur = M.her(function (dt) { if (!b.gecerli()) return dur(); t += dt; hazir = true; R.forEach(function (r, i) { var s = Math.min(1, t / r[2]), v = r[1] * (s < 1 ? s * (1 + Math.sin(t * 17 + i) * .07 * s) : 1 + Math.sin(t * 6 + i) * .006); if (Math.abs(v / r[1] - 1) > .05 || t < r[2] + .3) hazir = false; gos[i].c.style.width = Math.min(100, v / r[1] * 80) + '%'; gos[i].y.textContent = v.toFixed(1).replace('.', ',') + ' V'; }); });
      }));
      D.guc(true); await b.bekle(900);
      await b.soyle('Güç kararlı. Motherboard, CPU\'yu "bekle" durumundan (reset) çıkarıyor.', { gercek: 'power supply bu signal\'i tipik olarak 0,1-0,5 saniye içinde verir. Yani yaşadığın bu bekleyiş çok daha kısa sürer.' });

      await b.kamera(icerisi[0], icerisi[1], 1100);
      await b.soyle('CPU uyandı. Ama hafızası bomboş: ne Windows\'u biliyor, ne SSD\'yi, ne ekranı. Tek bildiği şey, ilk instruction\'ını sabit bir address\'ten (adres) okumak: <span class="mono">0xFFFFFFF0</span>.');
      await b.tikla('Bu address\'in arkasında hangi parça var? CPU ilk instruction\'ını nereden okuyacak?', b.nesneler(['ram', 'ssd', 'flash', 'gpu']), 'flash', { ram: 'RAM\'de henüz anlamlı hiçbir şey yok. Üstelik daha çalışmaya hazırlanmadı.', ssd: 'SSD ile konuşmak için de bir program gerekir. CPU\'da henüz hiçbir program yok.', gpu: 'GPU da birinin kendisini hazırlamasını bekliyor.', genel: '' });
      var flash = ust('flash', .06); await b.kamera([1.9, 2.2, 3.6], [1.45, 2.2, -.9], 900); await b.paket(yol(flash, cpu), 0xffb45e, 9, 1300);
      await b.soyle('Bu küçük çipin içinde <b>UEFI firmware</b> var. Fişi çeksen de silinmez. CPU\'nun çalıştırdığı ilk program budur.', { gercek: 'ana CPU core\'larından (çekirdek) önce, CPU üreticisinin küçük bir security controller\'ı (Intel CSME, AMD PSP) çalışmaya başlar.' });

      await b.tikla('Firmware daha büyük programlar yüklemek istiyor. Onlara yer açmak için önce neyi hazırlamalı?', b.nesneler(['ram', 'ssd', 'gpu', 'psu']), 'ram', { ssd: 'SSD\'den okunan programı koyacak bir yer lazım. Önce o yeri hazırla.', gpu: 'Ekran sırada, ama önce programların çalışacağı geniş bir alan gerekiyor.', genel: 'O zaten çalışıyor.' });
      await b.kamera(icerisi[0], icerisi[1], 700); await b.paket(yol(cpu, ust('ram')), 0xffb45e, 7, 900); M.ses.iyi();
      await b.tikla('RAM hazır. Şimdi oyuncunun bir şey görmesini sağla: ilk görüntüyü kim üretecek?', b.nesneler(['ssd', 'gpu', 'flash', 'psu']), 'gpu', { genel: 'Görüntüyü bu parça üretmez. Monitör kablosu hangisine takılır?' });
      await b.paket(yol(cpu, ust('gpu', .7)), 0x54e08a, 6, 900); Ekran.goster('post'); M.ses.bip(); await b.kamera([-2.2, 3, 8.4], [-2.4, 2.3, -.4], 1300); await b.bekle(600);
      await b.soyle('Bilgisayarı açınca gördüğün üretici logosu işte bu an. Windows hâlâ ortada yok, konuşan firmware.');

      // SSD'den dosya seçimi
      await b.kamera(icerisi[0], icerisi[1], 1200); await b.tikla('Windows\'un dosyaları hangi parçada?', b.nesneler(['ram', 'ssd', 'gpu', 'flash']), 'ssd', { ram: 'RAM hazır ama içi boş. Windows henüz oraya kopyalanmadı.', genel: 'Kalıcı storage\'ı ara.' });
      var RAM = [], DOSYA = [
        ['bootmgfw.efi', 'Windows Boot Manager', 'Firmware şimdi hangi dosyayı başlatmalı?', '<b>Windows Boot Manager</b> RAM\'de. Bilgisayarda kurulu operating system\'lerin (işletim sistemi) listesine bakar ve hangisinin açılacağını seçer.', 'dosya, diskin EFI System Partition denen küçük ve ayrı bir alanındadır. Secure Boot açıksa firmware önce signature\'ını (imza) denetler.', 'post'],
        ['winload.efi', 'Windows OS Loader', 'Boot Manager, Windows\'u yükleyecek programı arıyor. Hangisi?', '<b>winload.efi</b> bir nakliyecidir. Kernel\'i ve boot için gereken driver\'ları SSD\'den RAM\'e taşır.', '', 'yukleniyor'],
        ['ntoskrnl.exe', 'Windows kernel + boot driver\'ları', 'winload şimdi Windows\'un kalbini, kernel\'i yükleyecek. Hangisi?', '<b>ntoskrnl.exe</b> RAM\'de: Windows\'un kernel\'i (çekirdeği). winload onunla birlikte boot driver\'larını ve sistem ayarlarını (Registry\'nin SYSTEM hive\'ı) da taşıdı.', '', 'yukleniyor']
      ], ACIK = { 'explorer.exe': 'explorer.exe masaüstünü çizer. Onu çalıştıracak bir Windows henüz yok.', 'tatil.jpg': 'Bu bir fotoğraf. CPU onu program olarak çalıştıramaz.', 'bootmgfw.efi': 'Boot Manager zaten görevini yaptı.', 'winload.efi': RAM.length ? '' : 'winload.efi\'yi Boot Manager başlatır. Önce onu yükle.', 'ntoskrnl.exe': 'Kernel\'i RAM\'e winload.efi taşır. Ondan önce yüklenemez.' };
      for (var i = 0; i < 3; i++) {
        var d = DOSYA[i]; b.gorev('SSD\'den doğru dosyayı RAM\'e yükle.', (i + 1) + '/3');
        if (i === 2) ACIK['winload.efi'] = 'winload.efi zaten çalışıyor.';
        await b.secenek(d[2], ['tatil.jpg', 'ntoskrnl.exe', 'bootmgfw.efi', 'explorer.exe', 'winload.efi'].map(function (f) { return [f, f === d[0], ACIK[f]]; }), 'SSD\'deki dosyalar');
        await b.paket(yol(ust('ssd', .05), ust('ram')), 0x5fa8ff, 6 + i * 4, 1000); RAM.push(d[1]); ramCiz(); Ekran.goster(d[5], '');
        await b.soyle(d[3], { gercek: d[4] }); b.panelKapat();
      }
      function ramCiz() { var r = h('div', { cls: 'raf' }); for (var j = 0; j < 4; j++) r.append(h('div', { cls: RAM[j] ? 'dolu' : '' }, RAM[j] || 'boş')); b.panel('RAM\'in içi', r); }
      await b.soyle('Neden hep SSD\'den RAM\'e kopyaladık? Çünkü CPU, instruction\'ları doğrudan SSD\'den çalıştırmaz. <b>Bir programı açmak demek, onu RAM\'e getirip CPU\'ya "buradan başla" demektir.</b>');

      // Kernel ve process'ler
      Ekran.goster('yukleniyor', 'Kernel başlıyor'); await b.kamera([-1.4, 3.4, 9.4], [-1.2, 2.3, 0], 1300);
      await b.soyle('Kontrol artık kernel\'de. Memory\'yi (bellek), process\'leri ve device\'ları (aygıt) yönetecek yapıları kuruyor, driver\'ları başlatıyor. <b>Process</b>, çalışan bir programın kabıdır: kendi memory\'si ve en az bir thread\'i vardır.');
      b.gorev('Windows\'un ilk process\'lerini doğru sırayla başlat.');
      await b.secenek('Kernel ilk normal process\'ini başlatacak. Görevi, session\'ları (oturum) hazırlamak ve diğer sistem process\'lerini başlatmak.', [['explorer.exe', false, 'O masaüstünü çizer. Önce sistemin kendisi hazır olmalı, bir kullanıcı da girmeli.'], ['smss.exe (Session Manager)', true], ['notepad.exe', false, 'Bunu bir kullanıcı açar, sistem değil.']], 'İlk process');
      await b.secenek('smss.exe iki kol açtı. Biri <b>wininit.exe</b>: arka plan service\'lerini ve password denetimini (lsass.exe) başlatır. Peki giriş ekranından sorumlu olan hangisi?', [['winlogon.exe', true], ['services.exe', false, 'services.exe arka plan service\'lerini yönetir, kullanıcıyla konuşmaz.'], ['winload.efi', false, 'O işini bitirdi: kernel\'i yükledi ve sahneden çekildi.']], 'Giriş ekranı');
      Ekran.goster('giris'); await b.kamera([-2.4, 2.9, 6.4], [-3.3, 2.35, -.7], 1200);
      await b.tikla('Monitöre tıklayıp oturum aç (sign in).', b.nesneler(['monitor']), 'monitor'); Ekran.goster('yukleniyor', 'Hoş geldin'); await b.bekle(1500); Ekran.goster('masaustu'); M.ses.iyi(); await b.bekle(800);
      await b.soyle('Masaüstü geldi. winlogon.exe, userinit.exe\'yi başlattı, o da <b>explorer.exe</b>\'yi. Gördüğün taskbar (görev çubuğu) ve simgeler yalnızca bu programın çizdiği window\'lar.', { tur: 'iyi', gercek: 'Windows\'ta "Kapat" çoğu zaman kernel\'i diske kaydeder (Fast Startup). Sonraki boot\'ta kernel baştan kurulmaz, diskten geri okunur. "Yeniden başlat" ise burada yaptığın tam boot\'u yapar.' });

      // Sınav: arıza teşhisi
      await b.soyle('Şimdi ipucu yok. Aynı bilgisayar üç kez bozulacak. Ekrana ve motherboard\'un sağ üstündeki hata ışıklarına bak, suçlu parçaya tıkla.');
      var A = [['ssd', 'Üretici logosu geldi, sonra bu yazı çıktı.', 'Logo geldiyse firmware, RAM ve GPU çalıştı. Zincir, SSD\'den Boot Manager\'ı okurken koptu.'], ['ram', 'Ekran siyah, fanlar dönüyor. Yanan ışığı oku.', 'Firmware çalıştı ve DRAM ışığını yaktı, ama RAM\'i hazırlayamadı. Görüntüye sıra hiç gelmedi.'], ['gpu', 'Ekran siyah, fanlar dönüyor. Yanan ışığı oku.', 'RAM hazırlanmıştı. Zincir, ilk görüntüyü üretirken koptu.']];
      A.sort(function () { return Math.random() - .5; });
      for (i = 0; i < 3; i++) {
        await b.perde(true); var t = Object.assign({}, D.takili); delete t[A[i][0]]; var s = teshis(t); Ekran.goster(s.ekran); D.guc(true, s.led); if (A[i][0] === 'gpu') D.parcalar.gpu.userData.isik.emissiveIntensity = 0; if (A[i][0] === 'ssd') M.kamera(b.V(.1, 4.2, 10.4), b.V(-.1, 2.4, 0), 10); else M.kamera(b.V(2.1, 3.9, 5.4), b.V(1.75, 2.75, -.6), 10); await b.perde(false);
        await b.tikla('Arıza ' + (i + 1) + '/3: ' + A[i][1] + ' Suçlu hangisi?', b.nesneler(['ram', 'ssd', 'gpu', 'psu', 'flash']), A[i][0], { psu: 'Fanlar dönüyor, yani güç geliyor.', flash: 'Firmware çalışmasaydı hata ışığını ya da yazıyı kim gösterecekti?', genel: 'Kendine sor: bu parça bozuk olsaydı boot nerede dururdu? Ekrana ya da yanan ışığın adına bak.' });
        await b.soyle(A[i][2], { tur: 'iyi' });
      }
      D.led(null); await b.soyle('Belirtiden nedene gitmeyi öğrendin. Ama hâlâ bir sır var: "CPU instruction çalıştırır" deyip durduk. <b>Instruction çalıştırmak ne demek?</b> Bunu görmek için metal kapağın altına ineceğiz.', { dugme: 'Bölümü bitir' });
    } });
  function hayalet(o, a) { o.traverse(function (x) { if (x.isMesh) { x.material = x.material.clone(); x.material.transparent = true; x.material.opacity = a; x.material.depthWrite = false; x.castShadow = false; x.raycast = function () {}; } }); }
})();
