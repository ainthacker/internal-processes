(function () {
  var T = THREE, Y = -60; // çipin içi, odanın çok altında ayrı bir sahnedir
  var hx = function (n) { return '0x' + Bit.hex(n); };
  var PROGRAM = [{ op: 'mov', a: 0, b: 10 }, { op: 'mov', a: 1, b: 3 }, { op: 'add', a: 0, b: 1 }, { op: 'dec', a: 1 }, { op: 'jnz', a: 2 }, { op: 'hlt' }];

  function sahneKur(kod) {
    var g = new T.Group(), S = { g: g, kup: [] }; g.position.y = Y;
    var zemin = Model.doku(1024, 1024, function (c, w, H) { c.fillStyle = '#080b12'; c.fillRect(0, 0, w, H); var t = 5; function r() { t = t * 16807 % 2147483647; return t / 2147483647; } for (var i = 0; i < 420; i++) { var x = Math.floor(r() * 64) * 16, y = Math.floor(r() * 64) * 16, a = 32 + r() * 230; c.strokeStyle = ['rgba(70,120,210,.5)', 'rgba(210,140,70,.4)', 'rgba(80,190,170,.3)'][i % 3]; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); if (i % 2) { c.lineTo(x + a, y); c.lineTo(x + a, y + 48); } else { c.lineTo(x, y + a); c.lineTo(x + 48, y + a); } c.stroke(); } for (i = 0; i < 60; i++) { c.fillStyle = 'rgba(90,130,190,.10)'; c.fillRect(Math.floor(r() * 16) * 64 + 4, Math.floor(r() * 16) * 64 + 4, 56, 56); } });
    zemin.wrapS = zemin.wrapT = T.RepeatWrapping; zemin.repeat.set(3, 3); Model.orgu(new T.BoxGeometry(44, .2, 44), new T.MeshStandardMaterial({ map: zemin, emissiveMap: zemin, emissive: 0xffffff, emissiveIntensity: .55, roughness: .3, metalness: .6 }), 0, -.1, 0, g);
    g.add(new T.HemisphereLight(0x9db8ff, 0x20130a, .7)); var l = new T.DirectionalLight(0xfff0dd, 1.6); l.position.set(4, 9, 6); g.add(l);
    // Üzerinde canlı yazı olan makine
    function makine(ad, x, z, w, y, renk, ekle) {
      var m = new T.Group(); m.position.set(x, 0, z); Model.yuvarlak(w, y, 1, .08, Model.mat(0x46546a, .45, .35), 0, y / 2, 0, m); Model.kutu(w + .3, .08, 1.3, Model.mat(0x0f131a, .4, .6), 0, .04, 0, m); Model.kutu(w * .92, .035, .02, new T.MeshBasicMaterial({ color: renk }), 0, y - .1, .505, m);
      var tw = 512, th = Math.round(512 * (y - .35) / (w - .2)), c = document.createElement('canvas'); c.width = tw; c.height = th; var x2 = c.getContext('2d'), d = new T.CanvasTexture(c); d.colorSpace = T.SRGBColorSpace; var e = new T.Mesh(new T.PlaneGeometry(w - .2, y - .35), new T.MeshBasicMaterial({ map: d })); e.position.set(0, y / 2 - .08, .515); m.add(e);
      m.yaz = function (deger, alt, vurgu) { x2.fillStyle = '#05070b'; x2.fillRect(0, 0, tw, th); x2.textAlign = 'center'; x2.fillStyle = '#a9b6c6'; x2.font = '600 ' + Math.min(54, th * .2) + 'px "Avenir Next","Segoe UI",sans-serif'; x2.fillText(ad, tw / 2, th * .24, tw * .94); x2.fillStyle = vurgu ? '#ffb45e' : '#fff'; x2.font = '700 ' + Math.min(120, th * .38) + 'px Menlo,Consolas,monospace'; x2.fillText(deger, tw / 2, th * .64, tw * .92); x2.fillStyle = '#a9b6c6'; x2.font = Math.min(42, th * .15) + 'px "Avenir Next","Segoe UI",sans-serif'; x2.fillText(alt || '', tw / 2, th * .9, tw * .94); d.needsUpdate = true; };
      m.yaz('', ekle); g.add(m); return m;
    }
    S.rip = makine('RIP', -4.1, -.9, 1.9, 1.7, 0xffb45e); S.coz = makine('DECODER', -1.45, -1.1, 2.9, 1.9, 0x5fa8ff); S.alu = makine('ALU', 1.55, -1.1, 2.5, 1.9, 0xff7f6b); S.eax = makine('EAX', 4.15, -.9, 1.9, 1.7, 0x6fdc9a); S.ecx = makine('ECX', 4.7, -2.7, 1.9, 1.6, 0x6fdc9a); S.zf = makine('ZF', 2.7, -2.7, 1.5, 1.6, 0xc58bff); [S.ecx, S.zf].forEach(function (m) { m.position.y = 2.15; Model.kutu(.5, 2.15, .5, Model.mat(0x232b38, .4, .7), 0, -1.07, 0, m); });
    S.raf = new T.Group(); S.raf.position.set(-1.45, 1.75, -2.7); S.raf.scale.setScalar(1.2); g.add(S.raf); Model.kutu(4.9, .1, .8, Model.mat(0x232b38, .4, .7), 0, .3, 0, S.raf); Model.kutu(4.9, .1, .8, Model.mat(0x232b38, .4, .7), 0, 1.25, 0, S.raf); [-2.4, 2.4].forEach(function (x) { Model.kutu(.1, 2, .8, Model.mat(0x232b38, .4, .7), x, 1, 0, S.raf); });
    kod.forEach(function (v, i) { S.kup.push(kup(v, i)); });
    function kup(v, i) { var d = Model.doku(128, 128, function (c) { c.fillStyle = '#f1e6d2'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#1b140b'; c.textAlign = 'center'; c.font = '700 60px Menlo,Consolas,monospace'; c.fillText(Bit.hex(v), 64, 74); c.font = '24px Menlo,Consolas,monospace'; c.fillStyle = '#7b6749'; c.fillText(Bit.hex(i), 64, 112); }), m = new T.MeshStandardMaterial({ map: d, roughness: .5 }), k = Model.orgu(new T.BoxGeometry(.42, .42, .42), m, -2.05 + (i % 9) * .51, i < 9 ? 1.52 : .57, .05, S.raf); k.userData.ev = k.position.clone(); return k; }
    S.degistir = function (i, v) { S.raf.remove(S.kup[i]); S.kup[i] = kup(v, i); };
    return S;
  }

  Oyun.ekle({ ad: 'Inside the Chip', ozet: 'Go inside the CPU and execute every instruction of a program yourself.',
    ogren: ['That the CPU keeps doing the same three things: fetch, decode, execute', 'What a register, RIP, the ALU and a flag are', 'That a loop is really just moving RIP backwards', 'That changing a single byte makes the program do something else'],
    kartlar: [['What three things does the CPU repeat nonstop?', 'Fetch (get the instruction from memory), decode (work out what it is), execute (carry it out).'], ['What does RIP do?', 'It is the register that holds the address of the next instruction. With each instruction it advances by that instruction\'s size in bytes; jump instructions change it.'], ['What is a register?', 'One of a very small number of very fast storage places inside the CPU. The numbers the CPU is working on at that moment sit there. It has nothing to do with the Windows Registry.'], ['What is the ALU?', 'The part of the CPU that does addition, subtraction and logic operations.'], ['What does the ZF flag tell you?', 'It is 1 if the result of the last calculation was zero, and 0 if not. Jump instructions such as jnz look at it.'], ['How is a loop made in machine code?', 'A conditional jump instruction moves RIP backwards as long as the condition holds.']],
    oyna: async function (b) {
      var D = Dunya; D.kur(true); D.kasa.userData.cam.visible = false; D.guc(true); Ekran.goster('masaustu'); D.parcalar.sogutucu.visible = false;
      M.kamera(b.V(1.8, 4.2, 7), b.V(1.4, 2.8, 0), 10); await b.perde(false);
      await b.soyle('We removed the cooler. Under that metal lid is a piece of silicon the size of your fingernail. Now we are going inside it.', { dugme: 'Shrink', gercek: 'the cooler is never removed from a running computer.' });
      var c0 = D.yer('cpu'); await b.kamera([c0.x + .02, c0.y + .02, c0.z + .5], [c0.x, c0.y, c0.z], 2200); await b.perde(true);
      var kod = derle(PROGRAM), cpu = new Cpu(kod), S = sahneKur(kod); M.sahne().add(S.g); D.odaG.visible = false; M.ses.fan(false);
      var N = { rip: S.rip, coz: S.coz, alu: S.alu, eax: S.eax, ecx: S.ecx, zf: S.zf, raf: S.raf }, AD = { rip: 'RIP', coz: 'Decoder', alu: 'ALU (arithmetic unit)', eax: 'EAX register', ecx: 'ECX register', zf: 'ZF (Zero Flag)', raf: 'The program\'s bytes' };
      function yaz(v) { S.rip.yaz(hx(cpu.rip), 'next address', v === 'rip'); S.eax.yaz(String(cpu.r[0]), 'register', v === 'eax'); S.ecx.yaz(String(cpu.r[1]), 'register', v === 'ecx'); S.zf.yaz(String(cpu.f.ZF), '', v === 'zf'); }
      function nok(n, y) { var p = n.getWorldPosition(new T.Vector3()); p.y += y == null ? 1.6 : y; p.z += .6; return p; } function hat(a, c, r, n) { var p = nok(a), q = nok(c), o = p.clone().lerp(q, .5); o.y += .9; return b.paket([p, o, q], r, n || 4, 800); }
      S.coz.yaz('–', 'awaiting instruction'); S.alu.yaz('–', 'arithmetic unit'); yaz();
      function genel(ms) { var ka = M.kam(), u = Math.max(10.5, 1.4 + 5.7 / (Math.tan(ka.fov * Math.PI / 360) * ka.aspect)); return b.kamera([0, Y + 1.15 + u * .36, u * .93 - .6], [0, Y + 1.15, -.6], ms); }
      document.getElementById('panel').className = 'alta'; Oyun.cikis = function () { M.sahne().remove(S.g); document.getElementById('panel').className = ''; };
      M.bakis.maxR = 30; M.kamera(b.V(0, Y + 14, 15), b.V(0, Y, 0), 10); await b.perde(false); await genel(2600);
      await b.soyle('You are inside the CPU. The bytes of a program sit on the shelf at the back. They are real x86-64 machine code. The CPU <b>does not know</b> what this program is for. It just carries out the next instruction.', { gercek: 'the layout of these machines is an analogy. On a real chip each one is a circuit made of many transistors. Modern CPUs also work on many instructions at the same time, but the result looks as if they were done in order.' });

      async function komut(o) { // tek komutu oyuncuyla birlikte çalıştırır
        var k = cpu.coz(cpu.rip), once = cpu.kopya(), kupler = S.kup.slice(k.adres, k.adres + k.uz), i;
        if (o.elle) await b.tikla('FETCH: click the machine that holds the address of the next instruction.', N, 'rip', { genel: 'This machine does not hold the address of the next instruction. Look for RIP.' }, AD); else b.gorev(o.baslik || 'The CPU is running...', k.metin);
        await b.koru(Promise.all(kupler.map(function (x, j) { var p = x.position.clone(), q = S.coz.position.clone().sub(S.raf.position); q.y += 2.2; q.z += .45; q.divideScalar(1.2); q.x += (j - (k.uz - 1) / 2) * .46; M.ses.veri(); return M.tween(o.elle ? 900 : 420, function (u) { x.position.lerpVectors(p, q, u); x.position.y += Math.sin(u * Math.PI) * .8; }); })));
        if (o.ilk) await b.soyle('RIP said ' + hx(k.adres) + '. The ' + k.uz + ' bytes at that address have arrived. This is called <b>fetch</b>.');
        if (o.elle) await b.tikla('DECODE: click the machine that will work out what these bytes mean.', N, 'coz', { genel: 'This machine does not interpret bytes. Look at the machine the bytes are hovering over.' }, AD);
        M.ses.veri(); S.coz.yaz(k.metin, k.bayt.map(function (x) { return Bit.hex(x); }).join(' '), true); await b.bekle(o.elle ? 500 : 250);
        if (o.ilk) await b.soyle('The byte <span class="mono">' + Bit.hex(k.bayt[0]) + '</span> means "put the next number into EAX". The 0A that follows is 10 written in hex. So the instruction is: <span class="mono">' + k.metin + '</span>. This is called <b>decode</b>.');
        await o.uygula(k, function () { cpu.ilerle(); return once; });
        if (cpu.adim === once.adim) cpu.ilerle();
        yaz(cpu.rip !== k.adres ? 'rip' : ''); M.ses.tik();
        kupler.forEach(function (x) { x.position.copy(x.userData.ev); }); await b.bekle(o.elle ? 500 : 200);
        if (o.ilk) await b.soyle('The instruction is done. RIP advanced by the length of the instruction: ' + hx(k.adres) + ' + ' + k.uz + ' = ' + hx(cpu.rip) + '. The CPU will now do the same three things again: <b>fetch, decode, execute.</b>');
      }
      function yanlisReg(d) { return { genel: 'The instruction says ' + d + '. The number must go there.' }; }

      await komut({ elle: true, ilk: true, uygula: async function (k, bitir) { await b.tikla('EXECUTE: send the number 10 to the right place.', N, 'eax', yanlisReg('eax'), AD); await hat(S.coz, S.eax, 0x6fdc9a, 3); bitir(); yaz('eax'); await b.soyle('EAX is a <b>register</b>: a very small, very fast storage place inside the CPU. Think of it as the palm of the CPU\'s hand; the numbers it is working on at the moment sit there.', { gercek: 'EAX is the lower 32 bits of the 64-bit RAX register. This register has nothing to do with the Windows Registry; only the names are similar.' }); } });
      await komut({ elle: true, uygula: async function (k, bitir) { await b.tikla('EXECUTE: look at the decoded instruction and send the number to the right place.', N, 'ecx', yanlisReg('ecx'), AD); await hat(S.coz, S.ecx, 0x6fdc9a, 3); bitir(); yaz('ecx'); } });
      await komut({ elle: true, uygula: async function (k, bitir) {
        await b.tikla('EXECUTE: two numbers will be added. Which machine does the calculation?', N, 'alu', { genel: 'This one stores or interprets numbers. It does not calculate.' }, AD); await b.koru(Promise.all([hat(S.eax, S.alu, 0xff7f6b, 3), hat(S.ecx, S.alu, 0xff7f6b, 3)])); S.alu.yaz('10 + 3', 'add', true);
        await b.secenek('Where does <span class="mono">add eax, ecx</span> write the result? The rule: the destination is the one written before the comma.', [['ECX = 13, EAX does not change', false, 'It says eax before the comma.'], ['EAX = 13, ECX does not change', true], ['Both become 13', false, 'add writes the result only to the destination (it also updates the flags). The source stays the same.']], 'ALU result: 13'); await hat(S.alu, S.eax, 0x6fdc9a, 3); bitir(); yaz('eax'); } });
      await komut({ elle: true, uygula: async function (k, bitir) {
        await b.soyle('<span class="mono">dec ecx</span>: decrease ECX by 1. The ALU does this too, and leaves a small note next to the result. This note is called a <b>flag</b>.'); await hat(S.ecx, S.alu, 0xff7f6b, 3); S.alu.yaz('3 − 1', 'decrease', true);
        await b.secenek('ZF (Zero Flag) becomes <b>1 if the result is zero</b>. The result was 2. What should ZF be?', [['0', true], ['1', false, 'ZF becomes 1 only when the result is exactly zero.'], ['2', false, 'A flag is a single bit: it can only be 0 or 1.']], 'Flag'); bitir(); yaz('zf'); } });
      async function atla(k, bitir) {
        var atlar = cpu.f.ZF === 0; await b.secenek('<span class="mono">jnz 0x0A</span>: "if the last result was not zero, jump to address 0x0A". ECX = ' + cpu.r[1] + ', ZF = ' + cpu.f.ZF + '. What should RIP be?', [['0x0A: go back to the add instruction', atlar, 'ZF = 1, so the result was zero. No jump this time; the CPU moves on to the next instruction.'], ['0x10: move on to the next instruction', !atlar, 'ZF = 0, so the result was not zero. The jump is taken.']], 'Moment of decision'); await hat(S.zf, S.rip, 0xffb45e, 4); bitir(); }
      await komut({ elle: true, uygula: async function (k, bitir) { await atla(k, bitir); yaz('rip'); await b.soyle('RIP went backwards! This is what a <b>loop</b> is. For the CPU, a loop is nothing more than RIP being moved backwards. Every for and while you write ends up as this.', { tur: 'iyi' }); } });
      await b.soyle('You got the idea. From now on the CPU will do the simple instructions quickly by itself. You will still make the decisions.');
      while (!cpu.durdu) await komut({ uygula: async function (k, bitir) { if (k.bayt[0] === 0x75) return atla(k, bitir); if (k.bayt[0] === 1 || k.bayt[0] === 0xFF) { S.alu.yaz(k.metin.slice(0, 3) === 'add' ? cpu.r[0] + ' + ' + cpu.r[1] : cpu.r[1] + ' − 1', '', true); } await b.bekle(350); } });
      await b.soyle('<span class="mono">hlt</span>: the CPU stopped. EAX = <b>' + cpu.r[0] + '</b>, which is 10 + 3 + 2 + 1. You executed ' + cpu.adim + ' instructions in total. A real CPU core executes billions of them per second.', { tur: 'iyi', gercek: 'hlt is a privileged instruction, which only the kernel can use. When a normal program ends, it hands control back to Windows.' });

      // Sınav: tek byte değişimi
      b.gorev('Final test'); S.degistir(10, 0x29); var x = S.kup[10], dur = M.her(function (_, t) { x.position.z = .05 + Math.abs(Math.sin(t * 4)) * .4; });
      await b.kamera([-2.4, Y + 3.3, 2.6], [-2.3, Y + 2.75, -2.7], 1300); await b.soyle('I changed a single byte on the shelf: the <span class="mono">01</span> at address 0A is now <span class="mono">29</span>. <span class="mono">01 C8</span> meant "add", while <span class="mono">29 C8</span> means "subtract".');
      kod = kod.slice(); kod[10] = 0x29; var son = new Cpu(kod).kos(200).r[0]; await genel(1100);
      await b.secenek('If the program runs from the start, what is EAX at the end? EAX starts at 10 and ECX at 3, and it loops until ECX reaches zero.', [['16', false, 'That was the result of the old program, which added.'], ['7', false, 'That is only the result of the first pass. The loop goes on until ECX is zero.'], [String(son), true], ['0', false, 'Subtract one at a time: first 3, then 2, then 1.']], 'A single byte');
      dur(); cpu = new Cpu(kod); b.gorev('The new program is running...'); while (!cpu.durdu) await komut({ uygula: async function () { await b.bekle(90); } });
      await b.soyle('EAX = ' + cpu.r[0] + '. <b>Code is bytes sitting in memory, just like data.</b> One byte changed, and the program did something completely different. Malware tampering with running programs relies on the same fact.', { tur: 'iyi', gercek: 'Windows normally makes the pages that hold a program\'s code read-only. To change them, that protection has to be removed first.' });
      await b.soyle('So how does this ALU do "10 + 3"? There is no little person inside, only billions of switches. Next stop: a single transistor.', { dugme: 'Finish the chapter' });
    } });
})();
