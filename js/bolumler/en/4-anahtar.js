(function () {
  var T = THREE, Y = Lab.Y, SARI = Lab.SARI, MAVI = Lab.MAVI, GRI = Lab.GRI, KIRMIZI = Lab.KIRMIZI, renk = Lab.renk, levha = Lab.levha, isikli = Lab.isikli, boya = Lab.boya, tel = Lab.tel, kol = Lab.kol;

  /* --- 1. sahne: tek bir N tipi transistör --- */
  function transistor(g) {
    var S = { v: 0 }, saydam = function (r, o) { return new T.MeshStandardMaterial({ color: r, transparent: true, opacity: o, roughness: .25, metalness: .1, depthWrite: false }); };
    Model.kutu(9, 1.9, 3.4, saydam(0x4b6a94, .34), 0, 1.05, 0, g).castShadow = false;
    [-3.05, 3.05].forEach(function (x) { Model.kutu(2.5, .85, 3.0, saydam(0x57d38c, .32), x, 1.55, 0, g).castShadow = false; Model.kutu(1.2, .5, 1.6, Model.R.gumus, x, 2.25, 0, g); Model.kutu(.22, 1.3, .22, Model.R.gumus, x, 3.1, 0, g); });
    Model.kutu(3.7, .13, 3, new T.MeshPhysicalMaterial({ color: 0xe8f4ff, transparent: true, opacity: .55, roughness: .05 }), 0, 2.08, 0, g);
    var gate = Model.mat(0x9a6a45, .35, .8, { emissive: SARI, emissiveIntensity: 0 }); Model.kutu(3.6, .62, 2.9, gate, 0, 2.46, 0, g); Model.kutu(.24, 1.1, .24, Model.R.bakir, 0, 3.3, 0, g);
    levha(2.6, .95, g, 0, 4.35, .2).yaz('GATE', 'control terminal', '#ffcf94'); levha(2.6, .95, g, -3.05, 4.25, .2).yaz('SOURCE', 'where electrons come from', '#9df0bf'); levha(2.6, .95, g, 3.05, 4.25, .2).yaz('DRAIN', 'where electrons go', '#9df0bf'); levha(3, .36, g, 0, .5, 1.75).yaz('silicon body', '', '#b9cbe4'); 
    var arti = []; for (var i = 0; i < 10; i++) { var a = levha(.4, .4, g, -1.5 + (i % 5) * .75, 2.46 + (i < 5 ? .13 : -.14), 1.48); a.yaz('+', '', '#ffe2b8'); a.material.opacity = 0; arti.push(a); }
    var kanal = new T.Mesh(new T.BoxGeometry(3.8, .36, 2.9), new T.MeshBasicMaterial({ color: 0x58c8ff, transparent: true, opacity: 0, depthWrite: false })); kanal.position.set(0, 1.82, 0); g.add(kanal);
    var N = 190, e = new T.InstancedMesh(new T.SphereGeometry(.068, 10, 8), new T.MeshBasicMaterial({ color: 0xb8efff }), N), o = new T.Object3D(), ev = []; e.frustumCulled = false; g.add(e);
    for (i = 0; i < N; i++) ev.push({ x: Math.random(), y: Math.random(), z: Math.random() * 2.5 - 1.25, f: Math.random() * 9, s: Math.random() });
    S.dur = M.her(function (dt, t) {
      var acik = T.MathUtils.clamp((S.v - Devre.ESIK) / .35, 0, 1), toplan = T.MathUtils.clamp(S.v / Devre.ESIK, 0, 1); kanal.material.opacity = acik * .34; gate.emissiveIntensity = S.v * .55; arti.forEach(function (a) { a.material.opacity = S.v; });
      ev.forEach(function (p, j) {
        var b = 1, sal = Math.sin(t * 2 + p.f) * .05;
        if (j < 72) { var sag = j >= 40; o.position.set((sag ? 2 : -4.15) + p.x * 2.1 + sal, 1.25 + p.y * .6 + Math.cos(t * 2.3 + p.f) * .04, p.z); if (!sag && j < 12) { o.position.x += toplan * (1 - acik) * (-1.95 - o.position.x) * .7; o.position.y += toplan * (1 - acik) * .25; } }
        else { p.s = (p.s + dt * (.12 + acik * .3)) % 1; var x = -3 + p.s * 6; var ky = 1.7 + p.y * .24 + sal * .5; o.position.set(x, Math.abs(x) < 1.9 ? ky : ky - (Math.abs(x) - 1.9) * .25, p.z * 1.12); b = Math.min(1, acik * 1.4) * (.4 + .6 * Math.min(1, acik + p.y)); if (acik < p.y * .7) b = 0; }
        o.scale.setScalar(Math.max(.0001, b)); o.updateMatrix(); e.setMatrixAt(j, o.matrix);
      }); e.instanceMatrix.needsUpdate = true;
    });
    return S;
  }

  /* --- 2. ve 3. sahne: anahtarlardan kurulan kapı --- */
  function anahtar(g, x, y) {
    var a = new T.Group(); a.position.set(x, y, 0); g.add(a); Model.yuvarlak(1.75, .92, .16, .08, Model.mat(0x344154, .5, .3), .38, 0, -.2, a);
    var m = isikli(GRI, .3); [-.42, .42].forEach(function (v) { Model.orgu(new T.SphereGeometry(.09, 16, 12), m, 0, v, 0, a); }); var kol = new T.Group(); kol.position.y = -.42; Model.kutu(.09, .84, .09, m, 0, .42, 0, kol); a.add(kol);
    var l = levha(.98, .72, a, .7, 0, -.1), aci = .6; kol.rotation.z = aci;
    a.ayar = function (tip, ad, giris, ilet, r) { a.ilet = ilet; aci = ilet ? 0 : .6; boya(m, ilet ? r : GRI, ilet ? .95 : .25); l.yaz(tip || '?', tip ? ad + ' = ' + giris : 'empty slot', tip === 'P' ? '#ff9fb2' : tip === 'N' ? '#9fd4ff' : '#fff'); };
    a.dur = M.her(function (dt) { kol.rotation.z += (aci - kol.rotation.z) * Math.min(1, dt * 12); }); a.ayar('', '', 0, false); return a;
  }
  function lamba(g, x, y) { var m = isikli(GRI, .2), k = Model.orgu(new T.SphereGeometry(.34, 28, 20), m, x, y, 0, g), h = M.isilti(SARI, 2.2), l = levha(2.1, .8, g, x, y - .85, 0); h.position.set(x, y, 0); g.add(h); k.ayar = function (c, zayif) { boya(m, renk(c), c === 'bos' ? .15 : zayif ? .35 : 1); h.visible = c !== 'bos'; h.material.color.setHex(renk(c)); h.material.opacity = zayif ? .3 : .9; l.yaz(c === 'kisa' ? 'SHORT CIRCUIT' : c === 'bos' ? 'FLOATING' : 'output = ' + c, c === 'kisa' ? 'supply flows to ground' : c === 'bos' ? 'connected to nothing' : zayif ? 'weak' : ''); }; return k; }
  function raylar(g) { Model.kutu(5.4, .16, .3, isikli(SARI, .8), 0, 5.75, 0, g); Model.kutu(5.4, .16, .3, isikli(MAVI, .8), 0, .35, 0, g); levha(2.6, .42, g, 4.05, 5.75, 0).yaz('supply (1)', '', '#ffcf94'); levha(2.6, .42, g, -4.05, .35, 0).yaz('ground (0)', '', '#9fd4ff'); }

  function notSahne(g) {
    raylar(g); var S = { ust: anahtar(g, 0, 4.4), alt: anahtar(g, 0, 1.7), A: kol(g, 'input', -3.3, 3.05), tip: { ust: '', alt: '' } }, t1 = tel(g, [[0, 5.7], [0, 4.82]]), o = tel(g, [[0, 3.98], [0, 2.12]]), o2 = tel(g, [[0, 3.05], [2.9, 3.05]]), t2 = tel(g, [[0, 1.28], [0, .4]]); boya(t1, SARI); boya(t2, MAVI); S.lamba = lamba(g, 3.1, 3.05);
    S.ciz = function () { var a = S.A.v, u = S.tip.ust, l = S.tip.alt, r = Devre.not(u || 'x', l || 'x', a); if (!u) r.ust = false; if (!l) r.alt = false; r.cikis = Devre.cikis(r.ust, r.alt); S.ust.ayar(u, 'input', a, r.ust, r.cikis === 'kisa' ? KIRMIZI : SARI); S.alt.ayar(l, 'input', a, r.alt, r.cikis === 'kisa' ? KIRMIZI : MAVI); [o, o2].forEach(function (m) { boya(m, renk(r.cikis), r.cikis === 'bos' ? .2 : .9); }); S.lamba.ayar(r.cikis, r.zayif); return r; };
    S.ciz(); return S;
  }
  function nandSahne(g) {
    raylar(g); var S = { PA: anahtar(g, -1.55, 4.6), PB: anahtar(g, 1.15, 4.6), NA: anahtar(g, 0, 2.45), NB: anahtar(g, 0, 1.2), A: kol(g, 'A', -3.4, 3.3), B: kol(g, 'B', -3.4, 1.8), ariza: null };
    [[-1.55, 5.02], [1.15, 5.02]].forEach(function (p) { boya(tel(g, [[p[0], 5.7], p]), SARI); }); var o = [tel(g, [[-1.55, 4.18], [-1.55, 3.45], [1.15, 3.45], [1.15, 4.18]]), tel(g, [[0, 3.45], [0, 2.87]]), tel(g, [[1.15, 3.45], [3, 3.45]])], ara = tel(g, [[0, 2.03], [0, 1.62]]); boya(tel(g, [[0, .78], [0, .4]]), MAVI); S.lamba = lamba(g, 3.2, 3.45);
    S.ciz = function () { var r = Devre.nand(S.A.v, S.B.v, S.ariza), c = r.cikis, kd = c === 'kisa'; [['PA', 'P', 'A'], ['PB', 'P', 'B'], ['NA', 'N', 'A'], ['NB', 'N', 'B']].forEach(function (x) { S[x[0]].ayar(x[1], x[2], S[x[2]].v, r.t[x[0]], kd ? KIRMIZI : x[1] === 'P' ? SARI : x[0] === 'NB' ? MAVI : r.t.NB ? MAVI : renk(c)); }); o.forEach(function (m) { boya(m, renk(c), c === 'bos' ? .2 : .9); }); boya(ara, r.t.NB ? (kd ? KIRMIZI : MAVI) : r.t.NA ? renk(c) : GRI, r.t.NB || r.t.NA ? .9 : .2); S.lamba.ayar(c); return r; };
    S.ciz(); return S;
  }

  /* --- 4. sahne: sekiz gerilim sütunu --- */
  function byteSahne(g) {
    var S = { b: [0, 0, 0, 0, 0, 0, 0, 0], parazit: 0, okunan: [], kol: [] }, EN = 3, ekran = levha(6.4, 1.35, g, 0, 4.55, -.6), son = 0;
    [[.3, MAVI], [.7, SARI]].forEach(function (e) { var p = new T.Mesh(new T.BoxGeometry(10.2, .025, 1.5), new T.MeshBasicMaterial({ color: e[1], transparent: true, opacity: .4, depthWrite: false })); p.position.set(0, .5 + e[0] * EN, 0); g.add(p); }); levha(1.5, .34, g, 6, .5 + .7 * EN, 0).yaz('1 limit', '', '#ffcf94'); levha(1.5, .34, g, 6, .5 + .3 * EN, 0).yaz('0 limit', '', '#9fd4ff');
    S.b.forEach(function (_, i) { var k = new T.Group(); k.position.set(-4.4 + i * 1.257, 0, 0); g.add(k); Model.yuvarlak(1, .5, 1.2, .06, Model.mat(0x3b4961, .5, .3), 0, .25, 0, k); var m = isikli(MAVI, .7), s = Model.kutu(.62, 1, .62, m, 0, .5, 0, k), l = levha(.8, .4, k, 0, .25, .61); l.yaz(String(128 >> i), '', '#fff'); var y = levha(.6, .6, k, 0, 1, .4); k.v = 0; k.ciz = function (v, bit) { s.scale.y = Math.max(.04, v * EN); s.position.y = .5 + s.scale.y / 2; boya(m, bit === null ? 0xd05cff : renk(bit), .7); y.position.y = .5 + s.scale.y + .36; y.yaz(bit === null ? '?' : String(bit)); }; S.kol.push(k); });
    S.dur = M.her(function (dt, t) { S.kol.forEach(function (k, i) { k.v += (S.b[i] - k.v) * Math.min(1, dt * 9); }); if (t - son < .11) return; son = t; S.okunan = S.kol.map(function (k, i) { var v = T.MathUtils.clamp(k.v + (Math.random() * 2 - 1) * S.parazit, 0, 1.12), hedefte = Math.abs(k.v - S.b[i]) < .1, bit = hedefte ? Devre.oku(v) : S.b[i]; k.ciz(v, bit); return bit; }); var bel = S.okunan.indexOf(null) >= 0, n = bel ? 0 : Bit.sayi(S.okunan); ekran.yaz(bel ? 'unreadable' : S.okunan.join('') + ' = ' + n, bel ? 'at least one bit is unclear' : n > 32 && n < 127 ? 'as a letter: ' + String.fromCharCode(n) : 'as a letter: not printable', bel ? '#e2a0ff' : '#fff'); });
    return S;
  }

  /* --- 5. sahne: dört basamaklı toplayıcı --- */
  function toplayici(g) {
    var S = { k: [] }, a = Bit.bitler(10).slice(4), b = Bit.bitler(3).slice(4); // soldan sağa 8, 4, 2, 1
    S.ekran = levha(7, 1, g, 0, 4.5, -.4);
    for (var i = 0; i < 4; i++) { var m = new T.Group(); m.position.set(-3.75 + i * 2.5, 0, 0); g.add(m); Model.yuvarlak(2.1, 3.1, 1, .08, Model.mat(0x46546a, .45, .35), 0, 1.6, 0, m); var serit = isikli(GRI, .3); Model.kutu(1.9, .05, .02, serit, 0, 2.98, .51, m); m.serit = serit; m.a = a[i]; m.b = b[i]; m.agirlik = 8 >> i; m.ust = levha(1.8, 1.05, m, 0, 2.3, .52); m.orta = levha(1.8, .5, m, 0, 1.5, .52); m.alt = levha(1.8, .85, m, 0, .72, .52); m.ust.yaz(m.a + ' + ' + m.b, m.agirlik + '\'s place', '#fff', '#05070b'); m.orta.yaz('carry in: ?', '', '#c3ccd6', '#05070b'); m.alt.yaz('–', '', '#7d8894', '#05070b'); S.k.push(m); }
    S.ekran.yaz('1010 + 0011', '10 + 3'); return S;
  }

  Oyun.ekle({ ad: 'The Switch', ozet: 'Go inside a single transistor, then build the circuit that adds 10 + 3 out of switches.',
    ogren: ['That a transistor is a switch turned on and off by voltage', 'How to build a logic gate from two switches, one P-type and one N-type', 'That 0 and 1 are really two voltage ranges, and why that beats noise', 'That addition is done digit by digit with switches', 'How to find a faulty transistor from the way the circuit behaves'],
    kartlar: [['When does an N-type transistor conduct, and why?', 'When its gate gets a positive voltage above the threshold. The gate pulls electrons toward itself, and a conductive channel forms between source and drain.'], ['What is the difference between P-type and N-type?', 'They work in opposite ways: N-type conducts when its input is 1, P-type when its input is 0.'], ['Why does P go on top and N on the bottom?', 'P-type passes a strong 1, N-type passes a strong 0. This way only one of them conducts for each input value, so there is no short circuit.'], ['When does a NAND gate output 0?', 'Only when all of its inputs are 1.'], ['Why do computers use 2 voltage levels instead of 10?', 'The wide gap between two levels makes noise harmless. With ten levels, a small wobble would change the value.'], ['How do you write 1 + 1 in binary?', '10: write 0 in this place, and carry 1 to the next place.']],
    oyna: async function (b) {
      var D = Dunya, S = null, lab = Lab.yonet(b), kadraj = lab.kadraj, kaydirac = lab.kaydirac, panel = document.getElementById('panel');
      async function sahne(kur) { S = await lab.sahne(kur); }

      // İniş
      panel.className = 'alta'; M.bakis.maxR = 40; D.kur(true); D.kasa.userData.cam.visible = false; D.guc(true); Ekran.goster('masaustu'); D.parcalar.sogutucu.visible = false; M.kamera(b.V(2.2, 4, 5.4), b.V(1.2, 3, -.4), 10); await b.perde(false);
      await b.soyle('In the last chapter the ALU worked out 10 + 3 in an instant. To see how, this time we are going much deeper: down to <b>just one</b> of the billions of parts on the chip.', { dugme: 'Shrink' });
      var c0 = D.yer('cpu'); await b.kamera([c0.x + .02, c0.y + .02, c0.z + .45], [c0.x, c0.y, c0.z], 1800); await sahne(transistor); M.ses.fan(false);
      kadraj(10, 6.5, 2.85, 10, .13); await b.perde(false);
      await b.soyle('This is a <b>transistor</b>. The blue dots are electrons: electric <b>current</b> is their movement. There are plenty of electrons on the left and right, but the silicon in the middle won\'t let them through. So right now the switch is <b>off</b>.', { gercek: 'a real transistor is thousands of times smaller than the width of a human hair. In modern chips the channel is not flat: it is a thin fin or nanosheet (a tiny ribbon) that the gate wraps on three or four sides. The working principle is the same.' });
      b.gorev('Raise the gate voltage to open a path for the electrons.', 'You are changing the voltage of the copper block in the middle.'); var ac = null;
      await b.koru(new Promise(function (ok) { ac = kaydirac('Gate voltage', { max: 1 }, function (v) { if (!S) return; S.v = v; if (v > .12 && v < Devre.ESIK) b.uyar('The gate is now positively charged and has started to attract electrons. But there is no path yet.'); if (v >= .75) { b.sus(); ok(); } }); })); M.ses.iyi(); await b.bekle(1600); panel.hidden = true;
      await b.soyle('The path is open! The positive charge on the gate pulled electrons to the surface and formed a thin <b>channel</b>. Electrons are flowing from source to drain. Once the voltage passes a certain <b>threshold</b>, the switch conducts.', { tur: 'iyi', gercek: 'there is a glass-like insulating layer between the gate and the silicon. The gate does not pass current through it, it acts only through its electric field. The 0.4 V threshold here is an example and varies from transistor to transistor.' });
      panel.hidden = false; b.gorev('Now lower the voltage and close the path.');
      await b.koru(new Promise(function (ok) { var d = M.her(function () { if (!b.gecerli() || !S) return d(); if (S.v <= .2) { d(); ok(); } }); })); b.panelKapat(); b.sus(); await b.bekle(700);
      await b.soyle('The channel broke up and the current stopped. There are no moving parts: <b>a voltage is switching a separate current on and off.</b> A switch that works without being touched. The output of one transistor can be connected to the gate of another. The whole computer is built on this idea.');
      await b.soyle('That one was <b>N-type</b>: it conducts when its input is 1. It has a twin, the <b>P-type</b>. It works the other way round: it conducts when its input is 0. Something interesting happens when you use the two together.');

      // NOT kapısı
      await sahne(notSahne); kadraj(9.8, 6.9, 3.2, 10); await b.perde(false);
      await b.soyle('At the top is the supply (1), at the bottom is ground (0). Your job is to build a circuit that <b>inverts</b> its input: when the input is 0 the output is 1, and when the input is 1 the output is 0. You decide which type of transistor goes in each of the two empty slots.');
      await b.koru(new Promise(function (ok) {
        var mesgul = false; b.gorev('Click the slots to choose P or N, then test the circuit.', 'P: conducts when the input is 0. N: conducts when the input is 1.');
        function degis(y) { return function () { if (mesgul) return; S.tip[y] = S.tip[y] === 'P' ? 'N' : 'P'; S.ciz(); b.sus(); }; }
        M.sec('ust', S.ust, 'Top slot: change type', degis('ust')); M.sec('alt', S.alt, 'Bottom slot: change type', degis('alt')); M.sec('A', S.A, 'Change the input', function () { if (mesgul) return; S.A.ayar(1 - S.A.v); S.ciz(); });
        b.panel('', h('button', { cls: 'ana', onclick: async function () {
          var u = S.tip.ust, l = S.tip.alt; if (mesgul) return; if (!u || !l) return b.uyar('Fill both slots first.', 'kotu'); mesgul = true;
          for (var a = 0; a < 2; a++) { S.A.ayar(a); var r = S.ciz(); b.uyar('Applying input ' + a + '...'); await b.bekle(1500); if (r.cikis === 'kisa' || r.cikis === 'bos') break; }
          mesgul = false; if (u === 'P' && l === 'N') { M.secme(); b.panelKapat(); b.sus(); return ok(); }
          b.uyar(u === l ? (r.cikis === 'kisa' ? 'Short circuit! Both switches conducted at once, and current ran straight from supply to ground. The chip heats up.' : 'The output was left floating: both switches are off. The output has no definite value.') + ' If both are the same type, they always turn on and off together.' : 'No short circuit, but the output came out the same as the input. It was not inverted. It is also weak: N-type can\'t fully pass a 1, and P-type can\'t fully pass a 0. Try swapping them.', 'kotu');
        } }, 'Test the circuit'));
      }));
      await b.soyle('Congratulations, you have built your first <b>logic gate</b>: NOT. Only one switch conducts at any time. So the output is always clear, and there is never a short circuit between supply and ground.', { tur: 'iyi', gercek: 'during a transition, both conduct a little for a very short time. This adds to the heat a CPU produces, along with the constant charging and discharging of wires and gates, and the leakage current in transistors that are off. This P+N arrangement is called CMOS.' });

      // NAND
      await sahne(nandSahne); kadraj(9.8, 6.9, 3.2, 10); await b.perde(false);
      await b.soyle('Now a circuit with two inputs: two Ps side by side at the top, two Ns one after the other at the bottom. It is called <b>NAND</b>.');
      await b.koru(new Promise(function (ok) { b.gorev('Click A and B. Find the only case that makes the output 0.'); ['A', 'B'].forEach(function (x) { M.sec(x, S[x], 'Change input ' + x, function () { S[x].ayar(1 - S[x].v); var r = S.ciz(); if (r.cikis === 0) { M.secme(); setTimeout(ok, 900); } else b.uyar('A = ' + S.A.v + ', B = ' + S.B.v + ': the output is still 1. One of the switches on the path down to ground is off.'); }); }); })); b.sus(); M.ses.iyi();
      await b.secenek('Why did the output become 0 only when A and B were <b>both 1</b>?', [['The two Ns at the bottom are in series: the path to ground opens only if both conduct', true], ['The Ps at the top conduct when they see a 1', false, 'It\'s the opposite: P-type conducts when its input is 0. Right now both are off.'], ['Because 1 + 1 = 0', false, 'There is no addition here yet. Follow the yellow and blue paths.']], 'Why?');
      await b.soyle('Correct. Here is the surprising part: <b>you can build any logic circuit from NAND gates alone</b>. An adder, memory, the entire CPU.', { tur: 'iyi', gercek: 'chips are not made only of NANDs. Designers use many kinds of ready-made gates for speed and area. But in principle, NAND alone is enough.' });

      // Byte ve parazit
      await sahne(byteSahne); kadraj(12.6, 5.4, 2.7, 10, .2); await b.perde(false);
      await b.soyle('Eight wires side by side. The height of each column is the voltage on that wire. Above the yellow limit counts as <b>1</b>, below the blue limit counts as <b>0</b>. One wire carries a single bit, and eight together make a <b>byte</b>.');
      await b.koru(new Promise(function (ok) { b.gorev('Build the number 75 with bits.', 'Each column has its weight written at the bottom. Add up the ones that are 1.'); S.kol.forEach(function (k, i) { M.sec('bit' + i, k, 'Weight ' + (128 >> i), function () { S.b[i] ^= 1; var n = Bit.sayi(S.b); if (n === 75) { M.secme(); setTimeout(ok, 1100); } else b.uyar('The total is now ' + n + '. ' + (n < 75 ? 'You need ' + (75 - n) + ' more.' : (n - 75) + ' too many.')); }); }); })); b.sus();
      await b.soyle('64 + 8 + 2 + 1 = 75. Read as a letter, the same byte is <b>K</b>. The wires did not change, only the way we look at them did: the program reading a byte decides whether it is a number, a letter or a color.', { tur: 'iyi', gercek: 'the 75 = K match comes from the ASCII table. Inside the chip the voltage is around 1 V, and it can be different on external connections. The 30% and 70% limits here are a common example.' });
      b.gorev('Slowly raise the noise. When does the byte break?'); var gordu = false;
      await b.koru(new Promise(function (ok) { kaydirac('Noise amplitude (±)', { max: .7 }, function (v) { if (!S) return; S.parazit = v; var guvenli = v > .08 && v < .28; if (guvenli && !gordu) b.uyar('The voltages are wobbling, but the number still reads 75. None of them crossed a limit.', 'iyi'); if (!guvenli && gordu) b.sus(); gordu = guvenli; }); var d = M.her(function () { if (!b.gecerli() || !S) return d(); if (S.parazit > .3 && S.okunan.join('') !== '01001011') { d(); setTimeout(ok, 1500); } }); }));
      panel.hidden = true; await b.soyle('It broke! The purple columns are neither 0 nor 1: the receiver may read them wrong. But until the limit was reached, there were <b>no errors at all</b>. That is the power of digital: small noise is ignored completely.', { tur: 'kotu' }); S.parazit = 0; b.panelKapat();
      await b.secenek('So why two levels? If we put ten different voltages on a wire, from 0 to 9, wouldn\'t it carry more information?', [['It would, but the levels would be so close together that even a little noise would corrupt the number', true], ['Electricity can only have two values', false, 'No, you just used the slider to set any value you liked in between.'], ['Because transistors can\'t count', false, 'A transistor can\'t count with two levels either. It only conducts or blocks.']], 'Why 0 and 1?');
      await b.soyle('Correct. Two levels is the choice that keeps the gap between them widest.', { gercek: 'some places do use more than two levels. For example, many SSD cells hold 8 or 16 levels. In return they are slower and need strong error correction. We will see this in the SSD chapter.' });

      // Toplayıcı
      await sahne(toplayici); kadraj(10.8, 5.2, 2.6, 10, .14); await b.perde(false);
      await b.soyle('And here is the inside of the ALU. In binary, 10 is <span class="mono">1010</span> (8 + 2), and 3 is <span class="mono">0011</span> (2 + 1). We will add them the way you do on paper, digit by digit, starting from the right. The only difference: here <b>1 + 1 = 10</b>, meaning "write 0, carry 1".');
      var elde = 0, sonuc = ['·', '·', '·', '·'];
      for (var i = 3; i >= 0; i--) {
        var m = S.k[i], r = Devre.topla1(m.a, m.b, elde), top = m.a + m.b + elde; boya(m.serit, SARI, 1); m.orta.yaz('carry in: ' + elde, '', elde ? '#ffcf94' : '#c3ccd6', '#05070b'); b.gorev((8 >> i) + '\'s place: work it out.', 'Right to left: ' + (4 - i) + '/4');
        await b.secenek('What is <span class="mono">' + m.a + ' + ' + m.b + ' + carry ' + elde + '</span>?', [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (o) { return ['Write ' + o[0] + ' here, carry ' + o[1], o[0] === r.toplam && o[1] === r.elde, (top === 0 ? 'The total is 0: there is no 1 to write and nothing to carry.' : top === 1 ? 'The total is 1 and it fits in one digit: write 1, no carry.' : 'The total is 2, written "10" in binary: write the right digit and carry the left one.')]; }), (8 >> i) + '\'s place');
        sonuc[i] = r.toplam; m.alt.yaz(String(r.toplam), 'result', r.toplam ? '#ffcf94' : '#9fd4ff', '#05070b'); boya(m.serit, renk(r.toplam), .8); S.ekran.yaz('1010 + 0011 = ' + sonuc.join(''), '10 + 3'); elde = r.elde;
        if (i) { var p = m.getWorldPosition(new T.Vector3()), q = S.k[i - 1].getWorldPosition(new T.Vector3()); p.y += 3.3; q.y += 3.3; var o2 = p.clone().lerp(q, .5); o2.y += .5; await b.paket([p, o2, q], elde ? SARI : MAVI, 3, 600); }
      }
      S.ekran.yaz('1010 + 0011 = 1101', '10 + 3 = 13'); M.ses.iyi(); await b.bekle(700);
      await b.soyle('<span class="mono">1101</span> = 8 + 4 + 1 = <b>13</b>. The ALU didn\'t "know" 10 + 3. In each place a few switches turned on and off, and the result came out <b>by itself</b>. This is what we call computing.', { tur: 'iyi', gercek: 'a single place can be built with 9 NAND gates, which is 36 transistors. Real ALUs process 64 places together, and use circuits that work out the carries in advance so they don\'t have to wait for them one by one.' });

      // Sınav
      await sahne(nandSahne); kadraj(9.8, 6.9, 3.2, 10); await b.perde(false);
      await b.soyle('Final test. You have three faulty NANDs. In each one, <b>one transistor</b> is breaking its rule. Change A and B, watch the four switches, then click the faulty one. The rule: P conducts when its input is 0, N conducts when its input is 1.');
      var A = [['NA', 'kesik', 'You set A to 1, but the lower N (A) did not conduct. With both inputs at 1, the output was left floating.'], ['PB', 'yapisik', 'The upper P (B) conducted even when its input was 1. With both inputs at 1, there was a short circuit between supply and ground.'], ['PA', 'kesik', 'With A at 0, the upper P (A) did not conduct. With A = 0 and B = 1, the output was left floating.'], ['NB', 'yapisik', 'The lower N (B) conducted even when its input was 0. With A = 1 and B = 0, there was a short circuit.']].sort(function () { return Math.random() - .5; }).slice(0, 3);
      for (i = 0; i < 3; i++) {
        S.ariza = {}; S.ariza[A[i][0]] = A[i][1]; S.A.ayar(0); S.B.ayar(0); S.ciz(); b.gorev('Faulty circuit ' + (i + 1) + '/3: which transistor is breaking its rule?', 'Click A and B to try every case.');
        await b.koru(new Promise(function (ok) { M.secme(); ['A', 'B'].forEach(function (x) { M.sec(x, S[x], 'Change input ' + x, function () { S[x].ayar(1 - S[x].v); S.ciz(); b.sus(); }); }); [['PA', 'Top left P (A)'], ['PB', 'Top right P (B)'], ['NA', 'Lower N (A)'], ['NB', 'Bottom N (B)']].forEach(function (x) { M.sec(x[0], S[x[0]], x[1] + ': this is the faulty one', function () { if (x[0] === A[i][0]) { M.secme(); b.sus(); ok(); } else b.uyar('This transistor follows its rule. Try all four cases: 00, 01, 10, 11.', 'kotu'); }); }); }));
        await b.soyle(A[i][2], { tur: 'iyi' });
      }
      await b.soyle('A chip has billions of transistors, and they all follow these two rules. Now you know how the ALU adds. But where do we <b>keep</b> the result? How does a bit stay in place? Next stop: RAM.', { dugme: 'Finish the chapter' });
    } });
})();
