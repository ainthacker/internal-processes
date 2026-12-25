(function () {
  var T = THREE;
  var BILGI = {
    cpu: ['CPU (işlemci)', 'Programların instruction\'larını (makine komutlarını) sırayla çalıştırır: topla, karşılaştır, kopyala, atla. Metal kapağın altında küçük bir silicon parçası ve üzerinde milyarlarca transistor var.', 'Mutfaktaki aşçı gibi: tarifi okur ve uygular.', 'Yeşil kartın köşesindeki küçük üçgen, socket\'teki işaretle aynı köşeye gelmelidir.'],
    sogutucu: ['CPU cooler (soğutucu)', 'CPU çalışırken ampul gibi ısınır. Bakır heat pipe\'lar ısıyı ince kanatlara taşır, fan da havaya verir.', 'Kaşığı çorbada bırakınca sapının ısınması gibi: metal ısıyı taşır.', 'Araya thermal paste (termal macun) sürülür. İki metal yüzey düz görünse de aralarında ısıyı tutan hava boşlukları kalır.'],
    ram: ['RAM', 'Şu anda çalışan programların ve açık dosyaların durduğu memory (bellek). Çok hızlıdır, ama elektrik kesilince içindeki her şey silinir.', 'Çalışma masan: elinin altındadır, ama iş bitince boşalır.', 'Alt kenardaki çentik tam ortada değildir. Bu yüzden RAM yalnızca tek yönde takılabilir.'],
    ssd: ['SSD', 'Windows\'un, programların ve dosyaların kalıcı olarak durduğu storage (depolama birimi). Elektrik kesilse de unutmaz, ama RAM\'den çok daha yavaştır.', 'Arşiv dolabın: masadan yavaş, ama hiçbir şey kaybolmaz.', 'Bu M.2 biçimindeki bir SSD. İçinde dönen parça yoktur, veriyi flash memory çipleri tutar.'],
    gpu: ['GPU (graphics card, ekran kartı)', 'Ekrandaki milyonlarca pixel\'in (noktanın) rengini hesaplar. Aynı basit işi binlerce pixel\'e aynı anda yapacak biçimde tasarlanmıştır.', 'CPU birkaç usta aşçıysa GPU, aynı hamuru aynı anda açan binlerce çıraktır.', 'Bazı CPU\'ların içinde küçük bir GPU da bulunur. Bu bilgisayardakinde yok.'],
    k24: ['24 pinli güç kablosu', 'Power supply\'dan (güç kaynağı) motherboard\'a (anakart) 3,3 V, 5 V ve 12 V taşır. "Aç" ve "güç hazır" signal\'leri de bu kablodan geçer.', 'Binanın ana elektrik hattı.', 'Üzerindeki mandal ve pin biçimleri ters takmayı engeller.'],
    k8: ['CPU güç kablosu', 'CPU tek başına yüz watt\'tan fazla güç çekebilir. Bu yüzden kendine ait bir 12 V hattı vardır.', 'Fırın için evde ayrı sigorta olması gibi.', 'Motherboard bu 12 V\'u CPU\'nun istediği yaklaşık 1 V\'a indirir. CPU socket\'inin çevresindeki metal bloklar bu circuit\'leri soğutur.'],
    kgpu: ['GPU güç kablosu', 'PCIe slot\'u bir karta en fazla 75 W verir. Güçlü bir GPU çok daha fazlasını ister ve kalanını bu kablodan alır.', 'Vinç için priz yetmez, ayrı hat çekilir.', '']
  };
  var YER = { cpu: 'Kare socket', sogutucu: 'CPU\'nun üstü', ram: 'Uzun dikey slot\'lar', ssd: 'Küçük yatay slot', gpu: 'Uzun yatay slot', k24: 'Sağ kenardaki geniş connector', k8: 'Sol üstteki küçük connector', kgpu: 'Graphics card\'ın kenarındaki connector' };
  var IPUCU = { cpu: 'CPU kare biçimlidir ve altında yüzlerce temas noktası var.', sogutucu: 'Cooler, ısınan parçaya değmelidir.', ram: 'RAM uzun ve incedir, yan yana duran dikey slot\'lara girer.', ssd: 'SSD küçük ve yassıdır, motherboard\'a yatar.', gpu: 'Kartın altındaki altın dişler uzun bir PCIe slot\'una girer.', k24: 'Bu fiş uzun ve 24 pinli. Aynı uzunlukta bir connector ara.', k8: 'Bu kablo CPU\'yu besler, CPU\'ya yakın küçük bir connector ara.', kgpu: 'Bu kablo motherboard\'a değil, doğrudan graphics card\'a takılır.' };

  Oyun.ekle({ ad: 'Ölü Kasa', ozet: 'Parçalarına ayrılmış bir bilgisayarı topla ve çalıştır.',
    ogren: ['Her parçanın ne işe yaradığını ve motherboard\'da (anakart) nereye takıldığını', 'RAM\'in elektrikle birlikte unuttuğunu, SSD\'nin unutmadığını', 'Bir parça eksikken bilgisayarın nasıl belirti verdiğini'],
    kartlar: [['RAM ile SSD arasındaki temel fark nedir?', 'RAM çok hızlıdır ama elektrik kesilince silinir, çalışan programları tutar. SSD daha yavaştır ama kalıcıdır, dosyaları saklar.'], ['Fanlar dönüyor, ekran siyah, DRAM ışığı yanıyor. Nereye bakarsın?', 'RAM\'e. Firmware çalışmış ama memory\'yi hazırlayamamıştır.'], ['Cooler olmadan çalıştırılan CPU neden kapanır?', 'Hızla ısınır. Zarar görmemek için temperature sınırında sistemi durdurur.'], ['GPU neden pixel renklerini hesaplamaya CPU\'dan daha uygundur?', 'Aynı basit işlemi binlerce pixel için aynı anda yapacak çok sayıda küçük hesap birimi vardır.'], ['24 pinli kablo takılı değilse düğme neden hiçbir şey yapmaz?', 'Motherboard\'a güç gelmez, "aç" signal\'i de power supply\'a ulaşamaz.']],
    oyna: async function (b) {
      var D = Dunya; D.kur(false); D.kasa.userData.cam.visible = true; var genel = [[1.6, 6.9, 11.2], [1.4, .95, 1.1]], icerisi = [[1.7, 3.5, 6.6], [1.5, 2.5, -.4]];
      M.kamera(b.V(-4, 5, 13), b.V(0, 2, 0), 10); await b.perde(false); await b.kamera(genel[0], genel[1], 2600);
      await b.soyle('Bu bilgisayarı parçalarına ayrılmış halde buldun. Kasada yalnızca motherboard (anakart), power supply (güç kaynağı) ve fanlar var. Gerisi önündeki mavi antistatik minderde.');
      await b.tikla('Kasanın üstündeki güç düğmesine bas.', b.nesneler(['dugme', 'monitor', 'cam']), 'dugme', { genel: 'Önce güç düğmesini dene. Kasanın sağ üst köşesinde.' });
      await dene();
      await b.tikla('Cam kapağa tıklayıp kasayı aç.', b.nesneler(['cam']), 'cam');
      var cam = D.kasa.userData.cam; M.ses.tak(); await b.tasi(cam, b.V(0, 2.6, 4.2), new T.Quaternion(), 700); await b.tasi(cam, b.V(7.5, 2.4, 1), new T.Quaternion().setFromEuler(new T.Euler(0, -1.2, 0)), 800); cam.visible = false;
      await b.soyle('Kasa açık. Minderdeki bir parçaya tıkla, ne olduğunu öğren, sonra motherboard\'da yerini bul. <b>İstediğin an güç düğmesine de basabilirsin.</b> Eksik parçayla ne olduğunu görmek, öğrenmenin en iyi yolu.');

      await new Promise(function (bitti) {
        var mesgul = false;
        function hazirla() {
          var kalan = D.SIRA.filter(function (i) { return !D.takili[i]; }); M.secme(); mesgul = false;
          b.gorev(kalan.length ? 'Parçaları yerlerine tak.' : 'Her şey takılı. Güç düğmesine bas.', kalan.length ? (8 - kalan.length) + '/8 takıldı. Düğmeye basıp deneyebilirsin.' : '');
          kalan.forEach(function (id) { M.sec(id, D.parcalar[id], D.AD[id], incele); });
          M.sec('dugme', D.kasa.userData.dugme, 'Güç düğmesi', async function () { if (mesgul) return; mesgul = true; M.secme(); if (await dene()) bitti(); else hazirla(); });
        }
        async function incele(id) {
          if (mesgul) return; mesgul = true; M.secme(); b.sus(); b.gorev('Parçayı incele.', 'Sürükleyerek çevir.');
          var p = D.parcalar[id], kutu = new T.Box3().setFromObject(p), r = kutu.getBoundingSphere(new T.Sphere()).radius, piv = new T.Group(), kam = M.kam(); kutu.getCenter(piv.position); D.odaG.add(piv); piv.attach(p);
          var q0 = piv.quaternion.clone(), p0 = piv.position.clone(), dar = innerWidth < 760, uz = r * 3.5 + .25;
          var hedef = b.V(dar ? 0 : -r * .55, dar ? r * .9 : 0, -uz).applyQuaternion(kam.quaternion).add(kam.position);
          var ramYon = new T.Quaternion().setFromEuler(new T.Euler(.15, .35, 0)).multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(b.V(0, 0, 1), b.V(1, 0, 0), b.V(0, 1, 0))));
          var yon = kam.quaternion.clone().multiply(id === 'ram' ? ramYon : new T.Quaternion().setFromEuler(id === 'gpu' ? new T.Euler(-.9, .5, 0) : new T.Euler(-.45, .55, 0))).multiply(p.quaternion.clone().invert());
          await b.tasi(piv, hedef, yon, 750); M.incele(piv);
          var k = BILGI[id], kart = document.getElementById('kart'), kes = [h('h2', {}, k[0]), h('p', {}, k[1]), h('p', { cls: 'benzet' }, k[2]), k[3] ? h('p', {}, k[3]) : null]; kart.textContent = ''; kes.forEach(function (x) { if (x) kart.append(x); });
          function kapat() { M.incele(null); kart.hidden = true; }
          kart.append(h('div', { cls: 'alt' }, h('button', { cls: 'ana', onclick: async function () {
            kapat(); if (id === 'sogutucu' && !D.takili.cpu) { b.uyar('Cooler\'ın oturacağı CPU henüz yerinde değil. Önce onu tak.', 'kotu'); return birak(); } if (id === 'kgpu' && !D.takili.gpu) { b.uyar('Bu kablo graphics card\'a takılır, o da henüz yerinde değil.', 'kotu'); return birak(); }
            D.odaG.attach(p); D.odaG.remove(piv); yerlestir(id); } }, 'Yerine tak'), h('button', { onclick: function () { kapat(); b.sus(); birak(); } }, 'Geri bırak'))); kart.hidden = false;
          async function birak() { await b.tasi(piv, p0, q0, 500); await b.koru(D.masaya(id, 80)); D.odaG.remove(piv); hazirla(); }
        }
        async function yerlestir(id) {
          var p = D.parcalar[id], noktalar = []; await b.kamera(icerisi[0], icerisi[1], 900);
          // Tutulan parça ekranın sağ altında görünür kalır
          var kt = new T.Box3().setFromObject(p), r = kt.getBoundingSphere(new T.Sphere()).radius, m = kt.getCenter(new T.Vector3()).sub(p.position), kam = M.kam(), uz = r * 6, yari = uz * Math.tan(kam.fov * Math.PI / 360);
          D.tasi(p, b.V(yari * kam.aspect - r * 1.05, -yari + r * 1.05, -uz).applyQuaternion(kam.quaternion).add(kam.position).sub(m), p.quaternion.clone(), 500); b.gorev(BILGI[id][0] + ' nereye takılır?', 'Işıklı noktalardan birini seç.');
          D.SIRA.forEach(function (y) {
            if (D.takili[y] || (y === 'sogutucu' && !D.takili.cpu) || (y === 'kgpu' && !D.takili.gpu)) return;
            var g = new T.Group(), v = Model.YUVA[y]; g.position.set(v[0] + ({ gpu: -.38, ssd: .2 }[y] || 0), v[1], v[2] + (y === 'sogutucu' ? .25 : .15)); var n = new T.Mesh(new T.SphereGeometry(.13, 16, 12), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); var s = M.isilti(0xffb45e, .55); s.material.depthTest = false; g.add(n, s); D.mb.add(g); noktalar.push(g);
            M.sec('yuva-' + y, g, YER[y], function () { if (y !== id) return b.uyar('Buraya uymuyor. ' + IPUCU[id], 'kotu'); tak(); });
          });
          var don = M.her(function (_, t) { noktalar.forEach(function (g, i) { g.children[1].scale.setScalar(.5 + Math.sin(t * 4 + i) * .1); }); });
          async function tak() {
            don(); noktalar.forEach(function (g) { D.mb.remove(g); }); M.secme(); b.sus();
            if (id === 'ram') { var cev = false; b.panel('RAM oturmuyor', h('p', {}, 'Alttaki çentik, slot\'taki çıkıntıyla aynı hizada değil.'), h('div', { cls: 'sec' })); await b.koru(new Promise(function (ok) { var s = document.querySelector('#panel .sec'); s.append(h('button', { onclick: function () { b.uyar('Zorlarsan RAM\'i ya da slot\'u kırarsın. Çentik tam da bunu önlemek için var.', 'kotu'); } }, 'Biraz daha kuvvetli bastır'), h('button', { onclick: ok }, 'RAM\'i 180° çevir')); })); b.panelKapat(); b.sus(); }
            D.mb.attach(p); var v = Model.YUVA[id], q = new T.Quaternion(); await b.tasi(p, b.V(v[0], v[1], v[2] + 1.5), q, 800); await b.tasi(p, b.V(v[0], v[1], v[2]), q, 420); M.ses.tak(); D.tak(id); b.uyar(D.AD[id] + ' yerine oturdu.', 'iyi'); await b.bekle(700);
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
        var ilk = !Object.keys(D.takili).length; await b.soyle(ilk ? 'Hiçbir şey olmadı: ne ışık ne ses. Neden olduğunu anlamak için içine bakmalıyız.' : s.anlat, { tur: ilk ? '' : 'kotu', gercek: s.led ? 'Hata ışıkları motherboard modeline göre değişir. Bazıları ışık yerine bip sesi ya da iki haneli kod kullanır.' : '' });
        D.guc(false); Ekran.goster('kapali'); await b.kamera(genel[0], genel[1], 900); return false;
      }

      await b.soyle('Çalıştı! Topladığın parçalar birlikte Windows\'u açtı. Son bir sınav: soruları, doğru parçaya tıklayarak cevapla.', { tur: 'iyi' });
      await b.kamera([1.5, 3.9, 7.4], [1.5, 2.3, -.3], 1000); var hep = b.nesneler(['cpu', 'sogutucu', 'ram', 'ssd', 'gpu', 'psu']);
      // CPU soğutucunun altında kaldığı için ona soğutucu üzerinden ulaşılmaz
      delete hep.cpu;
      await b.tikla('Fişi çekersen içindekini unutacak parça hangisi?', hep, 'ram', { ssd: 'SSD kalıcıdır. Fişi çeksen de dosyaların durur.', genel: 'Bu parça çalışan programların verisini tutmaz.' });
      await b.tikla('Windows, bilgisayar kapalıyken nerede durur?', hep, 'ssd', { ram: 'RAM kapanınca boşalır. Windows her boot\'ta oraya yeniden kopyalanır.', genel: 'Burada dosya saklanmaz. Kalıcı storage\'ı ara.' });
      await b.tikla('Prizdeki 230 V\'u parçaların kullanabileceği düşük voltage\'a kim çevirir?', hep, 'psu', { genel: 'Bu parça gücü tüketir, üretmez. Kasanın altına bak.' });
      await b.tikla('Milyonlarca pixel\'in rengini aynı anda kim hesaplar?', hep, 'gpu', { genel: 'Görüntüyü üreten parçayı ara. En büyük kart o.' });
      await b.soyle('Dördü de doğru. Şimdi asıl soru: düğmeye bastığın anda bu parçalar arasında <b>ne oldu</b>? Sıradaki bölümde zamanı yavaşlatıp bunu adım adım yapacaksın.', { tur: 'iyi', dugme: 'Bölümü bitir' });
    } });
})();
