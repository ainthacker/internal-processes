(function () {
  var A = [
    ['Güç düğmesi', 'Düğme elektriği doğrudan açmaz. Anakarta küçük bir sinyal yollar, anakart da güç kaynağına "aç" der. Fiş takılıyken bu iş için küçük bir bekleme gerilimi zaten hazırdır.', ['psu'], []],
    ['Güç kaynağı', 'Prizdeki akımı parçaların kullandığı düşük gerilimlere çevirir. Gerilimler oturunca "güç hazır" sinyali (PWR_OK) verir. Bu bekleme tipik olarak 0,1-0,5 saniyedir.', ['psu', 'cpu'], ['psu-cpu']],
    ['CPU uyanır', 'CPU\'nun ilk işi sabit bir adresten komut okumaktır: FFFFFFF0. Bu adres RAM\'e değil, [[firmware]] çipine bağlanmıştır. RAM bu anda henüz kullanıma hazır değildir.', ['flash', 'cpu'], ['flash-cpu']],
    ['UEFI firmware', '[[UEFI]] RAM\'i çalışır hale getirir, temel donanımı denetler ([[POST]]) ve ekrana ilk görüntüyü verir.', ['cpu', 'ram', 'gpu', 'ekran'], ['<ram-cpu', '<gpu-cpu', 'gpu-ekran']],
    ['Windows Boot Manager', 'UEFI, diskteki özel bölümden bootmgfw.efi dosyasını RAM\'e alıp başlatır. Bu program hangi Windows\'un açılacağına bakar.', ['ssd', 'cpu', 'ram'], ['ssd-cpu', '<ram-cpu']],
    ['winload.efi', 'Windows\'un yükleyicisi. [[Kernel]]\'i, açılış için gereken [[driver]]\'ları ve sistem ayarlarını ([[Registry]]\'nin SYSTEM bölümü) SSD\'den RAM\'e kopyalar.', ['ssd', 'cpu', 'ram'], ['ssd-cpu', '<ram-cpu']],
    ['Kernel (ntoskrnl.exe)', 'Yönetimi devralır: bellek, [[process]] ve aygıt yönetimini kurar, driver\'ları başlatır. Sonra ilk normal process\'i, smss.exe\'yi oluşturur.', ['cpu', 'ram'], ['ram-cpu']],
    ['Giriş ekranı', 'smss.exe, wininit.exe ve winlogon.exe\'nin başlamasını sağlar. wininit servisleri başlatır, winlogon ise giriş ekranını getirir.', ['cpu', 'ram', 'gpu', 'ekran'], ['ram-cpu', '<gpu-cpu', 'gpu-ekran']],
    ['Masaüstü', 'Şifren doğrulanınca userinit.exe çalışır, o da explorer.exe\'yi başlatır. Gördüğün masaüstü ve görev çubuğu explorer.exe\'nin çizdiği pencerelerdir.', ['cpu', 'ram', 'gpu', 'ekran'], ['ram-cpu', '<gpu-cpu', 'gpu-ekran']]
  ];
  function terimsiz(s) { return s.replace(/\[\[(?:.+?\|)?(.+?)\]\]/g, '$1'); }
  function satir(n, b, m, son) { return h('li', { 'data-n': n, cls: son ? 'son' : '' }, h('b', {}, b), terimsiz(m)); }

  // parça: [ad, durduğu adım (o adım tamamlanamaz), belirti, neden, tahtadaki parça]
  var B = {
    flash: ['Firmware çipindeki yazılım silinmiş', 2, 'Fanlar dönüyor, ekran simsiyah. Hiçbir yazı yok.', 'CPU uyandı ama ilk okuyacağı komutlar bozuk. Başka hiçbir program başlayamaz.', 'flash'],
    ram: ['RAM takılı değil', 3, 'Ekran siyah. Anakart bip sesi ya da "DRAM" ışığıyla hata bildiriyor.', 'Firmware çalıştı, hatayı fark edip bildirdi. Ama RAM\'i hazırlayamadığı için ilerleyemedi.', 'ram'],
    ssd: ['SSD\'nin bağlantısı kopuk', 4, 'Ekranda üreticinin logosu çıktı, sonra "açılabilir aygıt bulunamadı" yazdı.', 'Firmware sağlam. Yükleyeceği Boot Manager\'ı bulamadı.', 'ssd'],
    kernel: ['Kernel dosyası bozuk', 5, 'Mavi bir Windows kurtarma ekranı çıktı ve ntoskrnl.exe dosyasını gösterdi.', 'Boot Manager ve winload çalıştı, ama winload bozuk kernel\'i yükleyemedi.', 'ssd'],
    explorer: ['explorer.exe başlamıyor', 8, 'Şifre kabul edildi. Sonra siyah ekran ve fare imleci var, görev çubuğu yok.', 'Windows çalışıyor. Eksik olan yalnızca masaüstünü çizen program. Ctrl+Shift+Esc ile Task Manager yine açılabilir.', 'ssd']
  };

  Oyun.ekle({ id: 'guc', ad: 'Güç düğmesi', adimlar: [
    { tur: 'gör', ad: 'Düğmeye bas ve izle', metin: '<p>Bilgisayar kapalı, RAM boş. Düğmeye bastığında dokuz olay sırayla gerçekleşir ve her biri bir sonrakini başlatır. Yukarıdaki anakartta hangi parçanın çalıştığını izle.</p><p>Şimdilik hepsini ezberlemen gerekmiyor. Bu zinciri 5. etapta ayrıntısıyla kuracağız.</p>',
      not: '<p>CPU çekirdekleri uyanmadan önce, anakarttaki yardımcı denetleyiciler ve CPU üreticisinin güvenlik işlemcisi (Intel CSME, AMD PSP) çalışmaya başlar.</p><p>Windows\'ta "Kapat" çoğu zaman kernel\'i diske kaydeder (Fast Startup). O durumda sonraki açılışta kernel baştan kurulmaz, diskten geri okunur. "Yeniden başlat" ise buradaki gibi tam açılış yapar.</p>',
      kur: function (el, api) {
        var i = -1, saat = null, ul = h('ol', { cls: 'adimlar' });
        function adim() {
          i++; if (ul.lastChild) ul.lastChild.className = '';
          ul.append(satir(i + 1, A[i][0], A[i][1], true)); Tahta.goster(A[i][2], A[i][3]);
          ileri.textContent = 'Sıradaki olay';
          if (i === A.length - 1) { dur(); ileri.disabled = oto.disabled = true; api.bitti('Bilgisayar açıldı. Dikkat et: her halka işini yapıp kendinden sonrakini başlattı. Açılış bir bayrak yarışıdır.'); }
        }
        function dur() { clearInterval(saat); saat = null; oto.textContent = 'Otomatik oynat'; }
        var ileri = h('button', { cls: 'ana', onclick: adim }, 'Güç düğmesine bas');
        var oto = h('button', { onclick: function () { if (saat) return dur(); oto.textContent = 'Durdur'; adim(); if (i < A.length - 1) saat = setInterval(adim, 4500); } }, 'Otomatik oynat');
        el.append(h('div', { cls: 'sira' }, ileri, oto), ul); return dur;
      } },
    { tur: 'yap', ad: 'Zinciri kendin kur', metin: '<p>Bu kez sırayı sen kuruyorsun. Her seferinde sıradaki olaya tıkla. Takılırsan şunu sor: "Bunun çalışması için önce ne hazır olmalı?"</p>',
      kur: function (el, api) {
        var N = ['Anakarta "aç" sinyali gider.', 'Elektrik oturmadan hiçbir çip çalışamaz.', 'Firmware\'i çalıştıracak olan CPU\'dur, önce o uyanmalı.', 'Diskten okunacak programlar için önce RAM hazırlanmalı, bunu UEFI yapar.', 'winload.efi\'yi bulup başlatan Boot Manager\'dır.', 'Kernel diskten kendi kendine kalkamaz, onu winload yükler.', 'Process\'leri kernel oluşturur. Giriş ekranı da bir process\'tir.', 'Önce kimin girdiği bilinmeli.', 'En sonda masaüstü var.'];
        var s = 0, ul = h('ol', { cls: 'adimlar' }), k = h('div', { cls: 'sira' });
        [5, 2, 8, 0, 6, 3, 1, 7, 4].forEach(function (n) {
          k.append(h('button', { onclick: function () {
            if (n !== s) return api.soyle('Henüz değil. ' + N[s], 'kotu');
            this.remove(); ul.append(satir(n + 1, A[n][0], '')); Tahta.goster(A[n][2], A[n][3]); s++; api.soyle('');
            if (s === A.length) api.bitti('Zincir tamam. Her halkanın kendinden önceki halkaya neden muhtaç olduğunu artık biliyorsun.');
          } }, A[n][0]));
        }); el.append(k, ul);
      } },
    { tur: 'boz', ad: 'Bir parçayı boz', metin: '<p>Bir şeyi boz, sonra bilgisayarı aç. Açılışın <b>nerede durduğuna</b> bak: arıza ne kadar erkense ekranda o kadar az şey görürsün.</p>',
      not: '<p>Belirtiler anakarta ve arızanın türüne göre değişir. Buradakiler tipik örneklerdir.</p>',
      kur: function (el, api) {
        var gor = {}, sonuc = h('ol', { cls: 'adimlar' }), k = h('div', { cls: 'sira' });
        Object.keys(B).forEach(function (id) {
          k.append(h('button', { onclick: function () {
            var b = B[id]; sonuc.textContent = '';
            for (var i = 0; i < b[1]; i++) sonuc.append(satir(i + 1, A[i][0] + ': tamam', ''));
            sonuc.append(satir('!', A[b[1]][0] + ': burada durdu', b[3], true));
            Tahta.goster([], [], b[4]); gor[id] = 1; var n = Object.keys(gor).length;
            if (n >= 5) api.bitti('Gördüğün: ' + b[2] + ' Beş arızanın hepsini denedin.'); else api.soyle('Gördüğün: ' + b[2] + ' (' + n + '/5 arıza denendi)');
          } }, B[id][0]));
        }); el.append(k, sonuc);
      } },
    { tur: 'çöz', ad: 'Teşhis koy', metin: '<p>Sana arızalı bilgisayarlar geliyor. Yalnızca belirtiyi biliyorsun. Kendine şunu sor: "Buraya kadar hangi halkalar çalışmış olmalı?"</p>',
      kur: function (el, api) {
        var sira = Object.keys(B).sort(function () { return Math.random() - .5; }), n = 0, soru = h('p', { cls: 'gorev' }), k = h('div', { cls: 'sira' });
        function goster() { soru.textContent = 'Bilgisayar ' + (n + 1) + '/5: ' + B[sira[n]][2]; }
        Object.keys(B).forEach(function (id) { k.append(h('button', { onclick: function () {
          if (n >= 5) return;
          var d = B[sira[n]];
          if (id !== sira[n]) return api.soyle(B[id][1] < d[1] ? 'O arıza daha erken durdururdu, bu bilgisayar ondan ileri gitmiş.' : 'O arıza daha geç ortaya çıkardı, bu bilgisayar oraya kadar gelememiş.', 'kotu');
          n++; if (n === 5) { soru.textContent = 'Beş bilgisayar da teşhis edildi.'; api.bitti(d[3] + ' Belirtiden nedene gitmeyi başardın.'); } else { api.soyle('Doğru. ' + d[3], 'iyi'); goster(); }
        } }, B[id][0])); });
        goster(); el.append(soru, k);
      } }
  ], kartlar: [
    ['CPU uyandığında ilk komutları neden RAM\'den okuyamaz?', 'RAM henüz hazır değildir ve içinde anlamlı veri yoktur. İlk komutlar kalıcı firmware çipinden gelir. RAM\'i hazırlayan da bu firmware\'dir.'],
    ['Boot Manager ile winload.efi arasındaki fark nedir?', 'Boot Manager hangi işletim sisteminin açılacağına bakar ve onun yükleyicisini başlatır. winload.efi ise Windows kernel\'ini ve açılış driver\'larını RAM\'e yükler.'],
    ['Üretici logosu çıktı, sonra "açılabilir aygıt yok" yazdı. Neler sağlam demektir?', 'Güç, CPU, firmware, RAM ve görüntü çalışıyor. Sorun diskte, disk bağlantısında ya da diskteki bootloader\'da.'],
    ['Masaüstünü ve görev çubuğunu hangi program çizer?', 'explorer.exe. O çalışmasa da Windows\'un geri kalanı çalışmaya devam edebilir.']
  ] });
})();
