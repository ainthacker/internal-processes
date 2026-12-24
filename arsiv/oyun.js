/* Oyun çatısı: anakart çizimi, etap akışı, kayıt ve Tekrar sistemi. */
var h = function (etiket, oz) {
  var e = document.createElement(etiket);
  for (var k in oz || {}) {
    if (k.slice(0, 2) === 'on') e[k] = oz[k];
    else if (k === 'html') e.innerHTML = oz[k];
    else if (k === 'cls') e.className = oz[k];
    else if (k in e && k !== 'list') e[k] = oz[k];
    else e.setAttribute(k, oz[k]);
  }
  for (var i = 2; i < arguments.length; i++) if (arguments[i] != null) e.append(arguments[i]);
  return e;
};

var Tahta = (function () {
  var P = { // x, y, genişlik, yükseklik, ad, alt yazı
    psu: [16, 14, 130, 58, 'Güç kaynağı', 'PSU'], flash: [16, 124, 130, 58, 'Firmware çipi', 'UEFI burada'],
    cpu: [250, 54, 130, 90, 'CPU', 'komutları çalıştırır'], ram: [480, 10, 130, 52, 'RAM', 'geçici bellek'],
    ssd: [480, 73, 130, 52, 'SSD', 'kalıcı depo'], port: [480, 136, 130, 52, 'Seri port', 'UART'],
    gpu: [690, 10, 120, 52, 'GPU', 'görüntüyü hazırlar'], ekran: [690, 118, 120, 64, 'Ekran', '']
  };
  var Y = { 'psu-cpu': 'M146 43H200V80H250', 'flash-cpu': 'M146 153H200V118H250', 'ram-cpu': 'M480 36H430V74H380',
    'ssd-cpu': 'M480 99H380', 'port-cpu': 'M480 162H430V124H380', 'gpu-cpu': 'M690 48H650V67H455V86H380', 'gpu-ekran': 'M750 62V118' };
  function kur() {
    var s = '<svg viewBox="0 0 826 200" role="img" aria-label="Anakart: güç kaynağı, firmware çipi, CPU, RAM, SSD, seri port, GPU ve ekran">';
    for (var y in Y) s += '<path class="yol" data-y="' + y + '" d="' + Y[y] + '"/>';
    for (var p in P) { var a = P[p], m = a[0] + a[2] / 2, o = a[1] + a[3] / 2;
      s += '<g class="parca" data-p="' + p + '"><rect x="' + a[0] + '" y="' + a[1] + '" width="' + a[2] + '" height="' + a[3] + '" rx="4"/><text x="' + m + '" y="' + (o + (a[5] ? -1 : 5)) + '">' + a[4] + '</text><text class="alt" x="' + m + '" y="' + (o + 16) + '">' + a[5] + '</text></g>'; }
    document.getElementById('tahta').innerHTML = s + '</svg>';
  }
  // yollar: 'ssd-cpu' veri SSD'den CPU'ya; başına '<' konursa ters yöne akar
  function goster(parcalar, yollar, bozuk) {
    document.querySelectorAll('.parca').forEach(function (e) {
      e.classList.toggle('acik', (parcalar || []).indexOf(e.dataset.p) >= 0); e.classList.toggle('bozuk', bozuk === e.dataset.p); });
    document.querySelectorAll('.yol').forEach(function (e) {
      var d = (yollar || []).indexOf(e.dataset.y) >= 0, t = (yollar || []).indexOf('<' + e.dataset.y) >= 0;
      e.classList.toggle('acik', d || t); e.classList.toggle('ters', t); });
  }
  return { kur: kur, goster: goster };
})();

