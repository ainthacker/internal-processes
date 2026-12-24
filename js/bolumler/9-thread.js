(function () {
  var T = THREE, SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, kutu = Lab.kutu, levha = Lab.levha, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';

  function gecisSahne(g) { var S = { c: tablo(g, 'CPU CORE', 4, 4.2, 0, 6), a: tablo(g, 'THREAD A: saklanan', 4, 4.2, -4.6, 6), t: tablo(g, 'THREAD B: saklanan', 4, 4.2, 4.6, 6) }, R = ['RIP', 'RSP', 'RAX', 'RBX'], A = ['7FF61A2E', '14FD20', '19', '3'], B = ['7FFB204C', '8FF6A8', 'C0', '1F'];
    S.ciz = function (kim) { R.forEach(function (r, i) { var v = kim === 'A' ? A[i] : B[i]; S.c[i].yaz([[r, .04, AMBER], [kim ? v : '…', .3]]).isik(kim === 'A' ? SARI : kim === 'B' ? MAVI : 0, .2); S.a[i].yaz([[r, .04, AMBER], [kim === 'A' ? 'CPU\'da' : A[i], .3, kim === 'A' ? '#6d7885' : '#fff']]); S.t[i].yaz([[r, .04, AMBER], [kim === 'B' ? 'CPU\'da' : B[i], .3, kim === 'B' ? '#6d7885' : '#fff']]); }); }; S.ciz('A'); return S; }

  /* Hazır kuyrukları, CPU ve bekleyenler */
  var TH = { A: { ad: 'A', onc: 8, r: 0x9a6a2c }, B: { ad: 'B', onc: 8, r: 0x2f6f9a }, C: { ad: 'C', onc: 4, r: 0x5a7f3a }, D: { ad: 'D', onc: 10, r: 0x8a3f5f } };
  function zamanSahne(g) {
    var S = { z: new Sistem.Zaman(), k: {}, bekleyen: ['D'] }, Y = { 10: 5.6, 8: 4.4, 4: 3.2 }; [10, 8, 4].forEach(function (o) { Lab.satir(g, 6.4, 1, 3.2, Y[o], 0x1a2330); levha(1.8, .5, g, -1.1, Y[o], .1).yaz('priority ' + o, '', AMBER); }); levha(5, .42, g, 3.2, 6.45, .1).yaz('READY QUEUE\'LARI (soldaki sırada ilk)', '', '#c3ccd6');
    Lab.satir(g, 2.6, 1.7, -4.8, 5.1, 0x3a2f1c); levha(2.6, .42, g, -4.8, 6.25, .1).yaz('CPU: RUNNING', '', '#c3ccd6'); Lab.satir(g, 6.4, 1, 3.2, 1.9, 0x241c26); levha(1.8, .5, g, -1.1, 1.9, .1).yaz('WAITING', '', KOTU);
    Object.keys(TH).forEach(function (a) { S.k[a] = kutu(g, 1.05, .8, 0, 2, .1, TH[a].r).yaz(a, 'prio ' + TH[a].onc); });
    S.dur = M.her(function (dt) { Object.keys(TH).forEach(function (a) { var t = TH[a], x, y, i; if (S.z.c === t) { x = -4.8; y = 5.1; } else if ((i = S.bekleyen.indexOf(a)) >= 0) { x = .75 + i * 1.25; y = 1.9; } else { i = S.z.q.filter(function (q) { return q.onc === t.onc; }).indexOf(t); x = .75 + i * 1.25; y = Y[t.onc]; } var p = S.k[a].position, u = Math.min(1, dt * 7); p.x += (x - p.x) * u; p.y += (y - p.y) * u; p.z = .15; }); }); return S;
  }

  function yarisSahne(g) {
    var S = {}, sol = tablo(g, 'THREAD 1', 4, 5.4, -4.5, 6, { y: .5 }), sag = tablo(g, 'THREAD 2', 4, 5.4, 4.5, 6, { y: .5 }), x = kutu(g, 2, 1.5, 0, 5, 0, 0x3a2f1c); S.x = x;
    S.kur = function (kilitli) { S.y = new Sistem.Yaris(kilitli); S.ciz(); };
    S.ciz = function () { var y = S.y, K = y.kilitli ? [['F0 FF 01', 'lock inc [x]']] : [['8B 01', 'mov eax, [x]'], ['FF C0', 'inc eax'], ['89 01', 'mov [x], eax']]; [sol, sag].forEach(function (t, i) { for (var j = 0; j < 3; j++) t[j].yaz(K[j] ? [[K[j][0], .03, SOLUK], [K[j][1], .34, y.pc[i] > j ? '#6d7885' : '#fff']] : '').isik(K[j] && y.pc[i] === j ? SARI : 0, .3); t[3].yaz([['EAX', .03, AMBER], [y.kilitli ? 'kullanılmıyor' : y.eax[i] == null ? '?' : String(y.eax[i]), .34]]); }); x.yaz('x = ' + y.x, 'RAM\'de, ortak', AMBER); };
    [sol, sag].forEach(function (t, i) { var o = new T.Group(); g.add(o); t.forEach(function (r) { o.add(r); }); S['t' + (i + 1)] = o; }); S.kur(false); return S;
  }

  function kilitSahne(g) {
    var S = {}, sol = tablo(g, 'THREAD 1', 4, 5, -4.7, 6, { y: .5 }), sag = tablo(g, 'THREAD 2', 4, 5, 4.7, 6, { y: .5 }), k = { A: kutu(g, 1.9, 1.1, 0, 5.7), B: kutu(g, 1.9, 1.1, 0, 4.3) };
    S.kur = function (p) { S.k = new Sistem.Kilit(p); S.ciz(); };
    S.ciz = function () { [sol, sag].forEach(function (t, i) { S.k.p[i].forEach(function (c, j) { var su = S.k.pc[i] === j, e = su && S.k.engel(i); t[j].yaz([[(c[0] === '+' ? 'Enter' : 'Leave') + '(' + c[1] + ')', .04, S.k.pc[i] > j ? '#6d7885' : '#fff'], [e ? 'bekliyor' : '', .62, KOTU]]).isik(su ? (e ? KIRMIZI : SARI) : 0, .3); }); }); 'AB'.split('').forEach(function (a) { var s = S.k.sahip[a]; k[a].yaz('Lock ' + a, s == null ? 'boş' : 'sahibi: thread ' + (s + 1)).isik(s == null ? 0 : s ? MAVI : SARI, .3); }); };
    [sol, sag].forEach(function (t, i) { var o = new T.Group(); g.add(o); t.forEach(function (r) { o.add(r); }); S['t' + (i + 1)] = o; }); return S;
  }

  Oyun.ekle({ ad: 'Thread ve Scheduler', ozet: 'Core\'u thread\'lere dağıt, race condition\'ı ve deadlock\'u kendin üret, sonra çöz.',
    ogren: ['Neyin thread\'e özel, neyin process\'te ortak olduğunu', 'Context switch\'te neyin saklandığını', 'Windows\'un sıradaki thread\'i nasıl seçtiğini', 'Race condition\'ın machine code düzeyinde nasıl oluştuğunu', 'Deadlock\'un nedenini ve lock sırası (lock ordering) kuralını'],
    kartlar: [['Aynı process\'in thread\'leri neyi paylaşır, neyi paylaşmaz?', 'Paylaşır: address space, heap, global variable\'lar, handle table. Paylaşmaz: register\'lar, stack, TEB.'], ['Windows sıradaki thread\'i nasıl seçer?', 'Hazır (ready) olanlardan en yüksek priority\'liyi. Eşit priority\'dekiler sırayla (round-robin) çalışır.'], ['Quantum nedir?', 'Bir thread\'in, sıra eşit priority\'dekilere geçmeden önce çalışabileceği süre.'], ['Preemption nedir?', 'Daha yüksek priority\'li bir thread hazır olunca çalışanın hemen kesilmesidir. Kesilen thread kendi queue\'sunun başına döner.'], ['x++ neden thread-safe değildir?', 'Oku, artır, yaz diye ayrı işlerdir. Araya giren thread eski değeri okuyabilir ve bir artış kaybolur.'], ['Deadlock nasıl önlenir?', 'Bütün thread\'ler lock\'ları aynı sırayla alırsa circular wait (döngüsel bekleme) oluşamaz.']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S = await lab.ac(gecisSahne, 14.6, 5.4, 4.2), i;
      await b.soyle('Core\'da tek takım register var ve şu an <b>thread A</b> çalışıyor. B\'ye geçmek için A\'nın register\'ları saklanmalı, B\'ninkiler yüklenmeli. Buna <b>context switch</b> denir.');
      await lab.dugme('B\'ye geç'); S.ciz(null); M.ses.tik(); await b.bekle(700); S.ciz('B'); M.ses.tak();
      await b.soyle('RIP değişti: core artık B\'nin kodunda. RSP değişti: B\'nin stack\'inde. A için zaman dondu. Yeniden sırası gelince bıraktığı instruction\'dan, aynı değerlerle sürer ve <b>kesildiğini fark etmez</b>.', { gercek: 'user mode register\'ları kernel\'e girişte trap frame\'e, geri kalanlar thread\'in kernel stack\'ine yazılır. B başka bir process\'teyse CR3 de değişir, yani address space de.' });
      var OZ = [['Stack', 1, 'Her thread\'in call chain\'i ayrıdır, stack\'i de.'], ['Heap', 0, 'malloc\'un döndürdüğü address bütün thread\'lerde aynı veriyi gösterir.'], ['RAX register\'ı', 1, 'Az önce saklanıp yüklendi.'], ['Global variable', 0, '.data section\'ında, address space\'te tek kopya.'], ['Handle table', 0, 'Bir thread\'in açtığı dosyayı diğeri de kullanabilir.']];
      for (i = 0; i < OZ.length; i++) { b.gorev('Kime ait? (' + (i + 1) + '/5)'); await b.secenek('<b>' + OZ[i][0] + '</b>', [['Thread\'e özel', !!OZ[i][1], OZ[i][2]], ['Process\'te ortak', !OZ[i][1], OZ[i][2]]]); }
      b.gorev(''); await b.soyle('Ortak olan her şey iki thread\'in aynı anda dokunabileceği yerdir. Birazdan sorun buradan çıkacak.', { tur: 'iyi' });

      // Scheduler
      S = await lab.ac(zamanSahne, 13.6, 6.4, 4.1); var z = S.z; z.hazir(TH.A); z.hazir(TH.B); z.hazir(TH.C);
      await b.soyle('Scheduler sensin. Kurallar: <b>en yüksek priority\'li</b> hazır thread çalışır. Priority\'ler eşitse <b>soldaki</b>, yani sırada ilk olan. Bekleyen (waiting) thread\'e CPU verilmez.', { gercek: 'Windows\'ta priority 0-31 arasıdır, 16 ve üstü real-time aralığıdır. Birden çok core\'da bu karar core başına ve thread\'in tercih ettiği core gözetilerek verilir.' });
      function bekle(a) { S.bekleyen.push(a); } function uyan(a) { S.bekleyen.splice(S.bekleyen.indexOf(a), 1); z.hazir(TH[a]); }
      var OLAY = [['Core boş.', function () {}], ['A\'nın quantum\'u doldu, queue\'sunun sonuna geçti.', function () { z.quantum(); }], ['B dosya okumak istedi. Veri gelene kadar bekliyor.', function () { z.bekle(); bekle('B'); }], ['A çalışırken fare event\'i geldi: D uyandı. A kesildi ve queue\'sunun <b>başına</b> döndü.', function () { uyan('D'); z.kesil(); }], ['D işini bitirdi, yeni event bekliyor.', function () { z.bekle(); bekle('D'); }], ['B\'nin verisi geldi, B hazır oldu. Ardından A\'nın quantum\'u doldu.', function () { uyan('B'); z.quantum(); }], ['A ve B ikisi de network\'ten response bekliyor.', function () { z.bekle(); bekle('B'); z.q.splice(z.q.indexOf(TH.A), 1); bekle('A'); }]];
      for (i = 0; i < OLAY.length; i++) {
        OLAY[i][1](); await b.bekle(900); b.uyar(OLAY[i][0]); var d = z.sec(), n = {}, ad = {}, y = {}; Object.keys(TH).forEach(function (a) { n[a] = S.k[a]; ad[a] = 'Thread ' + a + ', priority ' + TH[a].onc; y[a] = S.bekleyen.indexOf(a) >= 0 ? a + ' bekliyor, CPU verilse de yapacak işi yok.' : TH[a].onc < d.onc ? 'Daha yüksek priority\'li hazır thread var: ' + d.ad + '.' : 'Priority eşit, ama sırada ' + d.ad + ' önde.'; });
        await b.tikla('Sıradaki thread hangisi? (' + (i + 1) + '/' + OLAY.length + ')', n, d.ad, y, ad); z.calistir(d); M.ses.tak();
      }
      await b.bekle(700); await b.soyle('C ancak herkes beklemeye geçince çalışabildi. Yüksek priority\'liler hiç beklemeseydi C sonsuza kadar bekleyebilirdi: <b>starvation</b>.', { tur: 'iyi', gercek: 'Windows bunu azaltmak için uzun süredir çalışamayan thread\'in priority\'sini geçici yükseltir (priority boost). Ayrıca I/O\'su biten thread\'e de küçük bir artış verir. Burada ikisi de kapalıydı.' });
      await lab.sor('Task Manager\'da çoğu process %0 CPU gösterir. Thread\'leri ne yapıyor?', [['Waiting state\'inde: event, veri ya da süre bekliyor', true], ['Ready queue\'da sıra bekliyor', false, 'Öyle olsaydı boş core hemen onları çalıştırırdı.'], ['Çok yavaş çalışıyor', false, 'Bir thread ya çalışır ya çalışmaz. Bekleyen hiç CPU harcamaz.']], '%0 CPU');

      // Race
      S = await lab.ac(yarisSahne, 15, 5.2, 4.3);
      await b.soyle('İki thread de aynı işi yapıyor: <span class="mono">x++</span>. x başta 0, sonuç 2 olmalı. Ama x++ tek instruction değil, <b>üç instruction</b>: oku, artır, yaz. Scheduler araya herhangi bir noktada girebilir.');
      for (var oldu = false; !oldu;) {
        S.kur(false); b.gorev('Instruction\'ları öyle bir sırayla çalıştır ki sonuç 1 olsun.', 'Bir thread\'e tıklamak onun sıradaki instruction\'ını çalıştırır.');
        Oyun.ipucu = function () { var p = S.y.pc; return p[0] === 1 && p[1] === 0 ? 't2' : p[0] < 3 ? 't1' : 't2'; };
        await b.koru(new Promise(function (ok) { ['t1', 't2'].forEach(function (t, j) { M.sec(t, S[t], 'Thread ' + (j + 1) + ': sıradaki instruction', function () { if (!S.y.adim(j)) return b.uyar('Bu thread bitti.'); M.ses.tik(); S.ciz(); if (S.y.bitti()) { M.secme(); setTimeout(ok, 700); } }); }); })); Oyun.ipucu = null; b.sus(); oldu = S.y.x === 1;
        if (!oldu) await b.soyle('x = 2. Bu kez doğru çıktı. Asıl tehlike bu: hata <b>her zaman görünmez</b>. Biri x\'i okuduktan sonra, daha yazmadan ötekini araya sok.');
      }
      await b.soyle('x = 1: bir artış <b>kayboldu</b>. İki thread de 0 okudu, ikisi de 1 yazdı. Bu bir <b>race condition</b>. Milyonda bir olur, testte çıkmaz, müşteride çıkar.', { tur: 'kotu', gercek: 'iki core\'da bu iki akış gerçekten aynı anda yürür. Tek instruction olan inc [x] bile core\'lar arasında atomic (bölünmez) değildir.' });
      S.kur(true); await b.soyle('Çözüm: <span class="mono">lock inc</span>. <b>lock</b> prefix\'i, oku-artır-yaz işlemini diğer core\'lar için <b>atomic</b> (bölünmez) yapar.', { gercek: 'core o sırada ilgili cache line\'ı elinde tutar, diğerleri bekler. Windows\'ta InterlockedIncrement bunu kullanır.' });
      b.gorev('İstediğin sırayla çalıştır.'); Oyun.ipucu = function () { return S.y.pc[0] ? 't2' : 't1'; }; await b.koru(new Promise(function (ok) { ['t1', 't2'].forEach(function (t, j) { M.sec(t, S[t], 'Thread ' + (j + 1), function () { if (!S.y.adim(j)) return; M.ses.tik(); S.ciz(); if (S.y.bitti()) { M.secme(); setTimeout(ok, 700); } }); }); })); Oyun.ipucu = null;
      await b.soyle('x = 2, hangi sırayı seçersen seç. Araya girilecek yer kalmadı.', { tur: 'iyi' });

      // Deadlock
      S = await lab.ac(kilitSahne, 14.8, 5.4, 4.2); var P1 = ['+A', '+B', '-B', '-A'], P2 = ['+B', '+A', '-A', '-B'];
      await b.soyle('Tek sayı için atomic yeter. Birden çok veriyi birlikte korumak için <b>lock</b> (kilit) kullanılır: <span class="mono">EnterCriticalSection</span> ile alınır, işi bitince bırakılır. Lock doluysa gelen thread bekler. Burada iki lock var.');
      async function kilit(p, hedef, gorev, ipucu) {
        for (;;) { S.kur(p); b.gorev(gorev); Oyun.ipucu = ipucu; await b.koru(new Promise(function (ok) { ['t1', 't2'].forEach(function (t, j) { M.sec(t, S[t], 'Thread ' + (j + 1) + ': sıradaki instruction', function () { var e = S.k.engel(j), yap = S.k.adim(j); S.ciz(); if (!yap) b.uyar(e ? 'Thread ' + (j + 1) + ' bekliyor: lock\'u diğer thread tutuyor.' : 'Bu thread bitti.'); else { b.sus(); M.ses.tik(); } if (S.k.kilitlendi() || S.k.bitti()) { M.secme(); setTimeout(ok, 900); } }); }); })); Oyun.ipucu = null; b.sus(); if (S.k.kilitlendi() === hedef) return; await b.soyle('İkisi de bitti, sorun çıkmadı. Her thread bir lock\'u alıp ötekini isterken buluşmalarını sağla.'); } }
      await kilit([P1, P2], true, 'İki thread\'i de sonsuza kadar bekleyecek duruma sok.', function () { return S.k.pc[0] === 0 ? 't1' : 't2'; }); M.ses.hata();
      await b.soyle('<b>Deadlock.</b> 1, A\'yı tutup B\'yi bekliyor. 2, B\'yi tutup A\'yı bekliyor. Hiçbiri bırakmaz. CPU kullanımı %0, program donmuş görünür.', { tur: 'kotu', gercek: 'Windows böyle bir deadlock\'u kendiliğinden çözmez. "Yanıt vermiyor" yazısı, window\'un 5 saniye civarında message işlememesinden gelir, nedeni deadlock olabilir de olmayabilir de.' });
      await lab.sor('En basit kalıcı çözüm hangisi?', [['Bütün thread\'ler lock\'ları aynı sırayla alsın: önce A, sonra B', true], ['Thread 2\'nin priority\'sini yükseltmek', false, 'Priority CPU sırasını belirler. İkisi de CPU değil lock bekliyor.'], ['Lock\'ları kaldırmak', false, 'O zaman race condition geri gelir.']], 'Çözüm');
      await kilit([P1, P1], false, 'Sıra aynı oldu. Yeniden deadlock yapmayı dene, sonra ikisini de bitir.', function () { return S.k.engel(0) || S.k.pc[0] > 3 ? 't2' : 't1'; });
      await b.soyle('Olmadı, olamaz da: A\'yı alamayan thread zaten B\'yi tutmuyordur. <b>Circular wait</b> kurulamaz.', { tur: 'iyi' });

      await lab.sinav([
        { s: 'Program donmuş, CPU kullanımı %0. İlk şüphe?', o: [['Deadlock ya da hiç gelmeyecek bir şeyi bekleme', true], ['Infinite loop', false, 'Infinite loop (sonsuz döngü) CPU harcar, bir core\'u doldurur.'], ['Race condition', false, 'Race yanlış sonuç üretir, tek başına %0 CPU ile dondurmaz.']] },
        { s: '8 core\'lu bilgisayarda bir program donmuş ve CPU kullanımı %12-13. İlk şüphe?', o: [['Bir thread infinite loop\'ta, bir core\'u dolduruyor', true], ['Deadlock', false, 'Deadlock\'taki thread\'ler bekler, CPU harcamaz.'], ['Memory bitti', false, 'Kullanım tam olarak 1/8. Bu bir ipucu.']], son: '100 / 8 = 12,5. Tek bir thread aynı anda yalnızca bir core\'da çalışabilir.', g: 'core\'larda Hyper-Threading varsa Task Manager logical processor\'ları sayar, oran ona göre değişir.' },
        { kod: 'if (!liste.Contains(k))\n    liste.Add(k);', s: 'İki thread bunu ortak listeyle lock\'suz çalıştırıyor. Ne olabilir?', o: [['Aynı element iki kez eklenebilir ya da liste bozulabilir', true], ['Deadlock', false, 'Lock yok ki deadlock olsun.'], ['Sorun yok, önce denetleniyor', false, 'Denetim ile ekleme arasına öteki thread girebilir.']], son: 'Denetle ve sonra yap (check-then-act) kalıbı da bir race condition\'dır. İkisi aynı lock\'un içinde olmalı.' },
        { s: 'Yüksek priority\'li bir thread sürekli hesap yapıyor. Tek core\'da priority 4\'teki thread\'e ne olur?', o: [['Neredeyse hiç çalışamaz', true], ['Quantum\'u gelince yarı yarıya paylaşırlar', false, 'Sırayla çalışma yalnızca eşit priority\'dekiler arasındadır.'], ['Priority\'ler ortalanır', false, 'Böyle bir kural yok.']], son: 'Bu yüzden priority\'yi yükseltmek çoğu zaman yanlış çözümdür.' }]);
      await b.soyle('CPU zamanının nasıl paylaşıldığını ve ortak verinin neden tehlikeli olduğunu gördün. Geçen bölümde iki process aynı address\'i kullanıp farklı page\'lere gitmişti. Bu çeviriyi kim, nasıl yapıyor? Sıradaki: <b>virtual memory</b>.', { dugme: 'Bölümü bitir' });
    } });
})();
