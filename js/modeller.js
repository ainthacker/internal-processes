/* Odanın, kasanın ve parçaların 3D modelleri. 1 birim = 10 cm. */
var Model = (function () {
  'use strict';
  var T = THREE, PI = Math.PI;
  function mat(renk, puruz, metal, ek) { return new T.MeshStandardMaterial(Object.assign({ color: renk, roughness: puruz == null ? .6 : puruz, metalness: metal || 0 }, ek || {})); }
  var R = { siyah: mat(0x15171a, .55, .2), koyu: mat(0x23262b, .45, .55), celik: mat(0x3a3f46, .42, .8), gumus: mat(0xc9ced4, .28, .95), bakir: mat(0xc77b48, .3, .95), altin: mat(0xd9ae52, .3, .95), plastik: mat(0x0f1012, .7), gri: mat(0x6f757c, .5, .4), beyaz: mat(0xd8dade, .5) };
  function orgu(g, m, x, y, z, ata) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (ata) ata.add(o); return o; }
  function kutu(w, h, d, m, x, y, z, ata) { return orgu(new T.BoxGeometry(w, h, d), m, x, y, z, ata); }
  // Köşeleri yuvarlatılmış kutu; derinlik z yönünde ortalıdır
  function yuvarlak(w, h, d, r, m, x, y, z, ata) {
    var b = Math.min(r * .4, d * .3), s = new T.Shape(), a = w / 2 - b, c = h / 2 - b; r = Math.min(r, a, c);
    s.moveTo(-a + r, -c); s.lineTo(a - r, -c); s.quadraticCurveTo(a, -c, a, -c + r); s.lineTo(a, c - r); s.quadraticCurveTo(a, c, a - r, c); s.lineTo(-a + r, c); s.quadraticCurveTo(-a, c, -a, c - r); s.lineTo(-a, -c + r); s.quadraticCurveTo(-a, -c, -a + r, -c);
    var g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -(d - 2 * b) / 2); return orgu(g, m, x, y, z, ata);
  }
  function silindir(r, h, m, x, y, z, ata, dis) { return orgu(new T.CylinderGeometry(r, r, h, dis || 24), m, x, y, z, ata); }
  function doku(w, h, ciz) { var c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  function yazili(w, h, m, zemin, satirlar, renk, x, y, z, ata) { // yüzeye basılı yazı
    var t = doku(512, Math.round(512 * h / w), function (c, W, H) { c.fillStyle = zemin; c.fillRect(0, 0, W, H); c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; satirlar.forEach(function (s, i) { c.font = (s[2] || 600) + ' ' + Math.round(H * s[1]) + 'px "Avenir Next","Segoe UI",sans-serif'; c.fillText(s[0], W / 2, H * (i + 1) / (satirlar.length + 1), W * .92); }); });
    var o = orgu(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: m.roughness, metalness: m.metalness }), x, y, z, ata); o.castShadow = false; return o;
  }
  var tohum = 7; function rast() { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; }

  function fan(cap, isik) {
    var g = new T.Group(), r = cap / 2, s = new T.Shape(); s.moveTo(-r, -r); s.lineTo(r, -r); s.lineTo(r, r); s.lineTo(-r, r); s.lineTo(-r, -r); var d = new T.Path(); d.absarc(0, 0, r * .92, 0, PI * 2, true); s.holes.push(d);
    orgu(new T.ExtrudeGeometry(s, { depth: .2, bevelEnabled: false, curveSegments: 40 }), R.plastik, 0, 0, -.1, g);
    var p = new T.Group(), kanat = new T.Shape(); kanat.moveTo(r * .22, -r * .1); kanat.quadraticCurveTo(r * .6, -r * .34, r * .87, -r * .08); kanat.quadraticCurveTo(r * .86, r * .2, r * .74, r * .36); kanat.quadraticCurveTo(r * .5, r * .12, r * .22, r * .14);
    var kg = new T.ExtrudeGeometry(kanat, { depth: .012, bevelEnabled: false }), km = mat(0x2a2e35, .4, .1);
    for (var i = 0; i < 9; i++) { var tut = new T.Group(), k = orgu(kg, km, 0, 0, 0, tut); k.rotation.x = .42; tut.rotation.z = i * PI * 2 / 9; p.add(tut); }
    var h = silindir(r * .27, .13, R.siyah, 0, 0, 0, p); h.rotation.x = PI / 2; g.add(p);
    var hal = mat(0x101010, .4, 0, { emissive: isik, emissiveIntensity: 0 }), hr = orgu(new T.TorusGeometry(r * .93, .018, 8, 60), hal, 0, 0, .1, g); hr.castShadow = false;
    g.userData = { pervane: p, isik: hal }; return g;
  }
  function kablo(noktalar, renk, n, ara, yon) { // yan yana n tel
    var g = new T.Group(), m = mat(renk, .8);
    for (var i = 0; i < n; i++) { var o = (i - (n - 1) / 2) * ara; orgu(new T.TubeGeometry(new T.CatmullRomCurve3(noktalar.map(function (p) { return new T.Vector3(p[0] + (yon === 'x' ? o : 0), p[1] + (yon === 'y' ? o : 0), p[2] + o * .35); })), 50, ara * .46, 7), m, 0, 0, 0, g); }
    return g;
  }
  function fis(w, h, cok) { var g = new T.Group(); yuvarlak(w, h, .16, .02, R.plastik, 0, 0, .08, g); kutu(w > h ? w * .3 : .04, w > h ? .04 : h * .3, .1, R.koyu, w > h ? 0 : w / 2 + .015, w > h ? h / 2 + .015 : 0, .1, g); return g; }

  /* --- Takılan parçalar: takılı hallerinde z ekseni anakarttan dışarı bakar --- */
  var parca = {
    cpu: function () { var g = new T.Group(); kutu(.42, .42, .025, mat(0x1d5b3a, .6), 0, 0, .012, g); yuvarlak(.34, .34, .05, .03, R.gumus, 0, 0, .05, g); yazili(.26, .2, mat(0, .3, .85), '#b9bec5', [['CPU', .3, 700], ['8 çekirdek  4,2 GHz', .12, 500]], '#4a4f55', 0, 0, .0765, g); var u = new T.Mesh(new T.CircleGeometry(.018, 3), R.altin); u.position.set(-.19, -.19, .027); g.add(u); return g; },
    sogutucu: function () { var g = new T.Group(), f = new T.Group(); kutu(.42, .42, .07, R.bakir, 0, 0, .035, g);
      for (var i = 0; i < 26; i++) kutu(.62, 1.14, .012, R.gumus, -.04, 0, .3 + i * .037, f); g.add(f);
      [-.4, -.15, .15, .4].forEach(function (y) { [-.18, .1].forEach(function (x) { var s = silindir(.03, 1.2, R.bakir, x, y, .65, g, 12); s.rotation.x = PI / 2; }); });
      kutu(.64, 1.16, .03, R.siyah, -.04, 0, 1.27, g); var v = fan(1.12, 0x4aa8ff); v.rotation.y = PI / 2; v.position.set(.38, 0, .76); v.scale.setScalar(.9); g.add(v); g.userData.fan = v; return g; },
    ram: function () { var g = new T.Group(), isik = mat(0x222222, .3, 0, { emissive: 0xff7a2a, emissiveIntensity: 0 });
      [-.1, .1].forEach(function (x) { kutu(.018, 1.33, .3, mat(0x14432d, .6), x, 0, .18, g); kutu(.02, .78, .03, R.altin, x, -.22, .035, g); kutu(.02, .4, .03, R.altin, x, .41, .035, g); yuvarlak(.06, 1.3, .27, .02, R.koyu, x, 0, .23, g); for (var i = -2; i < 3; i++) kutu(.066, .16, .1, R.celik, x, i * .24, .22, g); kutu(.05, 1.26, .035, isik, x, 0, .38, g); }); g.userData.isik = isik; return g; },
    ssd: function () { var g = new T.Group(); kutu(.8, .22, .012, mat(0x12324a, .55), 0, 0, .006, g); kutu(.2, .17, .02, R.siyah, -.02, 0, .022, g); kutu(.13, .13, .02, R.gri, -.24, 0, .022, g); kutu(.2, .17, .02, R.siyah, .22, 0, .022, g); kutu(.03, .2, .014, R.altin, -.385, 0, .008, g); yazili(.4, .12, mat(0, .6), '#20252b', [['SSD 1 TB', .5, 700]], '#e8ecef', .1, 0, .0335, g); return g; },
    gpu: function () { var g = new T.Group(), isik = mat(0x222222, .3, 0, { emissive: 0x54e08a, emissiveIntensity: 0 });
      kutu(.89, .02, .1, R.altin, -.05, 0, .02, g); kutu(2.72, .025, 1.16, mat(0x101316, .5), .22, 0, .68, g); kutu(2.74, .03, 1.2, R.koyu, .22, .025, .7, g);
      yuvarlak(2.8, .42, 1.24, .05, R.siyah, .22, -.25, .71, g); kutu(2.6, .05, .03, R.gri, .22, -.13, 1.335, g); kutu(.8, .05, .035, isik, -.6, -.27, 1.335, g);
      yazili(.62, .16, mat(0, .5, .3), '#15171a', [['GPU 12 GB', .6, 700]], '#d5dade', .45, -.3, 1.337, g); g.userData.fanlar = [];
      [-.68, .22, 1.12].forEach(function (x) { var f = fan(.86, 0x54e08a); f.rotation.x = PI / 2; f.position.set(x, -.46, .71); g.add(f); g.userData.fanlar.push(f); });
      kutu(.04, .5, 1.2, R.gumus, -1.2, -.22, .7, g); for (var i = 0; i < 3; i++) kutu(.05, .1, .2, R.siyah, -1.225, -.25, .35 + i * .3, g); kutu(.36, .12, .06, R.plastik, .95, -.06, 1.35, g); g.userData.isik = isik; return g; },
    k24: function () { return fis(.13, .54); }, k8: function () { return fis(.24, .12); }, kgpu: function () { return fis(.34, .11); }
  };
  // anakart üzerindeki takılı konumlar
  var YUVA = { cpu: [-.25, .75, .07], sogutucu: [-.25, .75, .14], ram: [.63, .75, .06], ssd: [-.1, -.02, .07], gpu: [0, -.3, .08], k24: [1.08, .35, .1], k8: [-.85, 1.43, .1], kgpu: [.95, -.36, 1.46] };

  function anakart() {
    var g = new T.Group(); tohum = 7;
    var yuz = doku(1024, 1280, function (c, w, h) {
      c.fillStyle = '#14181d'; c.fillRect(0, 0, w, h); c.lineCap = 'round';
      for (var i = 0; i < 230; i++) { var x = rast() * w, y = rast() * h, n = 1 + Math.floor(rast() * 5), l1 = 40 + rast() * 190, l2 = 20 + rast() * 80, yon = rast() < .5 ? 1 : -1, dik = rast() < .5; c.strokeStyle = 'rgba(' + (rast() < .8 ? '70,84,100' : '150,108,60') + ',.55)'; c.lineWidth = 2;
        for (var k = 0; k < n; k++) { var d = k * 6; c.beginPath(); if (dik) { c.moveTo(x + d, y); c.lineTo(x + d, y + l1); c.lineTo(x + d + l2 * yon, y + l1 + l2); } else { c.moveTo(x, y + d); c.lineTo(x + l1, y + d); c.lineTo(x + l1 + l2, y + d + l2 * yon); } c.stroke(); } c.fillStyle = '#8d7446'; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill(); }
      c.fillStyle = '#c9d0d6'; c.font = '600 20px sans-serif'; [['CPU', 330, 118], ['DIMM', 700, 60], ['ATX_PWR', 868, 330], ['M2_1', 560, 700], ['PCIE_1', 180, 742], ['UEFI ROM', 612, 1112], ['CPU LED', 835, 60]].forEach(function (s) { c.fillText(s[0], s[1], s[2]); });
    });
    var pl = new T.MeshStandardMaterial({ map: yuz, roughness: .5, metalness: .25 }); orgu(new T.BoxGeometry(2.44, 3.05, .04), [R.siyah, R.siyah, R.siyah, R.siyah, pl, R.siyah], 0, 0, 0, g);
    yuvarlak(.34, 1.2, .42, .03, R.koyu, -1.0, .75, .23, g); kutu(.16, .95, .22, R.celik, -.68, .8, .13, g); kutu(.8, .16, .22, R.celik, -.25, 1.38, .13, g);
    for (var i = 0; i < 9; i++) kutu(.17, .02, .23, R.siyah, -.68, .4 + i * .1, .13, g);
    var yuva = new T.Group(); yuva.position.set(-.25, .75, .02); kutu(.56, .56, .03, R.celik, 0, 0, .015, yuva); kutu(.44, .44, .035, R.plastik, 0, 0, .02, yuva);
    var ig = new T.InstancedMesh(new T.BoxGeometry(.008, .008, .006), R.altin, 625), o = new T.Object3D(); for (i = 0; i < 625; i++) { o.position.set((i % 25 - 12) * .0155, (Math.floor(i / 25) - 12) * .0155, .04); o.updateMatrix(); ig.setMatrixAt(i, o.matrix); } yuva.add(ig); g.add(yuva);
    [.43, .53, .63, .73, .83].slice(0, 4).forEach(function (x, k) { kutu(.05, 1.42, .08, k % 2 ? R.gri : R.siyah, x, .75, .06, g); [1.48, .02].forEach(function (y) { kutu(.05, .06, .13, R.beyaz, x, y, .08, g); }); });
    kutu(.06, .24, .06, R.plastik, -.52, -.02, .05, g); silindir(.03, .05, R.gumus, .33, -.02, .04, g).rotation.x = PI / 2;
    kutu(.96, .08, .1, R.celik, -.05, -.3, .06, g); kutu(.9, .025, .104, R.plastik, -.05, -.3, .062, g); [-.85, -1.3].forEach(function (y) { kutu(.3, .07, .09, R.siyah, -.45, y, .06, g); });
    yuvarlak(.55, .55, .1, .04, R.koyu, .72, -.95, .08, g); yazili(.4, .12, mat(0, .5, .4), '#24272c', [['CHIPSET', .5, 600]], '#9aa3ab', .72, -.95, .132, g);
    var flash = new T.Group(); flash.position.set(.33, -1.24, .02); kutu(.17, .13, .05, R.siyah, 0, 0, .03, flash); for (i = 0; i < 4; i++) [-.075, .075].forEach(function (y) { kutu(.018, .04, .012, R.gumus, -.06 + i * .04, y, .01, flash); }); yazili(.14, .07, mat(0, .7), '#15171a', [['UEFI', .6, 700]], '#d6dbe0', 0, 0, .0565, flash); g.add(flash);
    var pil = silindir(.1, .035, R.gumus, -.08, -1.0, .04, g); pil.rotation.x = PI / 2;
    kutu(.13, .54, .12, R.plastik, 1.08, .35, .07, g); kutu(.25, .12, .12, R.plastik, -.85, 1.43, .07, g);
    [[-.5, .3], [-.4, .3], [0, .3], [.1, .3], [.3, 1.3], [.3, 1.15], [.95, -.1], [1.05, -.1], [.95, -.3], [-.1, -1.35], [.05, -1.35], [-.9, -1.3], [-1, -1.3]].forEach(function (p) { var k = silindir(.037, .11, R.gri, p[0], p[1], .075, g, 14); k.rotation.x = PI / 2; });
    for (i = 0; i < 90; i++) kutu(.03, .016, .012, i % 3 ? R.gri : R.bakir, -1.1 + rast() * 2.2, -1.45 + rast() * 1.1, .026, g);
    var led = {}; [['CPU', 0xff4030], ['DRAM', 0xffb020], ['VGA', 0xf4f4ff], ['BOOT', 0x40ff70]].forEach(function (l, k) { var m = mat(0x333333, .4, 0, { emissive: l[1], emissiveIntensity: 0 }); kutu(.05, .035, .03, m, .98, 1.4 - k * .1, .035, g); yazili(.15, .05, mat(0, .8), '#14181d', [[l[0], .8, 700]], '#c9d0d6', 1.1, 1.4 - k * .1, .0215, g); var s = M.isilti(l[1], .28); s.position.set(.98, 1.4 - k * .1, .07); s.visible = false; g.add(s); led[l[0]] = { m: m, s: s }; });
    g.userData = { led: led, flash: flash, yuva: yuva }; return g;
  }

  function kasa() {
    var g = new T.Group(), ic = mat(0x1d2025, .55, .5); g.position.set(2, .1, 0);
    kutu(4.4, 4.6, .04, ic, 0, 2.35, -1.06, g); kutu(4.44, .06, 2.16, R.koyu, 0, .05, 0, g); kutu(4.44, .06, 2.16, R.koyu, 0, 4.65, 0, g); kutu(.05, 4.6, 2.12, R.koyu, 2.2, 2.35, 0, g);
    [[.95, .5], [.95, 4.35]].forEach(function (a) { kutu(.05, a[0], 2.12, R.koyu, -2.2, a[1], 0, g); }); kutu(.05, 2.9, .16, R.koyu, -2.2, 2.4, -.98, g); kutu(.05, 2.9, .5, R.koyu, -2.2, 2.4, .8, g);
    [[-2.17, 2.35], [2.17, 2.35]].forEach(function (p) { kutu(.06, 4.6, .06, R.siyah, p[0], p[1], 1.05, g); }); [[-1.8, .85], [1.8, .85], [-1.8, -.85], [1.8, -.85]].forEach(function (p) { silindir(.13, .1, R.plastik, p[0], -.05, p[1], g); });
    var mb = anakart(); mb.position.set(-.75, 2.75, -.98); g.add(mb);
    var psu = new T.Group(); psu.position.set(-1.3, .52, -.1); yuvarlak(1.6, .84, 1.5, .03, R.siyah, 0, 0, 0, psu); yazili(1.2, .5, mat(0, .6), '#1a1d21', [['GÜÇ KAYNAĞI', .16, 700], ['750 W', .26, 700], ['+12 V   +5 V   +3,3 V', .13, 500]], '#e0b25a', 0, 0, .753, psu); g.add(psu);
    var fanlar = []; [1.05, 2.4, 3.75].forEach(function (y) { var f = fan(1.24, 0x3f8cff); f.rotation.y = -PI / 2; f.position.set(2.0, y, .1); g.add(f); fanlar.push(f); }); var af = fan(1.16, 0x3f8cff); af.rotation.y = PI / 2; af.position.set(-2.05, 3.3, .02); g.add(af); fanlar.push(af);
    var dugme = new T.Group(); dugme.position.set(1.75, 4.69, .5); silindir(.15, .04, R.siyah, 0, 0, 0, dugme); silindir(.115, .07, R.gumus, 0, .02, 0, dugme); var dl = mat(0x222222, .3, 0, { emissive: 0xffffff, emissiveIntensity: .25 }), dh = orgu(new T.TorusGeometry(.13, .012, 8, 40), dl, 0, .035, 0, dugme); dh.rotation.x = PI / 2; g.add(dugme);
    var cam = new T.Group(); cam.position.set(0, 2.35, 1.1); var cm = new T.MeshPhysicalMaterial({ color: 0x8fa3b5, roughness: .05, metalness: 0, transparent: true, opacity: .2, side: T.DoubleSide }); kutu(4.4, 4.56, .035, cm, 0, 0, 0, cam).castShadow = false; [[-2.05, 2.13], [2.05, 2.13], [-2.05, -2.13], [2.05, -2.13]].forEach(function (p) { silindir(.06, .06, R.gumus, p[0], p[1], .03, cam).rotation.x = PI / 2; }); g.add(cam);
    var icIsik = new T.PointLight(0xdfe8ff, 0, 8, 1.4); icIsik.position.set(.7, 3.9, .95); g.add(icIsik);
    var yol = { k24: kablo([[-.5, .55, .1], [.6, .5, .2], [1.15, 1.4, -.3], [1.05, 2.9, -.5], [.6, 3.1, -.35], [.36, 3.1, -.72]], 0x17191c, 8, .062, 'y'), k8: kablo([[-1.9, .9, -.7], [-2.06, 2, -.95], [-2.06, 3.9, -.8], [-1.9, 4.4, -.4], [-1.65, 4.35, -.45], [-1.6, 4.18, -.72]], 0x17191c, 4, .055, 'x'), kgpu: kablo([[-.5, .45, .45], [.7, .5, .7], [1.0, 1.5, .95], [.6, 2.2, .98], [.2, 2.39, .72]], 0x17191c, 4, .06, 'y') };
    for (var k in yol) { yol[k].visible = false; g.add(yol[k]); }
    g.userData = { mb: mb, psu: psu, fanlar: fanlar, dugme: dugme, dugmeIsik: dl, cam: cam, icIsik: icIsik, yol: yol }; return g;
  }

  function oda(s, ekranDoku) {
    tohum = 11; var ahsap = doku(1024, 512, function (c, w, h) { c.fillStyle = '#4b3021'; c.fillRect(0, 0, w, h); for (var i = 0; i < 260; i++) { c.strokeStyle = 'rgba(' + (rast() < .5 ? '25,13,7' : '130,86,56') + ',' + (.05 + rast() * .14) + ')'; c.lineWidth = 1 + rast() * 4; var y = rast() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + rast() * 26 - 13, w * .7, y + rast() * 26 - 13, w, y); c.stroke(); } });
    ahsap.wrapS = ahsap.wrapT = T.RepeatWrapping; ahsap.repeat.set(2, 1);
    kutu(17, .25, 8.4, new T.MeshStandardMaterial({ map: ahsap, roughness: .55 }), 0, -.13, .9, s); kutu(40, 22, .2, mat(0x252a33, .95), 0, 6, -3.7, s);
    var mg = new T.Group(); mg.position.set(-3.55, 0, -.75); mg.rotation.y = .2; yuvarlak(4.9, 2.86, .14, .05, R.plastik, 0, 2.35, 0, mg);
    var em = new T.MeshBasicMaterial({ map: ekranDoku, toneMapped: false }), ek = orgu(new T.PlaneGeometry(4.74, 2.666), em, 0, 2.36, .073, mg); ek.castShadow = ek.receiveShadow = false; kutu(.5, 1.5, .1, R.koyu, 0, 1.0, -.14, mg); yuvarlak(1.7, 1, .05, .1, R.koyu, 0, .03, 0, mg).rotation.x = -PI / 2; var ei = new T.PointLight(0x9fc0ff, 0, 9, 1.5); ei.position.set(0, 2.3, 1.2); mg.add(ei); s.add(mg);
    var kl = new T.Group(); kl.position.set(-3.6, .05, 2.3); yuvarlak(4, 1.32, .1, .06, R.plastik, 0, 0, 0, kl).rotation.x = -PI / 2; var tus = new T.InstancedMesh(new T.BoxGeometry(.2, .09, .2), mat(0x2b2f36, .65), 75), o = new T.Object3D(); for (var i = 0; i < 75; i++) { o.position.set((i % 15 - 7) * .255, .09, (Math.floor(i / 15) - 2) * .245); o.updateMatrix(); tus.setMatrixAt(i, o.matrix); } tus.castShadow = true; kl.add(tus); s.add(kl);
    var fg = new T.SphereGeometry(.34, 32, 16, 0, PI * 2, 0, PI / 2), fr = orgu(fg, mat(0x24282f, .5), -1.3, .01, 2.2, s); fr.scale.set(.72, .55, 1.2); kutu(.03, .05, .12, R.gri, -1.3, .175, 2.0, s);
    var md = doku(1024, 400, function (c, w, H) { c.fillStyle = '#12293d'; c.fillRect(0, 0, w, H); c.strokeStyle = 'rgba(150,190,220,.16)'; c.lineWidth = 1; for (var q = 0; q < w; q += 26) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, H); c.stroke(); } for (q = 0; q < H; q += 26) { c.beginPath(); c.moveTo(0, q); c.lineTo(w, q); c.stroke(); } c.strokeStyle = 'rgba(190,215,235,.5)'; c.lineWidth = 3; c.strokeRect(12, 12, w - 24, H - 24); });
    var mt = kutu(7.1, .02, 2.75, new T.MeshStandardMaterial({ map: md, roughness: .95 }), 2.55, .012, 3.05, s); mt.castShadow = false;
    s.add(new T.HemisphereLight(0x8fa6cc, 0x2a1b12, .5)); var l = new T.SpotLight(0xffdfb8, 260, 30, .62, .55, 1.9); l.position.set(3.2, 10.5, 7); l.target.position.set(1.2, 1, .8); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0004; l.shadow.normalBias = .02; s.add(l, l.target);
    var a = new T.PointLight(0x4f7dff, 26, 14, 1.8); a.position.set(-6.5, 5.5, -1.8); s.add(a); var b = new T.PointLight(0xff8a4a, 14, 12, 1.8); b.position.set(7.2, 3.2, -2.2); s.add(b);
    return { ekran: ek, monitor: mg, ekranIsik: ei };
  }
  return { mat: mat, R: R, kutu: kutu, yuvarlak: yuvarlak, silindir: silindir, orgu: orgu, doku: doku, parca: parca, YUVA: YUVA, kasa: kasa, oda: oda };
})();
