(function () {
  var hx = function (n) { return '0x' + Bit.hex(n); };
  // CPU'nun kodunu ve register'larını çizer
  function gorunum(el, c, eski, bellek) {
    var kod = h('div', { cls: 'kod' });
    c.liste().forEach(function (k) { kod.append(h('div', { cls: k.adres === c.rip && !c.durdu ? 'simdi' : '' }, h('span', {}, Bit.hex(k.adres)), h('span', {}, k.bayt.map(function (b) { return Bit.hex(b); }).join(' ')), h('span', {}, k.metin))); });
    var r = h('div', { cls: 'reg' });
    function yaz(ad, v, d) { r.append(h('span', { cls: d ? 'degisti' : '' }, ad), h('span', { cls: d ? 'degisti' : '' }, String(v))); }
    yaz('RIP', hx(c.rip), eski && eski.rip !== c.rip);
    [0, 1, 2, 3].forEach(function (i) { yaz(CpuAd[i].toUpperCase(), c.r[i], eski && eski.r[i] !== c.r[i]); });
    yaz('ZF', c.f.ZF, eski && eski.f.ZF !== c.f.ZF);
    if (bellek) yaz('RAM [0x80]', c.oku32(0x80), eski && eski.oku32(0x80) !== c.oku32(0x80));
    el.textContent = '';
    el.append(h('div', { cls: 'iki' }, h('div', {}, h('h3', {}, 'RAM\'deki program'), kod), h('div', {}, h('h3', {}, 'CPU\'nun içi'), r)));
  }
  var HATA = {
    UD: 'CPU bu byte\'ı komut olarak tanımadı ve "invalid opcode" hatası (#UD) üretti. Windows\'ta bir program bunu yapar ve hatayı kendisi ele almazsa kapatılır.',
    bilinmiyor: 'Bu byte gerçek bir CPU\'da geçerli olabilir, ama oyundaki küçük CPU onu tanımıyor. Başka bir değişiklik dene.',
    kodBitti: 'Program hlt olmadan bitti. Gerçek CPU burada durmaz, sonraki byte\'ları da komut sanıp okumaya devam eder.',
    erisim: 'Program oyundaki 256 byte\'lık belleğin dışına yazmaya çalıştı.'
  };
  var B32 = 'Gerçek register\'lar 64 bittir (RAX, RCX...). EAX, RAX\'in alt 32 bitidir. Program küçük kalsın diye 32 bitlik adlarını kullanıyoruz.';
  var BC = [0xB8, 5, 0, 0, 0, 0xB9, 3, 0, 0, 0, 0x01, 0xC8, 0xF4, 0];

  Oyun.ekle({ id: 'cpu', ad: 'CPU', adimlar: [
    { tur: 'gör', ad: 'Getir, çöz, uygula', metin: '<p>CPU programın ne işe yaradığını bilmez. Durmadan aynı üç şeyi yapar: sıradaki [[instruction]]\'ı RAM\'den <b>getirir</b> (fetch), ne olduğunu <b>çözer</b> (decode), <b>uygular</b> (execute). Sıradaki komutun adresini [[RIP]] adlı [[register]] tutar.</p><p>Ortadaki [[hex]] byte\'lar programın gerçek x86-64 makine kodudur. Sağdaki yazı onların insan için okunur halidir.</p>',
      not: '<p>Modern CPU\'lar bir komutu bitirmeden sonrakilere başlar, birkaçını aynı anda ve farklı sırada çalıştırır. Ama sonuç, sanki sırayla çalışmışlar gibi görünür. Komutlar da her seferinde RAM\'den değil, çoğunlukla cache\'ten gelir.</p><p>' + B32 + '</p><p>hlt yetkili bir komuttur, normal bir Windows programı onu kullanamaz. Oyunda bu makinede program tek başına çalışıyor.</p>',
      kur: function (el, api) {
        var c = new Cpu(derle([{ op: 'mov', a: 0, b: 5 }, { op: 'mov', a: 1, b: 3 }, { op: 'add', a: 0, b: 1 }, { op: 'yaz', a: 0 }, { op: 'hlt' }])), faz = 0, k, g = h('div'), o = h('p', { cls: 'mesaj' }, 'CPU hazır. RIP = 0x00.');
        var b = h('button', { cls: 'ana', onclick: function () {
          var e = c.kopya();
          if (faz === 0) { k = c.coz(c.rip); o.textContent = 'Getir: RIP ' + hx(c.rip) + ' gösteriyor. CPU oradaki byte\'ları okudu: ' + k.bayt.map(function (x) { return Bit.hex(x); }).join(' '); Tahta.goster(['cpu', 'ram'], ['ram-cpu']); b.textContent = 'Çöz'; }
          else if (faz === 1) { o.textContent = 'Çöz: ' + Bit.hex(k.bayt[0]) + ' ile başlayan bu ' + k.uz + ' byte\'lık komut "' + k.metin + '" demek.'; Tahta.goster(['cpu']); b.textContent = 'Uygula'; }
          else { c.ilerle(); gorunum(g, c, e, true); var ram = k.bayt[0] === 0x89; Tahta.goster(ram ? ['cpu', 'ram'] : ['cpu'], ram ? ['<ram-cpu'] : []);
            o.textContent = c.durdu ? 'Uygula: CPU durdu.' : 'Uygula: ' + k.metin + ' bitti. RIP ' + k.uz + ' ilerledi, artık ' + hx(c.rip) + '.'; b.textContent = 'Getir';
            if (c.durdu) { b.disabled = true; api.bitti('5 + 3 = 8 RAM\'e yazıldı. Bütün oyunlar, tarayıcılar ve Windows\'un kendisi bu döngünün saniyede milyarlarca kez dönmesidir.'); } }
          faz = (faz + 1) % 3;
        } }, 'Getir');
        gorunum(g, c, null, true); el.append(h('div', { cls: 'sira' }, b), o, g);
      } },
    { tur: 'yap', ad: 'CPU sensin', metin: '<p>Sarı satırdaki komutu sen uygula. İki şeyi yaz: değişen register\'ın yeni değeri ve RIP\'in yeni değeri. RIP, komutun <b>byte sayısı kadar</b> ilerler.</p><p><span class="mono">mov eax, 7</span>: EAX\'e 7 koy. <span class="mono">add a, b</span>: a = a + b. <span class="mono">sub a, b</span>: a = a − b.</p>', not: '<p>' + B32 + '</p>',
      kur: function (el, api) {
        var c = new Cpu(derle([{ op: 'mov', a: 0, b: 7 }, { op: 'mov', a: 1, b: 2 }, { op: 'sub', a: 0, b: 1 }, { op: 'add', a: 1, b: 0 }, { op: 'hlt' }])), g = h('div'), et = h('span'), d = h('input', { type: 'text', size: 5, inputMode: 'numeric' }), r = h('input', { type: 'text', size: 5 }), form = h('form', { cls: 'sira' });
        form.append(h('label', {}, et, ' ', d), h('label', {}, 'Yeni RIP (hex) ', r), h('button', { cls: 'ana' }, 'Uygula'));
        function sor(e) { gorunum(g, c, e); var k = c.coz(c.rip); if (k.metin === 'hlt') { form.remove(); api.bitti('Dört komutu CPU gibi çalıştırdın. Hiçbirinde "programın amacını" bilmen gerekmedi, CPU da bilmez.'); return; } et.textContent = 'Yeni ' + CpuAd[k.hedef].toUpperCase(); d.value = r.value = ''; if (e) d.focus(); }
        form.onsubmit = function (ev) { ev.preventDefault(); var e = c.kopya(), y = c.kopya(), k = y.ilerle(), a = parseInt(d.value, 10), b = parseInt(r.value.replace(/^0x/i, ''), 16);
          if (a !== y.r[k.hedef]) return api.soyle(CpuAd[k.hedef].toUpperCase() + ' doğru değil. Komut "' + k.metin + '": hedef, virgülden önce yazandır.', 'kotu');
          if (b !== y.rip) return api.soyle('RIP doğru değil. ' + hx(k.adres) + ' + ' + k.uz + ' byte hesapla. Hex\'te 9\'dan sonra A gelir.', 'kotu');
          c = y; api.soyle('Doğru.', 'iyi'); sor(e); };
        el.append(form, g); sor(); Tahta.goster(['cpu', 'ram'], ['ram-cpu']);
      } },
    { tur: 'yap', ad: 'Döngü: geriye atlamak', metin: '<p>CPU\'da "döngü" diye bir şey yoktur. Yalnızca RIP\'i değiştiren atlama komutları vardır. <span class="mono">dec</span> sonucu sıfırsa ZF [[flag]]\'i 1 olur. <span class="mono">jnz</span> (jump if not zero) ise ZF 0 iken atlar, 1 iken atlamaz.</p>',
      not: '<p>Gerçek CPU atlamanın sonucunu beklemez, tahmin eder (branch prediction) ve o yoldan çalışmaya başlar. Yanlış tahmin ederse yaptığı işi atar ve zaman kaybeder.</p>',
      kur: function (el, api) {
        var c = new Cpu(derle([{ op: 'mov', a: 0, b: 0 }, { op: 'mov', a: 1, b: 3 }, { op: 'add', a: 0, b: 1 }, { op: 'dec', a: 1 }, { op: 'jnz', a: 2 }, { op: 'yaz', a: 0 }, { op: 'hlt' }])), g = h('div'), soru = h('p', { cls: 'gorev' }), k = h('div', { cls: 'sira' });
        function kos() { var e = c.kopya(); while (!c.durdu && c.mem[c.rip] !== 0x75) c.ilerle(); gorunum(g, c, e, true);
          if (c.durdu) { soru.textContent = 'Program bitti, RAM\'de ' + c.oku32(0x80) + ' var.'; k.remove(); api.bitti('3 + 2 + 1 = 6. Yazdığın for ve while döngüleri de makine kodunda bu geri atlamaya dönüşür.'); } else soru.textContent = 'CPU jnz komutuna geldi. ECX = ' + c.r[1] + ', ZF = ' + c.f.ZF + '. Ne olur?'; }
        [['0x0A adresine atlar', 1], ['Atlamaz, sonraki komuta geçer', 0]].forEach(function (s) { k.append(h('button', { onclick: function () { if (s[1] !== +(c.f.ZF === 0)) return api.soyle('ZF = ' + c.f.ZF + '. jnz yalnızca ZF 0 iken atlar.', 'kotu'); api.soyle('Doğru.', 'iyi'); c.ilerle(); kos(); } }, s[0])); });
        el.append(soru, k, g); kos(); Tahta.goster(['cpu', 'ram'], ['ram-cpu']);
      } },
    { tur: 'boz', ad: 'Makine kodunu boz', metin: '<p>Program da RAM\'de duran byte\'lardır, yani değiştirilebilir. Program 5 + 3 hesaplıyor. Byte\'ları değiştir ve çalıştır. Kalın çerçeveli kutular, komutların ilk byte\'larıdır ([[opcode]]).</p>',
      not: '<p>Windows\'ta bir programın kod sayfaları normalde yazmaya kapalıdır. Virüslerin ve hata ayıklayıcıların kodu bellekte değiştirebilmesi için önce bu izni alması gerekir.</p>',
      kur: function (el, api) {
        var kod = BC.slice(), m = h('div', { cls: 'bellek' }), g = h('div'), ip = h('details', { cls: 'not' }, h('summary', {}, 'İpucu'), h('p', {}, 'Topla 01, çıkar 29 ile başlar. EB FE "kendine atla" demektir: iki byte, hlt\'nin yerine başlayabilir. 06, 64-bit modda geçersizdir.'));
        function ciz() { m.textContent = ''; var c = new Cpu(kod), bas = c.liste().map(function (k) { return k.adres; });
          kod.forEach(function (b, i) { var x = h('input', { type: 'text', maxLength: 2, value: Bit.hex(b), 'aria-label': 'Adres ' + Bit.hex(i), onchange: function () { if (/^[0-9a-f]{1,2}$/i.test(x.value)) kod[i] = parseInt(x.value, 16); ciz(); } }); m.append(h('label', { cls: bas.indexOf(i) >= 0 && i < 13 ? 'komut' : '' }, Bit.hex(i), x)); }); gorunum(g, c); }
        el.append(m, h('div', { cls: 'sira' }, h('button', { cls: 'ana', onclick: function () {
          var c = new Cpu(kod).kos(300); gorunum(g, c, new Cpu(kod));
          if (c.durdu) { api.soyle('Program durdu. EAX = ' + c.r[0] + '.', ''); if (c.r[0] === 2) t(0, 'EAX = 2. Program artık başka bir iş yapıyor.'); }
          else if (c.hata) { api.soyle(HATA[c.hata], 'kotu'); if (c.hata === 'UD') t(2, HATA.UD); }
          else t(1, '300 komut geçti, program aynı yerde dönüyor. Bir programın "donması" bazen tam olarak budur.');
        } }, 'Çalıştır'), h('button', { onclick: function () { kod = BC.slice(); ciz(); api.soyle(''); } }, 'İlk haline döndür')));
        var t = Hedefler(el, api, ['Sonucu 2 yap', 'Programı sonsuz döngüye sok', 'CPU\'ya tanımadığı bir komut ver'], 'Kod ile veri aynı bellekte, aynı türden byte\'lardır. Birçok saldırı da bu gerçeğe dayanır: veriyi koda dönüştürmek.');
        el.append(g, ip); ciz(); Tahta.goster(['cpu', 'ram'], ['ram-cpu']);
      } },
    { tur: 'çöz', ad: 'Çarpma komutu olmadan 5 × 4', metin: '<p>Elinde yalnızca aşağıdaki komutlar var, çarpma yok. RAM\'de [0x80] adresine <b>20</b> yazan bir program kur. 20 sayısını doğrudan yazmak yasak ve bir döngü kullanman gerekiyor.</p>',
      kur: function (el, api) {
        var S = [], liste = h('div'), g = h('div'), sec = h('select', { 'aria-label': 'Komut' });
        [['mov', 'mov: register\'a sayı koy'], ['add', 'add: topla'], ['sub', 'sub: çıkar'], ['dec', 'dec: 1 azalt'], ['jnz', 'jnz: sıfır değilse atla'], ['yaz', 'mov [0x80]: RAM\'e yaz'], ['hlt', 'hlt: dur']].forEach(function (x) { sec.append(h('option', { value: x[0] }, x[1])); });
        function kutu(s, a, reg) { var e = h('select', { 'aria-label': reg ? 'Register' : 'Hedef satır', onchange: function () { s[a] = +e.value; } }); (reg ? ['EAX', 'ECX', 'EDX'] : S.map(function (_, i) { return 'satır ' + (i + 1); })).forEach(function (t, i) { e.append(h('option', { value: i }, t)); }); e.value = s[a]; return e; }
        function ciz() { liste.textContent = ''; S.forEach(function (s, i) {
          var r = h('div', { cls: 'satir' }, (i + 1) + '. ' + (s.op === 'yaz' ? 'mov [0x80],' : s.op));
          if (s.op !== 'hlt') r.append(kutu(s, 'a', s.op !== 'jnz'));
          if (s.op === 'mov') { var v = h('input', { type: 'text', size: 4, value: s.b, 'aria-label': 'Sayı', onchange: function () { s.b = Math.min(999, Math.max(0, parseInt(v.value, 10) || 0)); v.value = s.b; } }); r.append(v); }
          if (s.op === 'add' || s.op === 'sub') r.append(kutu(s, 'b', true));
          r.append(h('button', { cls: 'yazi', onclick: function () { S.splice(i, 1); S.forEach(function (x) { if (x.op === 'jnz') { if (x.a > i) x.a--; x.a = Math.max(0, Math.min(x.a, S.length - 1)); } }); ciz(); } }, 'Sil')); liste.append(r); }); }
        el.append(h('div', { cls: 'sira' }, sec, h('button', { onclick: function () { if (S.length < 14) S.push({ op: sec.value, a: 0, b: 0 }); ciz(); } }, 'Komutu ekle')), liste, h('div', { cls: 'sira' }, h('button', { cls: 'ana', onclick: function () {
          if (!S.length) return api.soyle('Önce komut ekle.', 'kotu');
          var kod = derle(S), c = new Cpu(kod).kos(2000); gorunum(g, c, new Cpu(kod), true); var v = c.oku32(0x80);
          if (c.hata) return api.soyle(HATA[c.hata], 'kotu');
          if (!c.durdu) return api.soyle('2000 komut geçti, hâlâ bitmedi. jnz\'den hemen önceki komut sayacını azaltıyor mu? Atladığın satır sayacı yeniden başlatıyor olabilir.', 'kotu');
          if (v !== 20) return api.soyle('[0x80] = ' + v + '. Bir register toplamı, biri 5\'i, biri kaç tur kaldığını tutabilir.', 'kotu');
          if (S.some(function (s) { return s.op === 'mov' && s.b === 20; })) return api.soyle('20\'yi doğrudan yazmışsın. Onu CPU hesaplasın.', 'kotu');
          if (!c.atlama) return api.soyle('Sonuç doğru ama döngü yok. jnz ile geri atlayarak dene.', 'kotu');
          api.bitti('RAM\'de 20 var ve ' + c.adim + ' komut çalıştı. Kendi algoritmanı gerçek makine koduyla yazdın.');
        } }, 'Çalıştır')), g); Tahta.goster(['cpu', 'ram'], ['<ram-cpu']);
      } }
  ], kartlar: [
    ['CPU\'nun durmadan tekrarladığı üç adım nedir?', 'Fetch (komutu getir), decode (çöz), execute (uygula).'],
    ['RIP ne tutar ve normalde ne kadar ilerler?', 'Sıradaki komutun adresini tutar. Çalışan komutun byte sayısı kadar ilerler. Atlama komutları onu başka bir adrese götürür.'],
    ['CPU register\'ı ile RAM arasındaki fark nedir?', 'Register CPU\'nun içindedir, sayıca çok az ve çok hızlıdır. RAM ayrı çiplerdedir, çok daha büyük ama daha yavaştır.'],
    ['CPU register\'ı ile Windows Registry aynı şey mi?', 'Hayır. Register CPU\'nun içindeki saklama yeridir. Registry ise Windows\'un ayar veritabanıdır.'],
    ['Makine kodunda döngü nasıl oluşur?', 'Koşullu bir atlama komutu, koşul sağlandıkça RIP\'i geriye götürür.'],
    ['Bir byte\'ın kod mu veri mi olduğunu ne belirler?', 'Kullanımı. RIP oraya gelirse CPU onu komut olarak çözer. Bellek korumaları bu yüzden bazı sayfaların çalıştırılmasını yasaklar.']
  ] });
})();
