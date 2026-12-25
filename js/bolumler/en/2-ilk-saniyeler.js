(function () {
  var T = THREE;
  Oyun.ekle({ ad: 'The First Seconds', ozet: 'Slow down time and take the computer from the power button to the desktop yourself.',
    ogren: ['That the CPU reads its first instruction from the firmware chip, not from RAM', 'The order in which UEFI, Boot Manager, winload.efi and the kernel start one another', 'That the desktop is just an ordinary program too (explorer.exe)', 'How to tell from the symptom where the boot stopped'],
    kartlar: [['Where does the CPU read its first instruction from, and why?', 'From the firmware chip on the motherboard. At that moment the RAM is not ready yet, and the CPU does not know how to read from an SSD.'], ['What does the UEFI firmware do during boot?', 'It gets the RAM ready, checks the basic hardware, puts up the first image and starts the Boot Manager on the disk.'], ['What do Boot Manager and winload.efi do?', 'Boot Manager (bootmgfw.efi) chooses which Windows to start. winload.efi loads the kernel and the boot drivers into RAM.'], ['Why is everything copied from the SSD to RAM?', 'The CPU does not execute instructions directly from the SSD. A program is first brought into RAM, which is also much faster.'], ['What is smss.exe?', 'The first user mode process the kernel starts. It prepares the sessions and gets wininit.exe and winlogon.exe started.'], ['What does the PWR_OK signal say?', 'That the output voltages of the power supply are within limits and stable.']],
    oyna: async function (b) {
      var D = Dunya; D.kur(true); D.kasa.userData.cam.visible = false; hayalet(D.parcalar.sogutucu, .025);
      var ust = function (id, z) { return D.yer(id).add(new T.Vector3(0, 0, z == null ? .15 : z)); }, icerisi = [[1.9, 3.7, 6.4], [1.55, 2.5, -.5]];
      function yol(a, c, ust2) { var p = a.clone(), q = c.clone(), z = Math.max(p.z, q.z) + (ust2 || .18); return [p, new T.Vector3(p.x, p.y, z), new T.Vector3(q.x, p.y, z), new T.Vector3(q.x, q.y, z), q]; }
      M.kamera(b.V(-3, 5, 12), b.V(0, 2, 0), 10); await b.perde(false); await b.kamera([1.6, 5.4, 9], [1.2, 2.2, 0], 2200);
      await b.soyle('You are about to live through the few seconds between the power button and the desktop in slow motion. You will start every step yourself. I made the CPU cooler transparent so you can see.');
      await b.tikla('Press the power button.', b.nesneler(['dugme', 'psu', 'monitor']), 'dugme');
      var dugme = D.nesne('dugme').getWorldPosition(new T.Vector3()), k24 = ust('k24', .2), psu = ust('psu', .85), cpu = ust('cpu', .1);
      await b.kamera([2.6, 4.4, 7.4], [1.7, 2.5, 0], 900); await b.paket([dugme, [3.75, 3.9, .3], [2.9, 3.2, -.2], k24], 0xffffff, 3, 900);
      await b.paket([k24, [3.1, 2.8, .3], [2.9, .9, .8], psu], 0xffffff, 3, 1000);
      await b.soyle('The button did not switch the power on directly. It sent a small signal to the motherboard, and the motherboard told the power supply to "wake up". As long as the plug is in, a small standby voltage (5 V) is always available for this.', { gercek: 'this signal to the power supply is called PS_ON#. The motherboard says "turn on" by pulling it low.' });

      // Güç kaynağı: gerilimler oturunca PWR_OK
      b.gorev('When the voltages settle in the green range, send the "power good" signal.'); await b.kamera([.7, 1.7, 5], [.9, .8, 0], 1100);
      await b.koru(new Promise(function (ok) {
        var R = [['+12 V', 12, 2.6], ['+5 V', 5, 3.7], ['+3.3 V', 3.3, 4.8]], t = 0, hazir = false, gos = R.map(function (r) { var c = h('b'), y = h('span', {}, '0.0'); return { c: c, y: y, e: h('div', { cls: 'olcer' }, h('span', {}, r[0]), h('i', {}, c), y) }; }), p = b.panel('Power supply outputs'); gos.forEach(function (g) { p.append(g.e); });
        var bt = h('button', { cls: 'ana', onclick: function () { if (!hazir) return b.uyar('The voltages have not settled yet. If the CPU wakes up on an unstable voltage, it miscalculates. That is why the power supply waits.', 'kotu'); dur(); b.panelKapat(); b.sus(); M.ses.iyi(); ok(); } }, 'Power good (PWR_OK)'); p.append(h('p', {}, bt));
        var dur = M.her(function (dt) { if (!b.gecerli()) return dur(); t += dt; hazir = true; R.forEach(function (r, i) { var s = Math.min(1, t / r[2]), v = r[1] * (s < 1 ? s * (1 + Math.sin(t * 17 + i) * .07 * s) : 1 + Math.sin(t * 6 + i) * .006); if (Math.abs(v / r[1] - 1) > .05 || t < r[2] + .3) hazir = false; gos[i].c.style.width = Math.min(100, v / r[1] * 80) + '%'; gos[i].y.textContent = v.toFixed(1).replace('.', '.') + ' V'; }); });
      }));
      D.guc(true); await b.bekle(900);
      await b.soyle('The power is stable. The motherboard releases the CPU from its "wait" state (reset).', { gercek: 'the power supply typically gives this signal within 0.1-0.5 seconds. So the wait you just went through is much shorter.' });

      await b.kamera(icerisi[0], icerisi[1], 1100);
      await b.soyle('The CPU is awake. But its memory is blank: it knows nothing of Windows, the SSD or the screen. The only thing it knows is to read its first instruction from a fixed address: <span class="mono">0xFFFFFFF0</span>.');
      await b.tikla('Which part is behind this address? Where will the CPU read its first instruction from?', b.nesneler(['ram', 'ssd', 'flash', 'gpu']), 'flash', { ram: 'There is nothing meaningful in RAM yet. It has not even been made ready for use.', ssd: 'Talking to the SSD takes a program too. The CPU has no program at all yet.', gpu: 'The GPU is also waiting for someone to get it ready.', genel: '' });
      var flash = ust('flash', .06); await b.kamera([1.9, 2.2, 3.6], [1.45, 2.2, -.9], 900); await b.paket(yol(flash, cpu), 0xffb45e, 9, 1300);
      await b.soyle('Inside this small chip is the <b>UEFI firmware</b>. It is not erased even if you pull the plug. This is the first program the CPU runs.', { gercek: 'before the main CPU cores, a small security controller from the CPU maker (Intel CSME, AMD PSP) starts running.' });

      await b.tikla('The firmware wants to load bigger programs. What must it get ready first to make room for them?', b.nesneler(['ram', 'ssd', 'gpu', 'psu']), 'ram', { ssd: 'A program read from the SSD needs somewhere to go. Get that place ready first.', gpu: 'The screen comes next, but first you need a large area for programs to run in.', genel: 'That one is already working.' });
      await b.kamera(icerisi[0], icerisi[1], 700); await b.paket(yol(cpu, ust('ram')), 0xffb45e, 7, 900); M.ses.iyi();
      await b.tikla('The RAM is ready. Now give the player something to see: which part will produce the first image?', b.nesneler(['ssd', 'gpu', 'flash', 'psu']), 'gpu', { genel: 'This part does not produce the image. Which one does the monitor cable plug into?' });
      await b.paket(yol(cpu, ust('gpu', .7)), 0x54e08a, 6, 900); Ekran.goster('post'); M.ses.bip(); await b.kamera([-2.2, 3, 8.4], [-2.4, 2.3, -.4], 1300); await b.bekle(600);
      await b.soyle('This is the moment you see the manufacturer logo when you turn on a computer. Windows is still nowhere in sight; it is the firmware talking.');

      // SSD'den dosya seçimi
      await b.kamera(icerisi[0], icerisi[1], 1200); await b.tikla('Which part holds the Windows files?', b.nesneler(['ram', 'ssd', 'gpu', 'flash']), 'ssd', { ram: 'The RAM is ready but empty. Windows has not been copied there yet.', genel: 'Look for the permanent storage.' });
      var RAM = [], DOSYA = [
        ['bootmgfw.efi', 'Windows Boot Manager', 'Which file should the firmware start now?', '<b>Windows Boot Manager</b> is in RAM. It looks at the list of operating systems installed on the computer and chooses which one to start.', 'the file is in a small, separate area of the disk called the EFI System Partition. If Secure Boot is on, the firmware checks its signature first.', 'post'],
        ['winload.efi', 'Windows OS Loader', 'Boot Manager is looking for the program that will load Windows. Which one is it?', '<b>winload.efi</b> is a mover. It carries the kernel and the drivers needed for boot from the SSD to RAM.', '', 'yukleniyor'],
        ['ntoskrnl.exe', 'Windows kernel + boot drivers', 'winload will now load the heart of Windows, the kernel. Which one is it?', '<b>ntoskrnl.exe</b> is in RAM: the Windows kernel. Along with it, winload also brought the boot drivers and the system settings (the SYSTEM hive of the Registry).', '', 'yukleniyor']
      ], ACIK = { 'explorer.exe': 'explorer.exe draws the desktop. There is no Windows to run it yet.', 'holiday.jpg': 'This is a photo. The CPU cannot run it as a program.', 'bootmgfw.efi': 'Boot Manager has already done its job.', 'winload.efi': RAM.length ? '' : 'Boot Manager starts winload.efi. Load Boot Manager first.', 'ntoskrnl.exe': 'winload.efi carries the kernel into RAM. The kernel cannot be loaded before it.' };
      for (var i = 0; i < 3; i++) {
        var d = DOSYA[i]; b.gorev('Load the right file from the SSD into RAM.', (i + 1) + '/3');
        if (i === 2) ACIK['winload.efi'] = 'winload.efi is already running.';
        await b.secenek(d[2], ['holiday.jpg', 'ntoskrnl.exe', 'bootmgfw.efi', 'explorer.exe', 'winload.efi'].map(function (f) { return [f, f === d[0], ACIK[f]]; }), 'Files on the SSD');
        await b.paket(yol(ust('ssd', .05), ust('ram')), 0x5fa8ff, 6 + i * 4, 1000); RAM.push(d[1]); ramCiz(); Ekran.goster(d[5], '');
        await b.soyle(d[3], { gercek: d[4] }); b.panelKapat();
      }
      function ramCiz() { var r = h('div', { cls: 'raf' }); for (var j = 0; j < 4; j++) r.append(h('div', { cls: RAM[j] ? 'dolu' : '' }, RAM[j] || 'empty')); b.panel('Inside the RAM', r); }
      await b.soyle('Why did we keep copying from the SSD to RAM? Because the CPU does not execute instructions directly from the SSD. <b>Opening a program means bringing it into RAM and telling the CPU "start here".</b>');

      // Kernel ve process'ler
      Ekran.goster('yukleniyor', 'Starting the kernel'); await b.kamera([-1.4, 3.4, 9.4], [-1.2, 2.3, 0], 1300);
      await b.soyle('The kernel is now in control. It sets up the structures that will manage memory, processes and devices, and starts the drivers. A <b>process</b> is the container of a running program: it has its own memory and at least one thread.');
      b.gorev('Start the first Windows processes in the right order.');
      await b.secenek('The kernel is about to start its first normal process. Its job is to prepare the sessions and start the other system processes.', [['explorer.exe', false, 'That one draws the desktop. The system itself must be ready first, and a user must sign in.'], ['smss.exe (Session Manager)', true], ['notepad.exe', false, 'A user opens this, not the system.']], 'First process');
      await b.secenek('smss.exe opened two branches. One is <b>wininit.exe</b>: it starts the background services and the password check (lsass.exe). So which one is in charge of the sign-in screen?', [['winlogon.exe', true], ['services.exe', false, 'services.exe manages the background services. It does not talk to the user.'], ['winload.efi', false, 'That one is done: it loaded the kernel and left the stage.']], 'Sign-in screen');
      Ekran.goster('giris'); await b.kamera([-2.4, 2.9, 6.4], [-3.3, 2.35, -.7], 1200);
      await b.tikla('Click the monitor to sign in.', b.nesneler(['monitor']), 'monitor'); Ekran.goster('yukleniyor', 'Welcome'); await b.bekle(1500); Ekran.goster('masaustu'); M.ses.iyi(); await b.bekle(800);
      await b.soyle('The desktop is here. winlogon.exe started userinit.exe, which started <b>explorer.exe</b>. The taskbar and icons you see are just windows drawn by this program.', { tur: 'iyi', gercek: '"Shut down" in Windows usually saves the kernel to disk (Fast Startup). On the next boot the kernel is not set up from scratch but read back from disk. "Restart" does the full boot you did here.' });

      // Sınav: arıza teşhisi
      await b.soyle('No hints now. The same computer will break three times. Look at the screen and at the error lights at the top right of the motherboard, then click the part to blame.');
      var A = [['ssd', 'The manufacturer logo appeared, then this message came up.', 'If the logo appeared, the firmware, RAM and GPU worked. The chain broke while reading Boot Manager from the SSD.'], ['ram', 'The screen is black, the fans are spinning. Read the light that is on.', 'The firmware ran and turned on the DRAM light, but it could not get the RAM ready. It never got as far as the image.'], ['gpu', 'The screen is black, the fans are spinning. Read the light that is on.', 'The RAM was ready. The chain broke while producing the first image.']];
      A.sort(function () { return Math.random() - .5; });
      for (i = 0; i < 3; i++) {
        await b.perde(true); var t = Object.assign({}, D.takili); delete t[A[i][0]]; var s = teshis(t); Ekran.goster(s.ekran); D.guc(true, s.led); if (A[i][0] === 'gpu') D.parcalar.gpu.userData.isik.emissiveIntensity = 0; if (A[i][0] === 'ssd') M.kamera(b.V(.1, 4.2, 10.4), b.V(-.1, 2.4, 0), 10); else M.kamera(b.V(2.1, 3.9, 5.4), b.V(1.75, 2.75, -.6), 10); await b.perde(false);
        await b.tikla('Fault ' + (i + 1) + '/3: ' + A[i][1] + ' Which part is to blame?', b.nesneler(['ram', 'ssd', 'gpu', 'psu', 'flash']), A[i][0], { psu: 'The fans are spinning, so there is power.', flash: 'If the firmware were not running, what would show the error light or the message?', genel: 'Ask yourself: if this part were broken, where would the boot stop? Look at the screen or at the name of the light that is on.' });
        await b.soyle(A[i][2], { tur: 'iyi' });
      }
      D.led(null); await b.soyle('You learned to go from symptom to cause. But one mystery remains: we kept saying "the CPU executes instructions". <b>What does it mean to execute an instruction?</b> To see that, we will go down under the metal lid.', { dugme: 'Finish the chapter' });
    } });
  function hayalet(o, a) { o.traverse(function (x) { if (x.isMesh) { x.material = x.material.clone(); x.material.transparent = true; x.material.opacity = a; x.material.depthWrite = false; x.castShadow = false; x.raycast = function () {}; } }); }
})();
