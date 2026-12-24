(function () {
  function volt(v) { return v.toFixed(2).replace('.', ',') + ' V'; }
  // Bit dizisini kare dalga olarak çizer. etiket: her bitin altındaki yazı
  function dalga(b, etiket, toplam) {
    var n = toplam || b.length, g = 700 / n, s = '<svg class="cizim" viewBox="0 0 760 150" role="img" aria-label="Teldeki gerilimin zamana göre çizimi"><text x="6" y="34">3,3 V</text><text x="6" y="108">0 V</text>', d = '';
    for (var i = 0; i < n; i++) {
      var x = 52 + i * g; s += '<path d="M' + x + ' 14V118" stroke="#28493c"/><text x="' + (x + g / 2) + '" y="140" text-anchor="middle">' + ((etiket || [])[i] || '') + '</text>';
      if (i < b.length) { var y = b[i] ? 30 : 104; d += (d ? 'V' : 'M' + x + ' ') + y + 'H' + (x + g); }
    }
    return s + '<path d="' + d + '" fill="none" stroke="#ffd166" stroke-width="4"/></svg>';
  }
  var CERCEVE = ['start', 'bit 0', 'bit 1', 'bit 2', 'bit 3', 'bit 4', 'bit 5', 'bit 6', 'bit 7', 'stop'];

  // Transistör şeması: anahtarların açık ya da kapalı oluşunu gösterir
  function anahtar(x, y, kapali, ad) {
    var r = kapali ? '#ffd166' : '#7d968b';
    return '<g stroke="' + r + '" stroke-width="4" fill="none"><path d="M' + x + ' ' + y + 'v16M' + x + ' ' + (y + 44) + 'v16"/><path d="M' + x + ' ' + (y + 44) + 'L' + (kapali ? x : x - 20) + ' ' + (y + 16) + '"/></g><text x="' + (x + 12) + '" y="' + (y + 35) + '">' + ad + (kapali ? ': iletiyor' : ': kesik') + '</text>';
  }
  function kapi(a, b) {
    var c = b == null ? Bit.degil(a) : Bit.nand(a, b), s = '<svg class="cizim" viewBox="0 0 760 270" role="img" aria-label="Kapının içindeki transistörler">';
    var u = c ? '#ffd166' : '#7d968b', t = c ? '#7d968b' : '#5fb7e5';
    s += '<text x="300" y="20">besleme (1)</text><text x="300" y="262">toprak (0)</text>';
    if (b == null) {
      s += '<path d="M280 10V30M280 90V124" stroke="' + u + '" stroke-width="4"/>' + anahtar(280, 30, !a, 'P') + anahtar(280, 160, !!a, 'N') + '<path d="M280 124V160M280 220V262" stroke="' + t + '" stroke-width="4"/>';
    } else {
      s += '<path d="M200 30H360M280 10V30M200 90H360M280 90V110" stroke="' + u + '" stroke-width="4" fill="none"/>' + anahtar(200, 30, !a, 'P (A)') + anahtar(360, 30, !b, 'P (B)') +
        anahtar(280, 128, !!a, 'N (A)') + anahtar(280, 188, !!b, 'N (B)') + '<path d="M280 110V128M280 248V264" stroke="' + t + '" stroke-width="4"/>';
    }
    var cy = b == null ? 124 : 110;
    return s + '<path d="M280 ' + cy + 'H560" stroke="' + (c ? '#ffd166' : '#5fb7e5') + '" stroke-width="4"/><text x="570" y="' + (cy + 5) + '">çıkış = ' + c + '</text></svg>';
  }

  Oyun.ekle({ id: 'bit', ad: 'Elektrikten bite', adimlar: [
    { tur: 'gör', ad: 'Bit, telde bir voltajdır', metin: '<p>Bir telin içinde "1" yazmaz. Telde yalnızca bir gerilim vardır. Alıcı devre ona bakıp karar verir: düşükse 0, yüksekse 1. [[Bit]] dediğimiz şey, fiziksel bir duruma verdiğimiz addır.</p><p>Kaydırıcıyla telin gerilimini değiştir.</p>',
      not: '<p>Eşikler 3,3 V ile çalışan bir CMOS girişi için yaygın bir örnektir (%30 ve %70). Modern CPU çekirdekleri 1 V civarında çalışır. Bazı bağlantılarda (USB, PCIe) tek telin gerilimine değil, iki tel arasındaki farka bakılır.</p>',
      kur: function (el, api) {
        var o = h('p', { cls: 'gorev' }), r = h('input', { type: 'range', min: 0, max: 3.3, step: 0.01, value: 1.6, 'aria-label': 'Gerilim' });
        el.append(r, o);
        var t = Hedefler(el, api, ['Alıcıya 0 okut', 'Alıcıya 1 okut', 'Alıcıyı kararsız bırak'], 'Aradaki boşluk bilerek bırakılır: küçük bir parazit 0\'ı 1\'e çeviremez. Dijital sistemlerin güvenilir olmasının nedeni budur.');
        function ciz() { var v = +r.value, b = Bit.oku(v); o.textContent = volt(v) + ' → ' + (b === null ? 'belirsiz: alıcı 0 da okuyabilir, 1 de' : 'alıcı ' + b + ' okuyor'); return b; }
        r.oninput = ciz; r.onchange = function () { var b = ciz(); t(b === null ? 2 : b); }; ciz(); Tahta.goster(['cpu', 'port'], ['port-cpu']);
      } },
    { tur: 'yap', ad: 'Transistörlerle karar vermek', metin: '<p>[[Transistör]] elektrikle açılıp kapanan bir anahtardır. İki türü birlikte kullanılır: <b>N</b> türü girişi 1 olunca iletir, <b>P</b> türü girişi 0 olunca iletir. Çıkış, iletken yoldan hangi uca bağlıysa o değeri alır.</p><p>Şemaya bak ve çıkışı tahmin et. Doğru bilince anahtarların durumu görünür.</p>',
      not: '<p>Gerçek transistör mükemmel bir anahtar değildir: geçiş zaman alır ve kapalıyken bile çok az akım sızar. CPU\'nun ısınmasının iki temel nedeni bunlardır.</p>',
      kur: function (el, api) {
        var S = [[0], [1], [0, 0], [0, 1], [1, 0], [1, 1]], n = 0, soru = h('p', { cls: 'gorev' }), sema = h('div'), k = h('div', { cls: 'sira' });
        function sor() { var x = S[n]; soru.textContent = x.length === 1 ? 'NOT kapısı: bir P üstte, bir N altta. Giriş ' + x[0] + '. Çıkış ne olur?' : 'NAND kapısı: iki P yan yana üstte, iki N arka arkaya altta. A=' + x[0] + ', B=' + x[1] + '. Çıkış ne olur?'; }
        [0, 1].forEach(function (c) { k.append(h('button', { onclick: function () {
          if (n >= S.length) return; var x = S[n], d = x.length === 1 ? Bit.degil(x[0]) : Bit.nand(x[0], x[1]);
          if (c !== d) return api.soyle(d ? 'Çıkıştan toprağa giden yol tamam mı? N anahtarlarından en az biri kesikse çıkış toprağa bağlanamaz.' : 'Üstteki P anahtarlarından ileten var mı? Hiçbiri iletmiyorsa çıkış beslemeye bağlanamaz.', 'kotu');
          sema.innerHTML = kapi(x[0], x[1]); n++;
          if (n === S.length) { soru.textContent = 'NAND yalnızca iki giriş de 1 iken 0 verir.'; api.bitti('Yalnızca NAND kapılarıyla her mantık devresi kurulabilir: toplama, karşılaştırma, bellek. CPU\'nun "hesaplaması" bu anahtarların açılıp kapanmasıdır.'); }
          else { api.soyle('Doğru, çıkış ' + d + '. Şema bu durumu gösteriyor.', 'iyi'); sor(); }
        } }, 'Çıkış ' + c)); });
        sor(); el.append(soru, k, sema); Tahta.goster(['cpu']);
      } },
    { tur: 'yap', ad: 'Sekiz bitten bir byte kur', metin: '<p>Tek bit iki şey söyler. Sekizini yan yana koyunca 256 farklı desen çıkar, buna [[byte]] denir. Her bitin bir ağırlığı vardır, 1 olanların ağırlıkları toplanır.</p>',
      kur: function (el, api) {
        var b = [0, 0, 0, 0, 0, 0, 0, 0], k = h('div', { cls: 'bitler' }), tablo = h('div', { cls: 'kaydir' });
        var hedef = Hedefler(el, api, ['75 sayısını kur', 'Bütün bitleri 1 yap'], 'Bitler hiç değişmedi, yalnızca onlara bakışımız değişti. Anlamı veren, byte\'ı okuyan programdır.');
        el.prepend(k, tablo);
        function ciz() {
          k.textContent = ''; b.forEach(function (x, i) { k.append(h('button', { cls: x ? 'bir' : '', 'aria-label': 'Ağırlığı ' + (128 >> i) + ' olan bit, değeri ' + x, onclick: function () { b[i] ^= 1; ciz(); k.children[i].focus(); kontrol(); } }, String(x), h('small', {}, String(128 >> i)))); });
          var n = Bit.sayi(b), harf = n > 32 && n < 127 ? String.fromCharCode(n) : 'yazılabilir harf değil';
          tablo.innerHTML = '<table><tr><th>Nasıl bakıyorsun?</th><th>Ne görüyorsun?</th></tr><tr><td>Sayı</td><td class="mono">' + n + '</td></tr><tr><td>İşaretli sayı</td><td class="mono">' + Bit.isaretli(n) + '</td></tr><tr><td>Hex</td><td class="mono">0x' + Bit.hex(n) + '</td></tr><tr><td>ASCII harf</td><td class="mono"></td></tr><tr><td>Gri tonu</td><td><span style="display:inline-block;width:70px;height:24px;border:1px solid #55665d;background:rgb(' + [n, n, n] + ')"></span></td></tr></table>';
          tablo.querySelectorAll('td')[7].textContent = harf;
        }
        function kontrol() { var n = Bit.sayi(b); if (n === 75) hedef(0, '64 + 8 + 2 + 1 = 75. Aynı byte harf olarak bakınca K.'); if (n === 255) hedef(1, 'Aynı desen sayı olarak 255, işaretli sayı olarak −1, renk olarak beyaz.'); }
        ciz(); Tahta.goster(['ram']);
      } },
    { tur: 'yap', ad: 'Byte\'ı tek telden gönder', metin: '<p>Şimdi seri portun içindeki [[UART]] çipi sensin. Elinde tek tel var, bu yüzden <span class="mono">K</span> harfinin bitlerini sırayla göndereceksin. Kurallar:</p><ul><li>Tel boştayken 1\'de bekler.</li><li>Önce bir <b>start</b> biti gelir: tel 0\'a iner. Alıcı "başlıyor" der.</li><li>Sonra 8 veri biti, <b>en küçük ağırlıklıdan (bit 0) başlayarak</b> gider.</li><li>En sonda <b>stop</b> biti gelir: tel 1\'e döner.</li></ul><p class="gorev">K = 01001011 (soldaki bit 7, sağdaki bit 0)</p>',
      not: '<p>Bu, 3,3 V seviyeli bir UART hattıdır. Eski tip RS-232 seri portunda gerilimler farklı ve terstir: 1 eksi, 0 artı gerilimdir. İki taraf da bir bitin ne kadar süreceğini (baud hızı) önceden bilmelidir, çünkü ayrı bir saat teli yoktur.</p>',
      kur: function (el, api) {
        var dogru = Bit.uart(75), g = [], c = h('div'), soru = h('p', { cls: 'gorev' });
        function ciz() { c.innerHTML = dalga(g, CERCEVE, 10); soru.textContent = g.length < 10 ? 'Sıradaki: ' + CERCEVE[g.length] : 'Çerçeve gönderildi.'; }
        function sur(x) { if (g.length > 9) return; var i = g.length;
          if (x !== dogru[i]) return api.soyle(i === 0 ? 'Tel zaten 1\'de bekliyordu. Alıcının başlangıcı fark etmesi için değişmesi gerekir.' : i === 9 ? 'Stop biti teli boştaki haline döndürür.' : 'Sağdan ' + i + '. rakama bak: bit ' + (i - 1) + ' sağdan sayılır.', 'kotu');
          g.push(x); ciz(); api.soyle(''); if (g.length === 10) api.bitti('K harfi artık zamana yayılmış on gerilim seviyesi. Alıcı aynı hızla ölçüp byte\'ı yeniden kurar.'); }
        el.append(soru, h('div', { cls: 'sira' }, h('button', { onclick: function () { sur(1); } }, 'Teli 1 yap (3,3 V)'), h('button', { onclick: function () { sur(0); } }, 'Teli 0 yap (0 V)')), c);
        ciz(); Tahta.goster(['port'], []);
      } },
    { tur: 'yap', ad: 'Program telin gerilimini nasıl değiştirir?', metin: '<p>Program soyut, tel fiziksel gibi görünür. Ama program da baştan beri fizikseldir: komutları ve verisi RAM\'de elektrik yükü olarak durur. Aşağı inerken her katmanda <b>K\'nin o anda nerede olduğuna</b> bak.</p>',
      not: '<p>Gerçek bir seri port driver\'ı çoğunlukla durumu sürekli sormaz, aygıtın [[interrupt]] göndermesini bekler. 16550 türü UART\'larda ayrıca 16 byte\'lık bir sıra (FIFO) vardır. Aradaki driver sayısı da aygıta göre değişir. Tam sürüm 10. etapta.</p><p>Adresler klasik PC\'deki COM1 içindir: veri register\'ı 0x3F8, durum register\'ı 0x3FD.</p>',
      kur: function (el, api) {
        var K = [
          ['Program', 'user mode', 'Program WriteFile fonksiyonunu çağırır: "bu porta 1 byte yaz".', 'K nerede? Programın RAM\'inde 8 bellek hücresi: 01001011.', 'WriteFile çağır', ['cpu', 'ram'], ['ram-cpu']],
          ['System call', 'user → kernel', 'Programın donanıma dokunma yetkisi yoktur. ntdll.dll içindeki kod syscall komutunu çalıştırır, CPU kernel mode\'a geçer.', 'K nerede? Hâlâ RAM\'de. Kernel\'e adresi ve uzunluğu verildi.', 'Kernel\'e geç', ['cpu'], []],
          ['I/O Manager', 'kernel', 'Program bu porta yazabilir mi? Bu yetki port açılırken belirlenmiştir. Uygunsa istek bir [[IRP]] paketine konur ve doğru driver\'a verilir.', 'K nerede? RAM\'de. IRP, driver\'a verinin yerini gösterir.', 'IRP\'yi driver\'a ver', ['cpu', 'ram'], ['ram-cpu']],
          ['Driver', 'kernel', '[[Driver]] çipin hangi adresinde ne olduğunu bilir. Şimdi driver sensin.', 'K nerede? Driver onu RAM\'den CPU register\'ına aldı, oradan çipe yazacak.', null, ['cpu', 'port'], ['<port-cpu']],
          ['UART çipi', 'donanım', 'Artık yazılım yok. Çip byte\'ı kaydırarak bitlerini tek tek çıkış transistörlerine verir.', 'K nerede? Çipin içindeki küçük devrelerde, sekiz tane açık/kapalı durum olarak.', 'Bitleri tele ver', ['port'], []],
          ['Tel', 'fizik', 'Çıkış transistörleri teli sırayla 3,3 V\'a ya da 0 V\'a bağlar.', 'K nerede? Telde, zamana yayılmış gerilim olarak.', null, ['port'], []]
        ], n = 0, mesgul = 2;
        function ileri() { n++; ciz(); }
        function driver(yer) {
          var durum = h('p', { cls: 'mono' }, 'durum: henüz okunmadı'), okundu = false;
          yer.append(durum, h('div', { cls: 'sira' },
            h('button', { onclick: function () { okundu = mesgul <= 0; durum.textContent = okundu ? 'durum: 0x60, bit 5 = 1: çip yeni byte alabilir' : 'durum: 0x00, bit 5 = 0: önceki byte duruyor'; mesgul--; } }, 'Durum register\'ını oku'),
            h('button', { onclick: function () { if (!okundu) return api.soyle('Çipin hazır olduğunu görmeden yazdın. Önceki byte\'ın üzerine yazılır ve o veri kaybolur. Önce durumu oku, bit 5 = 1 olana kadar bekle.', 'kotu'); api.soyle('CPU veri yoluna 01001011 koydu, UART çipi onu kendi register\'ına aldı. Yazılımın donanıma dokunduğu nokta tam burası.', 'iyi'); ileri(); } }, 'Veri register\'ına 0x4B yaz')));
        }
        function ciz() {
          el.textContent = '';
          K.forEach(function (k, i) {
            var sag = h('div'); if (i <= n) { sag.append(h('p', { html: k[2].replace(/\[\[(.+?)\]\]/g, '<dfn tabindex="0" role="button" data-t="$1">$1</dfn>') }), h('p', {}, h('b', {}, k[3])));
              if (i === n) { if (i === 3) driver(sag); else if (k[4]) sag.append(h('div', { cls: 'sira' }, h('button', { cls: 'ana', onclick: function () { api.soyle(''); ileri(); } }, k[4]))); } }
            el.append(h('div', { cls: 'katman ' + (i === n ? 'simdi' : i < n ? 'gecti' : '') }, h('div', {}, h('b', {}, k[0]), h('small', {}, k[1])), sag));
          });
          Tahta.goster(K[n][5], K[n][6]);
          if (n === 5) { el.append(h('div', { html: dalga(Bit.uart(75), CERCEVE) })); api.bitti('Hiçbir yerde "soyuttan somuta" bir sıçrama olmadı. CPU\'nun çalıştırdığı bir komut, bir çipin register\'ındaki transistörleri değiştirdi, onlar da teli sürdü. SSD, GPU ve ağ kartı da aynı kalıpla çalışır.'); }
        }
        ciz();
      } },
    { tur: 'boz', ad: 'Hatta parazit ver', metin: '<p>Yakındaki bir motor ya da başka bir kablo teldeki gerilimi oynatabilir. Paraziti artırıp aynı byte\'ı yeniden gönder.</p>',
      not: '<p>Tek parity biti yalnızca tek sayıda bozulan biti yakalar ve hangisinin bozulduğunu söyleyemez. Ethernet ve diskler daha güçlü denetimler (CRC) kullanır, ECC kodları ise bazı hataları düzeltebilir.</p>',
      kur: function (el, api) {
        var asil = Bit.bitler(75), r = h('input', { type: 'range', min: 0, max: 3, step: 0.1, value: 0.3, 'aria-label': 'Parazit gücü' }), et = h('span', { cls: 'mono' }), s1 = h('div', { cls: 'kaydir' }), k = h('div', { cls: 'bitler' }), s2 = h('p');
        r.oninput = function () { et.textContent = '±' + volt(+r.value); }; r.oninput();
        el.append(h('div', { cls: 'sira' }, r, et, h('button', { cls: 'ana', onclick: gonder }, 'Byte\'ı gönder')), s1, h('h3', {}, 'Parity ile hatayı yakala'),
          h('p', {}, 'Gönderen, toplam 1 sayısı çift olsun diye bir parity biti ekler. Gelen bitlere tıklayıp hattaki hatayı sen yap.'), k, s2);
        var t = Hedefler(el, api, ['Paraziti düşük tutup byte\'ı sağlam ulaştır', 'Paraziti artırıp en az bir biti boz', 'Bir bit boz: parity yakalasın', 'İki bit boz: parity\'yi atlat'], 'Hata denetimi "hata yok" kanıtı değildir, yalnızca belirli hataları yakalar.');
        function gonder() {
          var bozuk = 0, a = '<tr><th>Gönderilen</th>', b = '<tr><th>Telde ölçülen</th>', c = '<tr><th>Alıcı</th>';
          asil.forEach(function (x) { var v = x * 3.3 + (Math.random() * 2 - 1) * r.value, o = Bit.oku(v); if (o !== x) bozuk++;
            a += '<td class="mono">' + x + '</td>'; b += '<td class="mono">' + v.toFixed(1).replace('.', ',') + '</td>'; c += '<td class="mono"' + (o !== x ? ' style="background:#f8dfda"' : '') + '>' + (o === null ? '?' : o) + '</td>'; });
          s1.innerHTML = '<table>' + a + '</tr>' + b + '</tr>' + c + '</tr></table>';
          if (bozuk) t(1, bozuk + ' bit yanlış ya da belirsiz okundu.'); else { api.soyle('Byte sağlam ulaştı: gerilim oynadı ama eşikleri geçmedi.', 'iyi'); t(0); }
        }
        var gelen = asil.concat(Bit.parity(asil)), ilk = gelen.slice();
        function ciz() {
          k.textContent = ''; gelen.forEach(function (x, i) { k.append(h('button', { cls: x !== ilk[i] ? 'bir' : '', onclick: function () { gelen[i] ^= 1; ciz(); k.children[i].focus(); var f = fark(); if (f === 1) t(2, 'Toplam 1 sayısı tek oldu, alıcı hatayı fark etti.'); if (f === 2) t(3, 'İki hata birbirini gizledi, alıcı veriyi doğru sandı.'); } }, String(x), h('small', {}, i === 8 ? 'parity' : 'bit ' + (7 - i)))); });
          var bir = gelen.reduce(function (a, x) { return a + x; }, 0); s2.textContent = 'Toplam ' + bir + ' tane 1 var: ' + (bir % 2 ? 'tek, alıcı "hata var" der.' : 'çift, alıcı "sorun yok" der.') + ' Gerçekte bozulan bit: ' + fark() + '.';
        }
        function fark() { return gelen.filter(function (x, i) { return x !== ilk[i]; }).length; }
        ciz(); Tahta.goster(['port'], ['port-cpu']);
      } },
    { tur: 'çöz', ad: 'Teli dinle, harfi bul', metin: '<p>Osiloskopta bir UART hattı görüyorsun. Hangi büyük harf gönderildi? Üç harf çözmen gerekiyor.</p><p>Hatırlatma: ASCII\'de A = 65 ve harfler sırayla artar (B = 66, C = 67...).</p>',
      kur: function (el, api) {
        var n = 0, harf, c = h('div'), g = h('input', { type: 'text', maxLength: 1, size: 3, 'aria-label': 'Bulduğun harf' });
        function yeni() { var e = harf; do { harf = 65 + Math.floor(Math.random() * 26); } while (harf === e || harf === 75); c.innerHTML = dalga(Bit.uart(harf), CERCEVE); g.value = ''; }
        function bak() {
          var v = g.value.replace('ı', 'I').replace('i', 'I').replace('İ', 'I').toUpperCase().charCodeAt(0); if (n >= 3 || isNaN(v)) return;
          if (v !== harf) { var ters = Bit.sayi(Bit.bitler(harf).reverse()); return api.soyle(v === ters ? 'Bitleri ters sırada okumuşsun: ilk gelen veri biti bit 0\'dır.' : 'Değil. Start ve stop\'u ayır. Kalan 8 biti sağdan sola yaz: ilk gelen en sağa. Sonra ağırlıkları topla (1, 2, 4, 8...).', 'kotu'); }
          n++; var m = Bit.bitler(harf).join('') + ' = ' + harf + ' = ' + String.fromCharCode(harf) + '.';
          if (n === 3) api.bitti(m + ' Ham gerilimden harfe kendin ulaştın. Seri portun diğer ucundaki çip de aynı işi yapar.'); else { api.soyle('Doğru: ' + m + ' (' + n + '/3)', 'iyi'); yeni(); }
        }
        g.onkeydown = function (e) { if (e.key === 'Enter') bak(); };
        el.append(c, h('div', { cls: 'sira' }, g, h('button', { cls: 'ana', onclick: bak }, 'Kontrol et'))); yeni(); Tahta.goster(['port'], ['port-cpu']);
      } }
  ], kartlar: [
    ['Bit fiziksel olarak nedir?', 'Ayırt edilebilen iki fiziksel durumdan biri. Telde düşük ya da yüksek gerilim, RAM\'de yük olması ya da olmaması gibi.'],
    ['0 ile 1\'in gerilim aralıkları arasında neden boşluk bırakılır?', 'Parazit gerilimi biraz oynatsa da değer değişmesin diye. Bu payın adı noise margin\'dir.'],
    ['01001011 bir harf mi, sayı mı?', 'Tek başına ikisi de değil. Okuyan program 75 sayısı, K harfi ya da bir gri tonu olarak yorumlayabilir.'],
    ['Bir program aygıta veriyi nasıl ulaştırır?', 'System call ile kernel\'e geçer, kernel isteği driver\'a verir, driver aygıtın register\'ına yazar. Aygıt da bunu gerilime çevirir.'],
    ['Driver, veri register\'ına yazmadan önce neden durum register\'ına bakar?', 'Aygıt CPU\'dan çok daha yavaştır. Hazır olmadan yazarsa önceki veri kaybolabilir.'],
    ['Tek parity biti iki bozuk biti neden yakalayamaz?', 'İki değişiklik toplam 1 sayısının tek ya da çift oluşunu değiştirmez.']
  ] });
})();
