/* Bit, voltaj ve seri iletim mantığı. Ekrandan bağımsızdır. */
(function (g) {
  'use strict';
  var VDD = 3.3, VIL = 0.3 * VDD, VIH = 0.7 * VDD; // 3,3 V CMOS için yaygın %30 / %70 kuralı

  function oku(v) { return v <= VIL ? 0 : v >= VIH ? 1 : null; } // null: belirsiz bölge
  function bitler(n) { var a = []; for (var i = 7; i >= 0; i--) a.push((n >> i) & 1); return a; } // önce bit 7
  function sayi(b) { return b.reduce(function (t, x) { return t * 2 + x; }, 0); }
  function isaretli(n) { return n > 127 ? n - 256 : n; } // two's complement
  function hex(n, b) { return n.toString(16).toUpperCase().padStart(b || 2, '0'); }
  // UART 8N1: start (0), 8 veri biti (önce bit 0), stop (1)
  function uart(n) { return [0].concat(bitler(n).reverse(), [1]); }
  function uartCoz(c) {
    if (c.length !== 10 || c[0] !== 0 || c[9] !== 1) return null;
    return sayi(c.slice(1, 9).reverse());
  }
  function parity(b) { return b.reduce(function (t, x) { return t ^ x; }, 0); } // even parity biti
  function degil(a) { return a ? 0 : 1; }
  function nand(a, b) { return a && b ? 0 : 1; }

  g.Bit = { VDD: VDD, VIL: VIL, VIH: VIH, oku: oku, bitler: bitler, sayi: sayi, isaretli: isaretli,
    hex: hex, uart: uart, uartCoz: uartCoz, parity: parity, degil: degil, nand: nand };
})(this);