var Oyun = (function () {
  var etaplar = [], ANAHTAR = 'bilgisayarin-icinde', GUN = 86400000, ARALIK = [1, 3, 7, 16, 35], temizle = null;
  var kayit = { biten: {}, kart: {}, yer: [0, 0] };
  try { kayit = Object.assign(kayit, JSON.parse(localStorage.getItem(ANAHTAR) || '{}')); } catch (e) { /* kayıt yoksa baştan */ }
  function sakla() { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) { /* özel pencere */ } }
  function sayfa() { return document.getElementById('sayfa'); }
  function terimle(s) { return s.replace(/\[\[(.+?)(?:\|(.+?))?\]\]/g, function (_, t, g) { return '<dfn tabindex="0" role="button" data-t="' + t + '">' + (g || t) + '</dfn>'; }); }
  function bittiMi(e) { return e.adimlar.every(function (_, i) { return kayit.biten[e.id + '.' + i]; }); }
  function vadeli() {
    var l = [], simdi = Date.now();
    etaplar.forEach(function (e) { if (bittiMi(e)) e.kartlar.forEach(function (k, i) {
      var id = e.id + '.' + i, d = kayit.kart[id]; if (!d || d.vade <= simdi) l.push({ id: id, k: k, e: e }); }); });
    return l;
  }
  function harita(secili) {
    var n = document.getElementById('harita'); n.textContent = '';
    etaplar.forEach(function (e, i) {
      var b = h('button', { onclick: function () { ac(i, 0); } }, i + '. ' + e.ad + (bittiMi(e) ? ' ✓' : ''));
      if (secili === i) b.setAttribute('aria-current', 'step'); n.append(b);
    });
    var v = vadeli().length, t = h('button', { onclick: tekrar }, 'Tekrar' + (v ? ' (' + v + ')' : ''));
    if (secili === 'tekrar') t.setAttribute('aria-current', 'page'); n.append(t);
  }
  function hazirla(secili) {
    if (temizle) { temizle(); temizle = null; }
    document.getElementById('terim').hidden = true; Tahta.goster(); harita(secili); var s = sayfa(); s.textContent = ''; return s;
  }
  function ac(ei, ai) {
    var e = etaplar[ei], a = e.adimlar[ai], s = hazirla(ei), anahtar = e.id + '.' + ai;
    kayit.yer = [ei, ai]; sakla();
    var alan = h('div'), mesaj = h('div', { role: 'status' });
    var son = ai === e.adimlar.length - 1, sonEtap = ei === etaplar.length - 1;
    var ileri = h('button', { cls: 'ana', disabled: !kayit.biten[anahtar], onclick: function () {
      if (!son) ac(ei, ai + 1); else if (!sonEtap) ac(ei + 1, 0); else tekrar(); window.scrollTo(0, 0);
    } }, son ? (sonEtap ? 'Tekrar bölümüne geç' : 'Sonraki etap') : 'Sonraki adım');
    s.append(h('p', { cls: 'konum' }, 'Etap ' + ei + ', adım ' + (ai + 1) + '/' + e.adimlar.length + ': ' + a.tur),
      h('h2', {}, a.ad), h('div', { html: terimle(a.metin) }), alan, mesaj);
    if (a.not) s.append(h('details', { cls: 'not' }, h('summary', {}, 'Burada basitleştirdik'), h('div', { html: terimle(a.not) })));
    var alt = h('div', { cls: 'dugmeler' }, ileri);
    if (ai) alt.append(h('button', { onclick: function () { ac(ei, ai - 1); } }, 'Önceki adım'));
    if (!son && !kayit.biten[anahtar]) alt.append(h('button', { cls: 'yazi', onclick: function () { ac(ei, ai + 1); } }, 'Bu adımı atla'));
    s.append(alt);
    temizle = a.kur(alan, {
      soyle: function (m, tur) { mesaj.className = m ? 'mesaj ' + (tur || '') : ''; mesaj.innerHTML = terimle(m || ''); },
      bitti: function (m) { this.soyle(m, 'iyi'); kayit.biten[anahtar] = 1; sakla(); ileri.disabled = false; harita(ei); }
    }) || null;
  }
  function tekrar() {
    var s = hazirla('tekrar'), l = vadeli();
    s.append(h('h2', {}, 'Tekrar'));
    if (!l.length) {
      s.append(h('p', {}, etaplar.some(bittiMi) ? 'Bugünlük soru kalmadı. Bildiğin sorular zamanı gelince burada yeniden çıkar.' : 'Bir etabı bitirdiğinde soruları burada çıkar. Bildiğin soru 1, 3, 7, 16 ve 35 gün sonra yeniden sorulur.'));
      return;
    }
    var q = l[0], cevap = h('div');
    function yaz(bildi) {
      var d = kayit.kart[q.id] || { kutu: -1 };
      d.kutu = bildi ? Math.min(d.kutu + 1, ARALIK.length - 1) : -1;
      d.vade = Date.now() + (bildi ? ARALIK[d.kutu] * GUN : 60000); // bilinmeyen bir dakika sonra yeniden gelir
      kayit.kart[q.id] = d; sakla(); tekrar();
    }
    s.append(h('p', { cls: 'konum' }, q.e.ad + ', kalan soru: ' + l.length), h('p', { cls: 'gorev' }, q.k[0]),
      h('p', {}, 'Önce cevabı kendi cümlenle söyle, sonra aç.'), cevap);
    cevap.append(h('button', { cls: 'ana', onclick: function () {
      cevap.textContent = ''; cevap.append(h('p', { cls: 'mesaj' }, q.k[1]), h('div', { cls: 'sira' },
        h('button', { onclick: function () { yaz(true); } }, 'Biliyordum'), h('button', { onclick: function () { yaz(false); } }, 'Bilmiyordum')));
    } }, 'Cevabı göster'));
  }
  function terimAc(e) {
    var d = e.target.closest && e.target.closest('dfn'), k = document.getElementById('terim');
    if (!d) { if (!k.contains(e.target)) k.hidden = true; return; }
    if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
    k.textContent = ''; k.append(h('b', {}, d.dataset.t.toLocaleUpperCase('en') === 'IRP' ? 'IRP' : d.textContent), h('p', {}, Sozluk[d.dataset.t.toLowerCase()] || 'Tanım bulunamadı.'),
      h('button', { onclick: function () { k.hidden = true; d.focus(); } }, 'Kapat')); k.hidden = false;
  }
  return {
    ekle: function (e) { etaplar.push(e); }, ac: ac, etaplar: etaplar,
    basla: function () {
      Tahta.kur(); document.addEventListener('click', terimAc); document.addEventListener('keydown', terimAc);
      var y = kayit.yer; if (!etaplar[y[0]] || !etaplar[y[0]].adimlar[y[1]]) y = [0, 0]; ac(y[0], y[1]);
    }
  };
})();

/* Etaplarda ortak kullanılan hedef listesi */
function Hedefler(alan, api, liste, son) {
  var ul = h('ul', { cls: 'hedefler' }), tamam = {};
  liste.forEach(function (x) { ul.append(h('li', {}, x)); }); alan.append(ul);
  return function (i, mesaj) {
    if (tamam[i]) return; tamam[i] = 1; ul.children[i].className = 'tamam';
    if (Object.keys(tamam).length === liste.length) api.bitti((mesaj ? mesaj + ' ' : '') + son); else if (mesaj) api.soyle(mesaj, 'iyi');
  };
}
