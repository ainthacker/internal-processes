/* Dil seçimi. Ortak dosyalardaki yazılar dil('Türkçe', 'English') ile, bölümler js/bolumler/ ya da js/bolumler/en/ klasöründen gelir. */
var Dil = (function () {
  'use strict';
  var ANAHTAR = 'bilgisayarin-icinde-dil', kod = 'tr', adres = typeof location === 'undefined' ? '' : location.search;
  try { kod = localStorage.getItem(ANAHTAR) || 'tr'; } catch (e) { /* kayıt yok */ }
  var m = /[?&]lang=(tr|en)\b/.exec(adres); if (m) kod = m[1]; if (kod !== 'en') kod = 'tr';
  return {
    kod: kod, diller: [['tr', 'Türkçe'], ['en', 'English']],
    // Seçimi saklar ve oyunu yeni dilde açar. Adreste lang yazıyorsa onu da değiştirir.
    sec: function (k) { try { localStorage.setItem(ANAHTAR, k); } catch (e) { /* özel pencere */ } var s = adres.replace(/([?&])lang=\w*&?/, '$1').replace(/[?&]$/, ''); location.href = location.pathname + s + (s ? '&' : '?') + 'lang=' + k; },
    // Ondalık işareti: 3,3 ya da 3.3
    sayi: function (s) { return kod === 'en' ? String(s).replace(',', '.') : String(s).replace('.', ','); },
    bolumler: function (l) { l.forEach(function (ad) { document.write('<script src="js/bolumler/' + (kod === 'en' ? 'en/' : '') + ad + '.js"><\/script>'); }); }
  };
})();
function dil(tr, en) { return Dil.kod === 'en' ? en : tr; }
