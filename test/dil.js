/* Türkçe ve İngilizce bölümler aynı kodu taşımalı: yalnızca yazılar farklı olabilir. */
(function () {
  var AD = /Dil\.bolumler\(\[([^\]]*)\]/.exec(read('index.html'))[1].match(/[\w-]+/g), secili = (typeof arguments_ !== 'undefined' ? arguments_ : []), hata = 0;
  var YAZI = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g;
  function iskelet(s) { s = s.replace(YAZI, function (m) { return m[0] === '/' ? '' : '§'; }).replace(/\s+/g, ' '); var e; do { e = s; s = s.replace(/§ ?\+ ?/g, '').replace(/ ?\+ ?§/g, ''); } while (e !== s); return s; }
  function kimlik(s) { var l = {}; (s.match(YAZI) || []).forEach(function (m) { if (m[0] !== '/' && /^.[a-z]+[A-Za-z0-9_]*.$/.test(m)) l[m] = (l[m] || 0) + 1; }); return l; }
  AD.forEach(function (ad) {
    if (secili.length && secili.indexOf(ad) < 0) return;
    var a, b; try { a = read('js/bolumler/' + ad + '.js'); b = read('js/bolumler/en/' + ad + '.js'); } catch (e) { hata++; return print('EKSİK: en/' + ad + '.js'); }
    var x = iskelet(a), y = iskelet(b);
    if (x !== y) { hata++; for (var i = 0; x[i] === y[i]; i++); print('KOD FARKLI: ' + ad + '\n  tr: …' + x.slice(Math.max(0, i - 70), i + 70) + '\n  en: …' + y.slice(Math.max(0, i - 70), i + 70)); }
    // İngilizce dosyada Türkçe harf kalmamalı
    b.replace(YAZI, function (m) { if (m[0] !== '/' && /[çğışöüÇĞİŞÖÜ]/.test(m)) { hata++; print('TÜRKÇE HARF: ' + ad + ': ' + m.slice(0, 110)); } return m; });
    if (secili.length) { var k = kimlik(a), n = kimlik(b); Object.keys(k).forEach(function (t) { if (k[t] !== n[t]) print('  bak (id mi, yazı mı?): ' + t + ' tr ' + k[t] + ', en ' + (n[t] || 0)); }); }
  });
  print('Dil: ' + AD.length + ' bölüm, ' + hata + ' hata'); if (hata) quit(1);
})();
