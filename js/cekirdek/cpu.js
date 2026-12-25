/* Küçük CPU: gerçek x86-64 makine kodunun küçük bir alt kümesini çalıştırır. */
(function (g) {
  'use strict';
  var AD = ['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi'];
  // 64-bit mode'da geçersiz olan tek byte'lık opcode'lardan bir bölüm (#UD üretir)
  var GECERSIZ = [0x06, 0x07, 0x0E, 0x16, 0x17, 0x1E, 0x1F, 0x27, 0x2F, 0x37, 0x3F, 0x60, 0x61, 0xCE];
  function hx(n, b) { return n.toString(16).toUpperCase().padStart(b || 2, '0'); }
  function i8(n) { return n > 127 ? n - 256 : n; }

  function Cpu(kod) {
    this.mem = new Uint8Array(256);
    this.mem.set(kod);
    this.kodSonu = kod.length;
    this.r = new Uint32Array(8);
    this.rip = 0;
    this.f = { ZF: 0, SF: 0, CF: 0, OF: 0 };
    this.durdu = false; this.hata = null; this.adim = 0; this.atlama = 0;
  }
  var P = Cpu.prototype;
  P.oku32 = function (a) { var m = this.mem; return (m[a] | m[a + 1] << 8 | m[a + 2] << 16 | m[a + 3] << 24) >>> 0; };
  P.yaz32 = function (a, v) { for (var i = 0; i < 4; i++) this.mem[a + i] = (v >>> (8 * i)) & 255; };
  P.kopya = function () {
    var c = new Cpu([]); c.mem.set(this.mem); c.r.set(this.r); c.rip = this.rip; c.kodSonu = this.kodSonu;
    c.f = Object.assign({}, this.f); c.durdu = this.durdu; c.hata = this.hata; c.adim = this.adim; c.atlama = this.atlama;
    return c;
  };
  P.topla = function (a, b) {
    var t = a + b, s = t >>> 0;
    this.f = { ZF: +(s === 0), SF: s >>> 31, CF: +(t > 0xFFFFFFFF), OF: ((a ^ s) & (b ^ s)) >>> 31 };
    return s;
  };
  P.cikar = function (a, b) {
    var s = (a - b) >>> 0;
    this.f = { ZF: +(s === 0), SF: s >>> 31, CF: +(a < b), OF: ((a ^ b) & (a ^ s)) >>> 31 };
    return s;
  };
  P.mantik = function (s) { s = s >>> 0; this.f = { ZF: +(s === 0), SF: s >>> 31, CF: 0, OF: 0 }; return s; };

  // Belirtilen adresteki komutu çözer; çalıştırmaz.
  P.coz = function (a) {
    var m = this.mem, op = m[a], mr = m[a + 1], reg = (mr >> 3) & 7, rm = mr & 7, kayit = mr >= 0xC0;
    var s = this, k = null;
    function sonuc(uz, metin, hedef, is) { k = { adres: a, uz: uz, metin: metin, hedef: hedef, is: is }; }
    if (op >= 0xB8 && op <= 0xBF) {
      var h = op - 0xB8, v = s.oku32(a + 1);
      sonuc(5, 'mov ' + AD[h] + ', ' + v, h, function (c) { c.r[h] = v; });
    } else if (kayit && [0x01, 0x29, 0x21, 0x09, 0x31, 0x39, 0x89].indexOf(op) >= 0) {
      var ad = { 1: 'add', 0x29: 'sub', 0x21: 'and', 9: 'or', 0x31: 'xor', 0x39: 'cmp', 0x89: 'mov' }[op];
      sonuc(2, ad + ' ' + AD[rm] + ', ' + AD[reg], ad === 'cmp' ? null : rm, function (c) {
        var x = c.r[rm], y = c.r[reg];
        if (ad === 'add') c.r[rm] = c.topla(x, y);
        else if (ad === 'sub') c.r[rm] = c.cikar(x, y);
        else if (ad === 'cmp') c.cikar(x, y);
        else if (ad === 'and') c.r[rm] = c.mantik(x & y);
        else if (ad === 'or') c.r[rm] = c.mantik(x | y);
        else if (ad === 'xor') c.r[rm] = c.mantik(x ^ y);
        else c.r[rm] = y;
      });
    } else if (op === 0xFF && kayit && reg < 2) {
      sonuc(2, (reg ? 'dec ' : 'inc ') + AD[rm], rm, function (c) {
        var cf = c.f.CF; // inc ve dec CF'yi değiştirmez
        c.r[rm] = reg ? c.cikar(c.r[rm], 1) : c.topla(c.r[rm], 1);
        c.f.CF = cf;
      });
    } else if ((op === 0x89 || op === 0x8B) && (mr & 0xC7) === 0x04 && m[a + 2] === 0x25) {
      var adr = s.oku32(a + 3);
      if (op === 0x89) sonuc(7, 'mov [0x' + hx(adr) + '], ' + AD[reg], null, function (c) {
        if (adr > 252) { c.hata = 'erisim'; return; } c.yaz32(adr, c.r[reg]);
      });
      else sonuc(7, 'mov ' + AD[reg] + ', [0x' + hx(adr) + ']', reg, function (c) {
        if (adr > 252) { c.hata = 'erisim'; return; } c.r[reg] = c.oku32(adr);
      });
    } else if (op === 0x75 || op === 0x74 || op === 0xEB) {
      var hedef = a + 2 + i8(mr), jn = { 0x75: 'jnz', 0x74: 'jz', 0xEB: 'jmp' }[op];
      sonuc(2, jn + ' 0x' + hx(hedef & 0xFF), null, function (c) {
        if (op === 0xEB || (op === 0x75) === (c.f.ZF === 0)) { c.rip = hedef; c.atlama++; }
      });
    } else if (op === 0x90) sonuc(1, 'nop', null, function () {});
    else if (op === 0xF4) sonuc(1, 'hlt', null, function (c) { c.durdu = true; });
    if (k) { k.bayt = Array.prototype.slice.call(m, a, a + k.uz); return k; }
    return { adres: a, uz: 1, bayt: [op], metin: GECERSIZ.indexOf(op) >= 0 ? dil('(geçersiz)', '(invalid)') : op === 0 ? dil('(boş memory)', '(empty memory)') : dil('(bilinmiyor)', '(unknown)'),
      hata: GECERSIZ.indexOf(op) >= 0 ? 'UD' : 'bilinmiyor' };
  };
  // Bir komutu bitirir: fetch, decode, execute.
  P.ilerle = function () {
    if (this.durdu || this.hata) return null;
    if (this.rip < 0 || this.rip >= this.kodSonu) { this.hata = 'kodBitti'; return null; }
    var k = this.coz(this.rip);
    if (k.hata) { this.hata = k.hata; return k; }
    this.rip = k.adres + k.uz; // çalışırken RIP bir sonraki komutu gösterir
    k.is(this); this.adim++;
    return k;
  };
  P.kos = function (sinir) { while (!this.durdu && !this.hata && this.adim < sinir) this.ilerle(); return this; };
  P.liste = function () {
    var l = [], a = 0;
    while (a < this.kodSonu) { var k = this.coz(a); l.push(k); a += k.uz; }
    return l;
  };

  function imm(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
  // satırlar: {op, a, b}; jnz için a = hedef satır numarası (0'dan başlar)
  function derle(satirlar) {
    var U = { mov: 5, add: 2, sub: 2, dec: 2, jnz: 2, yaz: 7, hlt: 1 }, adr = [], t = 0, kod = [];
    satirlar.forEach(function (s) { adr.push(t); t += U[s.op]; });
    satirlar.forEach(function (s, i) {
      if (s.op === 'mov') kod = kod.concat([0xB8 + s.a], imm(s.b));
      else if (s.op === 'add') kod.push(0x01, 0xC0 | s.b << 3 | s.a);
      else if (s.op === 'sub') kod.push(0x29, 0xC0 | s.b << 3 | s.a);
      else if (s.op === 'dec') kod.push(0xFF, 0xC8 | s.a);
      else if (s.op === 'jnz') kod.push(0x75, (adr[s.a] - (adr[i] + 2)) & 255);
      else if (s.op === 'yaz') kod = kod.concat([0x89, 0x04 | s.a << 3, 0x25], imm(0x80));
      else kod.push(0xF4);
    });
    return kod;
  }
  g.Cpu = Cpu; g.CpuAd = AD; g.derle = derle;
})(this);
