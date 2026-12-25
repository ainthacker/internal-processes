/* Oda ve bilgisayarın durumu: hangi parça takılı, güç açık mı. */
var Dunya = (function () {
  'use strict';
  var T = THREE, D = { takili: {}, parcalar: {}, acik: false }, hiz = 0, odaG;
  var MASA = { cpu: [[.05, .03, 2.5], [-Math.PI / 2, 0, 0]], ssd: [[-.35, .03, 3.35], [-Math.PI / 2, 0, 0]], ram: [[.95, .09, 3.15], [0, Math.PI / 2, 0]], sogutucu: [[1.95, .03, 3], [-Math.PI / 2, 0, 0]], gpu: [[4.15, .05, 3.75], [Math.PI, 0, 0]], k24: [[-.6, .03, 2.45], [-Math.PI / 2, 0, 0]], k8: [[.25, .03, 3.95], [-Math.PI / 2, 0, 0]], kgpu: [[.9, .03, 2.15], [-Math.PI / 2, 0, 0]] };
  D.SIRA = Object.keys(MASA);
  D.ilk = function () {
    odaG = new T.Group(); M.sahne().add(odaG); D.odaG = odaG; D.oda = Model.oda(odaG, Ekran.kur());
    M.her(function (dt) {
      hiz += ((D.acik ? 15 : 0) - hiz) * Math.min(1, dt * 1.3); if (hiz < .02) return;
      var l = D.kasa.userData.fanlar.slice(); if (D.takili.sogutucu) l.push(D.parcalar.sogutucu.userData.fan); if (D.takili.gpu) l = l.concat(D.parcalar.gpu.userData.fanlar);
      l.forEach(function (f) { f.userData.pervane.rotation.z -= hiz * dt; });
    });
  };
  // hepsi: true ise bilgisayar toplanmış gelir
  D.kur = function (hepsi) {
    if (D.kasa) odaG.remove(D.kasa); D.SIRA.forEach(function (id) { var p = D.parcalar[id]; if (p && p.parent) p.parent.remove(p); });
    D.takili = {}; D.acik = false; hiz = 0; D.kasa = Model.kasa(); odaG.add(D.kasa); D.mb = D.kasa.userData.mb; odaG.visible = true;
    D.SIRA.forEach(function (id) { var p = D.parcalar[id] = Model.parca[id](); if (hepsi) D.tak(id); else { odaG.add(p); p.position.fromArray(MASA[id][0]); p.rotation.fromArray(MASA[id][1]); } });
    Ekran.goster('kapali'); D.guc(false); M.ses.fan(false);
  };
  D.tak = function (id) { var p = D.parcalar[id]; D.mb.add(p); p.position.fromArray(Model.YUVA[id]); p.rotation.set(0, 0, 0); p.scale.setScalar(1); D.takili[id] = true; var y = D.kasa.userData.yol[id]; if (y) y.visible = true; };
  D.masaya = function (id, ms) { var p = D.parcalar[id]; odaG.attach(p); return D.tasi(p, new T.Vector3().fromArray(MASA[id][0]), new T.Quaternion().setFromEuler(new T.Euler().fromArray(MASA[id][1])), ms || 700); };
  D.tasi = function (o, p, q, ms, kemer) { var p0 = o.position.clone(), q0 = o.quaternion.clone(); return M.tween(ms, function (k) { o.position.lerpVectors(p0, p, k); o.position.y += Math.sin(k * Math.PI) * (kemer || 0); o.quaternion.slerpQuaternions(q0, q, k); }); };
  D.guc = function (v, led) {
    var u = D.kasa.userData; D.acik = v; u.icIsik.intensity = v ? 17 : 10; u.dugmeIsik.emissiveIntensity = v ? 2.4 : .2; M.ses.fan(v);
    u.fanlar.forEach(function (f) { f.userData.isik.emissiveIntensity = v ? 1.7 : 0; });
    if (D.takili.sogutucu) D.parcalar.sogutucu.userData.fan.userData.isik.emissiveIntensity = v ? 1.7 : 0;
    if (D.takili.ram) D.parcalar.ram.userData.isik.emissiveIntensity = v ? 1.8 : 0;
    if (D.takili.gpu) { D.parcalar.gpu.userData.isik.emissiveIntensity = v && D.takili.kgpu ? 1.8 : 0; D.parcalar.gpu.userData.fanlar.forEach(function (f) { f.userData.isik.emissiveIntensity = v && D.takili.kgpu ? 1.2 : 0; }); }
    D.led(v ? led : null);
  };
  D.led = function (ad) { var l = D.mb.userData.led; for (var k in l) { l[k].m.emissiveIntensity = k === ad ? 3 : 0; l[k].s.visible = k === ad; } };
  D.nesne = function (id) { var u = D.kasa.userData; return D.parcalar[id] || { psu: u.psu, flash: D.mb.userData.flash, dugme: u.dugme, cam: u.cam, monitor: D.oda.monitor }[id]; };
  D.yer = function (id) { var o = D.nesne(id), b = new T.Box3().setFromObject(o); return b.getCenter(new T.Vector3()); };
  D.AD = { cpu: dil('CPU (işlemci)', 'CPU (processor)'), sogutucu: 'CPU cooler', ram: 'RAM', ssd: 'SSD', gpu: 'GPU (graphics card)', k24: dil('24 pinli motherboard güç kablosu', '24-pin motherboard power cable'), k8: dil('CPU güç kablosu', 'CPU power cable'), kgpu: dil('GPU güç kablosu', 'GPU power cable'), psu: 'Power supply', flash: dil('UEFI firmware chip\'i', 'UEFI firmware chip'), dugme: dil('Güç düğmesi', 'Power button'), cam: dil('Cam kapak', 'Glass panel'), monitor: dil('Monitör', 'Monitor') };
  return D;
})();
