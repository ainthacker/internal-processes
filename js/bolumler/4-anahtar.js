(function () {
  var T = THREE, Y = Lab.Y, SARI = Lab.SARI, MAVI = Lab.MAVI, GRI = Lab.GRI, KIRMIZI = Lab.KIRMIZI, renk = Lab.renk, levha = Lab.levha, isikli = Lab.isikli, boya = Lab.boya, tel = Lab.tel, kol = Lab.kol;

  /* --- 1. sahne: tek bir N tipi transistör --- */
  function transistor(g) {
    var S = { v: 0 }, saydam = function (r, o) { return new T.MeshStandardMaterial({ color: r, transparent: true, opacity: o, roughness: .25, metalness: .1, depthWrite: false }); };
    Model.kutu(9, 1.9, 3.4, saydam(0x4b6a94, .34), 0, 1.05, 0, g).castShadow = false;
    [-3.05, 3.05].forEach(function (x) { Model.kutu(2.5, .85, 3.0, saydam(0x57d38c, .32), x, 1.55, 0, g).castShadow = false; Model.kutu(1.2, .5, 1.6, Model.R.gumus, x, 2.25, 0, g); Model.kutu(.22, 1.3, .22, Model.R.gumus, x, 3.1, 0, g); });
    Model.kutu(3.7, .13, 3, new T.MeshPhysicalMaterial({ color: 0xe8f4ff, transparent: true, opacity: .55, roughness: .05 }), 0, 2.08, 0, g);
    var gate = Model.mat(0x9a6a45, .35, .8, { emissive: SARI, emissiveIntensity: 0 }); Model.kutu(3.6, .62, 2.9, gate, 0, 2.46, 0, g); Model.kutu(.24, 1.1, .24, Model.R.bakir, 0, 3.3, 0, g);
    levha(2.6, .95, g, 0, 4.35, .2).yaz('GATE', 'control terminal', '#ffcf94'); levha(2.6, .95, g, -3.05, 4.25, .2).yaz('SOURCE', 'electron\'ların kaynağı', '#9df0bf'); levha(2.6, .95, g, 3.05, 4.25, .2).yaz('DRAIN', 'electron\'ların gittiği uç', '#9df0bf'); levha(3, .36, g, 0, .5, 1.75).yaz('silicon body', '', '#b9cbe4'); 
    var arti = []; for (var i = 0; i < 10; i++) { var a = levha(.4, .4, g, -1.5 + (i % 5) * .75, 2.46 + (i < 5 ? .13 : -.14), 1.48); a.yaz('+', '', '#ffe2b8'); a.material.opacity = 0; arti.push(a); }
    var kanal = new T.Mesh(new T.BoxGeometry(3.8, .36, 2.9), new T.MeshBasicMaterial({ color: 0x58c8ff, transparent: true, opacity: 0, depthWrite: false })); kanal.position.set(0, 1.82, 0); g.add(kanal);
    var N = 190, e = new T.InstancedMesh(new T.SphereGeometry(.068, 10, 8), new T.MeshBasicMaterial({ color: 0xb8efff }), N), o = new T.Object3D(), ev = []; e.frustumCulled = false; g.add(e);
    for (i = 0; i < N; i++) ev.push({ x: Math.random(), y: Math.random(), z: Math.random() * 2.5 - 1.25, f: Math.random() * 9, s: Math.random() });
    S.dur = M.her(function (dt, t) {
      var acik = T.MathUtils.clamp((S.v - Devre.ESIK) / .35, 0, 1), toplan = T.MathUtils.clamp(S.v / Devre.ESIK, 0, 1); kanal.material.opacity = acik * .34; gate.emissiveIntensity = S.v * .55; arti.forEach(function (a) { a.material.opacity = S.v; });
      ev.forEach(function (p, j) {
        var b = 1, sal = Math.sin(t * 2 + p.f) * .05;
        if (j < 72) { var sag = j >= 40; o.position.set((sag ? 2 : -4.15) + p.x * 2.1 + sal, 1.25 + p.y * .6 + Math.cos(t * 2.3 + p.f) * .04, p.z); if (!sag && j < 12) { o.position.x += toplan * (1 - acik) * (-1.95 - o.position.x) * .7; o.position.y += toplan * (1 - acik) * .25; } }
        else { p.s = (p.s + dt * (.12 + acik * .3)) % 1; var x = -3 + p.s * 6; var ky = 1.7 + p.y * .24 + sal * .5; o.position.set(x, Math.abs(x) < 1.9 ? ky : ky - (Math.abs(x) - 1.9) * .25, p.z * 1.12); b = Math.min(1, acik * 1.4) * (.4 + .6 * Math.min(1, acik + p.y)); if (acik < p.y * .7) b = 0; }
        o.scale.setScalar(Math.max(.0001, b)); o.updateMatrix(); e.setMatrixAt(j, o.matrix);
      }); e.instanceMatrix.needsUpdate = true;
    });
    return S;
  }

  /* --- 2. ve 3. sahne: anahtarlardan kurulan kapı --- */
  function anahtar(g, x, y) {
    var a = new T.Group(); a.position.set(x, y, 0); g.add(a); Model.yuvarlak(1.75, .92, .16, .08, Model.mat(0x344154, .5, .3), .38, 0, -.2, a);
    var m = isikli(GRI, .3); [-.42, .42].forEach(function (v) { Model.orgu(new T.SphereGeometry(.09, 16, 12), m, 0, v, 0, a); }); var kol = new T.Group(); kol.position.y = -.42; Model.kutu(.09, .84, .09, m, 0, .42, 0, kol); a.add(kol);
    var l = levha(.98, .72, a, .7, 0, -.1), aci = .6; kol.rotation.z = aci;
    a.ayar = function (tip, ad, giris, ilet, r) { a.ilet = ilet; aci = ilet ? 0 : .6; boya(m, ilet ? r : GRI, ilet ? .95 : .25); l.yaz(tip || '?', tip ? ad + ' = ' + giris : 'boş yuva', tip === 'P' ? '#ff9fb2' : tip === 'N' ? '#9fd4ff' : '#fff'); };
    a.dur = M.her(function (dt) { kol.rotation.z += (aci - kol.rotation.z) * Math.min(1, dt * 12); }); a.ayar('', '', 0, false); return a;
  }
  function lamba(g, x, y) { var m = isikli(GRI, .2), k = Model.orgu(new T.SphereGeometry(.34, 28, 20), m, x, y, 0, g), h = M.isilti(SARI, 2.2), l = levha(2.1, .8, g, x, y - .85, 0); h.position.set(x, y, 0); g.add(h); k.ayar = function (c, zayif) { boya(m, renk(c), c === 'bos' ? .15 : zayif ? .35 : 1); h.visible = c !== 'bos'; h.material.color.setHex(renk(c)); h.material.opacity = zayif ? .3 : .9; l.yaz(c === 'kisa' ? 'SHORT CIRCUIT' : c === 'bos' ? 'FLOATING' : 'output = ' + c, c === 'kisa' ? 'supply ground\'a akıyor' : c === 'bos' ? 'hiçbir yere bağlı değil' : zayif ? 'zayıf' : ''); }; return k; }
  function raylar(g) { Model.kutu(5.4, .16, .3, isikli(SARI, .8), 0, 5.75, 0, g); Model.kutu(5.4, .16, .3, isikli(MAVI, .8), 0, .35, 0, g); levha(2.6, .42, g, 4.05, 5.75, 0).yaz('supply (1)', '', '#ffcf94'); levha(2.6, .42, g, -4.05, .35, 0).yaz('ground (0)', '', '#9fd4ff'); }

  function notSahne(g) {
    raylar(g); var S = { ust: anahtar(g, 0, 4.4), alt: anahtar(g, 0, 1.7), A: kol(g, 'input', -3.3, 3.05), tip: { ust: '', alt: '' } }, t1 = tel(g, [[0, 5.7], [0, 4.82]]), o = tel(g, [[0, 3.98], [0, 2.12]]), o2 = tel(g, [[0, 3.05], [2.9, 3.05]]), t2 = tel(g, [[0, 1.28], [0, .4]]); boya(t1, SARI); boya(t2, MAVI); S.lamba = lamba(g, 3.1, 3.05);
    S.ciz = function () { var a = S.A.v, u = S.tip.ust, l = S.tip.alt, r = Devre.not(u || 'x', l || 'x', a); if (!u) r.ust = false; if (!l) r.alt = false; r.cikis = Devre.cikis(r.ust, r.alt); S.ust.ayar(u, 'input', a, r.ust, r.cikis === 'kisa' ? KIRMIZI : SARI); S.alt.ayar(l, 'input', a, r.alt, r.cikis === 'kisa' ? KIRMIZI : MAVI); [o, o2].forEach(function (m) { boya(m, renk(r.cikis), r.cikis === 'bos' ? .2 : .9); }); S.lamba.ayar(r.cikis, r.zayif); return r; };
    S.ciz(); return S;
  }
  function nandSahne(g) {
    raylar(g); var S = { PA: anahtar(g, -1.55, 4.6), PB: anahtar(g, 1.15, 4.6), NA: anahtar(g, 0, 2.45), NB: anahtar(g, 0, 1.2), A: kol(g, 'A', -3.4, 3.3), B: kol(g, 'B', -3.4, 1.8), ariza: null };
    [[-1.55, 5.02], [1.15, 5.02]].forEach(function (p) { boya(tel(g, [[p[0], 5.7], p]), SARI); }); var o = [tel(g, [[-1.55, 4.18], [-1.55, 3.45], [1.15, 3.45], [1.15, 4.18]]), tel(g, [[0, 3.45], [0, 2.87]]), tel(g, [[1.15, 3.45], [3, 3.45]])], ara = tel(g, [[0, 2.03], [0, 1.62]]); boya(tel(g, [[0, .78], [0, .4]]), MAVI); S.lamba = lamba(g, 3.2, 3.45);
    S.ciz = function () { var r = Devre.nand(S.A.v, S.B.v, S.ariza), c = r.cikis, kd = c === 'kisa'; [['PA', 'P', 'A'], ['PB', 'P', 'B'], ['NA', 'N', 'A'], ['NB', 'N', 'B']].forEach(function (x) { S[x[0]].ayar(x[1], x[2], S[x[2]].v, r.t[x[0]], kd ? KIRMIZI : x[1] === 'P' ? SARI : x[0] === 'NB' ? MAVI : r.t.NB ? MAVI : renk(c)); }); o.forEach(function (m) { boya(m, renk(c), c === 'bos' ? .2 : .9); }); boya(ara, r.t.NB ? (kd ? KIRMIZI : MAVI) : r.t.NA ? renk(c) : GRI, r.t.NB || r.t.NA ? .9 : .2); S.lamba.ayar(c); return r; };
    S.ciz(); return S;
  }

  /* --- 4. sahne: sekiz gerilim sütunu --- */
  function byteSahne(g) {
    var S = { b: [0, 0, 0, 0, 0, 0, 0, 0], parazit: 0, okunan: [], kol: [] }, EN = 3, ekran = levha(6.4, 1.35, g, 0, 4.55, -.6), son = 0;
    [[.3, MAVI], [.7, SARI]].forEach(function (e) { var p = new T.Mesh(new T.BoxGeometry(10.2, .025, 1.5), new T.MeshBasicMaterial({ color: e[1], transparent: true, opacity: .4, depthWrite: false })); p.position.set(0, .5 + e[0] * EN, 0); g.add(p); }); levha(1.5, .34, g, 6, .5 + .7 * EN, 0).yaz('1 sınırı', '', '#ffcf94'); levha(1.5, .34, g, 6, .5 + .3 * EN, 0).yaz('0 sınırı', '', '#9fd4ff');
    S.b.forEach(function (_, i) { var k = new T.Group(); k.position.set(-4.4 + i * 1.257, 0, 0); g.add(k); Model.yuvarlak(1, .5, 1.2, .06, Model.mat(0x3b4961, .5, .3), 0, .25, 0, k); var m = isikli(MAVI, .7), s = Model.kutu(.62, 1, .62, m, 0, .5, 0, k), l = levha(.8, .4, k, 0, .25, .61); l.yaz(String(128 >> i), '', '#fff'); var y = levha(.6, .6, k, 0, 1, .4); k.v = 0; k.ciz = function (v, bit) { s.scale.y = Math.max(.04, v * EN); s.position.y = .5 + s.scale.y / 2; boya(m, bit === null ? 0xd05cff : renk(bit), .7); y.position.y = .5 + s.scale.y + .36; y.yaz(bit === null ? '?' : String(bit)); }; S.kol.push(k); });
    S.dur = M.her(function (dt, t) { S.kol.forEach(function (k, i) { k.v += (S.b[i] - k.v) * Math.min(1, dt * 9); }); if (t - son < .11) return; son = t; S.okunan = S.kol.map(function (k, i) { var v = T.MathUtils.clamp(k.v + (Math.random() * 2 - 1) * S.parazit, 0, 1.12), hedefte = Math.abs(k.v - S.b[i]) < .1, bit = hedefte ? Devre.oku(v) : S.b[i]; k.ciz(v, bit); return bit; }); var bel = S.okunan.indexOf(null) >= 0, n = bel ? 0 : Bit.sayi(S.okunan); ekran.yaz(bel ? 'okunamıyor' : S.okunan.join('') + ' = ' + n, bel ? 'en az bir bit belirsiz' : n > 32 && n < 127 ? 'harf olarak: ' + String.fromCharCode(n) : 'harf olarak: yazılamaz', bel ? '#e2a0ff' : '#fff'); });
    return S;
  }

  /* --- 5. sahne: dört basamaklı toplayıcı --- */
  function toplayici(g) {
    var S = { k: [] }, a = Bit.bitler(10).slice(4), b = Bit.bitler(3).slice(4); // soldan sağa 8, 4, 2, 1
    S.ekran = levha(7, 1, g, 0, 4.5, -.4);
    for (var i = 0; i < 4; i++) { var m = new T.Group(); m.position.set(-3.75 + i * 2.5, 0, 0); g.add(m); Model.yuvarlak(2.1, 3.1, 1, .08, Model.mat(0x46546a, .45, .35), 0, 1.6, 0, m); var serit = isikli(GRI, .3); Model.kutu(1.9, .05, .02, serit, 0, 2.98, .51, m); m.serit = serit; m.a = a[i]; m.b = b[i]; m.agirlik = 8 >> i; m.ust = levha(1.8, 1.05, m, 0, 2.3, .52); m.orta = levha(1.8, .5, m, 0, 1.5, .52); m.alt = levha(1.8, .85, m, 0, .72, .52); m.ust.yaz(m.a + ' + ' + m.b, m.agirlik + '\'ler basamağı', '#fff', '#05070b'); m.orta.yaz('carry in: ?', '', '#c3ccd6', '#05070b'); m.alt.yaz('–', '', '#7d8894', '#05070b'); S.k.push(m); }
    S.ekran.yaz('1010 + 0011', '10 + 3'); return S;
  }

  Oyun.ekle({ ad: 'Anahtar', ozet: 'Tek bir transistor\'e in ve 10 + 3\'ü toplayan circuit\'i switch\'lerden kur.',
    ogren: ['Transistor\'ün, voltage\'la açılıp kapanan bir switch olduğunu', 'P ve N tipi iki switch\'ten bir logic gate kurmayı', '0 ve 1\'in aslında iki voltage aralığı olduğunu ve noise\'u neden yendiğini', 'Toplama işleminin basamak basamak switch\'lerle yapıldığını', 'Bozuk bir transistor\'ü circuit\'in davranışından bulmayı'],
    kartlar: [['N tipi transistor ne zaman iletir ve neden?', 'Gate\'e threshold\'un üzerinde pozitif voltage verilince. Gate, electron\'ları kendine çeker, source ile drain arasında conductive bir channel oluşur.'], ['P ve N tipi arasındaki fark nedir?', 'Zıt çalışırlar: N tipi input 1 iken, P tipi input 0 iken iletir.'], ['Neden P üstte, N altta durur?', 'P tipi 1\'i güçlü, N tipi 0\'ı güçlü geçirir. Böylece her input değerinde yalnızca biri iletir, short circuit olmaz.'], ['NAND gate ne zaman 0 verir?', 'Yalnızca bütün input\'ları 1 iken.'], ['Bilgisayar neden 10 değil 2 voltage seviyesi kullanır?', 'İki seviye arasındaki geniş boşluk noise\'u zararsız kılar. On seviye olsaydı küçük bir oynama değeri değiştirirdi.'], ['Binary\'de 1 + 1 nasıl yazılır?', '10: bu basamağa 0 yazılır, carry 1 sıradaki basamağa geçer.']],
    oyna: async function (b) {
      var D = Dunya, S = null, lab = Lab.yonet(b), kadraj = lab.kadraj, kaydirac = lab.kaydirac, panel = document.getElementById('panel');
      async function sahne(kur) { S = await lab.sahne(kur); }

      // İniş
      panel.className = 'alta'; M.bakis.maxR = 40; D.kur(true); D.kasa.userData.cam.visible = false; D.guc(true); Ekran.goster('masaustu'); D.parcalar.sogutucu.visible = false; M.kamera(b.V(2.2, 4, 5.4), b.V(1.2, 3, -.4), 10); await b.perde(false);
      await b.soyle('Geçen bölümde ALU 10 + 3\'ü bir anda hesapladı. Nasıl yaptığını görmek için bu kez çok daha derine ineceğiz: chip\'teki milyarlarca parçadan <b>tek birine</b>.', { dugme: 'Küçül' });
      var c0 = D.yer('cpu'); await b.kamera([c0.x + .02, c0.y + .02, c0.z + .45], [c0.x, c0.y, c0.z], 1800); await sahne(transistor); M.ses.fan(false);
      kadraj(10, 6.5, 2.85, 10, .13); await b.perde(false);
      await b.soyle('Bu bir <b>transistor</b>. Mavi noktalar electron\'lar: elektrik akımı, yani <b>current</b>, onların hareketidir. Solda ve sağda bolca electron var, ama ortadaki silicon onları geçirmiyor. Yani switch şu an <b>kesik</b>.', { gercek: 'gerçek bir transistor insan saçının kalınlığından binlerce kat küçüktür. Modern chip\'lerde channel düz değil, gate\'in üç ya da dört yanından sardığı ince bir fin (yüzgeç) ya da nanosheet\'tir (şerit). Çalışma ilkesi aynıdır.' });
      b.gorev('Gate\'in voltage\'ını artırıp electron\'lara yol aç.', 'Ortadaki bakır bloğun voltage\'ını değiştiriyorsun.'); var ac = null;
      await b.koru(new Promise(function (ok) { ac = kaydirac('Gate voltage\'ı', { max: 1 }, function (v) { if (!S) return; S.v = v; if (v > .12 && v < Devre.ESIK) b.uyar('Gate pozitif yüklendi ve electron\'ları çekmeye başladı. Ama henüz bir yol oluşmadı.'); if (v >= .75) { b.sus(); ok(); } }); })); M.ses.iyi(); await b.bekle(1600); panel.hidden = true;
      await b.soyle('Yol açıldı! Gate\'teki pozitif charge (yük), electron\'ları yüzeye çekti ve ince bir <b>channel</b> (kanal) oluşturdu. Electron\'lar source\'tan drain\'e akıyor. Voltage belli bir <b>threshold</b>\'u (eşik) geçince switch iletir.', { tur: 'iyi', gercek: 'gate ile silicon arasında cam gibi insulator bir tabaka var. Gate, current\'ı içinden geçirmez, yalnızca electric field\'la (elektrik alanı) etkiler. Buradaki 0,4 V threshold bir örnektir, transistor\'e göre değişir.' });
      panel.hidden = false; b.gorev('Şimdi voltage\'ı düşürüp yolu kapat.');
      await b.koru(new Promise(function (ok) { var d = M.her(function () { if (!b.gecerli() || !S) return d(); if (S.v <= .2) { d(); ok(); } }); })); b.panelKapat(); b.sus(); await b.bekle(700);
      await b.soyle('Channel dağıldı, current kesildi. Hareketli hiçbir parça yok: <b>bir voltage, başka bir current\'ı açıp kapatıyor.</b> Dokunmadan çalışan bir switch. Bir transistor\'ün output\'u başka bir transistor\'ün gate\'ine bağlanabilir. Bütün bilgisayar bu fikrin üzerine kurulu.');
      await b.soyle('Bu <b>N tipiydi</b>: input\'u 1 olunca iletir. Bir de ikizi var, <b>P tipi</b>. Tam tersi çalışır: input\'u 0 olunca iletir. İkisini birlikte kullanınca ilginç bir şey oluyor.');

      // NOT kapısı
      await sahne(notSahne); kadraj(9.8, 6.9, 3.2, 10); await b.perde(false);
      await b.soyle('Yukarıda supply (1), aşağıda ground (0) var. Görevin, input\'u <b>tersine çeviren</b> bir circuit kurmak: input 0 iken output 1, input 1 iken output 0 olsun. İki boş yuvaya hangi tip transistor\'ün geleceğine sen karar vereceksin.');
      await b.koru(new Promise(function (ok) {
        var mesgul = false; b.gorev('Yuvalara tıklayıp P ya da N seç, sonra circuit\'i dene.', 'P: input 0 iken iletir. N: input 1 iken iletir.');
        function degis(y) { return function () { if (mesgul) return; S.tip[y] = S.tip[y] === 'P' ? 'N' : 'P'; S.ciz(); b.sus(); }; }
        M.sec('ust', S.ust, 'Üst yuva: tipi değiştir', degis('ust')); M.sec('alt', S.alt, 'Alt yuva: tipi değiştir', degis('alt')); M.sec('A', S.A, 'Input\'u değiştir', function () { if (mesgul) return; S.A.ayar(1 - S.A.v); S.ciz(); });
        b.panel('', h('button', { cls: 'ana', onclick: async function () {
          var u = S.tip.ust, l = S.tip.alt; if (mesgul) return; if (!u || !l) return b.uyar('Önce iki yuvayı da doldur.', 'kotu'); mesgul = true;
          for (var a = 0; a < 2; a++) { S.A.ayar(a); var r = S.ciz(); b.uyar('Input ' + a + ' veriliyor...'); await b.bekle(1500); if (r.cikis === 'kisa' || r.cikis === 'bos') break; }
          mesgul = false; if (u === 'P' && l === 'N') { M.secme(); b.panelKapat(); b.sus(); return ok(); }
          b.uyar(u === l ? (r.cikis === 'kisa' ? 'Short circuit! İki switch aynı anda iletti, current supply\'dan doğrudan ground\'a aktı. Chip ısınır.' : 'Output floating (boşta) kaldı: iki switch de kesik. Output\'un değeri belli değil.') + ' İkisi aynı tip olursa hep birlikte açılıp kapanırlar.' : 'Short circuit yok ama output, input\'un aynısı oldu, tersine dönmedi. Üstelik zayıf: N tipi 1\'i, P tipi 0\'ı tam geçiremez. Yerlerini değiştirmeyi dene.', 'kotu');
        } }, 'Circuit\'i dene'));
      }));
      await b.soyle('Tebrikler, ilk <b>logic gate</b>\'ini (mantık kapısı) kurdun: NOT. Her an yalnızca bir switch iletiyor. Bu yüzden output hep net, supply ile ground arasında da hiçbir zaman short circuit olmuyor.', { tur: 'iyi', gercek: 'geçiş anında çok kısa süre ikisi de biraz iletir. CPU\'nun ısınmasında bunun, tel ve gate\'lerin sürekli doldurulup boşaltılmasının ve kapalı transistor\'lerdeki leakage current\'ın (sızıntı akımı) payı vardır. Bu P+N düzeninin adı CMOS\'tur.' });

      // NAND
      await sahne(nandSahne); kadraj(9.8, 6.9, 3.2, 10); await b.perde(false);
      await b.soyle('Şimdi iki input\'lu bir circuit: üstte yan yana iki P, altta arka arkaya iki N. Adı <b>NAND</b>.');
      await b.koru(new Promise(function (ok) { b.gorev('A ve B\'ye tıkla. Output\'u 0 yapan tek durumu bul.'); ['A', 'B'].forEach(function (x) { M.sec(x, S[x], x + ' input\'unu değiştir', function () { S[x].ayar(1 - S[x].v); var r = S.ciz(); if (r.cikis === 0) { M.secme(); setTimeout(ok, 900); } else b.uyar('A = ' + S.A.v + ', B = ' + S.B.v + ': output hâlâ 1. Ground\'a inen yolda kesik bir switch var.'); }); }); })); b.sus(); M.ses.iyi();
      await b.secenek('Output neden yalnızca A ve B <b>ikisi de 1</b> iken 0 oldu?', [['Alttaki iki N arka arkaya: ground\'a yol ancak ikisi de iletirse açılır', true], ['Üstteki P\'ler 1 görünce iletir', false, 'P tipi tam tersine, input\'u 0 iken iletir. Şu an ikisi de kesik.'], ['Çünkü 1 + 1 = 0', false, 'Burada henüz toplama yok. Sarı ve mavi yolları takip et.']], 'Neden?');
      await b.soyle('Doğru. Şaşırtıcı olan şu: <b>yalnızca NAND gate\'leriyle her logic circuit kurulabilir</b>. Adder (toplayıcı), memory, CPU\'nun tamamı.', { tur: 'iyi', gercek: 'chip\'ler yalnızca NAND\'dan yapılmaz. Tasarımcılar hız ve alan için birçok hazır gate türü kullanır. Ama ilke olarak NAND tek başına yeterlidir.' });

      // Byte ve parazit
      await sahne(byteSahne); kadraj(12.6, 5.4, 2.7, 10, .2); await b.perde(false);
      await b.soyle('Sekiz tel yan yana. Her sütunun yüksekliği o telin voltage\'ı. Sarı sınırın üstü <b>1</b>, mavi sınırın altı <b>0</b> sayılır. Bir tel tek bit taşır, sekizi birlikte bir <b>byte</b> eder.');
      await b.koru(new Promise(function (ok) { b.gorev('Bitlerle 75 sayısını kur.', 'Her sütunun altında ağırlığı yazıyor. 1 olanlar toplanır.'); S.kol.forEach(function (k, i) { M.sec('bit' + i, k, 'Ağırlığı ' + (128 >> i), function () { S.b[i] ^= 1; var n = Bit.sayi(S.b); if (n === 75) { M.secme(); setTimeout(ok, 1100); } else b.uyar('Toplam şu an ' + n + '. ' + (n < 75 ? 'Daha ' + (75 - n) + ' gerekiyor.' : (n - 75) + ' fazla.')); }); }); })); b.sus();
      await b.soyle('64 + 8 + 2 + 1 = 75. Aynı byte harf olarak okununca <b>K</b>. Teller değişmedi, yalnızca bakışımız değişti: bir byte\'ın sayı mı, harf mi, renk mi olduğuna onu okuyan program karar verir.', { tur: 'iyi', gercek: '75 = K eşleşmesi ASCII tablosundan gelir. Chip içinde voltage 1 V civarındadır, dış bağlantılarda farklı olabilir. Buradaki %30 ve %70 sınırları yaygın bir örnektir.' });
      b.gorev('Noise\'u (parazit) yavaşça artır. Byte ne zaman bozuluyor?'); var gordu = false;
      await b.koru(new Promise(function (ok) { kaydirac('Noise amplitude (±)', { max: .7 }, function (v) { if (!S) return; S.parazit = v; var guvenli = v > .08 && v < .28; if (guvenli && !gordu) b.uyar('Voltage\'lar sallanıyor, ama okunan sayı hâlâ 75. Hiçbiri sınırı geçmedi.', 'iyi'); if (!guvenli && gordu) b.sus(); gordu = guvenli; }); var d = M.her(function () { if (!b.gecerli() || !S) return d(); if (S.parazit > .3 && S.okunan.join('') !== '01001011') { d(); setTimeout(ok, 1500); } }); }));
      panel.hidden = true; await b.soyle('Bozuldu! Mor sütunlar ne 0 ne 1: receiver onları yanlış okuyabilir. Ama sınıra gelene kadar <b>hiçbir hata olmadı</b>. Digital\'in gücü bu: küçük noise tamamen yok sayılır.', { tur: 'kotu' }); S.parazit = 0; b.panelKapat();
      await b.secenek('Peki neden iki seviye? Bir tele 0\'dan 9\'a on farklı voltage koysak daha çok bilgi taşımaz mıydı?', [['Taşırdı, ama seviyeler birbirine çok yaklaşır ve küçük bir noise bile sayıyı bozar', true], ['Elektrik yalnızca iki değer alabilir', false, 'Hayır, az önce kaydırıcıyla arada istediğin değeri verdin.'], ['Transistor\'ler saymayı bilmediği için', false, 'Transistor iki seviyede saymayı da bilmez, yalnızca iletir ya da keser.']], 'Neden 0 ve 1?');
      await b.soyle('Doğru. İki seviye, aradaki boşluğu en geniş tutan seçimdir.', { gercek: 'bazı yerlerde ikiden fazla seviye kullanılır. Örneğin birçok SSD cell\'i 8 ya da 16 seviye tutar. Karşılığında daha yavaştır ve güçlü error correction (hata düzeltme) ister. Bunu SSD bölümünde göreceğiz.' });

      // Toplayıcı
      await sahne(toplayici); kadraj(10.8, 5.2, 2.6, 10, .14); await b.perde(false);
      await b.soyle('Ve işte ALU\'nun içi. 10, binary\'de (ikili sistem) <span class="mono">1010</span> (8 + 2), 3 ise <span class="mono">0011</span> (2 + 1). Kâğıtta yaptığın gibi sağdan başlayıp basamak basamak toplayacağız. Tek fark: burada <b>1 + 1 = 10</b>, yani "0 yaz, carry (elde) 1".');
      var elde = 0, sonuc = ['·', '·', '·', '·'];
      for (var i = 3; i >= 0; i--) {
        var m = S.k[i], r = Devre.topla1(m.a, m.b, elde), top = m.a + m.b + elde; boya(m.serit, SARI, 1); m.orta.yaz('carry in: ' + elde, '', elde ? '#ffcf94' : '#c3ccd6', '#05070b'); b.gorev((8 >> i) + '\'ler basamağını hesapla.', 'Sağdan sola: ' + (4 - i) + '/4');
        await b.secenek('<span class="mono">' + m.a + ' + ' + m.b + ' + carry ' + elde + '</span> kaç eder?', [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (o) { return ['Bu basamağa ' + o[0] + ' yaz, carry ' + o[1], o[0] === r.toplam && o[1] === r.elde, (top === 0 ? 'Toplam 0: yazılacak 1 de yok, carry de.' : top === 1 ? 'Toplam 1 ve tek basamağa sığar: 1 yaz, carry yok.' : 'Toplam 2 ve binary\'de "10" diye yazılır: sağdaki rakamı yaz, soldakini carry olarak taşı.')]; }), (8 >> i) + '\'ler basamağı');
        sonuc[i] = r.toplam; m.alt.yaz(String(r.toplam), 'sonuç', r.toplam ? '#ffcf94' : '#9fd4ff', '#05070b'); boya(m.serit, renk(r.toplam), .8); S.ekran.yaz('1010 + 0011 = ' + sonuc.join(''), '10 + 3'); elde = r.elde;
        if (i) { var p = m.getWorldPosition(new T.Vector3()), q = S.k[i - 1].getWorldPosition(new T.Vector3()); p.y += 3.3; q.y += 3.3; var o2 = p.clone().lerp(q, .5); o2.y += .5; await b.paket([p, o2, q], elde ? SARI : MAVI, 3, 600); }
      }
      S.ekran.yaz('1010 + 0011 = 1101', '10 + 3 = 13'); M.ses.iyi(); await b.bekle(700);
      await b.soyle('<span class="mono">1101</span> = 8 + 4 + 1 = <b>13</b>. ALU 10 + 3\'ü "bilmiyordu". Her basamakta birkaç switch açılıp kapandı ve sonuç <b>kendiliğinden</b> ortaya çıktı. Hesaplama dediğimiz şey bu.', { tur: 'iyi', gercek: 'tek bir basamak 9 NAND gate\'iyle, yani 36 transistor\'le kurulabilir. Gerçek ALU\'lar 64 basamağı birlikte işler ve carry\'yi sırayla beklememek için önceden hesaplayan circuit\'ler kullanır.' });

      // Sınav
      await sahne(nandSahne); kadraj(9.8, 6.9, 3.2, 10); await b.perde(false);
      await b.soyle('Son sınav. Elinde üç bozuk NAND var. Her birinde <b>bir transistor</b> kuralına uymuyor. A ve B\'yi değiştirip dört switch\'i izle, sonra bozuk olana tıkla. Kural: P, input\'u 0 iken; N, input\'u 1 iken iletir.');
      var A = [['NA', 'kesik', 'A\'ya 1 verdin ama alttaki N (A) iletmedi. İki input da 1 iken output floating kalıyordu.'], ['PB', 'yapisik', 'Üstteki P (B), input\'u 1 iken de iletiyordu. İki input da 1 iken supply ile ground arasında short circuit oluyordu.'], ['PA', 'kesik', 'A 0 iken üstteki P (A) iletmedi. A = 0, B = 1 iken output floating kalıyordu.'], ['NB', 'yapisik', 'Alttaki N (B), input\'u 0 iken de iletiyordu. A = 1, B = 0 iken short circuit oluyordu.']].sort(function () { return Math.random() - .5; }).slice(0, 3);
      for (i = 0; i < 3; i++) {
        S.ariza = {}; S.ariza[A[i][0]] = A[i][1]; S.A.ayar(0); S.B.ayar(0); S.ciz(); b.gorev('Bozuk circuit ' + (i + 1) + '/3: hangi transistor kuralına uymuyor?', 'A ve B\'ye tıklayarak bütün durumları dene.');
        await b.koru(new Promise(function (ok) { M.secme(); ['A', 'B'].forEach(function (x) { M.sec(x, S[x], x + ' input\'unu değiştir', function () { S[x].ayar(1 - S[x].v); S.ciz(); b.sus(); }); }); [['PA', 'Üst sol P (A)'], ['PB', 'Üst sağ P (B)'], ['NA', 'Alt N (A)'], ['NB', 'En alt N (B)']].forEach(function (x) { M.sec(x[0], S[x[0]], x[1] + ': bozuk olan bu', function () { if (x[0] === A[i][0]) { M.secme(); b.sus(); ok(); } else b.uyar('Bu transistor kuralına uyuyor. Dört durumu da dene: 00, 01, 10, 11.', 'kotu'); }); }); }));
        await b.soyle(A[i][2], { tur: 'iyi' });
      }
      await b.soyle('Bir chip\'te milyarlarca transistor var ve hepsi bu iki kurala uyar. Artık ALU\'nun nasıl topladığını biliyorsun. Peki sonucu nerede <b>tutuyoruz</b>? Bir bit, yerinde nasıl durur? Sıradaki durak RAM.', { dugme: 'Bölümü bitir' });
    } });
})();
