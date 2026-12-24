/* 14-19. bölümlerin mantığı: raster, derinlik, ağ, radyo, rolling code. Ekrandan bağımsızdır, test edilir. */
(function (g) {
  'use strict';
  /* --- 14: GPU --- */
  function kenar(a, b, x, y) { return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); }
  // Pikselin merkezi (x+.5, y+.5) için üç edge function değeri; hepsi pozitifse içeride
  function raster(u, x, y) { x += .5; y += .5; return [kenar(u[0], u[1], x, y), kenar(u[1], u[2], x, y), kenar(u[2], u[0], x, y)]; }
  function icinde(e) { return e[0] > 0 && e[1] > 0 && e[2] > 0; }
  function derinlik(l) { var z = 1; return l.map(function (d) { var y = d < z; if (y) z = d; return y; }); }
  function kareHizi(cpu, gpu) { return 1000 / Math.max(cpu, gpu); }
  /* --- 15: ağ --- */
  function ip(s) { return s.split('.').reduce(function (t, x) { return t * 256 + +x; }, 0); }
  function ayniAg(a, b, on) { var k = Math.pow(2, 32 - on); return Math.floor(ip(a) / k) === Math.floor(ip(b) / k); }
  // Internet checksum: 16 bitlik one's complement toplamın tersi
  function saglama(d) { var t = 0; for (var i = 0; i < d.length; i += 2) t += d[i] * 256 + (d[i + 1] || 0); while (t > 65535) t = t % 65536 + Math.floor(t / 65536); return 65535 - t; }
  function ipBaslik(ttl) { var d = [0x45, 0, 0, 0x34, 0x1C, 0x46, 0x40, 0, ttl, 6, 0, 0, 192, 168, 1, 37, 203, 0, 113, 10], s = saglama(d); d[10] = s >> 8; d[11] = s & 255; return d; }
  // Kümülatif ACK veren alıcı
  function Alici(bekle) { this.b = bekle; this.sakla = {}; }
  Alici.prototype.al = function (seq, boy) { this.sakla[seq] = boy; while (this.sakla[this.b]) { var u = this.sakla[this.b]; delete this.sakla[this.b]; this.b += u; } return this.b; };
  /* --- 16: RF --- */
  function dalgaBoyu(mhz) { return 299.792458 / mhz; } // metre
  // t: bit cinsinden zaman. Her bitte tam sayıda tur vardır.
  function modul(tip, bitler, t) { var b = bitler[Math.min(bitler.length - 1, Math.floor(t))], w = 2 * Math.PI * t; return tip === 'ASK' ? (b ? 1 : .2) * Math.sin(3 * w) : tip === 'FSK' ? Math.sin((b ? 5 : 2) * w) : (b ? 1 : -1) * Math.sin(3 * w); }
  var GRAY = ['00', '01', '11', '10'];
  function takim(n) { var l = [], k = n === 4 ? 2 : 4, o = Math.sqrt(k === 2 ? 2 : 10); for (var i = 0; i < k; i++) for (var q = 0; q < k; q++) l.push({ x: (2 * i - k + 1) / o, y: (2 * q - k + 1) / o, bit: k === 2 ? '' + i + q : GRAY[i] + GRAY[q] }); return l; }
  function enYakin(l, x, y) { var e = 0; l.forEach(function (p, i) { if (Math.hypot(p.x - x, p.y - y) < Math.hypot(l[e].x - x, l[e].y - y)) e = i; }); return e; }
  function yolKaybi(m, mhz) { return 20 * Math.log10(m / 1000) + 20 * Math.log10(mhz) + 32.44; }
  function shannon(hz, db) { return hz * Math.log2(1 + Math.pow(10, db / 10)); }
  function cakisir(a, b) { return Math.abs(a - b) * 5 < 20; }
  /* --- 17: RF güvenliği (hayali cihazlar) --- */
  function Sayacli(son, pencere) { this.son = son; this.p = pencere; }
  Sayacli.prototype.dene = function (sayac, imza) { if (!imza) return 'imza'; if (sayac <= this.son) return 'eski'; if (sayac > this.son + this.p) return 'uzak'; this.son = sayac; return 'ac'; };
  function mesafe(ns) { return ns * .299792458 / 2; } // gidiş dönüş süresinden metre
  function telsizTeshis(rssi, kayip, gurultu) { return kayip < 5 ? 'saglam' : gurultu > -75 ? 'girisim' : rssi < -85 ? 'uzak' : 'baska'; }
  /* --- 19: malware analizi (yalnızca savunma: ölçme ve karşılaştırma) --- */
  function entropi(d) { var s = {}, e = 0; d.forEach(function (x) { s[x] = (s[x] || 0) + 1; }); Object.keys(s).forEach(function (k) { var p = s[k] / d.length; e -= p * Math.log2(p); }); return e; }
  function sozde(n) { var l = [], x = 12345; for (var i = 0; i < n; i++) { x = (x * 1103515245 + 12345) % 2147483648; l.push(Math.floor(x / 65536) & 255); } return l; }
  // Aralıkların göreli sapması: 0'a yakınsa düzenli
  function sapma(l) { var o = l.reduce(function (a, b) { return a + b; }, 0) / l.length; return Math.sqrt(l.reduce(function (a, b) { return a + (b - o) * (b - o); }, 0) / l.length) / o; }
  function fark(tarama, liste) { return tarama.filter(function (x) { return liste.indexOf(x) < 0; }); }
  function jmp(adres, b) { var r = b[1] + b[2] * 256 + b[3] * 65536 + b[4] * 16777216; if (r >= 2147483648) r -= 4294967296; return adres + 5 + r; } // E9 rel32
  g.Sinyal = { entropi: entropi, sozde: sozde, sapma: sapma, fark: fark, jmp: jmp, Sayacli: Sayacli, mesafe: mesafe, telsizTeshis: telsizTeshis, dalgaBoyu: dalgaBoyu, modul: modul, takim: takim, enYakin: enYakin, yolKaybi: yolKaybi, shannon: shannon, cakisir: cakisir, ip: ip, ayniAg: ayniAg, saglama: saglama, ipBaslik: ipBaslik, Alici: Alici, raster: raster, icinde: icinde, derinlik: derinlik, kareHizi: kareHizi };
})(this);
