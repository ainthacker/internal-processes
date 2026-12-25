/* Oyun akışı: menü, bölümler, kayıt, konuşma ve görev kutuları. */
var h = function (etiket, oz) {
  var e = document.createElement(etiket);
  for (var k in oz || {}) { if (k === 'cls') e.className = oz[k]; else if (k === 'html') e.innerHTML = oz[k]; else e[k] = oz[k]; }
  for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) e.append(arguments[i]);
  return e;
};
var Oyun = (function () {
  'use strict';
  var T = THREE, bolumler = [], nesil = 0, simdiki = -1, ANAHTAR = 'bilgisayarin-icinde-2', GUN = 864e5, ARA = [1, 3, 7, 16, 35], V = function (a, b, c) { return new T.Vector3(a, b, c); };
  var kayit = { biten: 0, kart: {}, ses: true }; try { Object.assign(kayit, JSON.parse(localStorage.getItem(ANAHTAR) || '{}')); } catch (e) { /* kayıt yok */ }
  function sakla() { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) { /* özel pencere */ } }
  function el(id) { return document.getElementById(id); }
  function temizle() { ['konusma', 'kart', 'panel', 'gorev', 'durBtn'].forEach(function (i) { el(i).hidden = true; }); M.secme(); M.incele(null); }
  function perde(v) { el('perde').style.opacity = v ? 1 : 0; return M.bekle(650); }
  var SIRADAKI = [];
  var HEPSI = /[?&]hepsi/.test(location.search); // deneme için: adresin sonuna ?hepsi yazınca bütün bölümler açılır

  /* Bölümün kullandığı araçlar. Bölümden çıkılınca bekleyen hiçbir şey devam etmez. */
  function Baglam(n) {
    var b = { V: V };
    function k(p) { return new Promise(function (ok) { Promise.resolve(p).then(function (v) { if (n === nesil) ok(v); }); }); }
    b.koru = k;
    b.bekle = function (ms) { return k(M.bekle(ms)); };
    b.kamera = function (p, h2, ms) { return k(M.kamera(V.apply(0, p), V.apply(0, h2), ms)); };
    b.tasi = function () { return k(Dunya.tasi.apply(0, arguments)); };
    b.perde = function (v) { return k(perde(v)); };
    b.gorev = function (s, alt) { var g = el('gorev'); g.hidden = !s; g.textContent = s || ''; if (alt) g.append(h('small', {}, alt)); };
    // ek: {gercek, tur, dugme}. Oyuncu Devam'a basınca biter.
    b.soyle = function (s, ek) {
      ek = ek || {}; var kn = el('konusma');
      return k(new Promise(function (ok) {
        kn.className = ek.tur || ''; kn.textContent = ''; kn.hidden = false; if (ek.tur === 'kotu') M.ses.hata(); if (ek.tur === 'iyi') M.ses.iyi();
        var d = h('button', { cls: 'ana', onclick: function () { kn.hidden = true; M.ses.tik(); ok(); } }, ek.dugme || dil('Devam', 'Continue'));
        kn.append(h('p', { html: s })); if (ek.gercek) kn.append(h('p', { cls: 'gercek' }, dil('Gerçekte: ', 'In reality: ') + ek.gercek)); kn.append(h('div', { cls: 'alt' }, d)); d.focus();
      }));
    };
    // Kısa uyarı: oyunu durdurmaz
    b.uyar = function (s, tur) { var kn = el('konusma'); kn.className = tur || ''; kn.textContent = ''; kn.append(h('p', { html: s })); kn.hidden = false; if (tur === 'kotu') M.ses.hata(); if (tur === 'iyi') M.ses.iyi(); };
    b.sus = function () { el('konusma').hidden = true; };
    b.panel = function (baslik) { var p = el('panel'); p.textContent = ''; p.hidden = false; if (baslik) p.append(h('h2', {}, baslik)); for (var i = 1; i < arguments.length; i++) p.append(arguments[i]); return p; };
    b.panelKapat = function () { el('panel').hidden = true; };
    // Panelde seçenek sorusu. secenekler: [yazı, doğru mu, yanlışsa açıklama]
    b.secenek = function (soru, secenekler, baslik) {
      return k(new Promise(function (ok) { var s = h('div', { cls: 'sec' }); secenekler.forEach(function (o) { s.append(h('button', { dogru: !!o[1], onclick: function () { if (!o[1]) { this.disabled = true; return b.uyar(o[2], 'kotu'); } b.sus(); M.ses.iyi(); b.panelKapat(); ok(); } }, o[0])); }); b.panel(baslik, h('p', { html: soru }), s); }));
    };
    // 3D sahnede doğru parçaya tıklatır. nesneler: {id: nesne}
    b.tikla = function (soru, nesneler, dogru, yanlis, adlar) {
      b.gorev(soru); var hata = 0, dur = null; Oyun.ipucu = dogru;
      return k(new Promise(function (ok) { M.secme(); Object.keys(nesneler).forEach(function (id) { M.sec(id, nesneler[id], (adlar || Dunya.AD)[id], function () {
        if (id !== dogru) { hata++; b.uyar((yanlis && (yanlis[id] || yanlis.genel)) || dil('Bu değil. Görevini düşün.', 'Not this one. Think about your task.'), 'kotu'); if (hata === 2) dur = isaret(nesneler[dogru]); return; }
        if (dur) dur(); Oyun.ipucu = null; M.secme(); b.sus(); M.ses.iyi(); ok(); }); }); }));
    };
    function isaret(o) { var s = M.isilti(0xffb45e, 1.4); M.sahne().add(s); new T.Box3().setFromObject(o).getCenter(s.position); s.material.depthTest = false; var d = M.her(function (_, t) { if (n !== nesil) return son(); s.material.opacity = .45 + Math.sin(t * 5) * .35; }); function son() { d(); M.sahne().remove(s); } return son; }
    b.paket = function (p, renk, adet, ms) { return k(M.paket(p.map(function (a) { return a.isVector3 ? a : V.apply(0, a); }), renk, adet, ms)); };
    b.nesneler = function (l) { var o = {}; l.forEach(function (i) { o[i] = Dunya.nesne(i); }); return o; };
    b.gecerli = function () { return n === nesil; };
    return b;
  }

  function sesYazi() { return dil('Ses: ', 'Sound: ') + (kayit.ses ? dil('açık', 'on') : dil('kapalı', 'off')); }
  function menuAc(dolu) { var m = el('menu'); m.textContent = ''; m.hidden = false; m.className = dolu ? 'dolu' : ''; m.scrollTop = 0; return m; }
  function anaMenu() {
    nesil++; simdiki = -1; temizle(); Dunya.kur(true); if (Oyun.cikis) { Oyun.cikis(); Oyun.cikis = null; }
    Dunya.guc(true); M.ses.fan(false); Ekran.goster('masaustu'); M.bakis.serbest = false; Dunya.kasa.userData.cam.visible = false;
    M.kamera(V(-1.2, 3.9, 11), V(-1.1, 2.1, 0), 10); var n = nesil, dur = M.her(function (_, t) { if (n !== nesil) return dur(); M.bakis.a = -.02 + Math.sin(t * .13) * .17; });
    perde(false); var m = menuAc(), sonraki = Math.min(kayit.biten, bolumler.length - 1), v = vadeli().length;
    m.append(h('h1', {}, dil('Bilgisayarın İçinde', 'Inside the Computer')), h('p', { cls: 'slogan' }, dil('Kasayı aç, parçaları tak, chip\'in içine in. Bir bilgisayarın nasıl çalıştığını onu kendin çalıştırarak öğren.', 'Open the case, install the parts, go down into the chip. Learn how a computer works by running it yourself.')),
      h('div', { cls: 'liste' }, h('button', { cls: 'ana', onclick: function () { oyna(sonraki); } }, kayit.biten ? (kayit.biten >= bolumler.length ? dil('Son bölümü yeniden oyna', 'Replay the last chapter') : dil('Devam et', 'Continue')) : dil('Oyuna başla', 'Start the game')),
        h('button', { onclick: bolumSec }, dil('Bölümler', 'Chapters')), h('button', { onclick: defter }, dil('Defter', 'Notebook') + (v ? ' (' + v + dil(' tekrar)', ' to review)') : '')),
        h('button', { onclick: function () { kayit.ses = !kayit.ses; M.ses.ac(kayit.ses); sakla(); this.textContent = sesYazi(); } }, sesYazi()),
        h('button', { onclick: dilSec }, dil('Dil / Language', 'Language / Dil'))));
  }
  function dilSec() {
    var m = menuAc(true), l = h('div', { cls: 'liste' });
    Dil.diller.forEach(function (d) { var secili = d[0] === Dil.kod; l.append(h('button', { cls: secili ? 'ana' : '', lang: d[0], ariaPressed: String(secili), onclick: function () { if (secili) anaMenu(); else Dil.sec(d[0]); } }, d[1] + (secili ? ' ✓' : ''))); });
    m.append(h('h2', {}, dil('Dil seç', 'Choose a language')), l, h('p', { cls: 'slogan', style: 'margin-top:24px' }, dil('İlerlemen ve defterin iki dilde ortaktır.', 'Your progress and notebook are shared between the languages.')), h('button', { onclick: anaMenu }, dil('Geri', 'Back')));
  }
  function bolumSec() {
    var m = menuAc(true), l = h('div', { cls: 'bolumler' });
    bolumler.forEach(function (b, i) { var kilit = i > kayit.biten && !HEPSI; l.append(h('button', { cls: 'bolum', disabled: kilit, onclick: function () { oyna(i); } }, h('div', { cls: 'no' }, String(i + 1)), h('div', {}, h('b', {}, b.ad), h('span', {}, kilit ? dil('Önce önceki bölümü bitir', 'Finish the previous chapter first') : b.ozet)), h('em', {}, i < kayit.biten ? dil('Tamamlandı', 'Completed') : ''))); });
    m.append(h('h2', {}, dil('Bölümler', 'Chapters')), l, SIRADAKI.length ? h('p', { cls: 'slogan' }, dil('Sırada yapılacak bölümler: ', 'Upcoming chapters: ') + SIRADAKI.join(', ') + '.') : '', h('button', { onclick: anaMenu }, dil('Geri', 'Back')));
  }
  function tumKartlar() { var l = []; bolumler.forEach(function (b, i) { if (i < kayit.biten) b.kartlar.forEach(function (k, j) { l.push({ id: (b.id || i) + '.' + j, k: k, b: b }); }); }); return l; }
  function vadeli() { return tumKartlar().filter(function (x) { var d = kayit.kart[x.id]; return !d || d.vade <= Date.now(); }); }
  function defter() {
    var m = menuAc(true), v = vadeli(), t = tumKartlar(); m.append(h('h2', {}, dil('Defter', 'Notebook')));
    if (!t.length) m.append(h('p', { cls: 'slogan' }, dil('Defterin boş. Bir bölümü bitirdiğinde öğrendiklerin buraya yazılır ve unutmaman için aralıklarla yeniden sorulur.', 'Your notebook is empty. When you finish a chapter, what you learned is written here and asked again at intervals so that you do not forget it.')));
    if (v.length) { var q = v[0], alan = h('div', { cls: 'alt2' });
      var yaz = function (bildi) { var d = kayit.kart[q.id] || { kutu: -1 }; d.kutu = bildi ? Math.min(d.kutu + 1, 4) : -1; d.vade = Date.now() + (bildi ? ARA[d.kutu] * GUN : 6e4); kayit.kart[q.id] = d; sakla(); defter(); };
      m.append(h('p', { cls: 'slogan' }, dil('Hatırlıyor musun? Önce kendin cevapla. Kalan: ', 'Do you remember? Answer it yourself first. Remaining: ') + v.length), h('p', { html: '<b>' + q.k[0] + '</b>' }), alan);
      alan.append(h('button', { cls: 'ana', onclick: function () { alan.replaceWith(h('div', {}, h('p', {}, q.k[1]), h('div', { cls: 'alt2' }, h('button', { cls: 'ana', onclick: function () { yaz(true); } }, dil('Biliyordum', 'I knew it')), h('button', { onclick: function () { yaz(false); } }, dil('Bilmiyordum', 'I did not know it'))))); } }, dil('Cevabı göster', 'Show the answer'))); }
    else if (t.length) { m.append(h('p', { cls: 'slogan' }, dil('Bugünlük tekrar bitti. Bütün notların aşağıda.', 'Today\'s review is done. All your notes are below.'))); var l = h('div', { cls: 'kartlar' }); t.forEach(function (x) { l.append(h('details', {}, h('summary', {}, x.k[0]), h('p', {}, x.k[1]))); }); m.append(l); }
    m.append(h('p', {}, h('button', { onclick: anaMenu }, dil('Geri', 'Back'))));
  }
  function oyna(i) {
    var n = ++nesil; simdiki = i; perde(true).then(function () {
      if (n !== nesil) return; if (Oyun.cikis) { Oyun.cikis(); Oyun.cikis = null; }
      temizle(); el('menu').hidden = true; M.bakis.serbest = true; el('durBtn').hidden = false; var b = Baglam(n);
      bolumler[i].oyna(b).then(function () { if (n === nesil) bitir(i); }, function (e) { console.error(e); });
    });
  }
  function bitir(i) {
    nesil++; temizle(); kayit.biten = Math.max(kayit.biten, i + 1); sakla(); M.ses.iyi(); var b = bolumler[i], m = menuAc(true), u = h('ul', { cls: 'ogren' }); b.ogren.forEach(function (o) { u.append(h('li', {}, o)); });
    m.append(h('p', { cls: 'slogan', style: 'margin:0' }, dil('Bölüm ', 'Chapter ') + (i + 1) + dil(' tamamlandı', ' completed')), h('h2', {}, b.ad), h('p', {}, dil('Artık şunları biliyorsun:', 'You now know:')), u, h('p', { cls: 'slogan' }, dil('Bu bilgiler defterine eklendi.', 'These were added to your notebook.')),
      h('div', { cls: 'alt2' }, i + 1 < bolumler.length ? h('button', { cls: 'ana', onclick: function () { oyna(i + 1); } }, dil('Sonraki bölüm: ', 'Next chapter: ') + bolumler[i + 1].ad) : null, h('button', { onclick: anaMenu }, dil('Ana menü', 'Main menu'))));
  }
  function duraklat() {
    if (simdiki < 0 || el('durBtn').hidden) return; if (!el('menu').hidden) { el('menu').hidden = true; return; }
    var m = menuAc(true); m.append(h('h2', {}, dil('Duraklatıldı', 'Paused')), h('div', { cls: 'liste' }, h('button', { cls: 'ana', onclick: duraklat }, dil('Oyuna dön', 'Back to the game')), h('button', { onclick: function () { oyna(simdiki); } }, dil('Bölümü baştan başlat', 'Restart the chapter')), h('button', { onclick: anaMenu }, dil('Ana menü', 'Main menu'))), h('p', { cls: 'slogan', style: 'margin-top:24px' }, dil('Sürükle: çevrene bak. Tekerlek: yaklaş ya da uzaklaş. Tıkla: dokun.', 'Drag: look around. Wheel: zoom in or out. Click: touch.')));
  }
  return {
    ekle: function (b) { bolumler.push(b); }, oyna: oyna, menu: anaMenu, cikis: null, ipucu: null, bolumler: bolumler,
    basla: function () {
      el('durBtn').ariaLabel = dil('Oyunu duraklat', 'Pause the game'); el('tuval').ariaLabel = dil('3D bilgisayar sahnesi', '3D computer scene');
      try { M.basla(); } catch (e) { el('perde').hidden = true; menuAc(true).append(h('h2', {}, dil('3D görüntü açılamadı', 'Could not start 3D graphics')), h('p', {}, dil('Bu oyun WebGL kullanır. Browser\'ında hardware acceleration\'ı açıp yeniden dene.', 'This game uses WebGL. Turn on hardware acceleration in your browser and try again.'))); return; }
      M.ses.ac(kayit.ses); el('durBtn').onclick = duraklat; addEventListener('keydown', function (e) { if (e.key === 'Escape') duraklat(); }); Dunya.ilk(); anaMenu();
    }
  };
})();
