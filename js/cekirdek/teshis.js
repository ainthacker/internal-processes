/* Hangi parça eksikken bilgisayarın ne yapacağını belirler. Ekrandan bağımsızdır, test edilir. */
(function (g) {
  'use strict';
  // t: {cpu:true, ...}. fan: fanlar döner mi, led: anakart hata ışığı, ekran: monitör durumu
  function teshis(t) {
    if (!t.k24) return { neden: 'k24', fan: false, led: null, ekran: 'kapali', anlat: 'Hiçbir şey olmadı: fan yok, ışık yok. Motherboard\'a güç gelmiyor. "Aç" signal\'i de power supply\'a bu kablodan gider.' };
    if (!t.k8) return { neden: 'k8', fan: true, led: 'CPU', ekran: 'kapali', anlat: 'Fanlar dönüyor ama ekran siyah ve CPU ışığı yanıyor. CPU\'nun kendine ait bir güç kablosu vardır.' };
    if (!t.cpu) return { neden: 'cpu', fan: true, led: 'CPU', ekran: 'kapali', anlat: 'Fanlar dönüyor ama hiçbir instruction çalışmıyor. Instruction\'ları çalıştıracak CPU yerinde değil.' };
    if (!t.sogutucu) return { neden: 'sogutucu', fan: true, led: 'CPU', ekran: 'kapali', kapan: true, anlat: 'Birkaç saniye çalıştı, sonra kendini kapattı. Cooler\'sız CPU hızla ısınır ve yanmamak için sistemi durdurur.' };
    if (!t.ram) return { neden: 'ram', fan: true, led: 'DRAM', ekran: 'kapali', anlat: 'Fanlar dönüyor, DRAM ışığı yanıyor, ekran siyah. Firmware çalıştı ama kullanacağı memory\'yi bulamadı.' };
    if (!t.gpu) return { neden: 'gpu', fan: true, led: 'VGA', ekran: 'kapali', anlat: 'VGA ışığı yanıyor. Bilgisayar çalışıyor olabilir ama görüntüyü üretip monitöre gönderecek parça yok.' };
    if (!t.kgpu) return { neden: 'kgpu', fan: true, led: 'VGA', ekran: 'kapali', anlat: 'VGA ışığı yanıyor. GPU slot\'ta ama motherboard\'dan aldığı güç ona yetmiyor. Kendi güç kablosunu istiyor.' };
    if (!t.ssd) return { neden: 'ssd', fan: true, led: 'BOOT', ekran: 'aygityok', anlat: 'İlk kez görüntü geldi. Demek ki CPU, RAM ve GPU sağlam. Ama Windows\'un durduğu depo bulunamadı.' };
    return { neden: null, fan: true, led: null, ekran: 'masaustu', anlat: '' };
  }
  g.teshis = teshis;
})(this);
