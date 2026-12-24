/* 3D motor: sahne, kamera, tıklama, animasyon ve ses. */
var M = (function () {
  'use strict';
  var T = THREE, tuval, cizer, sahne, kam, saat = new T.Clock(), her = [], tweenler = [], isin = new T.Raycaster(), fare = new T.Vector2(9, 9);
  var bakis = { hedef: new T.Vector3(), r: 10, a: 0, e: 0.3, minR: 2, maxR: 16, serbest: true };
  var secilir = {}, ustunde = null, parlak = [], inceleme = null, surukle = null;

  function yumusak(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tween(sure, f) {
    return new Promise(function (ok) { tweenler.push({ t: 0, s: Math.max(1, sure) / 1000, f: f, ok: ok }); });
  }
  function bekle(ms) { return tween(ms, function () {}); }

  function basla() {
    tuval = document.getElementById('tuval');
    cizer = new T.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
    cizer.shadowMap.enabled = true; cizer.shadowMap.type = T.PCFSoftShadowMap;
    cizer.toneMapping = T.ACESFilmicToneMapping; cizer.toneMappingExposure = 1.15;
    sahne = new T.Scene(); sahne.background = new T.Color(0x0b0d12); sahne.fog = new T.Fog(0x0b0d12, 18, 42);
    kam = new T.PerspectiveCamera(42, 1, .05, 200);
    // Metal yüzeylerin yansıtacağı basit stüdyo
    var st = new T.Scene(), kutu = new T.BoxGeometry();
    st.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x14171d, side: T.BackSide })));
    [[0, 5.8, 0, 8, .1, 4, 0xfff0dd, 9], [-9.8, 1, 0, .1, 5, 8, 0x88aaff, 4], [9.8, 2, 3, .1, 6, 3, 0xffc890, 5], [0, 1, 9.8, 10, 3, .1, 0xcfd8ff, 2.2]].forEach(function (k) {
      var m = new T.Mesh(kutu, new T.MeshBasicMaterial({ color: new T.Color(k[6]).multiplyScalar(k[7]) })); m.position.set(k[0], k[1], k[2]); m.scale.set(k[3], k[4], k[5]); st.add(m); });
    var pm = new T.PMREMGenerator(cizer); sahne.environment = pm.fromScene(st, .03).texture;
    addEventListener('resize', boyut); boyut();
    tuval.addEventListener('pointerdown', bas); addEventListener('pointermove', kay); addEventListener('pointerup', birak);
    tuval.addEventListener('wheel', function (e) { e.preventDefault(); if (bakis.serbest) bakis.r = T.MathUtils.clamp(bakis.r * (1 + e.deltaY * .001), bakis.minR, bakis.maxR); }, { passive: false });
    cizer.setAnimationLoop(kare);
  }
  function boyut() { var w = innerWidth, y = innerHeight; cizer.setPixelRatio(Math.min(devicePixelRatio, 2)); cizer.setSize(w, y, false); kam.aspect = w / y; kam.fov = w < y ? 62 : 42; kam.updateProjectionMatrix(); }

  function kare() {
    var dt = Math.min(saat.getDelta(), .05), t = saat.elapsedTime;
    tweenler.slice().forEach(function (w) { w.t += dt; var k = Math.min(1, w.t / w.s); w.f(yumusak(k), k); if (k >= 1) { tweenler.splice(tweenler.indexOf(w), 1); w.ok(); } });
    her.slice().forEach(function (f) { f(dt, t); });
    var c = Math.cos(bakis.e) * bakis.r;
    kam.position.set(bakis.hedef.x + Math.sin(bakis.a) * c, bakis.hedef.y + Math.sin(bakis.e) * bakis.r, bakis.hedef.z + Math.cos(bakis.a) * c);
    kam.lookAt(bakis.hedef);
    if (!surukle) bak();
    cizer.render(sahne, kam);
  }
  // Kamerayı konum ve hedefe uçurur; sonra oyuncu o noktanın çevresinde dönebilir
  function kamera(p, h, ms) {
    var b = bakis, d = new T.Vector3().subVectors(p, h), r = d.length(), e = Math.asin(d.y / r), a = Math.atan2(d.x, d.z);
    var h0 = b.hedef.clone(), r0 = b.r, e0 = b.e, a0 = b.a; while (a - a0 > Math.PI) a -= 2 * Math.PI; while (a - a0 < -Math.PI) a += 2 * Math.PI;
    return tween(ms == null ? 1300 : ms, function (k) { b.hedef.lerpVectors(h0, h, k); b.r = r0 + (r - r0) * k; b.e = e0 + (e - e0) * k; b.a = a0 + (a - a0) * k; });
  }

  function bul(e) {
    if (e) fare.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    isin.setFromCamera(fare, kam);
    var l = [], id; for (id in secilir) l.push(secilir[id].nesne);
    var v = isin.intersectObjects(l, true).filter(function (x) { return gorunur(x.object); })[0]; if (!v) return null;
    for (var o = v.object; o; o = o.parent) for (id in secilir) if (secilir[id].nesne === o) return id;
    return null;
  }
  function gorunur(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  function parlat(id) {
    parlak.forEach(function (x) { x[0].material = x[1]; }); parlak = [];
    if (id && secilir[id]) secilir[id].nesne.traverse(function (o) {
      if (o.isMesh && o.material.emissive && !o.material.transparent) { parlak.push([o, o.material]); var m = o.material.clone(); m.emissive.lerp(new T.Color(0xffa640), .45); m.emissiveIntensity = Math.max(.35, m.emissiveIntensity * .8); o.material = m; } });
  }
  function bak() {
    var id = inceleme ? null : bul(), et = document.getElementById('etiket');
    if (id !== ustunde) { parlat(id); ustunde = id; }
    tuval.style.cursor = id ? 'pointer' : 'grab';
    if (id && secilir[id].ad) { et.hidden = false; et.textContent = secilir[id].ad; et.style.transform = 'translate(' + ((fare.x + 1) / 2 * innerWidth + 18) + 'px,' + ((1 - fare.y) / 2 * innerHeight + 14) + 'px)'; } else et.hidden = true;
  }
  function bas(e) { fare.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); surukle = { x: e.clientX, y: e.clientY, yol: 0 }; }
  function kay(e) {
    fare.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    if (e.target !== tuval && !surukle) { fare.set(9, 9); return; }
    if (!surukle) return;
    var dx = e.clientX - surukle.x, dy = e.clientY - surukle.y; surukle.x = e.clientX; surukle.y = e.clientY; surukle.yol += Math.abs(dx) + Math.abs(dy);
    if (surukle.yol < 5) return;
    if (inceleme) { inceleme.rotateOnWorldAxis(new T.Vector3(0, 1, 0), dx * .01); inceleme.rotateOnWorldAxis(new T.Vector3(1, 0, 0).applyQuaternion(kam.quaternion), dy * .01); }
    else if (bakis.serbest) { bakis.a = T.MathUtils.clamp(bakis.a - dx * .005, -1.25, 1.25); bakis.e = T.MathUtils.clamp(bakis.e + dy * .005, -.12, 1.45); }
  }
  function birak(e) {
    if (!surukle) return; var tik = surukle.yol < 6; surukle = null; if (!tik || inceleme || e.target !== tuval) return;
    var id = bul(e); if (id) { parlat(null); ustunde = null; ses.tik(); secilir[id].f(id); }
  }

  /* Sesler dosyasız üretilir */
  var ses = (function () {
    var c, ana, fanG, acik = true;
    function hazir() { if (!c) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return false; c = new A(); ana = c.createGain(); ana.gain.value = acik ? .5 : 0; ana.connect(c.destination); } if (c.state === 'suspended') c.resume(); return true; }
    function ton(f, s, tip, g, son) { if (!hazir()) return; var o = c.createOscillator(), k = c.createGain(), t = c.currentTime; o.type = tip || 'sine'; o.frequency.setValueAtTime(f, t); if (son) o.frequency.exponentialRampToValueAtTime(son, t + s); k.gain.setValueAtTime(g || .2, t); k.gain.exponentialRampToValueAtTime(.001, t + s); o.connect(k); k.connect(ana); o.start(); o.stop(t + s); }
    function gurultu(s, frek, g, dongu) { var n = c.sampleRate * s, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), k = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; k.buffer = b; k.loop = !!dongu; f.type = 'lowpass'; f.frequency.value = frek; v.gain.value = g; k.connect(f); f.connect(v); v.connect(ana); k.start(); return v; }
    return {
      tik: function () { ton(1500, .05, 'triangle', .1); }, tak: function () { if (!hazir()) return; var v = gurultu(.12, 1800, .5); v.gain.exponentialRampToValueAtTime(.001, c.currentTime + .12); ton(160, .12, 'sine', .4, 70); },
      hata: function () { ton(190, .22, 'sawtooth', .09, 120); }, iyi: function () { ton(620, .14, 'sine', .15); setTimeout(function () { ton(930, .22, 'sine', .15); }, 90); }, bip: function () { ton(1000, .16, 'square', .06); }, veri: function () { ton(700 + Math.random() * 700, .06, 'sine', .05); },
      fan: function (v) { if (!hazir()) return; if (!fanG) fanG = gurultu(2, 420, 0, true); fanG.gain.linearRampToValueAtTime(v ? .13 : 0, c.currentTime + 1.4); },
      ac: function (v) { acik = v; if (ana) ana.gain.value = v ? .5 : 0; }
    };
  })();

  // Bir yol boyunca ışıklı veri paketleri gönderir
  function paket(noktalar, renk, adet, ms) {
    var egri = new T.CatmullRomCurve3(noktalar, false, 'catmullrom', .12), is = [];
    var iz = new T.Mesh(new T.TubeGeometry(egri, 60, .012, 6), new T.MeshBasicMaterial({ color: renk, transparent: true, opacity: .45 })); sahne.add(iz);
    for (var i = 0; i < (adet || 6); i++) is.push(tek(i));
    function tek(i) {
      var k = new T.Mesh(new T.SphereGeometry(.035, 12, 8), new T.MeshBasicMaterial({ color: renk })), s = isilti(renk, .3); k.add(s); k.visible = false; sahne.add(k);
      return bekle(i * 130).then(function () { k.visible = true; ses.veri(); return tween(ms || 1100, function (_, u) { egri.getPointAt(u, k.position); }); }).then(function () { sahne.remove(k); });
    }
    return Promise.all(is).then(function () { sahne.remove(iz); });
  }
  var isikDoku;
  function isilti(renk, boy) {
    if (!isikDoku) { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); isikDoku = new T.CanvasTexture(c); }
    var s = new T.Sprite(new T.SpriteMaterial({ map: isikDoku, color: renk, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(boy); s.raycast = function () {}; return s;
  }
  return {
    basla: basla, kare: kare, tween: tween, bekle: bekle, kamera: kamera, paket: paket, isilti: isilti, ses: ses, bakis: bakis,
    her: function (f) { her.push(f); return function () { var i = her.indexOf(f); if (i >= 0) her.splice(i, 1); }; },
    sec: function (id, nesne, ad, f) { secilir[id] = { nesne: nesne, ad: ad, f: f }; },
    secme: function (id) { if (id) delete secilir[id]; else secilir = {}; parlat(null); ustunde = null; },
    secilir: function () { return secilir; },
    incele: function (o) { inceleme = o; parlat(null); ustunde = null; },
    sahne: function () { return sahne; }, kam: function () { return kam; },
    ekranda: function (o) { var v = o.getWorldPosition(new T.Vector3()).project(kam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
  };
})();
