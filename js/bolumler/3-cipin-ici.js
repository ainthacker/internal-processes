(function () {
  var T = THREE, Y = -60; // çipin içi, odanın çok altında ayrı bir sahnedir
  var hx = function (n) { return '0x' + Bit.hex(n); };
  var PROGRAM = [{ op: 'mov', a: 0, b: 10 }, { op: 'mov', a: 1, b: 3 }, { op: 'add', a: 0, b: 1 }, { op: 'dec', a: 1 }, { op: 'jnz', a: 2 }, { op: 'hlt' }];

  function sahneKur(kod) {
    var g = new T.Group(), S = { g: g, kup: [] }; g.position.y = Y;
    var zemin = Model.doku(1024, 1024, function (c, w, H) { c.fillStyle = '#080b12'; c.fillRect(0, 0, w, H); var t = 5; function r() { t = t * 16807 % 2147483647; return t / 2147483647; } for (var i = 0; i < 420; i++) { var x = Math.floor(r() * 64) * 16, y = Math.floor(r() * 64) * 16, a = 32 + r() * 230; c.strokeStyle = ['rgba(70,120,210,.5)', 'rgba(210,140,70,.4)', 'rgba(80,190,170,.3)'][i % 3]; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); if (i % 2) { c.lineTo(x + a, y); c.lineTo(x + a, y + 48); } else { c.lineTo(x, y + a); c.lineTo(x + 48, y + a); } c.stroke(); } for (i = 0; i < 60; i++) { c.fillStyle = 'rgba(90,130,190,.10)'; c.fillRect(Math.floor(r() * 16) * 64 + 4, Math.floor(r() * 16) * 64 + 4, 56, 56); } });
    zemin.wrapS = zemin.wrapT = T.RepeatWrapping; zemin.repeat.set(3, 3); Model.orgu(new T.BoxGeometry(44, .2, 44), new T.MeshStandardMaterial({ map: zemin, emissiveMap: zemin, emissive: 0xffffff, emissiveIntensity: .55, roughness: .3, metalness: .6 }), 0, -.1, 0, g);
    g.add(new T.HemisphereLight(0x9db8ff, 0x20130a, .7)); var l = new T.DirectionalLight(0xfff0dd, 1.6); l.position.set(4, 9, 6); g.add(l);
    // Üzerinde canlı yazı olan makine
    function makine(ad, x, z, w, y, renk, ekle) {
      var m = new T.Group(); m.position.set(x, 0, z); Model.yuvarlak(w, y, 1, .08, Model.mat(0x46546a, .45, .35), 0, y / 2, 0, m); Model.kutu(w + .3, .08, 1.3, Model.mat(0x0f131a, .4, .6), 0, .04, 0, m); Model.kutu(w * .92, .035, .02, new T.MeshBasicMaterial({ color: renk }), 0, y - .1, .505, m);
      var tw = 512, th = Math.round(512 * (y - .35) / (w - .2)), c = document.createElement('canvas'); c.width = tw; c.height = th; var x2 = c.getContext('2d'), d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; var e = new T.Mesh(new T.PlaneGeometry(w - .2, y - .35), new T.MeshBasicMaterial({ map: d })); e.position.set(0, y / 2 - .08, .515); m.add(e);
      m.yaz = function (deger, alt, vurgu) { x2.fillStyle = '#05070b'; x2.fillRect(0, 0, tw, th); x2.textAlign = 'center'; x2.fillStyle = '#a9b6c6'; x2.font = '600 ' + Math.min(54, th * .2) + 'px "Avenir Next","Segoe UI",sans-serif'; x2.fillText(ad, tw / 2, th * .24, tw * .94); x2.fillStyle = vurgu ? '#ffb45e' : '#fff'; x2.font = '700 ' + Math.min(120, th * .38) + 'px Menlo,Consolas,monospace'; x2.fillText(deger, tw / 2, th * .64, tw * .92); x2.fillStyle = '#a9b6c6'; x2.font = Math.min(42, th * .15) + 'px "Avenir Next","Segoe UI",sans-serif'; x2.fillText(alt || '', tw / 2, th * .9, tw * .94); d.needsUpdate = true; };
      m.yaz('', ekle); g.add(m); return m;
    }
    S.rip = makine('RIP', -4.1, -.9, 1.9, 1.7, 0xffb45e); S.coz = makine('DECODER', -1.45, -1.1, 2.9, 1.9, 0x5fa8ff); S.alu = makine('ALU', 1.55, -1.1, 2.5, 1.9, 0xff7f6b); S.eax = makine('EAX', 4.15, -.9, 1.9, 1.7, 0x6fdc9a); S.ecx = makine('ECX', 4.7, -2.7, 1.9, 1.6, 0x6fdc9a); S.zf = makine('ZF', 2.7, -2.7, 1.5, 1.6, 0xc58bff); [S.ecx, S.zf].forEach(function (m) { m.position.y = 2.15; Model.kutu(.5, 2.15, .5, Model.mat(0x232b38, .4, .7), 0, -1.07, 0, m); });
    S.raf = new T.Group(); S.raf.position.set(-1.45, 1.75, -2.7); S.raf.scale.setScalar(1.2); g.add(S.raf); Model.kutu(4.9, .1, .8, Model.mat(0x232b38, .4, .7), 0, .3, 0, S.raf); Model.kutu(4.9, .1, .8, Model.mat(0x232b38, .4, .7), 0, 1.25, 0, S.raf); [-2.4, 2.4].forEach(function (x) { Model.kutu(.1, 2, .8, Model.mat(0x232b38, .4, .7), x, 1, 0, S.raf); });
    kod.forEach(function (v, i) { S.kup.push(kup(v, i)); });
    function kup(v, i) { var d = Model.doku(128, 128, function (c) { c.fillStyle = '#f1e6d2'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#1b140b'; c.textAlign = 'center'; c.font = '700 60px Menlo,Consolas,monospace'; c.fillText(Bit.hex(v), 64, 74); c.font = '24px Menlo,Consolas,monospace'; c.fillStyle = '#7b6749'; c.fillText(Bit.hex(i), 64, 112); }), m = new T.MeshStandardMaterial({ map: d, roughness: .5 }), k = Model.orgu(new T.BoxGeometry(.42, .42, .42), m, -2.05 + (i % 9) * .51, i < 9 ? 1.52 : .57, .05, S.raf); k.userData.ev = k.position.clone(); return k; }
    S.degistir = function (i, v) { S.raf.remove(S.kup[i]); S.kup[i] = kup(v, i); };
    return S;
  }

  Oyun.ekle({ ad: 'Çipin İçi', ozet: 'CPU\'nun içine gir ve bir programın her instruction\'ını kendin çalıştır.',
    ogren: ['CPU\'nun sürekli aynı üç işi yaptığını: fetch (getir), decode (çöz), execute (uygula)', 'Register, RIP, ALU ve flag\'in ne olduğunu', 'Bir loop\'un (döngü) aslında RIP\'i geriye almak olduğunu', 'Tek bir byte değişince programın başka bir iş yaptığını'],
    kartlar: [['CPU\'nun durmadan tekrarladığı üç iş nedir?', 'Fetch (instruction\'ı memory\'den getir), decode (ne olduğunu çöz), execute (uygula).'], ['RIP ne işe yarar?', 'Sıradaki instruction\'ın address\'ini tutan register\'dır. Her instruction\'da o instruction\'ın byte sayısı kadar ilerler, jump instruction\'ları onu değiştirir.'], ['Register nedir?', 'CPU\'nun içindeki çok az sayıda ve çok hızlı saklama yeri. CPU\'nun o anda işlediği sayılar orada durur. Windows Registry ile ilgisi yoktur.'], ['ALU nedir?', 'CPU\'nun toplama, çıkarma ve logic (mantık) işlemlerini yapan bölümü.'], ['ZF flag\'i ne söyler?', 'Son hesabın sonucu sıfırsa 1, değilse 0 olur. jnz gibi jump instruction\'ları ona bakar.'], ['Machine code\'da loop nasıl oluşur?', 'Conditional bir jump instruction, koşul sağlandıkça RIP\'i geriye alır.']],
    oyna: async function (b) {
      var D = Dunya; D.kur(true); D.kasa.userData.cam.visible = false; D.guc(true); Ekran.goster('masaustu'); D.parcalar.sogutucu.visible = false;
      M.kamera(b.V(1.8, 4.2, 7), b.V(1.4, 2.8, 0), 10); await b.perde(false);
      await b.soyle('Cooler\'ı kaldırdık. Şu metal kapağın altında tırnağın kadar bir silicon var. Şimdi içine giriyoruz.', { dugme: 'Küçül', gercek: 'çalışan bir bilgisayarda cooler asla çıkarılmaz.' });
      var c0 = D.yer('cpu'); await b.kamera([c0.x + .02, c0.y + .02, c0.z + .5], [c0.x, c0.y, c0.z], 2200); await b.perde(true);
      var kod = derle(PROGRAM), cpu = new Cpu(kod), S = sahneKur(kod); M.sahne().add(S.g); D.odaG.visible = false; M.ses.fan(false);
      var N = { rip: S.rip, coz: S.coz, alu: S.alu, eax: S.eax, ecx: S.ecx, zf: S.zf, raf: S.raf }, AD = { rip: 'RIP', coz: 'Decoder (çözücü)', alu: 'ALU (hesap birimi)', eax: 'EAX register\'ı', ecx: 'ECX register\'ı', zf: 'ZF (Zero Flag)', raf: 'Programın byte\'ları' };
      function yaz(v) { S.rip.yaz(hx(cpu.rip), 'sıradaki address', v === 'rip'); S.eax.yaz(String(cpu.r[0]), 'register', v === 'eax'); S.ecx.yaz(String(cpu.r[1]), 'register', v === 'ecx'); S.zf.yaz(String(cpu.f.ZF), '', v === 'zf'); }
      function nok(n, y) { var p = n.getWorldPosition(new T.Vector3()); p.y += y == null ? 1.6 : y; p.z += .6; return p; } function hat(a, c, r, n) { var p = nok(a), q = nok(c), o = p.clone().lerp(q, .5); o.y += .9; return b.paket([p, o, q], r, n || 4, 800); }
      S.coz.yaz('–', 'instruction bekliyor'); S.alu.yaz('–', 'hesap birimi'); yaz();
      function genel(ms) { var ka = M.kam(), u = Math.max(10.5, 1.4 + 5.7 / (Math.tan(ka.fov * Math.PI / 360) * ka.aspect)); return b.kamera([0, Y + 1.15 + u * .36, u * .93 - .6], [0, Y + 1.15, -.6], ms); }
      document.getElementById('panel').className = 'alta'; Oyun.cikis = function () { M.sahne().remove(S.g); document.getElementById('panel').className = ''; };
      M.bakis.maxR = 30; M.kamera(b.V(0, Y + 14, 15), b.V(0, Y, 0), 10); await b.perde(false); await genel(2600);
      await b.soyle('CPU\'nun içindesin. Arkadaki rafta bir programın byte\'ları duruyor. Bunlar gerçek x86-64 machine code (makine kodu). CPU bu programın ne işe yaradığını <b>bilmez</b>. Yalnızca sıradaki instruction\'ı (makine komutu) yapar.', { gercek: 'bu makinelerin yerleşimi bir benzetmedir. Gerçek çipte her biri çok sayıda transistor\'den oluşan circuit\'lerdir. Modern CPU\'lar ayrıca birçok instruction\'ı aynı anda işler, ama sonuç sırayla yapılmış gibi görünür.' });

      async function komut(o) { // tek komutu oyuncuyla birlikte çalıştırır
        var k = cpu.coz(cpu.rip), once = cpu.kopya(), kupler = S.kup.slice(k.adres, k.adres + k.uz), i;
        if (o.elle) await b.tikla('FETCH: sıradaki instruction\'ın address\'ini tutan makineye tıkla.', N, 'rip', { genel: 'Sıradaki instruction\'ın address\'ini bu makine tutmaz. RIP\'i ara.' }, AD); else b.gorev(o.baslik || 'CPU çalışıyor...', k.metin);
        await b.koru(Promise.all(kupler.map(function (x, j) { var p = x.position.clone(), q = S.coz.position.clone().sub(S.raf.position); q.y += 2.2; q.z += .45; q.divideScalar(1.2); q.x += (j - (k.uz - 1) / 2) * .46; M.ses.veri(); return M.tween(o.elle ? 900 : 420, function (u) { x.position.lerpVectors(p, q, u); x.position.y += Math.sin(u * Math.PI) * .8; }); })));
        if (o.ilk) await b.soyle('RIP ' + hx(k.adres) + ' diyordu. O address\'teki ' + k.uz + ' byte geldi. Buna <b>fetch</b> (getirme) denir.');
        if (o.elle) await b.tikla('DECODE: bu byte\'ların ne demek olduğunu bulacak makineye tıkla.', N, 'coz', { genel: 'Bu makine byte\'ları yorumlamaz. Byte\'ların üzerinde beklediği makineye bak.' }, AD);
        M.ses.veri(); S.coz.yaz(k.metin, k.bayt.map(function (x) { return Bit.hex(x); }).join(' '), true); await b.bekle(o.elle ? 500 : 250);
        if (o.ilk) await b.soyle('<span class="mono">' + Bit.hex(k.bayt[0]) + '</span> byte\'ı "sonraki sayıyı EAX\'e koy" demek. Ardından gelen 0A da hex (onaltılık) yazımla 10. Yani instruction: <span class="mono">' + k.metin + '</span>. Buna <b>decode</b> (çözme) denir.');
        await o.uygula(k, function () { cpu.ilerle(); return once; });
        if (cpu.adim === once.adim) cpu.ilerle();
        yaz(cpu.rip !== k.adres ? 'rip' : ''); M.ses.tik();
        kupler.forEach(function (x) { x.position.copy(x.userData.ev); }); await b.bekle(o.elle ? 500 : 200);
        if (o.ilk) await b.soyle('Instruction bitti. RIP, instruction\'ın uzunluğu kadar ilerledi: ' + hx(k.adres) + ' + ' + k.uz + ' = ' + hx(cpu.rip) + '. CPU şimdi aynı üç işi yeniden yapacak: <b>fetch, decode, execute.</b>');
      }
      function yanlisReg(d) { return { genel: 'Instruction\'da ' + d + ' yazıyor. Sayı oraya gitmeli.' }; }

      await komut({ elle: true, ilk: true, uygula: async function (k, bitir) { await b.tikla('EXECUTE (uygula): 10 sayısını doğru yere gönder.', N, 'eax', yanlisReg('eax'), AD); await hat(S.coz, S.eax, 0x6fdc9a, 3); bitir(); yaz('eax'); await b.soyle('EAX bir <b>register</b>: CPU\'nun içindeki çok küçük, çok hızlı saklama yeri. CPU\'nun avucu gibi düşün; o anda işlediği sayılar orada durur.', { gercek: 'EAX, 64 bitlik RAX register\'ının alt 32 bitidir. Bu register\'ın Windows Registry ile ilgisi yoktur, yalnızca adları benzer.' }); } });
      await komut({ elle: true, uygula: async function (k, bitir) { await b.tikla('EXECUTE: decode edilen instruction\'a bak, sayıyı doğru yere gönder.', N, 'ecx', yanlisReg('ecx'), AD); await hat(S.coz, S.ecx, 0x6fdc9a, 3); bitir(); yaz('ecx'); } });
      await komut({ elle: true, uygula: async function (k, bitir) {
        await b.tikla('EXECUTE: iki sayı toplanacak. Hesabı hangi makine yapar?', N, 'alu', { genel: 'Burası sayı saklar ya da yorumlar, hesap yapmaz.' }, AD); await b.koru(Promise.all([hat(S.eax, S.alu, 0xff7f6b, 3), hat(S.ecx, S.alu, 0xff7f6b, 3)])); S.alu.yaz('10 + 3', 'topla', true);
        await b.secenek('<span class="mono">add eax, ecx</span> sonucu nereye yazar? Kural: destination (hedef), virgülden önce yazandır.', [['ECX = 13, EAX değişmez', false, 'Virgülden önce eax yazıyor.'], ['EAX = 13, ECX değişmez', true], ['İkisi de 13 olur', false, 'add sonucu yalnızca destination\'a yazar (ayrıca flag\'leri günceller). Source aynı kalır.']], 'ALU sonucu: 13'); await hat(S.alu, S.eax, 0x6fdc9a, 3); bitir(); yaz('eax'); } });
      await komut({ elle: true, uygula: async function (k, bitir) {
        await b.soyle('<span class="mono">dec ecx</span>: ECX\'i 1 azalt. ALU bunu da yapar ve sonucun yanına küçük bir not bırakır. Bu notun adı <b>flag</b>.'); await hat(S.ecx, S.alu, 0xff7f6b, 3); S.alu.yaz('3 − 1', 'azalt', true);
        await b.secenek('ZF (Zero Flag), sonuç <b>sıfırsa 1</b> olur. Sonuç 2 çıktı. ZF kaç olmalı?', [['0', true], ['1', false, 'ZF yalnızca sonuç tam sıfır olduğunda 1 olur.'], ['2', false, 'Bir flag tek bittir: yalnızca 0 ya da 1 olabilir.']], 'Flag'); bitir(); yaz('zf'); } });
      async function atla(k, bitir) {
        var atlar = cpu.f.ZF === 0; await b.secenek('<span class="mono">jnz 0x0A</span>: "son sonuç sıfır değilse 0x0A address\'ine atla". ECX = ' + cpu.r[1] + ', ZF = ' + cpu.f.ZF + '. RIP ne olmalı?', [['0x0A: geriye, add instruction\'ına dön', atlar, 'ZF = 1, yani sonuç sıfırdı. Bu kez jump yok, sıradaki instruction\'a geçilir.'], ['0x10: sıradaki instruction\'a geç', !atlar, 'ZF = 0, yani sonuç sıfır değildi. Jump gerçekleşir.']], 'Karar anı'); await hat(S.zf, S.rip, 0xffb45e, 4); bitir(); }
      await komut({ elle: true, uygula: async function (k, bitir) { await atla(k, bitir); yaz('rip'); await b.soyle('RIP geriye gitti! İşte <b>loop</b> (döngü) budur. CPU için loop, RIP\'in geriye alınmasından ibarettir. Yazdığın her for ve while, sonunda buna dönüşür.', { tur: 'iyi' }); } });
      await b.soyle('Mantığı kaptın. Basit instruction\'ları artık CPU kendisi hızla yapacak. Kararları yine sen vereceksin.');
      while (!cpu.durdu) await komut({ uygula: async function (k, bitir) { if (k.bayt[0] === 0x75) return atla(k, bitir); if (k.bayt[0] === 1 || k.bayt[0] === 0xFF) { S.alu.yaz(k.metin.slice(0, 3) === 'add' ? cpu.r[0] + ' + ' + cpu.r[1] : cpu.r[1] + ' − 1', '', true); } await b.bekle(350); } });
      await b.soyle('<span class="mono">hlt</span>: CPU durdu. EAX = <b>' + cpu.r[0] + '</b>, yani 10 + 3 + 2 + 1. Toplam ' + cpu.adim + ' instruction çalıştırdın. Gerçek bir CPU core\'u (çekirdek) bunu saniyede milyarlarca kez yapar.', { tur: 'iyi', gercek: 'hlt bir privileged instruction\'dır (yetkili komut), yalnızca kernel kullanabilir. Normal bir program bitince kontrolü Windows\'a geri verir.' });

      // Sınav: tek byte değişimi
      b.gorev('Son sınav'); S.degistir(10, 0x29); var x = S.kup[10], dur = M.her(function (_, t) { x.position.z = .05 + Math.abs(Math.sin(t * 4)) * .4; });
      await b.kamera([-2.4, Y + 3.3, 2.6], [-2.3, Y + 2.75, -2.7], 1300); await b.soyle('Rafta tek bir byte\'ı değiştirdim: 0A address\'indeki <span class="mono">01</span>, artık <span class="mono">29</span>. <span class="mono">01 C8</span> "topla" demekti, <span class="mono">29 C8</span> ise "çıkar" demek.');
      kod = kod.slice(); kod[10] = 0x29; var son = new Cpu(kod).kos(200).r[0]; await genel(1100);
      await b.secenek('Program baştan çalışırsa EAX sonunda kaç olur? EAX 10\'dan, ECX 3\'ten başlıyor ve ECX sıfırlanana kadar dönüyor.', [['16', false, 'Bu, toplama yapan eski programın sonucuydu.'], ['7', false, 'Bu yalnızca ilk turun sonucu. Loop, ECX sıfır olana kadar sürüyor.'], [String(son), true], ['0', false, 'Sırayla çıkar: önce 3, sonra 2, sonra 1.']], 'Tek byte');
      dur(); cpu = new Cpu(kod); b.gorev('Yeni program çalışıyor...'); while (!cpu.durdu) await komut({ uygula: async function () { await b.bekle(90); } });
      await b.soyle('EAX = ' + cpu.r[0] + '. <b>Kod da veri gibi memory\'de duran byte\'lardır.</b> Bir byte değişti, program bambaşka bir iş yaptı. Malware\'in (zararlı yazılım) çalışan programlara müdahale etmesi de aynı gerçeğe dayanır.', { tur: 'iyi', gercek: 'Windows bir programın kod içeren page\'lerini (sayfa) normalde yazmaya kapatır. Değiştirmek için önce o korumanın kaldırılması gerekir.' });
      await b.soyle('Peki bu ALU, "10 + 3" işlemini nasıl yapıyor? İçinde küçük bir insan yok, yalnızca milyarlarca switch (anahtar) var. Sonraki durak: tek bir transistor.', { dugme: 'Bölümü bitir' });
    } });
})();
