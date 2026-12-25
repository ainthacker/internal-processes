/* Bilgisayarın monitöründe görünen görüntü. */
var Ekran = (function () {
  'use strict';
  var W = 1280, H = 720, c, x, doku, mod = 'kapali', ek = '', son = 0;
  function yaz(s, a, b, boy, renk, kalin, hiza) { x.font = (kalin || 400) + ' ' + boy + 'px "Avenir Next","Segoe UI",sans-serif'; x.fillStyle = renk || '#fff'; x.textAlign = hiza || 'center'; x.fillText(s, a, b); }
  function mono(s, a, b, renk) { x.font = '26px Menlo,Consolas,monospace'; x.fillStyle = renk || '#d6dbe0'; x.textAlign = 'left'; x.fillText(s, a, b); }
  function gece() { var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16284f'); g.addColorStop(.6, '#7b5c86'); g.addColorStop(1, '#e79a6b'); x.fillStyle = g; x.fillRect(0, 0, W, H); [['#33335f', 470, 90], ['#22244a', 560, 60], ['#14162f', 630, 40]].forEach(function (d, i) { x.fillStyle = d[0]; x.beginPath(); x.moveTo(0, H); for (var a = 0; a <= W; a += 20) x.lineTo(a, d[1] + Math.sin(a * .006 + i * 2) * d[2] + Math.sin(a * .017 + i) * d[2] * .35); x.lineTo(W, H); x.fill(); }); }
  function donen(t, y) { for (var i = 0; i < 6; i++) { var a = t * 4 - i * .42; x.globalAlpha = 1 - i * .15; x.beginPath(); x.arc(W / 2 + Math.cos(a) * 30, y + Math.sin(a) * 30, 5, 0, 7); x.fillStyle = '#fff'; x.fill(); } x.globalAlpha = 1; }
  function ciz(t) {
    x.fillStyle = '#030405'; x.fillRect(0, 0, W, H);
    if (mod === 'post') { yaz('MOTHERBOARD', W / 2, 300, 76, '#ffb45e', 700); mono('UEFI firmware', 60, 560); mono(ek || dil('Memory: 16 GB hazır', 'Memory: 16 GB OK'), 60, 600); mono(dil('Graphics card: hazır', 'Graphics card: OK'), 60, 640); }
    else if (mod === 'aygityok') { mono(dil('Boot edilebilir device bulunamadı.', 'No bootable device found.'), 90, 160, '#fff'); mono(dil('SSD connection\'ını denetleyip yeniden başlatın.', 'Check the SSD connection and restart.'), 90, 210); if (t % 1 < .5) mono('_', 90, 260); }
    else if (mod === 'yukleniyor') { yaz('Windows', W / 2, 330, 72, '#fff', 600); donen(t, 480); if (ek) yaz(ek, W / 2, 590, 28, '#aeb6bf'); }
    else if (mod === 'giris') { gece(); x.fillStyle = '#ffffff30'; x.beginPath(); x.arc(W / 2, 270, 78, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, 250, 28, 0, 7); x.fill(); x.beginPath(); x.arc(W / 2, 322, 48, Math.PI, 0); x.fill(); yaz(dil('Oyuncu', 'Player'), W / 2, 410, 42, '#fff', 600); x.fillStyle = '#ffffff33'; x.fillRect(W / 2 - 160, 450, 320, 58); yaz('Sign in', W / 2, 489, 27); }
    else if (mod === 'masaustu') { gece(); x.fillStyle = '#10131be0'; x.fillRect(0, H - 62, W, 62); ['#5fa8ff', '#ffb45e', '#6fdc9a', '#e7e9ec', '#c58bff'].forEach(function (r, i) { x.fillStyle = r; x.beginPath(); x.roundRect(W / 2 - 165 + i * 68, H - 50, 38, 38, 8); x.fill(); }); var d = new Date(); yaz(d.toLocaleTimeString(dil('tr', 'en-GB'), { hour: '2-digit', minute: '2-digit' }), W - 70, H - 24, 24);
      [[dil('Bu Bilgisayar', 'This PC'), '#7fb7ff'], [dil('Belgeler', 'Documents'), '#ffd27d'], ['Recycle Bin', '#cfd6dc']].forEach(function (k, i) { x.fillStyle = k[1]; x.beginPath(); x.roundRect(58, 42 + i * 128, 62, 54, 8); x.fill(); yaz(k[0], 89, 124 + i * 128, 20); }); }
    doku.needsUpdate = true;
  }
  return {
    kur: function () { c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d'); doku = new THREE.CanvasTexture(c); doku.colorSpace = THREE.SRGBColorSpace; ciz(0); M.her(function (dt, t) { if (t - son > .05 && mod !== 'kapali') { son = t; ciz(t); } }); return doku; },
    goster: function (m, e) { mod = m; ek = e || ''; ciz(0); if (Dunya.oda) Dunya.oda.ekranIsik.intensity = m === 'kapali' ? 0 : m === 'post' || m === 'aygityok' ? 5 : 17; },
    mod: function () { return mod; }
  };
})();
