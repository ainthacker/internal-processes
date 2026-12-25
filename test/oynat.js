/* Bölümleri kendi kendine oynayan deneme betiği. Oyun sayfasının konsolunda çalıştırılır:
   var s = document.createElement('script'); s.src = 'test/oynat.js'; document.body.append(s);  sonra Oynat.b2() gibi. */
var Oynat = (function () {
  var L = []; setInterval(M.kare, 30); // panel gizliyken de kareler ilerlesin
  window.addEventListener('error', function (e) { L.push('ERR ' + e.message); }); var ce = console.error; console.error = function (e) { L.push('CE ' + (e && e.stack || e)); ce.apply(console, arguments); };
  var E = function (i) { return document.getElementById(i); }, B = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 120); }); };
  async function kadar(f) { var t = Date.now(); while (!f()) { if (Date.now() - t > 25000) throw new Error('zaman aşımı ' + f + ' | ' + E('gorev').innerText + ' | ' + K()); await B(); } }
  function K() { return E('konusma').hidden ? '' : E('konusma').innerText.replace(/\s+/g, ' ').slice(0, 200); }
  // İngilizcede: bölümün iki dildeki dosyasını yan yana okuyup Türkçe etiketin İngilizcesini bulur (b2-b5 için)
  var cift = [], YAZI = /'((?:\\.|[^'\\\n])*)'/g;
  async function hazirla(ad) { if (Dil.kod !== 'en') return; var l = await Promise.all(['', 'en/'].map(async function (k) { var s = await (await fetch('js/bolumler/' + k + ad + '.js')).text(), a = [], m; while (m = YAZI.exec(s)) a.push(m[1].replace(/\\'/g, '\'').replace(/<[^>]*>/g, '')); return a; })); if (l[0].length !== l[1].length) throw new Error('yazı sayısı farklı: ' + l[0].length + ', ' + l[1].length); cift = l[0].map(function (t, i) { return [t, l[1][i]]; }); }
  function cev(t) { if (/^[0-9]*$/.test(t) || t === 'Devam' || t === 'Bölümü' || !cift.length || cift.some(function (x) { return x[0].indexOf(t) === 0 && x[1].indexOf(t) === 0; })) return t; var e = /^Bu basamağa (.) yaz, carry (.)$/.exec(t); if (e) return 'Write ' + e[1] + ' here, carry ' + e[2]; var c = cift.filter(function (x) { return x[0] === t; })[0] || cift.filter(function (x) { return x[0].indexOf(t) === 0; })[0] || cift.filter(function (x) { return x[0].indexOf(t) > 0; })[0]; return c ? c[1].slice(0, 24).trim() : t; }
  function dg(t) { t = cev(t); if (t === 'Devam') t = dil('Devam', 'Continue'); if (t === 'Bölümü') t = dil('Bölümü', 'Finish the chapter'); return [].find.call(document.querySelectorAll('button'), function (b) { return b.offsetParent && !b.disabled && !E('menu').contains(b) && (t === dil('Devam', 'Continue') ? b.textContent === t : b.textContent.indexOf(t) === 0); }); }
  async function bas(t) { await kadar(function () { return dg(t); }); dg(t).click(); await B(60); }
  async function uc(id) { await kadar(function () { return M.secilir()[id]; }); M.secilir()[id].f(id); await B(60); }
  async function devam(not) { await kadar(function () { return dg('Devam'); }); L.push((not || '') + K()); dg('Devam').click(); await B(60); }
  async function foto(n) { O.dur = n; await B(3500); }
  async function son() { await bas('Bölümü'); await kadar(function () { return E('menu').innerText.indexOf(dil('tamamlandı', 'completed')) > 0; }); L.push('BİTTİ'); O.dur = 99; }
  function kos(i, f) { O.dur = 0; Oyun.oyna(i); O.p = hazirla(['', '2-ilk-saniyeler', '3-cipin-ici', '4-anahtar', '5-buyuk-depo'][i]).then(function () { return B(1000); }).then(f).catch(function (e) { L.push('HATA ' + e.message); O.dur = 99; }); }
  var O = { L: L, dur: 0, kadar: kadar, bas: bas, uc: uc, K: K, B: B,
    bekle: async function (n) { var t = Date.now(); while (O.dur < n && Date.now() - t < 27000) await B(); return L.splice(0).join('\n') + ' [' + O.dur + ']'; },
    // Parçaları bilgisayarın istediği sırayla takar; her parçadan önce düğmeye basıp arıza anlatımını okur
    b1: function () { kos(0, async function () {
      await devam(); await uc('dugme'); await devam(); await uc('cam'); await devam();
      for (var id of ['k24', 'k8', 'cpu', 'sogutucu', 'ram', 'gpu', 'kgpu', 'ssd']) {
        if (id !== 'k24') { await uc('dugme'); await devam(id + ' yok: '); }
        await uc(id); await kadar(function () { return !E('kart').hidden; }); if (id === 'gpu') await foto(1); E('kart').querySelector('.ana').click(); await uc('yuva-' + id);
        if (id === 'ram') { await kadar(function () { return document.querySelectorAll('#panel .sec button').length === 2; }); await foto(2); document.querySelectorAll('#panel .sec button')[1].click(); }
        await kadar(function () { return Dunya.takili[id] && M.secilir().dugme; }); }
      await uc('dugme'); await devam(); for (id of ['ram', 'ssd', 'psu', 'gpu']) { await uc(id); await B(300); } await son(); }); },
    b2: function () { kos(1, async function () {
      await devam(); await uc('dugme'); await devam(); await bas('Güç hazır'); L.push('erken: ' + K()); await kadar(function () { var d = dg('Güç hazır'); if (d) d.click(); return E('panel').hidden; });
      await devam(); await devam(); await uc('ram'); L.push('yanlış: ' + K()); await uc('ssd'); await uc('flash'); await devam(); await uc('ram'); await uc('gpu'); await kadar(function () { return dg('Devam'); }); await foto(1); await devam();
      await uc('ssd'); await bas('explorer'); L.push('yanlış: ' + K()); await bas('winload'); L.push('yanlış: ' + K());
      for (var f of ['bootmgfw', 'winload', 'ntoskrnl']) { await bas(f); await kadar(function () { return dg('Devam'); }); L.push(E('panel').innerText.replace(/\s+/g, ' ')); if (f === 'winload') await foto(2); await devam(); }
      await devam(); await devam(); await bas('smss'); await bas('winlogon'); await uc('monitor'); await devam(Ekran.mod() + ': '); await devam();
      for (var i = 0; i < 3; i++) { await kadar(function () { return E('gorev').innerText.indexOf(cev('Arıza ') + ' ' + (i + 1)) >= 0 && M.secilir().ram; }); var g = E('gorev').innerText, c = g.indexOf(dil('Üretici', 'manufacturer')) > 0 ? 'ssd' : Dunya.mb.userData.led.VGA.s.visible ? 'gpu' : 'ram'; L.push(g.slice(0, 50) + ' > ' + c + ' ' + Ekran.mod()); if (!i) await foto(3); await uc(c); await devam(); }
      await son(); }); },
    b3: function () { kos(2, async function () {
      await bas('Küçül'); await kadar(function () { return dg('Devam'); }); await foto(1); await devam();
      await uc('alu'); L.push('yanlış: ' + K()); await uc('rip'); await devam(); await uc('coz'); await devam(); await uc('ecx'); L.push('yanlış: ' + K()); await uc('eax'); await devam(); await devam();
      await uc('rip'); await uc('coz'); await uc('ecx'); await uc('rip'); await uc('coz'); await uc('alu'); await bas('ECX = 13'); L.push('yanlış: ' + K()); await foto(2); await bas('EAX = 13');
      await uc('rip'); await uc('coz'); await devam(); await bas('0'); await uc('rip'); await uc('coz'); await bas('0x10'); L.push('yanlış: ' + K()); await bas('0x0A'); await devam(); await devam();
      await bas('0x0A'); await bas('0x0A').catch(function () {}); L.push('ZF=1: ' + K()); await bas('0x10'); await devam(); await foto(3); await devam(); await bas('4'); await devam(); await son(); }); }
,
    b4: function () { kos(3, async function () {
      var ses = function (v) { var r = document.querySelector('#panel input'); r.value = v; r.oninput(); };
      await bas('Küçül'); await devam(); await kadar(function () { return document.querySelector('#panel input'); }); ses(.3); L.push(K()); await foto(1); ses(.9); await foto(2); await devam(); ses(.05); await devam(); await devam(); await devam();
      await uc('ust'); await uc('ust'); await uc('alt'); await bas('Circuit'); await kadar(function () { return K().indexOf(cev('input\'un aynısı')) >= 0; }); L.push(K()); await uc('ust'); await bas('Circuit'); await kadar(function () { return K().indexOf(cev('aynı tip')) >= 0; }); L.push(K()); await foto(3); await uc('alt'); await bas('Circuit'); await devam();
      await devam(); await uc('A'); L.push(K()); await foto(4); await uc('B'); await bas('Üstteki'); L.push(K()); await bas('Alttaki'); await devam();
      await devam(); for (var i of [1, 4, 6, 7]) await uc('bit' + i); await foto(5); await devam(); await kadar(function () { return document.querySelector('#panel input'); }); ses(.2); await B(1500); L.push(K()); ses(.6); await foto(6); await devam(); await bas('Taşırdı'); await devam();
      await devam(); await bas('Bu basamağa 0 yaz, carry 0'); L.push(K()); await bas('Bu basamağa 1 yaz, carry 0'); await foto(7); await bas('Bu basamağa 0 yaz, carry 1'); await bas('Bu basamağa 1 yaz, carry 0'); await kadar(function () { return E('gorev').innerText.indexOf(dil('8\'ler', '8\'s')) === 0; }); await bas('Bu basamağa 1 yaz, carry 0'); await foto(8); await devam();
      await devam(); for (i = 0; i < 3; i++) { await kadar(function () { return E('gorev').innerText.indexOf(' ' + (i + 1)) > 0 && M.secilir().PA; }); var suc = null; for (var s of ['A', 'B', 'A', 'B']) { await uc(s); }
        // Suçluyu yalnızca görünenden bul: anahtarın durumu ile kuralı karşılaştır
        for (s of ['A', 'B', 'A', 'B']) { for (var t of ['PA', 'PB', 'NA', 'NB']) { var o = O.sahne()[t], v = O.sahne()[t[1]].v; if (o.ilet !== Devre.iletir(t[0], v)) suc = t; } await uc(s); }
        L.push('bozuk: ' + suc); if (!i) await foto(9); await uc(suc); await devam(); }
      await son(); }); },
    b5: function () { kos(4, async function () {
      var gor = function (t) { return kadar(function () { return E('gorev').innerText.indexOf(cev(t)) >= 0; }); };
      await bas('Küçül'); await devam(); await uc('WL'); await uc('WL'); await uc('BL'); await uc('WL'); await gor('Kap doldu'); await foto(1); await uc('WL'); await devam();
      await devam(); await gor(dil('20 saniye', '20 seconds')); await kadar(function () { return K().indexOf(cev('Geç kaldın')) === 0; }); L.push(K()); await devam(); await gor(dil('20 saniye', '20 seconds')); var bitti = false; for (var z = 0; !bitti && z < 40; z++) { var d = dg('Refresh'); if (d) d.click(); if (z === 1) O.dur = 2; await B(1500); bitti = !!dg('Devam'); } await devam(); await bas('Fişi'); await kadar(function () { return dg('Devam'); }); await foto(3); await devam();
      await devam(); await bas('1 yaz'); await foto(4); await gor('0 yazmayı'); await bas('0 yaz'); await devam(); await bas('SRAM da'); L.push(K()); await bas('Bir bit'); await devam();
      await devam(); await uc('sutun2'); L.push(K()); await uc('satir2'); L.push(K()); await uc('satir1'); await B(1500); await foto(5); await uc('sutun2'); await devam(); await uc('satir1'); L.push(K()); await uc('sutun1'); await devam(); await uc('sutun1'); L.push(K()); await uc('satir3'); await B(1500); await uc('sutun1'); await devam();
      await devam(); for (var s of ['L1', 'L2', 'L3', 'RAM']) { await uc(s); await B(s === 'RAM' ? 5000 : 1700); } await foto(6); await bas('3 dakikadan'); await devam();
      await devam(); for (var i = 0; i < 16; i++) { await uc('s' + ((i & 3) * 4 + (i >> 2))); await B(850); if (i === 5) await foto(7); } await devam(); await gor('16 sayının'); await kadar(function () { return M.secilir().s0; }); for (i = 0; i < 16; i++) { await uc('s' + i); await B(850); } await devam();
      await bas('Aynı:'); L.push(K()); await bas('Çok fazla'); await devam(); await devam();
      for (var c of 'MHMHMMH') { await kadar(function () { return dg('Hit'); }); if (c === 'H') { await bas('Miss'); L.push(K()); await bas('Hit'); } else await bas('Miss'); await B(300); } await kadar(function () { return dg('Bölümü'); }); await foto(8); await son(); }); },
    // Herhangi bir bölümü oynatır: önce yanlış, sonra doğru şıkkı dener. adim(n): n hareket yapar.
    ac: async function (i) { L.length = 0; O.no = 0; Oyun.oyna(i); await B(1500); },
    adim: async function (n) {
      var t = Date.now(), bos = 0;
      while (n > 0 && Date.now() - t < 26000) {
        var bt = [].filter.call(document.querySelectorAll('#panel button, #konusma button'), function (b) { return b.offsetParent && !b.disabled; }), y, d, ip = typeof Oyun.ipucu === 'function' ? Oyun.ipucu() : Oyun.ipucu;
        if (!E('menu').hidden && E('menu').innerText.indexOf(dil('tamamlandı', 'completed')) > 0) { L.push('BİTTİ'); break; }
        if (d = dg('Devam') || dg('Bölümü')) { L.push('· ' + K()); d.click(); } else if (y = bt.filter(function (b) { return b.dogru === false; })[0]) { y.click(); L.push('  ✗ ' + y.textContent + ' → ' + K()); await B(60); d = bt.filter(function (b) { return b.dogru; })[0]; L.push('  ✓ ' + d.textContent); d.click(); }
        else if (ip && M.secilir()[ip]) { var ys = Object.keys(M.secilir()).filter(function (k) { return k !== ip; })[0]; if (ys && !O.yanlissiz && O.sonIp !== ip) { O.sonIp = ip; M.secilir()[ys].f(ys); L.push('  ✗ ' + ys + ' → ' + K()); await B(60); } if (M.secilir()[ip]) M.secilir()[ip].f(ip); L.push('  > ' + ip); }
        else if (d = bt.filter(function (b) { return b.className === 'ana'; })[0]) { L.push('  [' + d.textContent + ']'); d.click(); }
        else { if (++bos > 150) { L.push('TAKILDI ' + E('gorev').innerText + ' | ' + K() + ' | ' + Object.keys(M.secilir())); break; } await B(100); continue; }
        bos = 0; n--; O.no++; await B(350); }
      return L.splice(0).join('\n') + ' [' + O.no + ']'; },
    sahne: function () { var s = M.secilir(), r = {}; Object.keys(s).forEach(function (k) { r[k] = s[k].nesne; }); return r; }
  }; return O;
})();
