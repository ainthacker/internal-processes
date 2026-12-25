(function () {
  var T = THREE;
  var BILGI = {
    cpu: ['CPU (processor)', 'Executes the instructions of programs one after another: add, compare, copy, jump. Under the metal lid sits a small piece of silicon with billions of transistors on it.', 'Like a cook in the kitchen: reads the recipe and follows it.', 'The small triangle on the corner of the green board must line up with the marked corner of the socket.'],
    sogutucu: ['CPU cooler', 'A working CPU gets hot like a light bulb. Copper heat pipes carry the heat to thin fins, and the fan passes it into the air.', 'Like a spoon left in hot soup, whose handle warms up: metal carries heat.', 'Thermal paste goes in between. The two metal surfaces look flat, but tiny air gaps that trap heat remain between them.'],
    ram: ['RAM', 'The memory that holds the programs running right now and the files you have open. It is very fast, but everything in it is erased when the power goes out.', 'Your desk: everything is within reach, but it is cleared when the work is done.', 'The notch on the bottom edge is not exactly in the middle. That is why RAM can only be inserted one way.'],
    ssd: ['SSD', 'The storage where Windows, your programs and your files live permanently. It remembers even without power, but it is much slower than RAM.', 'Your filing cabinet: slower than the desk, but nothing gets lost.', 'This is an SSD in the M.2 form factor. It has no spinning parts; flash memory chips hold the data.'],
    gpu: ['GPU (graphics card)', 'Computes the color of the millions of pixels (dots) on the screen. It is designed to do the same simple job on thousands of pixels at once.', 'If the CPU is a few master chefs, the GPU is thousands of apprentices all rolling out the same dough at once.', 'Some CPUs also have a small GPU inside. The one in this computer does not.'],
    k24: ['24-pin power cable', 'Carries 3.3 V, 5 V and 12 V from the power supply to the motherboard. The "turn on" and "power good" signals also travel through this cable.', 'The main power line of a building.', 'The clip and the shapes of the pins keep you from plugging it in backwards.'],
    k8: ['CPU power cable', 'The CPU alone can draw more than a hundred watts. That is why it has a 12 V line of its own.', 'Like an oven having its own fuse at home.', 'The motherboard steps this 12 V down to the roughly 1 V the CPU wants. The metal blocks around the CPU socket cool the circuits that do this.'],
    kgpu: ['GPU power cable', 'A PCIe slot gives a card at most 75 W. A powerful GPU wants far more and gets the rest from this cable.', 'A wall outlet is not enough for a crane, so it gets its own line.', '']
  };
  var YER = { cpu: 'Square socket', sogutucu: 'Top of the CPU', ram: 'Long vertical slots', ssd: 'Small horizontal slot', gpu: 'Long horizontal slot', k24: 'Wide connector on the right edge', k8: 'Small connector at the top left', kgpu: 'Connector on the edge of the graphics card' };
  var IPUCU = { cpu: 'The CPU is square and has hundreds of contacts on its underside.', sogutucu: 'The cooler must touch the part that gets hot.', ram: 'RAM is long and thin. It goes into the vertical slots that sit side by side.', ssd: 'The SSD is small and flat. It lies flat against the motherboard.', gpu: 'The gold contacts at the bottom of the card go into a long PCIe slot.', k24: 'This plug is long and has 24 pins. Look for a connector of the same length.', k8: 'This cable feeds the CPU. Look for a small connector near the CPU.', kgpu: 'This cable does not plug into the motherboard. It goes straight into the graphics card.' };

  Oyun.ekle({ ad: 'The Dead PC', ozet: 'Put together a computer that is in pieces and get it running.',
    ogren: ['What each part does and where it goes on the motherboard', 'That RAM forgets when the power goes out and an SSD does not', 'What symptoms the computer shows when a part is missing'],
    kartlar: [['What is the main difference between RAM and an SSD?', 'RAM is very fast but is erased when the power goes out; it holds running programs. An SSD is slower but permanent; it stores files.'], ['The fans spin, the screen is black, the DRAM light is on. Where do you look?', 'At the RAM. The firmware ran but could not get the memory ready.'], ['Why does a CPU running without a cooler shut down?', 'It heats up fast. At its temperature limit it stops the system to avoid damage.'], ['Why is a GPU better suited than a CPU to computing pixel colors?', 'It has a large number of small compute units that can do the same simple operation for thousands of pixels at once.'], ['Why does the button do nothing when the 24-pin cable is not plugged in?', 'The motherboard gets no power, and the "turn on" signal cannot reach the power supply either.']],
    oyna: async function (b) {
      var D = Dunya; D.kur(false); D.kasa.userData.cam.visible = true; var genel = [[1.6, 6.9, 11.2], [1.4, .95, 1.1]], icerisi = [[1.7, 3.5, 6.6], [1.5, 2.5, -.4]];
      M.kamera(b.V(-4, 5, 13), b.V(0, 2, 0), 10); await b.perde(false); await b.kamera(genel[0], genel[1], 2600);
      await b.soyle('You found this computer in pieces. The case holds only the motherboard, the power supply and the fans. The rest is on the blue antistatic mat in front of you.');
      await b.tikla('Press the power button on top of the case.', b.nesneler(['dugme', 'monitor', 'cam']), 'dugme', { genel: 'Try the power button first. It is at the top right corner of the case.' });
      await dene();
      await b.tikla('Click the glass panel to open the case.', b.nesneler(['cam']), 'cam');
      var cam = D.kasa.userData.cam; M.ses.tak(); await b.tasi(cam, b.V(0, 2.6, 4.2), new T.Quaternion(), 700); await b.tasi(cam, b.V(7.5, 2.4, 1), new T.Quaternion().setFromEuler(new T.Euler(0, -1.2, 0)), 800); cam.visible = false;
      await b.soyle('The case is open. Click a part on the mat, learn what it does, then find its place on the motherboard. <b>You can also press the power button any time you like.</b> Seeing what happens with a part missing is the best way to learn.');

      await new Promise(function (bitti) {
        var mesgul = false;
        function hazirla() {
          var kalan = D.SIRA.filter(function (i) { return !D.takili[i]; }); M.secme(); mesgul = false;
          b.gorev(kalan.length ? 'Put the parts in their places.' : 'Everything is installed. Press the power button.', kalan.length ? (8 - kalan.length) + '/8 installed. You can press the button and see what happens.' : '');
          kalan.forEach(function (id) { M.sec(id, D.parcalar[id], D.AD[id], incele); });
          M.sec('dugme', D.kasa.userData.dugme, 'Power button', async function () { if (mesgul) return; mesgul = true; M.secme(); if (await dene()) bitti(); else hazirla(); });
        }
        async function incele(id) {
          if (mesgul) return; mesgul = true; M.secme(); b.sus(); b.gorev('Examine the part.', 'Drag to rotate it.');
          var p = D.parcalar[id], kutu = new T.Box3().setFromObject(p), r = kutu.getBoundingSphere(new T.Sphere()).radius, piv = new T.Group(), kam = M.kam(); kutu.getCenter(piv.position); D.odaG.add(piv); piv.attach(p);
          var q0 = piv.quaternion.clone(), p0 = piv.position.clone(), dar = innerWidth < 760, uz = r * 3.5 + .25;
          var hedef = b.V(dar ? 0 : -r * .55, dar ? r * .9 : 0, -uz).applyQuaternion(kam.quaternion).add(kam.position);
          var ramYon = new T.Quaternion().setFromEuler(new T.Euler(.15, .35, 0)).multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(b.V(0, 0, 1), b.V(1, 0, 0), b.V(0, 1, 0))));
          var yon = kam.quaternion.clone().multiply(id === 'ram' ? ramYon : new T.Quaternion().setFromEuler(id === 'gpu' ? new T.Euler(-.9, .5, 0) : new T.Euler(-.45, .55, 0))).multiply(p.quaternion.clone().invert());
          await b.tasi(piv, hedef, yon, 750); M.incele(piv);
          var k = BILGI[id], kart = document.getElementById('kart'), kes = [h('h2', {}, k[0]), h('p', {}, k[1]), h('p', { cls: 'benzet' }, k[2]), k[3] ? h('p', {}, k[3]) : null]; kart.textContent = ''; kes.forEach(function (x) { if (x) kart.append(x); });
          function kapat() { M.incele(null); kart.hidden = true; }
          kart.append(h('div', { cls: 'alt' }, h('button', { cls: 'ana', onclick: async function () {
            kapat(); if (id === 'sogutucu' && !D.takili.cpu) { b.uyar('The CPU that the cooler sits on is not in place yet. Install that first.', 'kotu'); return birak(); } if (id === 'kgpu' && !D.takili.gpu) { b.uyar('This cable plugs into the graphics card, which is not in place yet either.', 'kotu'); return birak(); }
            D.odaG.attach(p); D.odaG.remove(piv); yerlestir(id); } }, 'Install it'), h('button', { onclick: function () { kapat(); b.sus(); birak(); } }, 'Put it back'))); kart.hidden = false;
          async function birak() { await b.tasi(piv, p0, q0, 500); await b.koru(D.masaya(id, 80)); D.odaG.remove(piv); hazirla(); }
        }
        async function yerlestir(id) {
          var p = D.parcalar[id], noktalar = []; await b.kamera(icerisi[0], icerisi[1], 900);
          // Tutulan parça ekranın sağ altında görünür kalır
          var kt = new T.Box3().setFromObject(p), r = kt.getBoundingSphere(new T.Sphere()).radius, m = kt.getCenter(new T.Vector3()).sub(p.position), kam = M.kam(), uz = r * 6, yari = uz * Math.tan(kam.fov * Math.PI / 360);
          D.tasi(p, b.V(yari * kam.aspect - r * 1.05, -yari + r * 1.05, -uz).applyQuaternion(kam.quaternion).add(kam.position).sub(m), p.quaternion.clone(), 500); b.gorev(BILGI[id][0] + ': where does it go?', 'Pick one of the glowing spots.');
          D.SIRA.forEach(function (y) {
            if (D.takili[y] || (y === 'sogutucu' && !D.takili.cpu) || (y === 'kgpu' && !D.takili.gpu)) return;
            var g = new T.Group(), v = Model.YUVA[y]; g.position.set(v[0] + ({ gpu: -.38, ssd: .2 }[y] || 0), v[1], v[2] + (y === 'sogutucu' ? .25 : .15)); var n = new T.Mesh(new T.SphereGeometry(.13, 16, 12), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); var s = M.isilti(0xffb45e, .55); s.material.depthTest = false; g.add(n, s); D.mb.add(g); noktalar.push(g);
            M.sec('yuva-' + y, g, YER[y], function () { if (y !== id) return b.uyar('It does not fit here. ' + IPUCU[id], 'kotu'); tak(); });
          });
          var don = M.her(function (_, t) { noktalar.forEach(function (g, i) { g.children[1].scale.setScalar(.5 + Math.sin(t * 4 + i) * .1); }); });
          async function tak() {
            don(); noktalar.forEach(function (g) { D.mb.remove(g); }); M.secme(); b.sus();
            if (id === 'ram') { var cev = false; b.panel('The RAM will not seat', h('p', {}, 'The notch at the bottom does not line up with the ridge in the slot.'), h('div', { cls: 'sec' })); await b.koru(new Promise(function (ok) { var s = document.querySelector('#panel .sec'); s.append(h('button', { onclick: function () { b.uyar('If you force it, you will break the RAM or the slot. The notch is there to prevent exactly that.', 'kotu'); } }, 'Push a little harder'), h('button', { onclick: ok }, 'Turn the RAM 180°')); })); b.panelKapat(); b.sus(); }
            D.mb.attach(p); var v = Model.YUVA[id], q = new T.Quaternion(); await b.tasi(p, b.V(v[0], v[1], v[2] + 1.5), q, 800); await b.tasi(p, b.V(v[0], v[1], v[2]), q, 420); M.ses.tak(); D.tak(id); b.uyar(D.AD[id] + ' is in place.', 'iyi'); await b.bekle(700);
            await b.kamera(genel[0], genel[1], 900); b.sus(); hazirla();
          }
        }
        hazirla();
      });

      async function dene() { // düğmeye basınca ne olacağını oynatır; açılırsa true döner
        var s = teshis(D.takili); b.sus(); M.ses.tak(); await b.kamera([-.4, 3.9, 11.6], [-.6, 2.1, 0], 700); b.gorev('');
        if (s.fan) { D.guc(true); await b.bekle(1500); if (s.led) D.led(s.led); if (s.kapan) { await b.bekle(1300); D.guc(false); } }
        else await b.bekle(500);
        if (s.ekran === 'aygityok') { D.led(null); Ekran.goster('post'); M.ses.bip(); await b.bekle(1700); Ekran.goster('aygityok'); D.led('BOOT'); await b.bekle(600); }
        if (!s.neden) { Ekran.goster('post'); M.ses.bip(); await b.bekle(1900); Ekran.goster('yukleniyor'); await b.bekle(2600); Ekran.goster('masaustu'); M.ses.iyi(); await b.bekle(900); return true; }
        if (s.led) await b.kamera([1.9, 4.4, 4.6], [1.6, 3.6, -.8], 900);
        var ilk = !Object.keys(D.takili).length; await b.soyle(ilk ? 'Nothing happened: no light, no sound. To find out why, we have to look inside.' : s.anlat, { tur: ilk ? '' : 'kotu', gercek: s.led ? 'error lights vary by motherboard model. Some use beeps or a two-digit code instead of lights.' : '' });
        D.guc(false); Ekran.goster('kapali'); await b.kamera(genel[0], genel[1], 900); return false;
      }

      await b.soyle('It works! The parts you put together started Windows as a team. One last test: answer each question by clicking the right part.', { tur: 'iyi' });
      await b.kamera([1.5, 3.9, 7.4], [1.5, 2.3, -.3], 1000); var hep = b.nesneler(['cpu', 'sogutucu', 'ram', 'ssd', 'gpu', 'psu']);
      // CPU soğutucunun altında kaldığı için ona soğutucu üzerinden ulaşılmaz
      delete hep.cpu;
      await b.tikla('Which part forgets its contents if you pull the plug?', hep, 'ram', { ssd: 'The SSD is permanent. Your files stay there even if you pull the plug.', genel: 'This part does not hold the data of running programs.' });
      await b.tikla('Where does Windows live while the computer is off?', hep, 'ssd', { ram: 'RAM is emptied at shutdown. Windows is copied into it again at every boot.', genel: 'No files are stored here. Look for the permanent storage.' });
      await b.tikla('Which part turns the 230 V from the wall outlet into the low voltages the parts can use?', hep, 'psu', { genel: 'This part consumes power, it does not supply it. Look at the bottom of the case.' });
      await b.tikla('Which part computes the color of millions of pixels at once?', hep, 'gpu', { genel: 'Look for the part that produces the image. It is the biggest card.' });
      await b.soyle('All four are correct. Now the real question: <b>what happened</b> between these parts the moment you pressed the button? In the next chapter you will slow down time and do it step by step.', { tur: 'iyi', dugme: 'Finish the chapter' });
    } });
})();
