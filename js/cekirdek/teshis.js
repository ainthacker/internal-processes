/* Hangi parça eksikken bilgisayarın ne yapacağını belirler. Ekrandan bağımsızdır, test edilir. */
(function (g) {
  'use strict';
  // t: {cpu:true, ...}. fan: fanlar döner mi, led: anakart hata ışığı, ekran: monitör durumu
  function teshis(t) {
    if (!t.k24) return { neden: 'k24', fan: false, led: null, ekran: 'kapali', anlat: dil('Hiçbir şey olmadı: fan yok, ışık yok. Motherboard\'a güç gelmiyor. "Aç" signal\'i de power supply\'a bu kablodan gider.', 'Nothing happened: no fans, no lights. The motherboard gets no power. Even the "turn on" signal reaches the power supply through this cable.') };
    if (!t.k8) return { neden: 'k8', fan: true, led: 'CPU', ekran: 'kapali', anlat: dil('Fanlar dönüyor ama ekran siyah ve CPU ışığı yanıyor. CPU\'nun kendine ait bir güç kablosu vardır.', 'The fans spin, but the screen is black and the CPU light is on. The CPU has a power cable of its own.') };
    if (!t.cpu) return { neden: 'cpu', fan: true, led: 'CPU', ekran: 'kapali', anlat: dil('Fanlar dönüyor ama hiçbir instruction çalışmıyor. Instruction\'ları çalıştıracak CPU yerinde değil.', 'The fans spin, but no instruction runs. The CPU that should execute the instructions is not in place.') };
    if (!t.sogutucu) return { neden: 'sogutucu', fan: true, led: 'CPU', ekran: 'kapali', kapan: true, anlat: dil('Birkaç saniye çalıştı, sonra kendini kapattı. Cooler\'sız CPU hızla ısınır ve yanmamak için sistemi durdurur.', 'It ran for a few seconds, then shut itself down. Without a cooler the CPU heats up fast and stops the system to avoid burning out.') };
    if (!t.ram) return { neden: 'ram', fan: true, led: 'DRAM', ekran: 'kapali', anlat: dil('Fanlar dönüyor, DRAM ışığı yanıyor, ekran siyah. Firmware çalıştı ama kullanacağı memory\'yi bulamadı.', 'The fans spin, the DRAM light is on, the screen is black. The firmware ran but could not find the memory it needs.') };
    if (!t.gpu) return { neden: 'gpu', fan: true, led: 'VGA', ekran: 'kapali', anlat: dil('VGA ışığı yanıyor. Bilgisayar çalışıyor olabilir ama görüntüyü üretip monitöre gönderecek parça yok.', 'The VGA light is on. The computer may be running, but there is no part to produce the image and send it to the monitor.') };
    if (!t.kgpu) return { neden: 'kgpu', fan: true, led: 'VGA', ekran: 'kapali', anlat: dil('VGA ışığı yanıyor. GPU slot\'ta ama motherboard\'dan aldığı güç ona yetmiyor. Kendi güç kablosunu istiyor.', 'The VGA light is on. The GPU is in its slot, but the power it gets from the motherboard is not enough. It needs its own power cable.') };
    if (!t.ssd) return { neden: 'ssd', fan: true, led: 'BOOT', ekran: 'aygityok', anlat: dil('İlk kez görüntü geldi. Demek ki CPU, RAM ve GPU sağlam. Ama Windows\'un durduğu depo bulunamadı.', 'An image at last. So the CPU, RAM and GPU are fine. But the storage that holds Windows was not found.') };
    return { neden: null, fan: true, led: null, ekran: 'masaustu', anlat: '' };
  }
  g.teshis = teshis;
})(this);
