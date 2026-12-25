/* Çipin içindeki sahnelerin ortak parçaları (4. bölümden itibaren). */
var Lab = (function () {
  var T = THREE, Y = -60, SARI = 0xffb45e, MAVI = 0x4aa8ff, GRI = 0x59636f, KIRMIZI = 0xff4a3a;
  var renk = function (c) { return c === 1 ? SARI : c === 0 ? MAVI : c === 'kisa' ? KIRMIZI : GRI; };

  function levha(w, y, ata, x, yy, z) { // canlı yazılı ince levha
    var c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * y / w); var k = c.getContext('2d'), d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace;
    var m = new T.Mesh(new T.PlaneGeometry(w, y), new T.MeshBasicMaterial({ map: d, transparent: true })); m.position.set(x || 0, yy || 0, z || 0); if (ata) ata.add(m);
    m.yaz = function (s, alt, r, zemin) { var W = c.width, H = c.height; k.clearRect(0, 0, W, H); if (zemin) { k.fillStyle = zemin; k.fillRect(0, 0, W, H); } k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = r || '#fff'; k.font = '700 ' + H * (alt ? .5 : .66) + 'px "Avenir Next","Segoe UI",sans-serif'; k.fillText(s, W / 2, H * (alt ? .36 : .52), W * .94); if (alt) { k.fillStyle = '#c3ccd6'; k.font = '500 ' + H * .27 + 'px "Avenir Next","Segoe UI",sans-serif'; k.fillText(alt, W / 2, H * .8, W * .94); } d.needsUpdate = true; return m; };
    return m;
  }
  function isikli(r, g) { return Model.mat(r, .4, 0, { emissive: r, emissiveIntensity: g == null ? .9 : g }); }
  function boya(m, r, g) { m.color.setHex(r); m.emissive.setHex(r); m.emissiveIntensity = g == null ? .9 : g; }

  /* Boş laboratuvar: silikon kristali gibi bir zemin ve ışıklar */
  function lab() {
    var g = new T.Group(); g.position.y = Y;
    var d = Model.doku(512, 512, function (c) { c.fillStyle = '#0a1018'; c.fillRect(0, 0, 512, 512); c.strokeStyle = 'rgba(95,140,190,.32)'; c.fillStyle = 'rgba(130,175,220,.55)'; c.lineWidth = 2; for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) { var x = i * 64 + (j % 2) * 32, y = j * 64; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 32, y + 64); c.moveTo(x, y); c.lineTo(x - 32, y + 64); c.stroke(); c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } });
    d.wrapS = d.wrapT = T.RepeatWrapping; d.repeat.set(12, 12); var z = Model.orgu(new T.BoxGeometry(60, .2, 60), new T.MeshStandardMaterial({ map: d, emissiveMap: d, emissive: 0xffffff, emissiveIntensity: .35, roughness: .35, metalness: .4 }), 0, -.1, 0, g); z.castShadow = false;
    g.add(new T.HemisphereLight(0xb6cbff, 0x2a1c10, .9)); var l = new T.DirectionalLight(0xfff0dd, 1.9); l.position.set(5, 9, 8); g.add(l); return g;
  }

  function tel(g, p) { var m = isikli(GRI, .3), n = p.map(function (a) { return new T.Vector3(a[0], a[1], 0); }), k = new T.Group(); for (var i = 1; i < n.length; i++) { var u = n[i].distanceTo(n[i - 1]), c = Model.silindir(.055, u, m, 0, 0, 0, k, 10); c.position.copy(n[i]).add(n[i - 1]).multiplyScalar(.5); c.rotation.z = Math.abs(n[i].x - n[i - 1].x) > .01 ? Math.PI / 2 : 0; Model.orgu(new T.SphereGeometry(.055, 10, 8), m, n[i].x, n[i].y, 0, k); } g.add(k); return m; }
  function kol(g, ad, x, y) { var a = new T.Group(); a.position.set(x, y, 0); g.add(a); Model.yuvarlak(1.5, .95, .3, .08, Model.mat(0x44536a, .45, .35), 0, 0, 0, a); var m = isikli(MAVI, .9); Model.kutu(1.24, .07, .03, m, 0, -.36, .16, a); var l = levha(1.3, .62, a, 0, .07, .17); a.ayar = function (v) { a.v = v; boya(m, renk(v)); l.yaz(ad + ' = ' + v, '', v ? '#ffcf94' : '#9fd4ff'); }; a.ayar(0); return a; }
  // Üstünde yazı olan kutu
  function kutu(g, w, y, x, yy, z, zemin) { var a = new T.Group(); a.position.set(x, yy, z || 0); g.add(a); a.govde = Model.mat(zemin || 0x3b4961, .5, .3, { emissive: 0x000000 }); Model.yuvarlak(w, y, .3, .06, a.govde, 0, 0, 0, a); a.l = levha(w * .94, y * .86, a, 0, 0, .165); a.yaz = function (s, alt, r) { a.l.yaz(String(s), alt, r); return a; }; a.isik = function (r, k) { a.govde.emissive.setHex(r || 0); a.govde.emissiveIntensity = k == null ? .45 : k; return a; }; return a; }

  // Sabit aralıklı yazıyla tablo satırı. yaz([[yazı, x oranı, renk], ...])
  function satir(g, w, y, x, yy, zemin) {
    var a = new T.Group(); a.position.set(x, yy, 0); g.add(a); a.govde = Model.mat(zemin || 0x222c3b, .6, .1, { emissive: 0x000000 }); Model.kutu(w, y, .1, a.govde, 0, 0, 0, a);
    var c = document.createElement('canvas'); c.width = Math.round(w * 190); c.height = Math.round(y * 190); var k = c.getContext('2d'), d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; d.anisotropy = 4;
    var m = new T.Mesh(new T.PlaneGeometry(w, y), new T.MeshBasicMaterial({ map: d, transparent: true })); m.position.z = .06; a.add(m);
    a.yaz = function (l) { k.clearRect(0, 0, c.width, c.height); k.textBaseline = 'middle'; k.font = '600 ' + Math.round(c.height * .54) + 'px Menlo,Consolas,monospace'; (typeof l === 'string' ? [[l, .025]] : l).forEach(function (p, i, h) { k.fillStyle = p[2] || '#e8edf3'; var son = h[i + 1] ? h[i + 1][1] : .99; k.fillText(p[0], p[1] * c.width, c.height * .54, Math.max(10, (son - p[1]) * c.width - 6)); }); d.needsUpdate = true; return a; };
    a.isik = function (r, s) { a.govde.emissive.setHex(r || 0); a.govde.emissiveIntensity = s == null ? .35 : s; return a; }; return a;
  }
  // n satırlık tablo; başlığıyla birlikte
  function tablo(g, baslik, n, w, x, ust, o) { o = o || {}; var l = [], y = o.y || .42, ara = o.ara || y + .05; if (baslik) levha(w, .42, g, x, ust + ara, .05).yaz(baslik, '', o.renk || '#ffcf94'); for (var i = 0; i < n; i++) l.push(satir(g, w, y, x, ust - i * ara, o.zemin)); return l; }

  /* Bölümün sahne yöneticisi: sahneyi kurar, değiştirir, çıkışta temizler */
  function yonet(b) {
    var g = null, S = null, panel = document.getElementById('panel');
    function sil() { if (S) { Object.keys(S).forEach(function (k) { if (S[k] && S[k].dur) S[k].dur(); }); if (S.dur) S.dur(); } if (g) M.sahne().remove(g); g = S = null; }
    Oyun.cikis = function () { sil(); panel.className = ''; };
    // Sahnedeki w x y boyutunda alanı kadraja alır; alttaki kutulara yer bırakır
    function kadraj(w, y, orta, ms, egim) { var k = M.kam(), t = Math.tan(k.fov * Math.PI / 360), u = Math.max(y / 2 / t / .7, w / 2 / t / k.aspect) + 1, hy = Y + Math.min(orta - u * t * .24, orta + y / 2 - u * t * .72), e = egim == null ? .16 : egim; return b.kamera([0, hy + Math.sin(e) * u, Math.cos(e) * u], [0, hy, 0], ms); }
    async function sahne(kur) { M.secme(); b.sus(); b.panelKapat(); b.gorev(''); await b.perde(true); sil(); Dunya.odaG.visible = false; g = lab(); S = kur(g); M.sahne().add(g); return S; }
    function kaydirac(baslik, ayar, f) { var r = h('input', { type: 'range', min: 0, max: ayar.max, step: .01, value: ayar.ilk || 0, ariaLabel: baslik }), y = h('b', { cls: 'mono' }); r.style.cssText = 'width:100%;accent-color:#ffb45e'; r.oninput = function () { y.textContent = Dil.sayi((+r.value).toFixed(2)) + ' V'; f(+r.value); }; b.panel(baslik, r, h('p', {}, y)); r.oninput(); return r; }
    async function ac(kur, w, y, orta, egim) { panel.className = 'alta'; M.bakis.maxR = 40; var s = await b.koru(sahne(function (g) { g.children[0].visible = false; return kur(g); })); kadraj(w, y, orta, 10, egim == null ? .04 : egim); await b.perde(false); return s; }
    function olunca(f) { return b.koru(new Promise(function (ok) { var d = M.her(function () { if (!b.gecerli()) return d(); if (f()) { d(); ok(); } }); })); }
    function dugme(yazi, html) { return b.koru(new Promise(function (ok) { b.panel('', html ? h('p', { html: html }) : '', h('button', { cls: 'ana', onclick: function () { b.panelKapat(); M.ses.tik(); ok(); } }, yazi)); })); }
    // Şıkları karıştırarak sorar
    function sor(soru, sec, baslik) { sec = sec.slice(); for (var i = sec.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = sec[i]; sec[i] = sec[j]; sec[j] = t; } return b.secenek(soru, sec, baslik); }
    async function sinav(l) { for (var i = 0; i < l.length; i++) { b.gorev(dil('Sınav ', 'Quiz ') + (i + 1) + '/' + l.length); await sor((l[i].kod ? '<pre class="mono">' + l[i].kod + '</pre>' : '') + l[i].s, l[i].o, l[i].b || ''); if (l[i].son) await b.soyle(l[i].son, { tur: 'iyi', gercek: l[i].g }); } }
    // Karışık adımları doğru sırayla seçtirir. l: [[etiket, metin, yanlışta ipucu], ...]
    async function sirala(baslik, l) {
      var n = l.length, kar = l.map(function (_, i) { return i; }), i, j, t; for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = kar[i]; kar[i] = kar[j]; kar[j] = t; }
      var s = await ac(function (g) { return { sol: tablo(g, dil('KARIŞIK', 'SHUFFLED'), n, 7, -3.75, 6), sag: tablo(g, baslik, n, 7, 3.75, 6), dur: null }; }, 15.2, 6, 4), v = 0;
      function ciz() { kar.forEach(function (z, i) { var g = z < v; s.sol[i].yaz([[l[z][0], .02, g ? '#55606c' : '#ffcf94'], [l[z][1], .3, g ? '#55606c' : '#e8edf3']]); }); l.forEach(function (z, i) { s.sag[i].yaz(i < v ? [[String(i + 1), .02, '#8a97a5'], [z[0], .07, '#ffcf94'], [z[1], .33]] : [[String(i + 1), .02, '#8a97a5']]).isik(i < v ? MAVI : 0, .14); }); } ciz();
      return { basla: async function () { while (v < n) { var o = {}, ad = {}; kar.forEach(function (z, i) { if (z >= v) { o['z' + z] = s.sol[i]; ad['z' + z] = l[z][0]; } }); await b.tikla(dil('Sıradaki adım? (', 'Next step? (') + (v + 1) + '/' + n + ')', o, 'z' + v, { genel: l[v][2] }, ad); v++; ciz(); M.ses.tak(); } b.gorev(''); } };
    }
    return { sirala: sirala, sahne: sahne, kadraj: kadraj, kaydirac: kaydirac, ac: ac, olunca: olunca, dugme: dugme, sor: sor, sinav: sinav };
  }
  return { Y: Y, SARI: SARI, MAVI: MAVI, GRI: GRI, KIRMIZI: KIRMIZI, YESIL: 0x5fe0a0, renk: renk, levha: levha, isikli: isikli, boya: boya, lab: lab, tel: tel, kol: kol, kutu: kutu, satir: satir, tablo: tablo, yonet: yonet };
})();
