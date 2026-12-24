(function () {
  var T = THREE, Y = Lab.Y, SARI = Lab.SARI, MAVI = Lab.MAVI, GRI = Lab.GRI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, levha = Lab.levha, isikli = Lab.isikli, boya = Lab.boya, kutu = Lab.kutu, tel = Lab.tel, renk = Lab.renk;
  var AMBER = '#ffcf94', BUZ = '#9fd4ff';

  // Saydam kap: içindeki ışıklı seviye yükü, çizgi yarı seviyeyi gösterir
  function kap(g, x, y, r, boy) {
    var a = new T.Group(); a.position.set(x, y, 0); g.add(a); var cam = new T.MeshStandardMaterial({ color: 0xbfe2ff, transparent: true, opacity: .16, roughness: .1, depthWrite: false });
    Model.silindir(r, boy, cam, 0, boy / 2, 0, a, 36).castShadow = false; Model.silindir(r * 1.1, .1, Model.R.gumus, 0, -.05, 0, a, 36);
    var m = isikli(SARI, .8), s = Model.silindir(r * .86, 1, m, 0, .5, 0, a, 32), c = Model.orgu(new T.TorusGeometry(r * 1.02, .018, 8, 48), new T.MeshBasicMaterial({ color: 0xffffff }), 0, boy / 2, 0, a); c.rotation.x = Math.PI / 2;
    a.ayar = function (v) { s.scale.y = Math.max(.02, v * boy); s.position.y = s.scale.y / 2; boya(m, v > .5 ? SARI : MAVI, .8); }; return a;
  }

  /* 1. sahne: tek DRAM hücresi */
  function hucreSahne(g) {
    var S = { v: 0, wl: 0, bl: 0, sizinti: false }, k = kap(g, 1.4, .5, .95, 2.4), son = -1;
    var t1 = tel(g, [[-3.1, 4.3], [-.62, 4.3]]), t2 = tel(g, [[.62, 4.3], [1.4, 4.3], [1.4, 2.95]]), t3 = tel(g, [[0, 5.55], [0, 4.75]]);
    Model.yuvarlak(1.7, .95, .16, .08, Model.mat(0x344154, .5, .3), 0, 4.3, -.2, g); var m = isikli(GRI, .3), kol = new T.Group(); kol.position.set(-.55, 4.3, 0); Model.kutu(1.1, .09, .09, m, .55, 0, 0, kol); g.add(kol);
    levha(1.9, .5, g, 0, 3.5, .1).yaz('transistor', '', '#fff'); levha(2, .5, g, -.75, 1.1, .2).yaz('capacitor', '', '#fff'); levha(1.5, .4, g, 3.3, 1.72, 0).yaz('yarı seviye', '', '#fff');
    S.BL = kutu(g, 2, .95, -4.1, 4.3); S.WL = kutu(g, 2.4, .95, 0, 5.95); S.okunan = levha(2.6, 1.2, g, 4.2, 3.2, 0);
    S.ciz = function () { S.BL.yaz('bitline = ' + S.bl, 'yazılacak bit', S.bl ? AMBER : BUZ).isik(renk(S.bl), .25); S.WL.yaz(S.wl ? 'AÇIK' : 'KAPALI', 'transistor\'ün gate\'i', S.wl ? AMBER : '#c3ccd6').isik(S.wl ? SARI : 0, .25); boya(t1, renk(S.bl), .8); boya(t3, S.wl ? SARI : GRI, S.wl ? .9 : .2); boya(m, S.wl ? renk(S.bl) : GRI, S.wl ? .9 : .25); };
    S.dur = M.her(function (dt) { kol.rotation.z += ((S.wl ? 0 : .55) - kol.rotation.z) * Math.min(1, dt * 12); if (S.wl) S.v += (S.bl - S.v) * Math.min(1, dt * 4); else if (S.sizinti) S.v = Bellek.sarj(S.v, dt, 5); k.ayar(S.v); boya(t2, S.v > .5 ? SARI : MAVI, .3 + S.v * .6); var o = Bellek.oku(S.v); if (o !== son) { son = o; S.okunan.yaz('bit = ' + o, 'şu an okunsa', o ? AMBER : BUZ); } });
    S.ciz(); return S;
  }

  /* 2. sahne: tazelenmesi gereken bir byte */
  function byteSahne(g) {
    var S = { v: [], hedef: Bit.bitler(75), oyun: false, sure: 0, elektrik: true, k: [] }, ekran = levha(6.4, 1.35, g, 0, 4.7, -.5), son = 0;
    S.hedef.forEach(function (b, i) { var k = kap(g, -4.55 + i * 1.3, .75, .46, 2.3); k.hiz = [1, 1.12, .9, 1, .94, 1, 1.05, .88][i]; k.l = levha(.8, .6, g, -4.55 + i * 1.3, .3, .6); S.k.push(k); S.v.push(b); });
    S.doldur = function () { S.v = S.hedef.slice(); S.sure = 0; }; S.bitler = function () { return S.v.map(Bellek.oku); };
    S.tazele = function () { S.v = S.bitler(); S.k.forEach(function (k) { var h = M.isilti(0xffffff, 1.6); h.position.set(0, 1.2, .5); k.add(h); M.tween(350, function (u) { h.material.opacity = (1 - u) * .3; }).then(function () { k.remove(h); }); }); };
    S.dur = M.her(function (dt, t) { if (S.oyun) { S.sure += dt; S.v = S.v.map(function (v, i) { return Bellek.sarj(v, dt * S.k[i].hiz * (S.elektrik ? 1 : 4), 5); }); } S.k.forEach(function (k, i) { k.ayar(S.v[i]); }); if (t - son < .1) return; son = t; var b = S.bitler(), n = Bit.sayi(b); b.forEach(function (x, i) { S.k[i].l.yaz(String(x), '', x ? AMBER : BUZ); }); ekran.yaz(b.join('') + (n === 75 ? ' = K' : ' = ' + n), n === 75 ? 'veri sağlam' : 'veri bozuldu', n === 75 ? '#fff' : '#ff9d92'); });
    return S;
  }

  /* 3. sahne: birbirini besleyen iki NOT kapısı */
  function sramSahne(g) {
    var S = { q: 0 }, A = kutu(g, 2.2, 1.2, 0, 4.2), B = kutu(g, 2.2, 1.2, 0, 1.8), q = levha(2.2, 1, g, 4.1, 3, 0), ters = levha(2.2, 1, g, -4.1, 3, 0), t1 = tel(g, [[1.1, 4.2], [2.7, 4.2], [2.7, 1.8], [1.1, 1.8]]), t2 = tel(g, [[-1.1, 1.8], [-2.7, 1.8], [-2.7, 4.2], [-1.1, 4.2]]);
    var top = [0, 1].map(function (i) { var s = M.isilti(0xffffff, .55); g.add(s); s.i = i; return s; }), yol = [[1.1, 4.2], [2.7, 4.2], [2.7, 1.8], [-2.7, 1.8], [-2.7, 4.2], [1.1, 4.2]];
    S.yaz = function (v) { S.q = v; var n = 1 - v; A.yaz('NOT', n + ' girer, ' + v + ' çıkar'); B.yaz('NOT', v + ' girer, ' + n + ' çıkar'); boya(t1, renk(v)); boya(t2, renk(n)); q.yaz('bit = ' + v, 'saklanan', v ? AMBER : BUZ); ters.yaz(String(n), 'tersi', n ? AMBER : BUZ); };
    S.dur = M.her(function (_, t) { top.forEach(function (s) { var u = ((t * .16 + s.i / 2) % 1) * 17.4, i = 0; for (; i < 5; i++) { var a = yol[i], c = yol[i + 1], L = Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]); if (u <= L || i === 4) { u = Math.min(1, u / L); s.position.set(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, .25); break; } u -= L; } }); });
    S.yaz(0); return S;
  }

  /* 4. sahne: satır ve sütun */
  var HARF = 'TKEOZARINULSYMBD', IKI = ['00', '01', '10', '11'];
  function izgara(g) {
    var S = { satir: [], tampon: [], acik: -1, adres: levha(5.6, 1, g, 0, 6.3, 0) };
    for (var r = 0; r < 4; r++) { var a = new T.Group(); g.add(a); a.k = []; levha(1.6, .5, g, -4.1, 5.25 - r * .85, .1).yaz('row ' + IKI[r], '', AMBER); for (var c = 0; c < 4; c++) a.k.push(kutu(a, 1.35, .72, -2.2 + c * 1.5, 5.25 - r * .85).yaz(HARF[r * 4 + c])); S.satir.push(a); }
    levha(1.9, .8, g, -4.1, 1.15, .1).yaz('ROW BUFFER', 'açık row', '#fff'); for (c = 0; c < 4; c++) { S.tampon.push(kutu(g, 1.35, .9, -2.2 + c * 1.5, 1.15, 0, 0x2c5a4c).yaz('–', '', '#7d8894')); levha(1.35, .42, g, -2.2 + c * 1.5, .42, .1).yaz('column ' + IKI[c], '', BUZ); }
    S.sor = function (n) { var b = Bit.bitler(n).slice(4).join(''); S.adres.yaz('address: ' + b.slice(0, 2) + ' ' + b.slice(2), 'row | column'); };
    S.ac = async function (r) { // satırı boşaltıp row buffer'a alır, hemen geri yazar
      if (S.acik >= 0) S.satir[S.acik].k.forEach(function (k) { k.isik(0); }); S.acik = r; S.tampon.forEach(function (k) { k.yaz('–', '', '#7d8894').isik(0); });
      var uc = S.satir[r].k.map(function (k, c) { k.yaz('·', '', '#59636f'); return kutu(g, 1.35, .72, k.position.x, k.position.y, .35, 0x8a6a3a).yaz(HARF[r * 4 + c], '', AMBER); }), y0 = uc[0].position.y;
      M.ses.veri(); await M.tween(750, function (u) { uc.forEach(function (k) { k.position.y = y0 + (1.15 - y0) * u; k.position.z = .35 + Math.sin(u * Math.PI) * .6; }); });
      uc.forEach(function (k, c) { g.remove(k); S.tampon[c].yaz(HARF[r * 4 + c], '', AMBER).isik(YESIL, .2); S.satir[r].k[c].yaz(HARF[r * 4 + c], '', AMBER).isik(SARI, .25); }); M.ses.tak(); };
    return S;
  }

  /* 5. sahne: uzaklık yarışı */
  var SEV = [['L1', -2.3, 'onlarca KB'], ['L2', -.3, '1 MB civarı'], ['L3', 1.9, 'onlarca MB'], ['RAM', 4.9, 'onlarca GB']];
  function uzaklik(g) {
    var S = { sayac: levha(6, 1.3, g, 0, 5.3, -.3), cekirdek: kutu(g, 1.7, 1.7, -4.9, 2.2, 0, 0x5a4a34).yaz('CPU', 'core') }; S.cekirdek.isik(SARI, .2);
    SEV.forEach(function (s, i) { var y = [1, 1.35, 1.8, 2.9][i]; S[s[0]] = kutu(g, 1.45 + i * .12, y, s[1], 2.2, 0, [0x3f6f5c, 0x3b5f6b, 0x3b4f74, 0x4a4470][i]).yaz(s[0], '', '#fff'); levha(1.95 + (i === 3 ? .5 : 0), .5, g, s[1], 4.1, 0).yaz(s[2], '', '#c3ccd6'); }); return S;
  }

  /* 6. sahne: 4 x 4 tablo ve iki raflı cache */
  var SAYI = [7, 3, 9, 1, 4, 8, 2, 6, 5, 1, 7, 3, 2, 9, 4, 8];
  function cacheSahne(g) {
    var S = { ram: [], raf: [], ust: levha(6.5, 1.15, g, 0, 5.55, 0) }, i, c;
    levha(4.6, .5, g, -3.35, 4.55, .1).yaz('CACHE (4 cycle)', '', '#9df0bf'); levha(4.8, .5, g, 3.2, 4.55, .1).yaz('RAM (200 cycle)', '', '#c9bfff');
    for (i = 0; i < 16; i++) S.ram.push(kutu(g, 1, .76, 1.55 + (i & 3) * 1.1, 3.8 - (i >> 2) * .88, 0, 0x4a4470)); for (i = 0; i < 4; i++) levha(.55, .5, g, .72, 3.8 - i * .88, .1).yaz('ABCD'[i], '', '#c9bfff');
    for (i = 0; i < 2; i++) { var r = { k: [], ad: levha(.55, .5, g, -5.83, 3.35 - i * 1.3, .1) }; for (c = 0; c < 4; c++) r.k.push(kutu(g, 1, .85, -5 + c * 1.1, 3.35 - i * 1.3, 0, 0x2c5a4c)); S.raf.push(r); }
    S.yazCache = function () { S.c.raf.forEach(function (l, i) { S.raf[i].ad.yaz(l === null ? '–' : 'ABCD'[l], '', '#9df0bf'); S.raf[i].k.forEach(function (k, c) { k.yaz(l === null ? '' : SAYI[l * 4 + c], '', '#fff').isik(0); }); }); };
    S.durum = function () { S.ust.yaz(S.c.toplam + ' cycle', S.n + '/16 okundu, ' + S.c.hit + ' hit, ' + S.c.miss + ' miss'); };
    S.sifirla = function () { S.c = new Bellek.Cache(2); S.n = 0; S.okundu = {}; S.ram.forEach(function (k, i) { k.yaz(SAYI[i]).isik(0); }); S.yazCache(); S.durum(); };
    S.oku = async function (i, ms) {
      var l = i >> 2, r = S.c.oku(l), raf = S.raf[r.raf]; if (!S.okundu[i]) { S.okundu[i] = 1; S.n++; }
      if (!r.hit) { M.ses.veri(); var y0 = 3.8 - l * .88, y1 = 3.35 - r.raf * 1.3, uc = [0, 1, 2, 3].map(function (c) { return kutu(g, 1, .76, 0, 0, .4, 0x8a6a3a).yaz(SAYI[l * 4 + c], '', AMBER); }); await M.tween(ms, function (u) { uc.forEach(function (k, c) { k.position.set(1.55 + c * 1.1 + (-6.55) * u, y0 + (y1 - y0) * u, .4 + Math.sin(u * Math.PI) * .8); }); }); uc.forEach(function (k) { g.remove(k); }); S.yazCache(); } else { S.yazCache(); M.ses.tik(); }
      raf.k[i & 3].isik(r.hit ? YESIL : SARI, .8); S.ram[i].isik(r.hit ? YESIL : SARI, .4); S.durum(); await M.bekle(ms * .35); return r; };
    S.sifirla(); return S;
  }

  Oyun.ekle({ ad: 'Büyük Depo', ozet: 'Sızan bitleri hayatta tut, address\'le kutu bul, cache\'i kendi lehine çalıştır.',
    ogren: ['RAM\'deki bir bitin, sızan küçücük bir electric charge (elektrik yükü) olduğunu', 'RAM\'in neden sürekli refresh istediğini ve elektrik gidince neden boşaldığını', 'Bir address\'in row ve column seçerek tek bir yeri nasıl bulduğunu', 'Cache\'in neden küçük, hızlı ve birkaç katlı olduğunu', 'Aynı işi yapan iki programdan birinin neden kat kat yavaş olabildiğini'],
    kartlar: [['RAM\'deki (DRAM) bir bit fiziksel olarak nedir?', 'Bir capacitor\'deki electric charge. Yanındaki tek transistor ona giden yolu açıp kapatır.'], ['RAM neden refresh (tazeleme) ister?', 'Capacitor\'lerdeki charge sızar. Charge okunamayacak kadar azalmadan okunup yeniden yazılması gerekir.'], ['DRAM ile SRAM arasındaki fark nedir?', 'DRAM: bit başına 1 transistor + 1 capacitor, küçük ve ucuz ama refresh ister. SRAM: genellikle 6 transistor, refresh istemez ve hızlıdır ama çok yer kaplar. RAM\'de DRAM, cache\'te SRAM kullanılır.'], ['Row buffer nedir?', 'RAM\'de açılan row\'un alındığı ara yer. Aynı row\'dan yeniden okumak, yeni row açmaktan hızlıdır.'], ['Cache line nedir?', 'RAM ile cache arasında tek seferde taşınan block. x86 CPU\'larda 64 byte\'tır.'], ['Cache hit ve cache miss ne demek?', 'Hit: aranan veri cache\'te bulundu. Miss: bulunamadı, daha yavaş bir seviyeden getirilecek.'], ['Bir tabloyu memory\'deki sırasıyla gezmek neden hızlıdır?', 'Her miss bir line getirir ve line\'daki komşular hemen kullanılır. Sırayla gidince çoğu okuma hit olur.']],
    oyna: async function (b) {
      var D = Dunya, S = null, lab = Lab.yonet(b), kadraj = lab.kadraj, panel = document.getElementById('panel'), i;
      async function sahne(kur, w, y, orta, egim) { S = await lab.sahne(kur); kadraj(w, y, orta, 10, egim); await b.perde(false); }
      function olunca(f) { return b.koru(new Promise(function (ok) { var d = M.her(function () { if (!b.gecerli()) return d(); if (f()) { d(); ok(); } }); })); }
      function sec(id, o, ad, f) { M.sec(id, o, ad, f); }

      // İniş
      panel.className = 'alta'; M.bakis.maxR = 40; D.kur(true); D.kasa.userData.cam.visible = false; D.guc(true); Ekran.goster('masaustu'); D.parcalar.sogutucu.visible = false; M.kamera(b.V(2.2, 4, 5.4), b.V(1.2, 3, -.4), 10); await b.perde(false);
      await b.soyle('ALU 13\'ü buldu ve EAX\'e yazdı. Ama CPU\'da yalnızca bir avuç register var. Açık onlarca sekme, bir oyun, bir film: bunların hepsi başka bir yerde durmalı. Oraya, <b>RAM</b> module\'ünün içine iniyoruz.', { dugme: 'Küçül' });
      var r0 = D.yer('ram'); await b.kamera([r0.x + .05, r0.y + .02, r0.z + .6], [r0.x, r0.y, r0.z], 1800); M.ses.fan(false);

      // Tek hücre
      await sahne(hucreSahne, 11.4, 8.4, 3.75, .1);
      await b.soyle('Bu, RAM\'deki <b>tek bir bit</b>. Geçen bölümden tanıdığın bir transistor ve altında bir <b>capacitor</b> (kondansatör): electric charge (elektrik yükü) tutan minik bir kap. Kap yarıdan doluysa 1, değilse 0 okunur.', { gercek: 'kapta su değil, electric charge var. Bir RAM chip\'inde bu cell\'den milyarlarca bulunur. Bu tür memory\'ye DRAM denir.' });
      sec('BL', S.BL, 'Bitline\'daki biti değiştir', function () { S.bl = 1 - S.bl; S.ciz(); }); sec('WL', S.WL, 'Transistor\'ü aç ya da kapat', function () { S.wl = 1 - S.wl; S.ciz(); });
      b.gorev('Cell\'e (hücre) 1 yaz.', 'Bitline\'ı 1 yap, sonra transistor\'ü aç.'); await olunca(function () { return S.wl && S.bl && S.v > .95; }); M.ses.iyi();
      b.gorev('Kap doldu. Şimdi transistor\'ü kapat ki charge içeride kalsın.'); await olunca(function () { return !S.wl; }); 
      if (S.v < .9) { S.v = 1; } M.secme(); S.sizinti = true; b.gorev('Hiçbir şeye dokunma. Kabı izle.'); await olunca(function () { return S.v < .44; }); M.ses.hata();
      await b.soyle('Bit kendiliğinden 1\'den 0\'a döndü! Transistor kapalıyken bile charge azar azar <b>sızar</b>. Kimse dokunmadı, ama veri kayboldu.', { tur: 'kotu', gercek: 'burada birkaç saniyeye yaydım. Gerçekte chip\'ler her row\'un en geç 64 milisaniyede bir yenileneceği varsayımıyla tasarlanır. DDR5\'te bu süre tipik olarak 32 milisaniyedir.' });

      // Tazeleme oyunu
      await sahne(byteSahne, 12.2, 5.6, 2.9, .12);
      await b.soyle('Sekiz cell, bir byte: geçen bölümdeki <b>K</b> harfi. Çözüm basit: charge yarının altına inmeden değeri oku ve aynısını <b>yeniden yaz</b>. Buna <b>refresh</b> (tazeleme) denir. K harfini 20 saniye yaşat.');
      for (var tamam = false; !tamam;) {
        S.doldur(); S.oyun = true; b.gorev('K harfini 20 saniye yaşat.', 'Refresh için düğmeye bas. Çok geç kalma.');
        var y = h('b', { cls: 'mono' }); b.panel('', h('button', { cls: 'ana', onclick: function () { S.tazele(); M.ses.tik(); if (Bit.sayi(S.bitler()) === 75) b.sus(); } }, 'Refresh'), h('p', {}, y));
        await olunca(function () { y.textContent = 'Kalan: ' + Math.max(0, 20 - S.sure).toFixed(0) + ' sn'; return S.sure >= 20 || Bit.sayi(S.bitler()) !== 75; }); tamam = Bit.sayi(S.bitler()) === 75;
        if (!tamam) { b.uyar('Geç kaldın: en az bir 1, artık 0 okunuyor. Şimdi istersen refresh yap, ne olacağına bak.', 'kotu'); await b.bekle(2600); S.oyun = false; S.tazele(); b.panelKapat(); await b.soyle('Refresh kaybolanı <b>geri getirmez</b>. Yalnızca o an okunan değeri güçlendirir. Yanlış 0 artık kalıcı bir 0. Baştan deneyelim.', { tur: 'kotu' }); }
      }
      S.oyun = false; b.panelKapat();
      await b.soyle('K hayatta kaldı. Bilgisayarın açık olduğu sürece bu iş RAM\'in her köşesinde durmadan yapılır.', { tur: 'iyi', gercek: 'refresh command\'larını genellikle CPU\'nun içindeki memory controller verir, işi RAM chip\'i row\'ları sırayla dolaşarak kendisi yapar. Refresh yapılan bölüm o sırada kısa süre veri veremez.' });
      S.tazele(); b.gorev('Şimdi bilgisayarın fişini çek.'); await b.koru(new Promise(function (ok) { b.panel('', h('button', { cls: 'ana', onclick: function () { S.elektrik = false; S.oyun = true; M.ses.tak(); b.panelKapat(); ok(); } }, 'Fişi çek')); })); await olunca(function () { return Bit.sayi(S.bitler()) === 0; }); await b.bekle(600);
      await b.soyle('Hepsi 0. Refresh yapan kimse kalmadı. Kaydetmediğin belgenin elektrik kesilince <b>yok olmasının</b> nedeni tam olarak bu. Kaydet dediğinde veri, elektriksiz de duran SSD\'ye yazılır.', { gercek: 'charge bir anda yok olmaz. Birkaç saniye, soğukta daha uzun süre kalabilir. Cold boot attack bundan yararlanıp RAM\'deki encryption key\'lerini okumaya çalışır. Güvenlik bölümünde döneceğiz.' });

      // SRAM
      await sahne(sramSahne, 10.8, 5.2, 3, .1);
      await b.soyle('Sızdırmayan bir memory yapılabilir mi? Kendi kurduğun <b>NOT</b> gate\'inden iki tane al ve birbirine bağla. Her biri diğerinin input\'unu besliyor.');
      b.gorev('Halkaya bir 1 yaz ve bekle.'); await b.koru(new Promise(function (ok) { b.panel('', h('div', { cls: 'sec' }, h('button', { onclick: function () { S.yaz(1); M.ses.tik(); ok(); } }, '1 yaz'), h('button', { onclick: function () { S.yaz(0); M.ses.tik(); } }, '0 yaz'))); })); b.gorev('Bekle. Sızacak mı?'); await b.bekle(3500); b.gorev('Şimdi 0 yazmayı dene.'); await olunca(function () { return S.q === 0; }); await b.bekle(900); b.panelKapat();
      await b.soyle('Hiç sızmadı. Bir gate 1 derse öteki 0 der, o da ilkine yeniden 1 dedirtir. Değer <b>kendini sürekli yeniler</b>. Bu tür memory\'ye <b>SRAM</b> denir.', { tur: 'iyi', gercek: 'bir SRAM cell\'i genellikle 6 transistor\'dür: iki NOT için 4, yazıp okumak için 2. Elektrik kesilirse o da unutur.' });
      await b.secenek('SRAM hem hızlı hem refresh istemiyor. Neden bütün RAM\'i ondan yapmıyoruz?', [['Bir bit için 6 transistor gerekir, çok yer kaplar ve pahalıdır', true], ['SRAM 1\'leri tutamaz', false, 'Az önce tuttu, izledin.'], ['SRAM da sızdığı için', false, 'Elektrik olduğu sürece iki gate birbirini besler, değer sızıp kaybolmaz.']], 'Neden iki tür?');
      await b.soyle('Doğru. DRAM\'de bir bite 1 transistor ve 1 capacitor yetiyor. Bu yüzden büyük depo <b>DRAM</b>\'den, CPU\'nun içindeki küçük ve hızlı raflar <b>SRAM</b>\'den yapılır.', { tur: 'iyi' });

      // Adres
      await sahne(izgara, 10.4, 8.2, 3.9, .1);
      await b.soyle('Milyarlarca cell içinden doğru olanı nasıl buluruz? Cell\'ler row (satır) ve column\'lara (sütun) dizilidir. <b>Address</b> ikiye bölünür: bir bölümü row\'u, kalanı column\'u seçer.', { gercek: 'burada her kutu bir byte, address 4 bit. Gerçekte row\'lar binlerce column\'ludur, bir module\'de birden çok chip ve bank birlikte çalışır. Address\'in hangi bitinin neyi seçeceğine memory controller karar verir.' });
      var ADR = [6, 5, 13], bulunan = '';
      for (i = 0; i < 3; i++) await b.koru(new Promise(function (ok) {
        var a = Bellek.adres(ADR[i]), mesgul = false; S.sor(ADR[i]); b.gorev('Address\'teki harfi getir (' + (i + 1) + '/3).', 'Önce row\'u aç, sonra row buffer\'dan column\'u seç.'); M.secme();
        S.satir.forEach(function (s, r) { sec('satir' + r, s, 'Row ' + IKI[r] + '\'i aç', async function () { if (mesgul) return; if (r === S.acik) return b.uyar('Bu row zaten açık. Row buffer\'da duruyor, column\'unu seçmen yeter.'); if (r !== a.satir) return b.uyar('Address\'in ilk iki biti ' + IKI[a.satir] + '. Row\'u onlar seçer.', 'kotu'); mesgul = true; b.sus(); await S.ac(r); mesgul = false; if (b.gecerli()) b.uyar('Row\'un tamamı row buffer\'a indi. Şimdi son iki bite bak ve column\'u seç.'); }); });
        S.tampon.forEach(function (k, c) { sec('sutun' + c, k, 'Column ' + IKI[c], function () { if (mesgul) return; if (S.acik !== a.satir) return b.uyar(S.acik < 0 ? 'Row buffer boş. Önce bir row aç.' : 'Açık olan row ' + IKI[S.acik] + '. Bu address\'in row\'u ' + IKI[a.satir] + '.', 'kotu'); if (c !== a.sutun) return b.uyar('Address\'in son iki biti ' + IKI[a.sutun] + '. Column\'u onlar seçer.', 'kotu'); M.secme(); bulunan += HARF[ADR[i]]; k.isik(SARI, .9); M.ses.iyi(); b.sus(); ok(); }); });
      })).then(function () { return b.bekle(500); }).then(async function () {
        if (i === 0) await b.soyle('<b>' + bulunan + '</b>. Dikkat ettin mi? Tek bir harf istedin ama <b>bütün row</b> indi. Okumak kapları boşaltır, bu yüzden row okunur okunmaz geri yazılır.', { gercek: 'okuma sırasında cell\'in charge\'ı uzun bir bitline\'a yayılır ve çok küçük bir voltage farkı yaratır. Bu farkı "sense amplifier" adlı circuit\'ler büyütür, cell\'i de yeniden doldurur.' });
        if (i === 1) await b.soyle('<b>' + bulunan + '</b>. Row zaten açıktı, bu kez yalnızca column seçtin. <b>Aynı row\'dan okumak daha hızlıdır.</b> Bu fikri aklında tut.', { tur: 'iyi' });
      });
      await b.soyle('<b>' + bulunan + '</b>. Farklı row gerekince eskisini kapatıp yenisini açtın: en yavaş durum buydu.', { tur: 'iyi', gercek: 'bir üniversite ders notundaki kabaca değerler: açık row\'dan okumak 20, boş row buffer\'a row açmak 40, başka row\'u kapatıp açmak 60 nanosaniye.' });

      // Uzaklık
      await sahne(uzaklik, 12.6, 7.2, 3.3, .1);
      await b.soyle('CPU için RAM çok yavaştır. Bu yüzden araya katlar halinde <b>cache</b> konur: L1, L2, L3. Yakındaki küçük ve hızlı, uzaktaki büyük ve yavaş. Veriyi her birinden getirt ve <b>bekleyişi hisset</b>.');
      S.sayac.yaz('0 cycle', 'CPU bekliyor');
      await b.koru(new Promise(function (ok) { var gez = {}, mesgul = false; b.gorev('Dördünden de veri getirt.', 'Çok yavaşlatıldı: burada 1 cycle 20 ms.');
        SEV.forEach(function (s) { sec(s[0], S[s[0]], s[0] + '\'den getir', async function () { if (mesgul) return; mesgul = true; var c = Bellek.CYCLE[s[0]], o = new T.Mesh(new T.SphereGeometry(.16, 20, 14), isikli(SARI, 1)), h2 = M.isilti(SARI, 1.3); o.add(h2); S.cekirdek.parent.add(o); await M.tween(c * 20, function (_, u) { var x = u < .5 ? u * 2 : 2 - u * 2; o.position.set(-4 + (s[1] - .4 + 4) * x, 3.75 - Math.pow(Math.abs(u * 2 - 1), 4) * .7, .5); S.sayac.yaz(Math.round(c * u) + ' cycle', s[0] + '\'den geliyor'); }); o.parent.remove(o); if (!b.gecerli()) return; S.sayac.yaz(c + ' cycle', s[0] + '\'den geldi', '#9df0bf'); S[s[0]].yaz(s[0], c + ' cycle').isik(YESIL, .25); M.ses.tak(); mesgul = false; gez[s[0]] = 1; if (Object.keys(gez).length === 4) { M.secme(); setTimeout(ok, 900); } }); }); }));
      await b.secenek('1 cycle tam 1 saniye sürseydi, L1\'i 4 saniye beklerdin. RAM\'i ne kadar beklerdin?', [['14 saniye', false, 'Bu L2\'nin süresi. Kutuların üstündeki sayılara bak.'], ['3 dakikadan fazla', true], ['Bir saatten fazla', false, '200 cycle, 200 saniye ederdi.']], 'İnsan ölçeğinde');
      await b.soyle('200 saniye, yani 3 dakika 20 saniye. CPU bu sürede yüzlerce instruction çalıştırabilirdi. Hızlı bir program yazmanın büyük kısmı, <b>RAM\'e gitmemektir</b>.', { tur: 'iyi', gercek: 'sayılar örnektir ve CPU\'ya göre değişir: L1 yaklaşık 4-5, L2 10-15, L3 30-75, RAM 150-300 cycle. CPU beklerken boş durmamak için sıradaki uygun instruction\'ları öne alır.' });

      // Cache oyunu
      await sahne(cacheSahne, 12.8, 7.9, 3.7, .08);
      await b.soyle('Sağda RAM\'de 16 sayılık bir tablo, solda yalnızca iki raflı bir cache var. RAM tek sayı göndermez, her seferinde <b>bütün bir sırayı</b> gönderir. Bu block\'a <b>cache line</b> denir. Yer kalmayınca en uzun süredir kullanılmayan line atılır.', { gercek: 'x86 CPU\'larda line 64 byte\'tır, yani 16 tane 4 byte\'lık sayı. Buradaki line 4 sayılık. Gerçek cache\'lerde bir line ancak belirli birkaç rafa konabilir ve atma kuralı buna benzer ama daha karmaşıktır.' });
      for (tamam = false; !tamam;) {
        S.sifirla(); b.gorev('16 sayının hepsini 900 cycle\'ı aşmadan oku.', 'Sırayı sen seç. Hit 4, miss 200 cycle.');
        await b.koru(new Promise(function (ok) { var mesgul = false; S.ram.forEach(function (k, i) { sec('s' + i, k, 'ABCD'[i >> 2] + (i & 3), async function () { if (mesgul || S.okundu[i]) return; mesgul = true; var r = await S.oku(i, 450); if (!b.gecerli()) return; mesgul = false; b.uyar(r.hit ? '<b>Hit.</b> Sayı zaten cache\'teydi: 4 cycle.' : '<b>Miss.</b> RAM\'e gidildi: 200 cycle. Ama komşuları da geldi.' + (r.atilan !== null ? ' Yer açmak için ' + 'ABCD'[r.atilan] + ' atıldı.' : ''), r.hit ? 'iyi' : ''); if (S.n === 16) { M.secme(); setTimeout(ok, 1000); } }); }); }));
        tamam = S.c.toplam <= 900; if (!tamam) await b.soyle(S.c.toplam + ' cycle sürdü, ' + S.c.miss + ' kez RAM\'e gittin. Bir line geldiğinde içindeki <b>dört sayının hepsini</b> o atılmadan kullanmayı dene.', { tur: 'kotu' });
      }
      await b.soyle('Yalnızca ' + S.c.miss + ' miss, ' + S.c.hit + ' hit: toplam <b>' + S.c.toplam + ' cycle</b>. Her line bir kez geldi ve sonuna kadar kullanıldı.', { tur: 'iyi' });
      var sut = new Bellek.Cache(2); for (i = 0; i < 16; i++) sut.oku(i & 3);
      await b.secenek('Başka bir programcı aynı tabloyu <b>yukarıdan aşağı</b>, sütun sütun okuyor: A0, B0, C0, D0, A1... Kaç cycle sürer?', [['Aynı: ' + S.c.toplam, false, 'Okunan sayılar aynı, ama sırası değil. Cache\'te iki raf var, sütunda dört farklı line.'], ['Biraz fazla: 1000 civarı', false, 'C0\'a gelince A atılır. A1\'e dönünce A yeniden gerekir. Devamını düşün.'], ['Çok fazla: ' + sut.toplam, true]], 'Tahmin et');
      S.sifirla(); b.gorev('Sütun sütun okunuyor...'); for (i = 0; i < 16; i++) await b.koru(S.oku((i & 3) * 4 + (i >> 2), 230));
      await b.soyle('Hiç hit yok! Her line, komşuları kullanılamadan atıldı: <b>' + S.c.toplam + ' cycle</b>, neredeyse 4 kat. Aynı 16 sayı, aynı toplam, tek fark <b>okuma sırası</b>.', { tur: 'kotu', gercek: 'bir üniversite ders sayfası büyük bir tabloda 5-6 kat fark ölçmüş. Bu tek bir makinenin sonucudur. Gerçek CPU\'lar düzenli access pattern\'i sezip sıradaki line\'ı önceden getirir, bu da farkı değiştirir.' });

      // Sınav
      var SINAV = [1, 3, 8, 2, 12, 9, 15]; S.sifirla(); b.gorev('Son sınav'); await b.soyle('Cache boşaltıldı. Şimdi sen cache\'sin. Yanan sayıyı istiyorum: <b>hit mi, miss mi?</b> Raflara ve kimin en eski kaldığına dikkat et.');
      for (i = 0; i < SINAV.length; i++) {
        var a = SINAV[i], l = a >> 2, var_ = S.c.var_(l), ad = 'ABCD'[l]; S.ram.forEach(function (k) { k.isik(0); }); S.ram[a].isik(SARI, 1); b.gorev('Cache kâhini: ' + (i + 1) + '/' + SINAV.length, 'İstenen: ' + ad + ' sırasındaki ' + SAYI[a]);
        await b.secenek('CPU, <b>' + ad + '</b> sırasındaki <b>' + SAYI[a] + '</b> sayısını istiyor.', [['Hit: cache\'te var', var_, ad + ' line\'ı şu an raflarda yok.'], ['Miss: RAM\'den gelmeli', !var_, ad + ' line\'ı rafta duruyor. Line\'ın tamamı gelmişti.']], 'Hit mi, miss mi?'); var r = await b.koru(S.oku(a, 600)); if (r.atilan !== null) { b.uyar('Yer açmak için ' + 'ABCD'[r.atilan] + ' atıldı: en uzun süredir kullanılmayan oydu.'); await b.bekle(1900); b.sus(); }
      }
      await b.soyle('Bir cache gibi düşünmeyi öğrendin. Artık verinin <b>nerede</b> durduğunu biliyorsun: charge\'da, row\'da, line\'da. Ama RAM kocaman ve boş bir arazi. Bir program hangi kutunun neye ait olduğunu nasıl takip eder? Sıradaki durak: <b>stack ve heap</b>.', { dugme: 'Bölümü bitir' });
    } });
})();
