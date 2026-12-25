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
    levha(1.9, .5, g, 0, 3.5, .1).yaz('transistor', '', '#fff'); levha(2, .5, g, -.75, 1.1, .2).yaz('capacitor', '', '#fff'); levha(1.5, .4, g, 3.3, 1.72, 0).yaz('half level', '', '#fff');
    S.BL = kutu(g, 2, .95, -4.1, 4.3); S.WL = kutu(g, 2.4, .95, 0, 5.95); S.okunan = levha(2.6, 1.2, g, 4.2, 3.2, 0);
    S.ciz = function () { S.BL.yaz('bitline = ' + S.bl, 'bit to write', S.bl ? AMBER : BUZ).isik(renk(S.bl), .25); S.WL.yaz(S.wl ? 'ON' : 'OFF', 'transistor\'s gate', S.wl ? AMBER : '#c3ccd6').isik(S.wl ? SARI : 0, .25); boya(t1, renk(S.bl), .8); boya(t3, S.wl ? SARI : GRI, S.wl ? .9 : .2); boya(m, S.wl ? renk(S.bl) : GRI, S.wl ? .9 : .25); };
    S.dur = M.her(function (dt) { kol.rotation.z += ((S.wl ? 0 : .55) - kol.rotation.z) * Math.min(1, dt * 12); if (S.wl) S.v += (S.bl - S.v) * Math.min(1, dt * 4); else if (S.sizinti) S.v = Bellek.sarj(S.v, dt, 5); k.ayar(S.v); boya(t2, S.v > .5 ? SARI : MAVI, .3 + S.v * .6); var o = Bellek.oku(S.v); if (o !== son) { son = o; S.okunan.yaz('bit = ' + o, 'if read now', o ? AMBER : BUZ); } });
    S.ciz(); return S;
  }

  /* 2. sahne: tazelenmesi gereken bir byte */
  function byteSahne(g) {
    var S = { v: [], hedef: Bit.bitler(75), oyun: false, sure: 0, elektrik: true, k: [] }, ekran = levha(6.4, 1.35, g, 0, 4.7, -.5), son = 0;
    S.hedef.forEach(function (b, i) { var k = kap(g, -4.55 + i * 1.3, .75, .46, 2.3); k.hiz = [1, 1.12, .9, 1, .94, 1, 1.05, .88][i]; k.l = levha(.8, .6, g, -4.55 + i * 1.3, .3, .6); S.k.push(k); S.v.push(b); });
    S.doldur = function () { S.v = S.hedef.slice(); S.sure = 0; }; S.bitler = function () { return S.v.map(Bellek.oku); };
    S.tazele = function () { S.v = S.bitler(); S.k.forEach(function (k) { var h = M.isilti(0xffffff, 1.6); h.position.set(0, 1.2, .5); k.add(h); M.tween(350, function (u) { h.material.opacity = (1 - u) * .3; }).then(function () { k.remove(h); }); }); };
    S.dur = M.her(function (dt, t) { if (S.oyun) { S.sure += dt; S.v = S.v.map(function (v, i) { return Bellek.sarj(v, dt * S.k[i].hiz * (S.elektrik ? 1 : 4), 5); }); } S.k.forEach(function (k, i) { k.ayar(S.v[i]); }); if (t - son < .1) return; son = t; var b = S.bitler(), n = Bit.sayi(b); b.forEach(function (x, i) { S.k[i].l.yaz(String(x), '', x ? AMBER : BUZ); }); ekran.yaz(b.join('') + (n === 75 ? ' = K' : ' = ' + n), n === 75 ? 'data intact' : 'data corrupted', n === 75 ? '#fff' : '#ff9d92'); });
    return S;
  }

  /* 3. sahne: birbirini besleyen iki NOT kapısı */
  function sramSahne(g) {
    var S = { q: 0 }, A = kutu(g, 2.2, 1.2, 0, 4.2), B = kutu(g, 2.2, 1.2, 0, 1.8), q = levha(2.2, 1, g, 4.1, 3, 0), ters = levha(2.2, 1, g, -4.1, 3, 0), t1 = tel(g, [[1.1, 4.2], [2.7, 4.2], [2.7, 1.8], [1.1, 1.8]]), t2 = tel(g, [[-1.1, 1.8], [-2.7, 1.8], [-2.7, 4.2], [-1.1, 4.2]]);
    var top = [0, 1].map(function (i) { var s = M.isilti(0xffffff, .55); g.add(s); s.i = i; return s; }), yol = [[1.1, 4.2], [2.7, 4.2], [2.7, 1.8], [-2.7, 1.8], [-2.7, 4.2], [1.1, 4.2]];
    S.yaz = function (v) { S.q = v; var n = 1 - v; A.yaz('NOT', n + ' in, ' + v + ' out'); B.yaz('NOT', v + ' in, ' + n + ' out'); boya(t1, renk(v)); boya(t2, renk(n)); q.yaz('bit = ' + v, 'stored', v ? AMBER : BUZ); ters.yaz(String(n), 'inverse', n ? AMBER : BUZ); };
    S.dur = M.her(function (_, t) { top.forEach(function (s) { var u = ((t * .16 + s.i / 2) % 1) * 17.4, i = 0; for (; i < 5; i++) { var a = yol[i], c = yol[i + 1], L = Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]); if (u <= L || i === 4) { u = Math.min(1, u / L); s.position.set(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, .25); break; } u -= L; } }); });
    S.yaz(0); return S;
  }

  /* 4. sahne: satır ve sütun */
  var HARF = 'TKEOZARINULSYMBD', IKI = ['00', '01', '10', '11'];
  function izgara(g) {
    var S = { satir: [], tampon: [], acik: -1, adres: levha(5.6, 1, g, 0, 6.3, 0) };
    for (var r = 0; r < 4; r++) { var a = new T.Group(); g.add(a); a.k = []; levha(1.6, .5, g, -4.1, 5.25 - r * .85, .1).yaz('row ' + IKI[r], '', AMBER); for (var c = 0; c < 4; c++) a.k.push(kutu(a, 1.35, .72, -2.2 + c * 1.5, 5.25 - r * .85).yaz(HARF[r * 4 + c])); S.satir.push(a); }
    levha(1.9, .8, g, -4.1, 1.15, .1).yaz('ROW BUFFER', 'open row', '#fff'); for (c = 0; c < 4; c++) { S.tampon.push(kutu(g, 1.35, .9, -2.2 + c * 1.5, 1.15, 0, 0x2c5a4c).yaz('–', '', '#7d8894')); levha(1.35, .42, g, -2.2 + c * 1.5, .42, .1).yaz('column ' + IKI[c], '', BUZ); }
    S.sor = function (n) { var b = Bit.bitler(n).slice(4).join(''); S.adres.yaz('address: ' + b.slice(0, 2) + ' ' + b.slice(2), 'row | column'); };
    S.ac = async function (r) { // satırı boşaltıp row buffer'a alır, hemen geri yazar
      if (S.acik >= 0) S.satir[S.acik].k.forEach(function (k) { k.isik(0); }); S.acik = r; S.tampon.forEach(function (k) { k.yaz('–', '', '#7d8894').isik(0); });
      var uc = S.satir[r].k.map(function (k, c) { k.yaz('·', '', '#59636f'); return kutu(g, 1.35, .72, k.position.x, k.position.y, .35, 0x8a6a3a).yaz(HARF[r * 4 + c], '', AMBER); }), y0 = uc[0].position.y;
      M.ses.veri(); await M.tween(750, function (u) { uc.forEach(function (k) { k.position.y = y0 + (1.15 - y0) * u; k.position.z = .35 + Math.sin(u * Math.PI) * .6; }); });
      uc.forEach(function (k, c) { g.remove(k); S.tampon[c].yaz(HARF[r * 4 + c], '', AMBER).isik(YESIL, .2); S.satir[r].k[c].yaz(HARF[r * 4 + c], '', AMBER).isik(SARI, .25); }); M.ses.tak(); };
    return S;
  }

  /* 5. sahne: uzaklık yarışı */
  var SEV = [['L1', -2.3, 'tens of KB'], ['L2', -.3, 'around 1 MB'], ['L3', 1.9, 'tens of MB'], ['RAM', 4.9, 'tens of GB']];
  function uzaklik(g) {
    var S = { sayac: levha(6, 1.3, g, 0, 5.3, -.3), cekirdek: kutu(g, 1.7, 1.7, -4.9, 2.2, 0, 0x5a4a34).yaz('CPU', 'core') }; S.cekirdek.isik(SARI, .2);
    SEV.forEach(function (s, i) { var y = [1, 1.35, 1.8, 2.9][i]; S[s[0]] = kutu(g, 1.45 + i * .12, y, s[1], 2.2, 0, [0x3f6f5c, 0x3b5f6b, 0x3b4f74, 0x4a4470][i]).yaz(s[0], '', '#fff'); levha(1.95 + (i === 3 ? .5 : 0), .5, g, s[1], 4.1, 0).yaz(s[2], '', '#c3ccd6'); }); return S;
  }

  /* 6. sahne: 4 x 4 tablo ve iki raflı cache */
  var SAYI = [7, 3, 9, 1, 4, 8, 2, 6, 5, 1, 7, 3, 2, 9, 4, 8];
  function cacheSahne(g) {
    var S = { ram: [], raf: [], ust: levha(6.5, 1.15, g, 0, 5.55, 0) }, i, c;
    levha(4.6, .5, g, -3.35, 4.55, .1).yaz('CACHE (4 cycles)', '', '#9df0bf'); levha(4.8, .5, g, 3.2, 4.55, .1).yaz('RAM (200 cycles)', '', '#c9bfff');
    for (i = 0; i < 16; i++) S.ram.push(kutu(g, 1, .76, 1.55 + (i & 3) * 1.1, 3.8 - (i >> 2) * .88, 0, 0x4a4470)); for (i = 0; i < 4; i++) levha(.55, .5, g, .72, 3.8 - i * .88, .1).yaz('ABCD'[i], '', '#c9bfff');
    for (i = 0; i < 2; i++) { var r = { k: [], ad: levha(.55, .5, g, -5.83, 3.35 - i * 1.3, .1) }; for (c = 0; c < 4; c++) r.k.push(kutu(g, 1, .85, -5 + c * 1.1, 3.35 - i * 1.3, 0, 0x2c5a4c)); S.raf.push(r); }
    S.yazCache = function () { S.c.raf.forEach(function (l, i) { S.raf[i].ad.yaz(l === null ? '–' : 'ABCD'[l], '', '#9df0bf'); S.raf[i].k.forEach(function (k, c) { k.yaz(l === null ? '' : SAYI[l * 4 + c], '', '#fff').isik(0); }); }); };
    S.durum = function () { S.ust.yaz(S.c.toplam + ' cycles', S.n + '/16 read, ' + S.c.hit + ' hit, ' + S.c.miss + ' miss'); };
    S.sifirla = function () { S.c = new Bellek.Cache(2); S.n = 0; S.okundu = {}; S.ram.forEach(function (k, i) { k.yaz(SAYI[i]).isik(0); }); S.yazCache(); S.durum(); };
    S.oku = async function (i, ms) {
      var l = i >> 2, r = S.c.oku(l), raf = S.raf[r.raf]; if (!S.okundu[i]) { S.okundu[i] = 1; S.n++; }
      if (!r.hit) { M.ses.veri(); var y0 = 3.8 - l * .88, y1 = 3.35 - r.raf * 1.3, uc = [0, 1, 2, 3].map(function (c) { return kutu(g, 1, .76, 0, 0, .4, 0x8a6a3a).yaz(SAYI[l * 4 + c], '', AMBER); }); await M.tween(ms, function (u) { uc.forEach(function (k, c) { k.position.set(1.55 + c * 1.1 + (-6.55) * u, y0 + (y1 - y0) * u, .4 + Math.sin(u * Math.PI) * .8); }); }); uc.forEach(function (k) { g.remove(k); }); S.yazCache(); } else { S.yazCache(); M.ses.tik(); }
      raf.k[i & 3].isik(r.hit ? YESIL : SARI, .8); S.ram[i].isik(r.hit ? YESIL : SARI, .4); S.durum(); await M.bekle(ms * .35); return r; };
    S.sifirla(); return S;
  }

  Oyun.ekle({ ad: 'RAM and Cache', ozet: 'Keep leaking bits alive, find a box by its address, and make the cache work in your favor.',
    ogren: ['That a bit in RAM is a tiny electric charge that leaks away', 'Why RAM needs constant refreshing, and why it empties when the power goes out', 'How an address finds one single place by selecting a row and a column', 'Why cache is small, fast and built in several levels', 'Why one of two programs doing the same job can be many times slower'],
    kartlar: [['What is a bit in RAM (DRAM), physically?', 'Electric charge in a capacitor. The single transistor next to it opens and closes the path to it.'], ['Why does RAM need refresh?', 'The charge in the capacitors leaks. It has to be read and written back before it drops too low to be read.'], ['What is the difference between DRAM and SRAM?', 'DRAM: 1 transistor + 1 capacitor per bit, small and cheap, but needs refresh. SRAM: usually 6 transistors, needs no refresh and is fast, but takes up a lot of space. RAM uses DRAM, cache uses SRAM.'], ['What is the row buffer?', 'The holding area in RAM where an opened row is placed. Reading from the same row again is faster than opening a new row.'], ['What is a cache line?', 'The block moved between RAM and cache in one go. On x86 CPUs it is 64 bytes.'], ['What do cache hit and cache miss mean?', 'Hit: the data was found in the cache. Miss: it was not found and has to come from a slower level.'], ['Why is it fast to go through a table in the order it is stored in memory?', 'Each miss brings in a line, and the neighbors in that line are used right away. When you go in order, most reads are hits.']],
    oyna: async function (b) {
      var D = Dunya, S = null, lab = Lab.yonet(b), kadraj = lab.kadraj, panel = document.getElementById('panel'), i;
      async function sahne(kur, w, y, orta, egim) { S = await lab.sahne(kur); kadraj(w, y, orta, 10, egim); await b.perde(false); }
      function olunca(f) { return b.koru(new Promise(function (ok) { var d = M.her(function () { if (!b.gecerli()) return d(); if (f()) { d(); ok(); } }); })); }
      function sec(id, o, ad, f) { M.sec(id, o, ad, f); }

      // İniş
      panel.className = 'alta'; M.bakis.maxR = 40; D.kur(true); D.kasa.userData.cam.visible = false; D.guc(true); Ekran.goster('masaustu'); D.parcalar.sogutucu.visible = false; M.kamera(b.V(2.2, 4, 5.4), b.V(1.2, 3, -.4), 10); await b.perde(false);
      await b.soyle('The ALU found 13 and wrote it to EAX. But the CPU has only a handful of registers. Dozens of open tabs, a game, a movie: all of these have to be kept somewhere else. That is where we are going, inside a <b>RAM</b> module.', { dugme: 'Shrink' });
      var r0 = D.yer('ram'); await b.kamera([r0.x + .05, r0.y + .02, r0.z + .6], [r0.x, r0.y, r0.z], 1800); M.ses.fan(false);

      // Tek hücre
      await sahne(hucreSahne, 11.4, 8.4, 3.75, .1);
      await b.soyle('This is <b>a single bit</b> in RAM. A transistor, which you know from the last chapter, and below it a <b>capacitor</b>: a tiny container that holds electric charge. If it is more than half full it reads as 1, otherwise as 0.', { gercek: 'the container holds electric charge, not water. A RAM chip has billions of these cells. This type of memory is called DRAM.' });
      sec('BL', S.BL, 'Change the bit on the bitline', function () { S.bl = 1 - S.bl; S.ciz(); }); sec('WL', S.WL, 'Turn the transistor on or off', function () { S.wl = 1 - S.wl; S.ciz(); });
      b.gorev('Write a 1 to the cell.', 'Set the bitline to 1, then turn the transistor on.'); await olunca(function () { return S.wl && S.bl && S.v > .95; }); M.ses.iyi();
      b.gorev('The container is full. Now turn the transistor off so the charge stays inside.'); await olunca(function () { return !S.wl; }); 
      if (S.v < .9) { S.v = 1; } M.secme(); S.sizinti = true; b.gorev('Don\'t touch anything. Watch the container.'); await olunca(function () { return S.v < .44; }); M.ses.hata();
      await b.soyle('The bit went from 1 to 0 all by itself! Even with the transistor off, charge <b>leaks</b> away little by little. Nobody touched it, but the data is gone.', { tur: 'kotu', gercek: 'I stretched this out to a few seconds. Real chips are designed on the assumption that every row is refreshed at least once every 64 milliseconds. In DDR5 this is typically 32 milliseconds.' });

      // Tazeleme oyunu
      await sahne(byteSahne, 12.2, 5.6, 2.9, .12);
      await b.soyle('Eight cells, one byte: the letter <b>K</b> from the last chapter. The fix is simple: before the charge drops below half, read the value and <b>write the same value back</b>. This is called <b>refresh</b>. Keep the letter K alive for 20 seconds.');
      for (var tamam = false; !tamam;) {
        S.doldur(); S.oyun = true; b.gorev('Keep the letter K alive for 20 seconds.', 'Press the button to refresh. Don\'t leave it too late.');
        var y = h('b', { cls: 'mono' }); b.panel('', h('button', { cls: 'ana', onclick: function () { S.tazele(); M.ses.tik(); if (Bit.sayi(S.bitler()) === 75) b.sus(); } }, 'Refresh'), h('p', {}, y));
        await olunca(function () { y.textContent = 'Time left: ' + Math.max(0, 20 - S.sure).toFixed(0) + ' s'; return S.sure >= 20 || Bit.sayi(S.bitler()) !== 75; }); tamam = Bit.sayi(S.bitler()) === 75;
        if (!tamam) { b.uyar('Too late: at least one 1 now reads as 0. Now watch what happens when we refresh anyway.', 'kotu'); await b.bekle(2600); S.oyun = false; S.tazele(); b.panelKapat(); await b.soyle('Refresh does <b>not bring back</b> what was lost. It only strengthens the value being read at that moment. The wrong 0 is now a permanent 0. Let\'s start over.', { tur: 'kotu' }); }
      }
      S.oyun = false; b.panelKapat();
      await b.soyle('K survived. As long as your computer is on, this work goes on nonstop in every corner of RAM.', { tur: 'iyi', gercek: 'refresh commands usually come from the memory controller inside the CPU, and the RAM chip does the work itself, going through the rows in order. The part being refreshed can\'t deliver data for that short time.' });
      S.tazele(); b.gorev('Now unplug the computer.'); await b.koru(new Promise(function (ok) { b.panel('', h('button', { cls: 'ana', onclick: function () { S.elektrik = false; S.oyun = true; M.ses.tak(); b.panelKapat(); ok(); } }, 'Pull the plug')); })); await olunca(function () { return Bit.sayi(S.bitler()) === 0; }); await b.bekle(600);
      await b.soyle('All 0. There is nobody left to refresh it. This is exactly why an unsaved document <b>is lost</b> when the power goes out. When you hit save, the data is written to the SSD, which keeps it without power.', { gercek: 'the charge does not vanish instantly. It can last a few seconds, and longer in the cold. A cold boot attack uses this to try to read encryption keys from RAM.' });

      // SRAM
      await sahne(sramSahne, 10.8, 5.2, 3, .1);
      await b.soyle('Can we make a memory that doesn\'t leak? Take two of the <b>NOT</b> gates you built and connect them to each other. Each one feeds the other\'s input.');
      b.gorev('Write a 1 into the loop and wait.'); await b.koru(new Promise(function (ok) { b.panel('', h('div', { cls: 'sec' }, h('button', { onclick: function () { S.yaz(1); M.ses.tik(); ok(); } }, 'Write 1'), h('button', { onclick: function () { S.yaz(0); M.ses.tik(); } }, 'Write 0'))); })); b.gorev('Wait. Will it leak?'); await b.bekle(3500); b.gorev('Now try writing a 0.'); await olunca(function () { return S.q === 0; }); await b.bekle(900); b.panelKapat();
      await b.soyle('It didn\'t leak at all. If one gate says 1, the other says 0, and that makes the first one say 1 again. The value <b>keeps renewing itself</b>. This type of memory is called <b>SRAM</b>.', { tur: 'iyi', gercek: 'an SRAM cell is usually 6 transistors: 4 for the two NOTs, 2 for writing and reading. It also forgets if the power goes out.' });
      await b.secenek('SRAM is fast and needs no refresh. So why don\'t we make all RAM out of it?', [['One bit needs 6 transistors, so it takes up a lot of space and is expensive', true], ['SRAM can\'t hold 1s', false, 'It just did, you watched it.'], ['Because SRAM leaks too', false, 'As long as there is power, the two gates feed each other and the value does not leak away.']], 'Why two types?');
      await b.soyle('Correct. In DRAM, 1 transistor and 1 capacitor are enough for a bit. That is why the big storehouse is made of <b>DRAM</b>, and the small, fast shelves inside the CPU are made of <b>SRAM</b>.', { tur: 'iyi' });

      // Adres
      await sahne(izgara, 10.4, 8.2, 3.9, .1);
      await b.soyle('How do we find the right cell among billions? Cells are arranged in rows and columns. The <b>address</b> is split in two: one part selects the row, the rest selects the column.', { gercek: 'here each box is one byte and the address is 4 bits. Real rows have thousands of columns, and many chips and banks work together in a module. The memory controller decides which bits of the address select what.' });
      var ADR = [6, 5, 13], bulunan = '';
      for (i = 0; i < 3; i++) await b.koru(new Promise(function (ok) {
        var a = Bellek.adres(ADR[i]), mesgul = false; S.sor(ADR[i]); b.gorev('Fetch the letter at this address (' + (i + 1) + '/3).', 'Open the row first, then select the column from the row buffer.'); M.secme();
        S.satir.forEach(function (s, r) { sec('satir' + r, s, 'Open row ' + IKI[r + ''], async function () { if (mesgul) return; if (r === S.acik) return b.uyar('This row is already open. It is sitting in the row buffer, so you only need to select the column.'); if (r !== a.satir) return b.uyar('The first two bits of the address are ' + IKI[a.satir] + '. They select the row.', 'kotu'); mesgul = true; b.sus(); await S.ac(r); mesgul = false; if (b.gecerli()) b.uyar('The whole row came down into the row buffer. Now look at the last two bits and select the column.'); }); });
        S.tampon.forEach(function (k, c) { sec('sutun' + c, k, 'Column ' + IKI[c], function () { if (mesgul) return; if (S.acik !== a.satir) return b.uyar(S.acik < 0 ? 'The row buffer is empty. Open a row first.' : 'The open row is ' + IKI[S.acik] + '. This address needs row ' + IKI[a.satir] + '.', 'kotu'); if (c !== a.sutun) return b.uyar('The last two bits of the address are ' + IKI[a.sutun] + '. They select the column.', 'kotu'); M.secme(); bulunan += HARF[ADR[i]]; k.isik(SARI, .9); M.ses.iyi(); b.sus(); ok(); }); });
      })).then(function () { return b.bekle(500); }).then(async function () {
        if (i === 0) await b.soyle('<b>' + bulunan + '</b>. Did you notice? You asked for a single letter, but <b>the whole row</b> came down. Reading empties the containers, so a row is written back as soon as it is read.', { gercek: 'during a read, the cell\'s charge spreads along a long bitline and creates a very small voltage difference. Circuits called "sense amplifiers" amplify this difference and also refill the cell.' });
        if (i === 1) await b.soyle('<b>' + bulunan + '</b>. The row was already open, so this time you only selected a column. <b>Reading from the same row is faster.</b> Keep this idea in mind.', { tur: 'iyi' });
      });
      await b.soyle('<b>' + bulunan + '</b>. When you needed a different row, you closed the old one and opened the new one: that was the slowest case.', { tur: 'iyi', gercek: 'rough values from a university\'s lecture notes: reading from an open row takes 20 nanoseconds, opening a row into an empty row buffer 40, and closing another row to open a new one 60.' });

      // Uzaklık
      await sahne(uzaklik, 12.6, 7.2, 3.3, .1);
      await b.soyle('To the CPU, RAM is very slow. So levels of <b>cache</b> are placed in between: L1, L2, L3. The near ones are small and fast, the far ones big and slow. Fetch data from each of them and <b>feel the wait</b>.');
      S.sayac.yaz('0 cycles', 'CPU is waiting');
      await b.koru(new Promise(function (ok) { var gez = {}, mesgul = false; b.gorev('Fetch data from all four.', 'Slowed down a lot: here 1 cycle is 20 ms.');
        SEV.forEach(function (s) { sec(s[0], S[s[0]], 'Fetch from ' + s[0], async function () { if (mesgul) return; mesgul = true; var c = Bellek.CYCLE[s[0]], o = new T.Mesh(new T.SphereGeometry(.16, 20, 14), isikli(SARI, 1)), h2 = M.isilti(SARI, 1.3); o.add(h2); S.cekirdek.parent.add(o); await M.tween(c * 20, function (_, u) { var x = u < .5 ? u * 2 : 2 - u * 2; o.position.set(-4 + (s[1] - .4 + 4) * x, 3.75 - Math.pow(Math.abs(u * 2 - 1), 4) * .7, .5); S.sayac.yaz(Math.round(c * u) + ' cycles', 'coming from ' + s[0]); }); o.parent.remove(o); if (!b.gecerli()) return; S.sayac.yaz(c + ' cycles', 'came from ' + s[0], '#9df0bf'); S[s[0]].yaz(s[0], c + ' cycles').isik(YESIL, .25); M.ses.tak(); mesgul = false; gez[s[0]] = 1; if (Object.keys(gez).length === 4) { M.secme(); setTimeout(ok, 900); } }); }); }));
      await b.secenek('If 1 cycle lasted exactly 1 second, you would wait 4 seconds for L1. How long would you wait for RAM?', [['14 seconds', false, 'That is the time for L2. Look at the numbers on the boxes.'], ['More than 3 minutes', true], ['More than an hour', false, '200 cycles would be 200 seconds.']], 'On a human scale');
      await b.soyle('200 seconds, which is 3 minutes 20 seconds. The CPU could have run hundreds of instructions in that time. A big part of writing a fast program is <b>not going to RAM</b>.', { tur: 'iyi', gercek: 'the numbers are examples and vary by CPU: L1 is about 4-5 cycles, L2 10-15, L3 30-75, RAM 150-300. To avoid sitting idle while it waits, the CPU runs suitable upcoming instructions early.' });

      // Cache oyunu
      await sahne(cacheSahne, 12.8, 7.9, 3.7, .08);
      await b.soyle('On the right, a table of 16 numbers in RAM. On the left, a cache with only two shelves. RAM never sends a single number, it sends <b>a whole row of the table</b> each time. This block is called a <b>cache line</b>. When there is no room left, the line that has gone unused the longest is evicted.', { gercek: 'on x86 CPUs a line is 64 bytes, which is sixteen 4-byte numbers. The line here holds 4 numbers. In real caches a line can only go on a few specific shelves, and the eviction rule is similar to this one but more complex.' });
      for (tamam = false; !tamam;) {
        S.sifirla(); b.gorev('Read all 16 numbers without going over 900 cycles.', 'You choose the order. A hit costs 4 cycles, a miss 200.');
        await b.koru(new Promise(function (ok) { var mesgul = false; S.ram.forEach(function (k, i) { sec('s' + i, k, 'ABCD'[i >> 2] + (i & 3), async function () { if (mesgul || S.okundu[i]) return; mesgul = true; var r = await S.oku(i, 450); if (!b.gecerli()) return; mesgul = false; b.uyar(r.hit ? '<b>Hit.</b> The number was already in the cache: 4 cycles.' : '<b>Miss.</b> We had to go to RAM: 200 cycles. But its neighbors came along too.' + (r.atilan !== null ? ' To make room, ' + 'ABCD'[r.atilan] + ' was evicted.' : ''), r.hit ? 'iyi' : ''); if (S.n === 16) { M.secme(); setTimeout(ok, 1000); } }); }); }));
        tamam = S.c.toplam <= 900; if (!tamam) await b.soyle(S.c.toplam + ' cycles, and you went to RAM ' + S.c.miss + ' times. When a line arrives, try to use <b>all four numbers</b> in it before it gets evicted.', { tur: 'kotu' });
      }
      await b.soyle('Only ' + S.c.miss + ' misses, ' + S.c.hit + ' hits: <b>' + S.c.toplam + ' cycles</b> in total. Each line came in once and was fully used.', { tur: 'iyi' });
      var sut = new Bellek.Cache(2); for (i = 0; i < 16; i++) sut.oku(i & 3);
      await b.secenek('Another programmer reads the same table <b>top to bottom</b>, column by column: A0, B0, C0, D0, A1... How many cycles does it take?', [['The same: ' + S.c.toplam, false, 'The numbers read are the same, but the order is not. The cache has two shelves, and a column touches four different lines.'], ['A bit more: around 1000', false, 'When you reach C0, A is evicted. When you go back to A1, you need A again. Think about what comes next.'], ['Far more: ' + sut.toplam, true]], 'Take a guess');
      S.sifirla(); b.gorev('Reading column by column...'); for (i = 0; i < 16; i++) await b.koru(S.oku((i & 3) * 4 + (i >> 2), 230));
      await b.soyle('Not a single hit! Every line was evicted before its neighbors could be used: <b>' + S.c.toplam + ' cycles</b>, almost 4 times as many. Same 16 numbers, same total, and the only difference is <b>the order of reading</b>.', { tur: 'kotu', gercek: 'a university course page measured a 5-6x difference on a large table. That is the result from a single machine. Real CPUs detect regular access patterns and fetch the next line in advance, which changes the difference.' });

      // Sınav
      var SINAV = [1, 3, 8, 2, 12, 9, 15]; S.sifirla(); b.gorev('Final test'); await b.soyle('The cache has been emptied. Now you are the cache. I want the number that lights up: <b>hit or miss?</b> Watch the shelves, and which line has gone unused the longest.');
      for (i = 0; i < SINAV.length; i++) {
        var a = SINAV[i], l = a >> 2, var_ = S.c.var_(l), ad = 'ABCD'[l]; S.ram.forEach(function (k) { k.isik(0); }); S.ram[a].isik(SARI, 1); b.gorev('Cache oracle: ' + (i + 1) + '/' + SINAV.length, 'Wanted: row ' + ad + ', number ' + SAYI[a]);
        await b.secenek('The CPU wants a number from row <b>' + ad + '</b>: <b>' + SAYI[a] + '</b>.', [['Hit: it is in the cache', var_, ad + '\'s line is not on the shelves right now.'], ['Miss: it has to come from RAM', !var_, ad + '\'s line is on a shelf. The whole line came in earlier.']], 'Hit or miss?'); var r = await b.koru(S.oku(a, 600)); if (r.atilan !== null) { b.uyar('To make room, ' + 'ABCD'[r.atilan] + ' was evicted: it had gone unused the longest.'); await b.bekle(1900); b.sus(); }
      }
      await b.soyle('You have learned to think like a cache. Now you know <b>where</b> data lives: in charge, in a row, in a line. But RAM is a huge, empty stretch of land. How does a program keep track of which box belongs to what? Next stop: <b>Stack and Heap</b>.', { dugme: 'Finish the chapter' });
    } });
})();
