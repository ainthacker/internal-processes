# Bilgisayarın İçinde: oyun tasarımı

Gerçekçi bir 3D bilgisayarın içinde geçen, yaparak öğreten bölüm bölüm bir oyun. Hedef, ileride Steam'de sunulabilecek kalite.

## Temel kararlar

- **Tek bir gerçek nesne var: bilgisayar.** Ders sayfası ve sekme yok. Bilgi, parçaya dokununca ve onunla iş yapınca gelir.
- **Bölümler sırayla açılır.** Her bölümün hikâyesi, görevleri ve sonunda ipuçsuz bir sınavı vardır.
- **Her bölüm bir kat daha derine iner:** masa → kasa → anakart → çip → transistör → sinyal → radyo dalgası.
- **Yanlış yapmak serbesttir.** Bilgisayar gerçekte ne yaparsa onu yapar: açılmaz, ışık yakar, kapanır. Nedenini oyuncu bulur.
- **Defter:** Öğrenilenler kart olur ve 1, 3, 7, 16, 35 gün sonra yeniden sorulur.

## Bölümler

| # | Bölüm | Oyuncu ne yapar | Ne öğrenir | Windows Internals |
|---|---|---|---|---|
| 1 | Ölü Kasa | Kasayı açar, parçaları takar, çalıştırır | Her parçanın görevi, arıza belirtileri | |
| 2 | İlk Saniyeler | Güç düğmesinden masaüstüne kadar her adımı kendisi başlatır | PSU, UEFI, Boot Manager, winload, kernel, ilk process'ler | K2 böl. 12 |
| 3 | Çipin İçi | CPU'nun içine girer, komutları eliyle çalıştırır | Fetch, decode, execute, register, RIP, flag, döngü | |
| 4 | Anahtar | Tek transistöre iner, kapı ve bit kurar | Voltaj, 0/1, NAND, byte, gürültü | |
| 5 | Büyük Depo | RAM ve cache'i işletir | DRAM hücresi, adres, cache line, gecikme | |
| 6 | Stack ve Heap | call/ret ve push/pop'u adım adım çalıştırır, heap'ten blok ayırıp bırakır | RSP, stack frame, dönüş adresi, overflow, leak, use-after-free | K1 böl. 5 |
| 7 | User Mode ve Kernel | İstekleri user mode'dan kernel'e geçirir | System call, handle, token, HAL | K1 böl. 1, 2, 7 |
| 8 | Process | Bir .exe'yi elle başlatır | Process, PE, DLL | K1 böl. 3 |
| 9 | Thread ve Scheduler | Scheduler olur | Thread, context switch, race, lock, deadlock | K1 böl. 4 |
| 10 | Virtual Memory | Sanal adresleri çevirir | Page table, TLB, page fault, pagefile | K1 böl. 5 |
| 11 | Interrupt ve Driver | Bir tuş vuruşunu takip eder, driver olur | Interrupt, IRP, MMIO, DMA, sinyal | K1 böl. 6 |
| 12 | SSD ve HDD | HDD kafasını ve SSD hücrelerini yönetir | Sektör, NAND, FTL, TRIM | K2 böl. 11 |
| 13 | NTFS ve Registry | Silinen dosyayı bulur | NTFS, MFT, journaling, Registry | K2 böl. 10, 11 |
| 14 | GPU | Bir kareyi GPU'ya çizdirir | Command buffer, VRAM, PCIe, fence | |
| 15 | Ağ | Mesajı ağdan gönderir | Ethernet, IP, TCP, DNS | |
| 16 | RF | Dalgaya veri bindirir | RF, anten, modülasyon, bant genişliği | |
| 17 | RF Güvenliği | Hayali cihazlarda saldırıyı görür, savunmayı kurar | Replay, relay, jamming, rolling code | |
| 18 | Son Arıza | Baştan sona teşhis koyar | Hepsi | hepsi |
| 19 | Malware Analizi (savunma) | Hayali bir örneğin izlerini analist olarak inceler, olaya müdahale eder | PE'de packing belirtileri, kalıcılık (registry, servis, görev), process injection'ın bellekteki izi, hook, gizlenen process, ransomware davranışı, C2 trafiği, müdahale sırası, korumalar | K1 böl. 7, K2 böl. 10 |

Bölüm 19 en sona bırakıldı (kullanıcı kararı, 2026-12-25): önceki bütün bölümler bittikten sonra yapılır. Savunma amaçlıdır: çalışan zararlı kod vermez, tekniklerin sistemde neyi değiştirdiğini, nasıl fark edildiğini ve nasıl önlendiğini gösterir.

Bölüm 17 yalnızca oyundaki hayali cihazlarda geçer, gerçek cihazlara uygulanacak araç ya da ayar vermez.

## Anlatım kuralı

6. bölümden itibaren sahneler benzetme değil gerçek yapıyı gösterir: adresler, register'lar, komutlar, bellek içeriği. Görsel efekt yalnızca mekanizmayı anlatıyorsa kullanılır.

## Doğruluk kuralları

1. Emin olunmayan bilgi oyuna girmez, kaynaklar `KAYNAKLAR.md` içinde tutulur.
2. Basitleştirilen yerde "Gerçekte" notu çıkar.
3. Arıza ve CPU mantığı görüntüden ayrı yazılır ve otomatik test edilir.

## Teknik

- Three.js 0.159 (MIT) `lib/` içindedir, internet gerekmez, `index.html` çift tıklanınca açılır.
- Steam için aynı oyun ileride bir masaüstü uygulaması olarak paketlenebilir. Steamworks kaydı, yayın ücreti ve mağaza sayfası ayrıca gerekir.
