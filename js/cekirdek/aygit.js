/* 10-13. bölümlerin mantığı: sayfa tabloları, IRQL, disk, FTL, NTFS data run, journal. Ekrandan bağımsızdır, test edilir. */
(function (g) {
  'use strict';
  function parca(n, kay, bit) { return Math.floor(n / Math.pow(2, kay)) % Math.pow(2, bit); }
  function va(n) { return { pml4: parca(n, 39, 9), pdpt: parca(n, 30, 9), pd: parca(n, 21, 9), pt: parca(n, 12, 9), ofset: parca(n, 0, 12) }; }
  // Erişimin sonucu: 'ok' ya da engelleyen bit
  function pte(e, o) { if (!e.p) return 'P'; if (o.user && !e.u) return 'U'; if (o.yaz && !e.w) return 'W'; if (o.calistir && e.nx) return 'NX'; return 'ok'; }
  function TLB(n) { this.n = n; this.l = []; }
  TLB.prototype.bak = function (vpn) { var i = this.l.indexOf(vpn), h = i >= 0; if (h) this.l.splice(i, 1); else if (this.l.length >= this.n) this.l.shift(); this.l.push(vpn); return h; };
  function keser(simdiki, gelen) { return gelen > simdiki; }
  function yol(bas, sira) { var t = 0; sira.forEach(function (x) { t += Math.abs(x - bas); bas = x; }); return t; }

  /* --- FTL: sayfa sayfa yazılır, blok blok silinir --- */
  function Ftl(blok, sayfa) { this.s = []; for (var b = 0; b < blok; b++) { this.s.push([]); for (var p = 0; p < sayfa; p++) this.s[b].push(null); } this.harita = {}; this.acik = 0; this.host = this.nand = 0; }
  Ftl.prototype.yer = function () { var p = this.s[this.acik].indexOf(null); return p < 0 ? null : [this.acik, p]; };
  Ftl.prototype.koy = function (lba) { var y = this.yer(), e = this.harita[lba]; if (!y) return null; if (e) this.s[e[0]][e[1]].eski = true; this.s[y[0]][y[1]] = { lba: lba, eski: false }; this.harita[lba] = y; this.nand++; return y; };
  Ftl.prototype.yaz = function (lba) { this.host++; return this.koy(lba); };
  Ftl.prototype.trim = function (lba) { var e = this.harita[lba]; if (e) { this.s[e[0]][e[1]].eski = true; delete this.harita[lba]; } };
  Ftl.prototype.eski = function (b) { return this.s[b].filter(function (x) { return x && x.eski; }).length; };
  Ftl.prototype.topla = function (b, hedef) { this.acik = hedef; var t = this, n = 0; this.s[b].forEach(function (x) { if (x && !x.eski) { t.koy(x.lba); n++; } }); this.s[b] = this.s[b].map(function () { return null; }); return n; };

  // NTFS data run: [başlık][uzunluk][işaretli, bir öncekine göre başlangıç]
  function run(d) { var l = [], i = 0, lcn = 0; while (i < d.length && d[i]) { var a = d[i] & 15, b = d[i] >> 4, u = 0, o = 0, k; i++; for (k = 0; k < a; k++) u += d[i + k] * Math.pow(256, k); i += a; for (k = 0; k < b; k++) o += d[i + k] * Math.pow(256, k); if (b && d[i + b - 1] & 128) o -= Math.pow(256, b); i += b; lcn += o; l.push({ uz: u, lcn: lcn }); } return l; }
  // Çökme sonrası: commit'i görülen işlem redo, görülmeyen undo
  function kurtar(log) { var son = {}; log.forEach(function (k) { son[k[0]] = k[1] === 'commit' ? 'redo' : son[k[0]] || 'undo'; }); return son; }
  g.Aygit = { va: va, pte: pte, TLB: TLB, keser: keser, yol: yol, Ftl: Ftl, run: run, kurtar: kurtar };
})(this);
