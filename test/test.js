/* Çalıştırma: test/calistir.sh */
load('js/dil.js'); load('js/cekirdek/bit.js'); load('js/cekirdek/cpu.js'); load('js/cekirdek/teshis.js'); load('js/cekirdek/devre.js'); load('js/cekirdek/bellek.js'); load('js/cekirdek/sistem.js'); load('js/cekirdek/aygit.js'); load('js/cekirdek/sinyal.js');
var n = 0, kotu = 0;
function es(ad, a, b) { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { kotu++; print('HATA ' + ad + ': ' + JSON.stringify(a) + ' beklenen ' + JSON.stringify(b)); } }
es('eşik', [Bit.oku(0.98), Bit.oku(1.6), Bit.oku(2.32)], [0, null, 1]);
es('75', Bit.bitler(75), [0,1,0,0,1,0,1,1]);
es('K', String.fromCharCode(75), 'K');
es('uart K', Bit.uart(75), [0,1,1,0,1,0,0,1,0,1]);
for (var i = 0; i < 256; i++) { es('uart ' + i, Bit.uartCoz(Bit.uart(i)), i); es('bit ' + i, Bit.sayi(Bit.bitler(i)), i); es('isaret ' + i, Bit.isaretli(i), (i << 24) >> 24); }
es('parity', [Bit.parity(Bit.bitler(75)), Bit.parity(Bit.bitler(7))], [0, 1]);
es('nand', [Bit.nand(0,0), Bit.nand(0,1), Bit.nand(1,0), Bit.nand(1,1)], [1,1,1,0]);
var dongu = [{op:'mov',a:0,b:0},{op:'mov',a:1,b:3},{op:'add',a:0,b:1},{op:'dec',a:1},{op:'jnz',a:2},{op:'yaz',a:0},{op:'hlt'}];
var c = new Cpu(derle(dongu)).kos(500);
es('döngü', [c.r[0], c.r[1], c.oku32(0x80), c.durdu, c.hata, c.atlama], [6, 0, 6, true, null, 2]);
var b = [0xB8,5,0,0,0,0xB9,3,0,0,0,0x01,0xC8,0xF4,0];
function dene(d) { var k = b.slice(); for (var x in d) k[x] = d[x]; return new Cpu(k).kos(300); }
es('toplam', dene({}).r[0], 8); es('sub', dene({10:0x29}).r[0], 2);
es('sonsuz', [dene({12:0xEB,13:0xFE}).durdu, dene({12:0xEB,13:0xFE}).adim], [false, 300]);
es('ud', dene({0:6}).hata, 'UD'); es('bitti', new Cpu([0x90]).kos(9).hata, 'kodBitti');
c = new Cpu([]); es('taşma', [c.topla(0xFFFFFFFF, 1), c.f], [0, {ZF:1,SF:0,CF:1,OF:0}]);
es('işaretli taşma', [c.topla(0x7FFFFFFF, 1), c.f], [0x80000000, {ZF:0,SF:1,CF:0,OF:1}]);
es('borç', [c.cikar(3, 5), c.f], [0xFFFFFFFE, {ZF:0,SF:1,CF:1,OF:0}]);
// Arıza sırası: her parça tek başına eksikken suçlu o çıkmalı
var P = ['k24','k8','cpu','sogutucu','ram','gpu','kgpu','ssd'];
function tk(eksik) { var o = {}; P.forEach(function (p) { if (p !== eksik) o[p] = true; }); return o; }
P.forEach(function (p) { es('teşhis ' + p, teshis(tk(p)).neden, p); });
es('teşhis tam', [teshis(tk()).neden, teshis(tk()).ekran], [null, 'masaustu']); es('teşhis boş', teshis({}).fan, false);
// 3. bölümün programı
var u3 = [{op:'mov',a:0,b:10},{op:'mov',a:1,b:3},{op:'add',a:0,b:1},{op:'dec',a:1},{op:'jnz',a:2},{op:'hlt'}], k3 = derle(u3);
c = new Cpu(k3).kos(99); es('b3', [c.r[0], c.adim, k3[10], c.coz(14).metin, c.coz(16).metin], [16, 12, 1, 'jnz 0x0A', 'hlt']); k3[10] = 0x29; es('b3 sub', new Cpu(k3).kos(99).r[0], 4);
// 4. bölüm: devreler
es('not', [0,1].map(function (a) { return Devre.not('P','N',a).cikis; }), [1,0]);
es('ters not', [0,1].map(function (a) { var r = Devre.not('N','P',a); return [r.cikis, r.zayif]; }), [[0,true],[1,true]]);
es('NN', [0,1].map(function (a) { return Devre.not('N','N',a).cikis; }), ['bos','kisa']); es('PP', [0,1].map(function (a) { return Devre.not('P','P',a).cikis; }), ['kisa','bos']);
[0,1].forEach(function (a) { [0,1].forEach(function (b) { es('devre nand', Devre.nand(a,b).cikis, a && b ? 0 : 1); [0,1].forEach(function (c) { var r = Devre.topla1(a,b,c); es('toplayıcı', r.elde * 2 + r.toplam, a + b + c); }); }); });
es('arıza', [Devre.nand(1,1,{NA:'kesik'}).cikis, Devre.nand(1,1,{PB:'yapisik'}).cikis, Devre.nand(0,1,{PA:'kesik'}).cikis], ['bos','kisa','bos']);
for (i = 0; i < 256; i++) { var x4 = i & 15, y4 = i >> 4, e4 = 0, s4 = 0; for (var k4 = 0; k4 < 4; k4++) { var r4 = Devre.topla1((x4 >> k4) & 1, (y4 >> k4) & 1, e4); s4 |= r4.toplam << k4; e4 = r4.elde; } es('4 bit', s4 + e4 * 16, x4 + y4); }
// 5. bölüm: bellek
es('şarj', [Bellek.sarj(1,0,5), Bellek.sarj(1,5,5), Bellek.oku(Bellek.sarj(1,4.9,5)), Bellek.oku(Bellek.sarj(1,5.1,5)), Bellek.oku(Bellek.sarj(0,1,5))], [1, .5, 1, 0, 0]);
for (i = 0; i < 16; i++) { var ad5 = Bellek.adres(i); es('adres', ad5.satir * 4 + ad5.sutun, i); }
var c5 = new Bellek.Cache(2); for (i = 0; i < 16; i++) c5.oku(i >> 2); es('satır satır', [c5.miss, c5.hit, c5.toplam], [4, 12, 848]);
c5 = new Bellek.Cache(2); for (i = 0; i < 16; i++) c5.oku(i & 3); es('sütun sütun', [c5.miss, c5.hit, c5.toplam], [16, 0, 3200]);
c5 = new Bellek.Cache(2); es('sınav', [0,0,2,0,3,2,3].map(function (l) { var r = c5.oku(l); return [r.hit, r.atilan]; }), [[false,null],[true,null],[false,null],[true,null],[false,2],[false,0],[true,null]]);
// 6. bölüm: stack ve heap
var m6 = new Sistem.Makine(), iz = []; while (m6.rip !== 0x140001234) { m6.adim(); iz.push(m6.rsp.toString(16)); }
es('stack izi', iz, ['14ff30','14ff30','14ff28','14ff20','14ff20','14ff20','14ff20','14ff28','14ff30','14ff30','14ff58','14ff60']); es('stack sonuç', [m6.eax, m6.mem[0x14FF50], m6.rbx, m6.mem[0x14FF28]], [25, 25, 0x1F, 0x14000100E]);
var h6 = new Sistem.Heap(16); es('heap', [h6.ayir('p',48), h6.ayir('q',32), h6.ayir('r',48)], [0,4,7]); h6.birak('q'); es('parçalanma', [h6.bos(), Sistem.Heap.boy(96), h6.ayir('s',96)], [8,7,-1]); h6.birak('r'); es('birleşme', [h6.ayir('s',96), h6.bos()], [4,5]);
// 7. bölüm: AccessCheck
var R7 = 1, W7 = 2, tk = ['ben','Users'], E7 = function (l, i) { return Sistem.erisim(tk, l, i).izin; };
es('erişim', [E7([{sid:'Users',mask:R7},{sid:'Admins',mask:3}],W7), E7([{red:1,sid:'ben',mask:W7},{sid:'Users',mask:3}],W7), E7([{sid:'Users',mask:3},{red:1,sid:'ben',mask:W7}],W7), E7([],R7), E7(null,R7), E7([{sid:'Users',mask:R7},{sid:'ben',mask:W7}],3)], [false,false,true,false,true,true]);
// 8. bölüm: PE
var P8 = Sistem.PE, n8 = P8.oku(0x3C,4); es('pe', [n8, P8.oku(n8,4), P8.oku(n8+4,2), P8.oku(n8+6,2), P8.oku(n8+20,2), P8.oku(n8+24,2), P8.oku(n8+24+16,4), P8.oku(n8+24+24,8), P8.dosya(0x12F0), P8.dosya(0x9000)], [0xF8,0x4550,0x8664,6,0xF0,0x20B,0x12F0,0x140000000,0x6F0,-1]);
// 9. bölüm: zamanlayıcı, yarış, kilit
var z9 = new Sistem.Zaman(), A9 = {ad:'A',onc:8}, B9 = {ad:'B',onc:8}, D9 = {ad:'D',onc:10}; z9.hazir(A9); z9.hazir(B9); es('sıra', z9.sec().ad, 'A'); z9.calistir(A9); z9.quantum(); es('sıra2', z9.sec().ad, 'B'); z9.calistir(B9); z9.hazir(D9); z9.kesil(); es('öncelik', z9.sec().ad, 'D'); z9.calistir(D9); z9.bekle(); es('kesilen başa döner', z9.sec().ad, 'B');
var yr = {}; for (i = 0; i < 64; i++) { var y9 = new Sistem.Yaris(false), s9 = 0; for (var k9 = 0; k9 < 6; k9++) { var t9 = (i >> k9) & 1; if (!y9.adim(t9)) y9.adim(1 - t9); } yr[y9.x] = 1; } es('yarış sonuçları', Object.keys(yr), ['1','2']); y9 = new Sistem.Yaris(true); y9.adim(1); y9.adim(0); es('kilitli', y9.x, 2);
var dl = new Sistem.Kilit([['+A','+B','-B','-A'],['+B','+A','-A','-B']]); dl.adim(0); dl.adim(1); es('deadlock', dl.kilitlendi(), true); var kot = 0; for (i = 0; i < 256; i++) { dl = new Sistem.Kilit([['+A','+B','-B','-A'],['+A','+B','-B','-A']]); for (k9 = 0; k9 < 8; k9++) { t9 = (i >> k9) & 1; if (!dl.adim(t9)) dl.adim(1 - t9); if (dl.kilitlendi()) kot++; } if (!dl.bitti()) kot++; } es('aynı sırada deadlock yok', kot, 0);
// 10-13. bölümler
var v10 = Aygit.va(0x7FF61A2E4ABC), B10 = BigInt('0x7FF61A2E4ABC'), F10 = BigInt(511); es('va', [v10.pml4, v10.pdpt, v10.pd, v10.pt, v10.ofset], [39,30,21,12].map(function (k) { return Number((B10 >> BigInt(k)) & F10); }).concat(0xABC));
es('pte', [Aygit.pte({p:1,w:0,u:1,nx:0},{user:1}), Aygit.pte({p:1,w:0,u:1,nx:0},{user:1,yaz:1}), Aygit.pte({p:1,w:1,u:1,nx:1},{user:1,calistir:1}), Aygit.pte({p:1,w:1,u:0,nx:1},{user:1}), Aygit.pte({p:0},{user:1})], ['ok','W','NX','U','P']);
var t10 = new Aygit.TLB(2); es('tlb', [1,1,2,1,3,2].map(function (x) { return t10.bak(x); }), [false,true,false,true,false,false]);
es('yol', [Aygit.yol(50,[80,90,20,10]), Aygit.yol(50,[90,10,80,20])], [120,250]);
var f12 = new Aygit.Ftl(3,4); 'ABCD'.split('').forEach(function (x) { f12.yaz(x); }); es('ftl dolu', f12.yer(), null); f12.acik = 1; 'ABCE'.split('').forEach(function (x) { f12.yaz(x); }); es('ftl eski', [f12.eski(0), f12.eski(1), f12.harita.A], [3,0,[1,0]]); es('gc', [f12.topla(0,2), f12.harita.D, f12.s[0], f12.host, f12.nand], [1,[2,0],[null,null,null,null],8,9]); f12.trim('E'); es('trim', [f12.eski(1), f12.harita.E], [1, undefined]);
es('data run', Aygit.run([0x21,0x18,0x34,0x56,0x11,0x08,0xF0,0]), [{uz:24,lcn:0x5634},{uz:8,lcn:0x5624}]);
es('journal', Aygit.kurtar([[1,'a'],[2,'a'],[1,'commit'],[2,'b']]), {1:'redo',2:'undo'});
// 14. bölüm: GPU
var u14 = [[1,.6],[7.4,3.1],[2.2,5.7]], r14 = [0,1,2,3,4,5].map(function (y) { return [0,1,2,3,4,5,6,7].filter(function (x) { return Sinyal.icinde(Sinyal.raster(u14, x, y)); }).join(''); }); es('raster', r14, ['','12','12345','23456','234','2']);
es('derinlik', Sinyal.derinlik([.98,.4,.62,.05,.3]), [true,true,false,true,false]); es('fps', Math.round(Sinyal.kareHizi(6,22)), 45);
// 15. bölüm: ağ
es('sağlama', Sinyal.saglama([0x45,0,0,0x73,0,0,0x40,0,0x40,0x11,0,0,0xC0,0xA8,0,1,0xC0,0xA8,0,0xC7]), 0xB861); es('başlık doğrulanır', [Sinyal.saglama(Sinyal.ipBaslik(128)), Sinyal.saglama(Sinyal.ipBaslik(127))], [0,0]);
es('aynı ağ', [Sinyal.ayniAg('192.168.1.37','192.168.1.50',24), Sinyal.ayniAg('192.168.1.37','203.0.113.10',24), Sinyal.ayniAg('192.168.1.37','192.168.2.50',24), Sinyal.ayniAg('192.168.1.37','192.168.2.50',16)], [true,false,false,true]);
var al15 = new Sinyal.Alici(1001); es('ack', [al15.al(1001,1000), al15.al(3001,1000), al15.al(4001,1000), al15.al(2001,1000)], [2001,2001,2001,5001]);
// 16. bölüm: RF
es('rf', [Math.round(Sinyal.dalgaBoyu(2400) * 1000), Math.round(Sinyal.yolKaybi(10,2437)), Math.round((Sinyal.yolKaybi(20,2437) - Sinyal.yolKaybi(10,2437)) * 10), Math.round(Sinyal.shannon(20e6,30) / 1e6), Math.round(Sinyal.shannon(20e6,39) / 1e6), Math.round(Sinyal.shannon(20e6,10) / 1e6)], [125,60,60,199,259,69]);
var t16 = Sinyal.takim(16); es('16-QAM', [t16.length, Object.keys(t16.reduce(function (o, p) { o[p.bit] = 1; return o; }, {})).length, Math.round(t16.reduce(function (s, p) { return s + p.x * p.x + p.y * p.y; }, 0) * 1000)], [16,16,16000]); t16.forEach(function (p, i) { t16.forEach(function (r, j) { var u = Math.hypot(p.x - r.x, p.y - r.y); if (i < j && u < .7) es('gray', [0,1,2,3].filter(function (k) { return p.bit[k] !== r.bit[k]; }).length, 1); }); });
es('kanal', [Sinyal.cakisir(1,6), Sinyal.cakisir(1,3), Sinyal.cakisir(3,6), Sinyal.cakisir(6,11)], [false,true,true,false]);
// 17. bölüm: RF güvenliği
var s17 = new Sinyal.Sayacli(41,16); es('rolling', [[42,1],[42,1],[47,1],[43,1],[48,0],[300,1],[48,1]].map(function (x) { return s17.dene(x[0], x[1]); }), ['ac','eski','ac','eski','imza','uzak','ac']);
es('mesafe', [10,200].map(function (n) { return Math.round(Sinyal.mesafe(n) * 10); }), [15,300]); es('telsiz', [[-60,1,-95],[-91,30,-95],[-60,90,-55]].map(function (x) { return Sinyal.telsizTeshis.apply(null, x); }), ['saglam','uzak','girisim']);
// 19. bölüm: malware analizi
es('entropi', [Sinyal.entropi([0,0,0,0]), Sinyal.entropi([0,1,2,3]), Sinyal.entropi(Sinyal.sozde(4096)) > 7.9], [0,2,true]);
es('beacon', [Sinyal.sapma([300,312,291,305,297]) < .1, Sinyal.sapma([4,610,35,1900,120]) > .8], [true,true]); es('çapraz', Sinyal.fark([4,812,5120,6644],[4,812,5120]), [6644]); es('jmp', [Sinyal.jmp(0x7FFB1A2CD4C0, [0xE9,0x3B,0x2B,0xD3,0x05]), Sinyal.jmp(0x1000, [0xE9,0xFB,0xFF,0xFF,0xFF])], [0x7FFB20000000, 0x1000]);
var hepsi = derle([{op:'mov',a:2,b:5},{op:'sub',a:0,b:1},{op:'add',a:0,b:2}].concat(dongu.slice(3,4), [{op:'jnz',a:1},{op:'yaz',a:2},{op:'hlt'}])).concat([0x8B,0x04,0x25,0x80,0,0,0,0x21,0xC8,0x09,0xC8,0x31,0xC0,0x39,0xC8,0x89,0xCA,0xFF,0xC3,0x74,0,0xEB,0xFE,0x90]);
if (typeof arguments !== 'undefined' && arguments[0] === 'dok') { print('KOD ' + hepsi.join(',')); new Cpu(hepsi).liste().forEach(function (k) { print(k.metin); }); }
print(n + ' test, ' + kotu + ' hata'); if (kotu) throw new Error('test başarısız');
