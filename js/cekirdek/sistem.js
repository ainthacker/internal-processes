/* 6-9. bölümlerin mantığı: stack, heap, erişim denetimi, PE, zamanlayıcı, yarış ve kilit. Ekrandan bağımsızdır, test edilir. */
(function (g) {
  'use strict';
  /* --- Stack: gerçek x64 kodlamalarıyla küçük bir program --- */
  var ANA = 0x140001000, KARE = 0x140001020;
  function it(s, v) { s.rsp -= 8; s.mem[s.rsp] = v; } function cek(s) { var v = s.mem[s.rsp]; s.rsp += 8; return v; }
  var PROGRAM = [
    [ANA, '48 83 EC 28', 'sub rsp, 28h', function (s) { s.rsp -= 0x28; }],
    [ANA + 4, 'B9 05 00 00 00', 'mov ecx, 5', function (s) { s.ecx = 5; }],
    [ANA + 9, 'E8 12 00 00 00', 'call kare', function (s, n) { it(s, n); return KARE; }],
    [ANA + 14, '89 44 24 20', 'mov [rsp+20h], eax', function (s) { s.mem[s.rsp + 0x20] = s.eax; }],
    [ANA + 18, '48 83 C4 28', 'add rsp, 28h', function (s) { s.rsp += 0x28; }],
    [ANA + 22, 'C3', 'ret', function (s) { return cek(s); }],
    [KARE, '53', 'push rbx', function (s) { it(s, s.rbx); }],
    [KARE + 1, '89 CB', 'mov ebx, ecx', function (s) { s.rbx = s.ecx; }],
    [KARE + 3, '0F AF D9', 'imul ebx, ecx', function (s) { s.rbx *= s.ecx; }],
    [KARE + 6, '89 D8', 'mov eax, ebx', function (s) { s.eax = s.rbx; }],
    [KARE + 8, '5B', 'pop rbx', function (s) { s.rbx = cek(s); }],
    [KARE + 9, 'C3', 'ret', function (s) { return cek(s); }]
  ].map(function (k) { return { a: k[0], bayt: k[1], metin: k[2], f: k[3], uz: k[1].split(' ').length }; });
  function Makine() { this.rip = ANA; this.rsp = 0x14FF58; this.eax = 0; this.ecx = 0; this.rbx = 0x1F; this.mem = {}; this.mem[0x14FF58] = 0x140001234; }
  Makine.prototype.komut = function () { var r = this.rip; return PROGRAM.filter(function (k) { return k.a === r; })[0]; };
  Makine.prototype.adim = function () { var k = this.komut(), n = k.a + k.uz, h = k.f(this, n); this.rip = h || n; return k; };

  /* --- Heap: 16 byte'lık hücreler, her blokta 1 hücre başlık, en düşük adresteki uygun boşluk --- */
  function Heap(n) { this.n = n; this.b = {}; }
  Heap.boy = function (byte_) { return 1 + Math.ceil(byte_ / 16); };
  Heap.prototype.sahip = function (i) { for (var k in this.b) if (i >= this.b[k].bas && i < this.b[k].bas + this.b[k].boy) return k; return null; };
  Heap.prototype.sigar = function (i, boy) { for (var j = i; j < i + boy; j++) if (j >= this.n || this.sahip(j)) return false; return true; };
  Heap.prototype.yer = function (boy) { for (var i = 0; i < this.n; i++) if (this.sigar(i, boy)) return i; return -1; };
  Heap.prototype.ayir = function (ad, byte_) { var boy = Heap.boy(byte_), i = this.yer(boy); if (i >= 0) this.b[ad] = { bas: i, boy: boy }; return i; };
  Heap.prototype.birak = function (ad) { delete this.b[ad]; };
  Heap.prototype.bos = function () { for (var i = 0, n = 0; i < this.n; i++) if (!this.sahip(i)) n++; return n; };

  /* --- AccessCheck: ACE'ler sırayla okunur --- */
  function erisim(token, dacl, istenen) {
    if (!dacl) return { izin: true, ace: -1 }; var kalan = istenen;
    for (var i = 0; i < dacl.length; i++) { var a = dacl[i]; if (token.indexOf(a.sid) < 0) continue; if (a.red) { if (a.mask & kalan) return { izin: false, ace: i }; } else { kalan &= ~a.mask; if (!kalan) return { izin: true, ace: i }; } }
    return { izin: false, ace: -1 };
  }

  /* --- PE başlığı --- */
  var PE = (function () {
    var d = []; for (var i = 0; i < 0x200; i++) d.push(0); function yaz(a, s) { s.split(' ').forEach(function (x, i) { d[a + i] = parseInt(x, 16); }); }
    yaz(0, '4D 5A 90 00 03 00 00 00 04 00 00 00 FF FF 00 00 B8 00 00 00 00 00 00 00 40'); yaz(0x3C, 'F8 00 00 00');
    yaz(0xF8, '50 45 00 00 64 86 06 00 1C 7A 41 68'); yaz(0x10C, 'F0 00 22 00 0B 02 0E 2A'); yaz(0x120, 'F0 12 00 00 00 10 00 00 00 00 00 40 01 00 00 00');
    var bolum = [{ ad: '.text', rva: 0x1000, boy: 0x1E00, ham: 0x400, izin: 'R-X' }, { ad: '.rdata', rva: 0x3000, boy: 0x1400, ham: 0x2200, izin: 'R--' }, { ad: '.data', rva: 0x5000, boy: 0x200, ham: 0x3600, izin: 'RW-' }];
    function oku(a, n) { for (var v = 0, i = n - 1; i >= 0; i--) v = v * 256 + d[a + i]; return v; }
    return { d: d, oku: oku, bolum: bolum, dosya: function (rva) { var b = bolum.filter(function (x) { return rva >= x.rva && rva < x.rva + x.boy; })[0]; return b ? rva - b.rva + b.ham : -1; } };
  })();

  /* --- Zamanlayıcı: en yüksek öncelik, eşitlerde sıra --- */
  function Zaman() { this.q = []; this.c = null; }
  Zaman.prototype.hazir = function (t) { this.q.push(t); };                                    // kuyruğun sonuna
  Zaman.prototype.quantum = function () { if (this.c) { this.q.push(this.c); this.c = null; } }; // süresi doldu: sona
  Zaman.prototype.kesil = function () { if (this.c) { this.q.unshift(this.c); this.c = null; } }; // önü kesildi: başa
  Zaman.prototype.bekle = function () { this.c = null; };
  Zaman.prototype.sec = function () { var m = null; this.q.forEach(function (t) { if (!m || t.onc > m.onc) m = t; }); return m; };
  Zaman.prototype.calistir = function (t) { this.q.splice(this.q.indexOf(t), 1); this.c = t; };

  /* --- Yarış: iki thread, x++ --- */
  function Yaris(kilitli) { this.kilitli = kilitli; this.x = 0; this.eax = [null, null]; this.pc = [0, 0]; }
  Yaris.prototype.boy = function () { return this.kilitli ? 1 : 3; };
  Yaris.prototype.adim = function (t) { var p = this.pc[t]; if (p >= this.boy()) return false; if (this.kilitli) this.x++; else if (p === 0) this.eax[t] = this.x; else if (p === 1) this.eax[t]++; else this.x = this.eax[t]; this.pc[t]++; return true; };
  Yaris.prototype.bitti = function () { return this.pc[0] >= this.boy() && this.pc[1] >= this.boy(); };

  /* --- Kilitler --- */
  function Kilit(prog) { this.p = prog; this.pc = [0, 0]; this.sahip = {}; }
  Kilit.prototype.engel = function (t) { var k = this.p[t][this.pc[t]]; return !!k && k[0] === '+' && this.sahip[k[1]] != null && this.sahip[k[1]] !== t; };
  Kilit.prototype.adim = function (t) { var k = this.p[t][this.pc[t]]; if (!k || this.engel(t)) return false; if (k[0] === '+') this.sahip[k[1]] = t; else if (k[0] === '-') this.sahip[k[1]] = null; this.pc[t]++; return true; };
  Kilit.prototype.kilitlendi = function () { return this.engel(0) && this.engel(1); };
  Kilit.prototype.bitti = function () { return this.pc[0] >= this.p[0].length && this.pc[1] >= this.p[1].length; };

  g.Sistem = { PROGRAM: PROGRAM, Makine: Makine, Heap: Heap, erisim: erisim, PE: PE, Zaman: Zaman, Yaris: Yaris, Kilit: Kilit };
})(this);
