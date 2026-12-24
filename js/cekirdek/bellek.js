/* RAM ve cache mantığı. Ekrandan bağımsızdır, test edilir. */
(function (g) {
  'use strict';
  // Örnek gecikmeler (CPU cycle'ı). Gerçek değerler işlemciye göre değişir.
  var CYCLE = { L1: 4, L2: 14, L3: 45, RAM: 200 };
  // Doldurulduktan t saniye sonra kalan yük; yari: yükün yarıya inme süresi
  function sarj(v, t, yari) { return v * Math.pow(.5, t / yari); }
  function oku(v) { return v > .5 ? 1 : 0; }
  function adres(a) { return { satir: a >> 2, sutun: a & 3 }; } // 4 bitlik adres: üst 2 bit satır, alt 2 bit sütun
  // Her line'ı her yere koyabilen, en uzun süredir kullanılmayanı atan küçük cache
  function Cache(yer) { this.yer = yer; this.raf = []; this.sira = []; for (var i = 0; i < yer; i++) this.raf.push(null); this.toplam = this.hit = this.miss = 0; }
  Cache.prototype.var_ = function (line) { return this.raf.indexOf(line) >= 0; };
  Cache.prototype.oku = function (line) {
    var i = this.raf.indexOf(line), h = i >= 0, atilan = null;
    if (!h) { i = this.raf.indexOf(null); if (i < 0) { atilan = this.sira[0]; i = this.raf.indexOf(atilan); this.sira.shift(); } this.raf[i] = line; }
    else this.sira.splice(this.sira.indexOf(line), 1);
    this.sira.push(line); this[h ? 'hit' : 'miss']++; this.toplam += h ? CYCLE.L1 : CYCLE.RAM; return { hit: h, raf: i, atilan: atilan };
  };
  g.Bellek = { CYCLE: CYCLE, sarj: sarj, oku: oku, adres: adres, Cache: Cache };
})(this);
