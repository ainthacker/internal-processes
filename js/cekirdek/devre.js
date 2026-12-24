/* Transistör, kapı ve toplayıcı mantığı. Ekrandan bağımsızdır, test edilir. */
(function (g) {
  'use strict';
  var ESIK = 0.4; // örnek eşik gerilimi, 1 V besleme için
  // N tipi girişi 1 iken, P tipi girişi 0 iken iletir. ariza: 'kesik' ya da 'yapisik'
  function iletir(tip, giris, ariza) { if (ariza === 'kesik') return false; if (ariza === 'yapisik') return true; return tip === 'N' ? giris === 1 : giris === 0; }
  // Çıkışın beslemeye ve toprağa bağlı olup olmadığına göre sonucu
  function cikis(ust, alt) { return ust && alt ? 'kisa' : ust ? 1 : alt ? 0 : 'bos'; }
  function not(ustTip, altTip, a) { var u = iletir(ustTip, a), l = iletir(altTip, a), c = cikis(u, l); return { ust: u, alt: l, cikis: c, zayif: (c === 1 && ustTip === 'N') || (c === 0 && altTip === 'P') }; }
  function nand(a, b, ariza) {
    ariza = ariza || {}; var t = { PA: iletir('P', a, ariza.PA), PB: iletir('P', b, ariza.PB), NA: iletir('N', a, ariza.NA), NB: iletir('N', b, ariza.NB) };
    return { t: t, cikis: cikis(t.PA || t.PB, t.NA && t.NB) };
  }
  function topla1(a, b, elde) { var t = a + b + elde; return { toplam: t & 1, elde: t >> 1 }; }
  function oku(v) { return v <= .3 ? 0 : v >= .7 ? 1 : null; } // 1 V beslemede %30 / %70
  g.Devre = { ESIK: ESIK, iletir: iletir, cikis: cikis, not: not, nand: nand, topla1: topla1, oku: oku };
})(this);
