# Kaynaklar ve doğrulama durumu

## Kaynakla ya da araçla karşılaştırılanlar

Web kaynaklarının arama sonuçlarındaki alıntı ve özetleri okundu, belgelerin tamamı okunmadı.

| Konu | Kaynak |
|---|---|
| Açılış aşamaları, `bootmgfw.efi`, `winload.efi`, `ntoskrnl.exe`, `smss.exe` | https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/windows-boot-issues-troubleshooting |
| `wininit`, `winlogon`, `LogonUI` | https://techcommunity.microsoft.com/blog/askperf/ws2008-startup-processes-and-delayed-automatic-start/372692 |
| `userinit.exe` ve `explorer.exe` | İkincil kaynaklar (adli bilişim notları) |
| İlk komut adresi FFFFFFF0 | Intel SDM cilt 3 (kopya siteden) ve https://en.wikipedia.org/wiki/Reset_vector |
| PWR_OK gecikmesi 100-500 ms | https://www.manualslib.com/manual/2754978/Intel-Atx-3-0.html?page=38 |
| Fast Startup ve yeniden başlatma farkı | https://learn.microsoft.com/en-us/windows-hardware/drivers/kernel/distinguishing-fast-startup-from-wake-from-hibernation |
| CMOS eşikleri %30 / %70 | https://www.rohm.com/products/faq-search/faqId/1944 |
| IRP ve driver yığını | https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/i-o-request-packets |
| UART durum register'ı, bit 5 | https://ti.com/document-viewer/TL16C550C/datasheet/GUID-6E16A1B0-1301-4AD8-8351-FDBBF2E5B6A7 |
| Windows Internals 2. kitabın bölümleri | https://www.pearson.com/store/en-us/p/windows-internals-part-2/P200000000695/9780135462409 |
| x86-64 makine kodları ve seçilen geçersiz opcode'lar | `llvm-objdump` çıktısıyla karşılaştırıldı |

## Genel bilgiye dayanan, ayrıca kaynağa bakılmayanlar

- COM1 adresi 0x3F8, UART'ta bit 0'ın önce gitmesi, RS-232 seviyelerinin ters olması
- Arıza belirtilerinin ayrıntıları (anakarta göre değişir)
- CSME / PSP'nin x86 çekirdeklerinden önce çalışması
- CPU flag davranışları (testler elle yazılmış beklenen değerlerle karşılaştırır)
- Windows Internals 1. kitabın bölüm numaraları

## 3D sürümle eklenen, ayrıca kaynağa bakılmayan bilgiler

- PCIe x16 yuvasının en fazla 75 W vermesi, CPU'nun 12 V hattı ve yaklaşık 1 V'a indirme
- Eksik parçayla anakartın davranışı ve hata ışıkları (modele göre değişir; bazı anakartlar CPU'suz fan döndürmez)
- PS_ON# sinyalinin düşük seviyede etkin olması arama sonucunda doğrulandı

`js/cekirdek/teshis.js` içindeki arıza sırası ve 3. bölümün programı `test/calistir.sh` ile test edilir.
Oyunun 3D kütüphanesi: Three.js 0.159.0 (MIT), https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js

## 4. bölüm (Anahtar)

| Konu | Kaynak |
|---|---|
| Gate geriliminin eşiği geçince elektron kanalı oluşturması | https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/37d996acffe34616771f15f7834e33b0_xvojobO-1Hw.pdf ve https://www.mks.com/n/mosfet-physics |
| N tipinin 1'i, P tipinin 0'ı zayıf geçirmesi; CMOS'ta besleme-toprak yolu olmaması | https://wenbo-notes.gitbook.io/cg2027-notes/lec/lec-03-cmos-logic (ders notu) |

Ayrıca kaynağa bakılmayanlar: boşta kalan çıkışın belirsizliği, toplayıcının 9 NAND / 36 transistörle kurulması, SSD hücrelerindeki 8 ya da 16 seviye. 0,4 V eşik ve 1 V besleme örnek değerlerdir.
Kapı ve toplayıcı mantığı `js/cekirdek/devre.js` içindedir; 4 bitlik toplamanın bütün 256 durumu test edilir.

## 5. bölüm (Büyük Depo)

| Konu | Kaynak |
|---|---|
| Row buffer'ın sense amplifier'lardan oluşması; 20 / 40 / 60 ns kabaca değerleri | https://my.eng.utah.edu/~cs6810/mem.pdf ve https://my.eng.utah.edu/~cs6810/pres/12-6810-15.pdf |
| DRAM hücresi, okumanın hücreyi boşaltması, geri yazma, 64 ms tazeleme | Arama sonucundaki makale ve patent metinleri, örn. https://arxiv.org/pdf/2001.00856 |
| DDR5'te 32 ms; en küçük aktarımın 64 byte olması | https://en.wikipedia.org/wiki/DDR5_SDRAM (32 ms'nin geçerli olduğu sıcaklık için arama sonuçları çelişiyor, JEDEC belgesine bakılmadı) |
| SRAM hücresi: birbirini besleyen iki NOT, 6 transistör | https://en.wikipedia.org/wiki/Static_random-access_memory |
| Cache gecikmeleri (L1 4, L2 10-15, L3 30-75, RAM 150-300 cycle) | https://www.cs.cmu.edu/~213/lectures/10-cache-memories.pdf , https://www.uvm.edu/~cbcafier/cs2210/content/07_memory_hierarchy/memory_hierarchy.html , https://www.uio.no/studier/emner/matnat/ifi/IN3030/v22/lecture-materials-v22/l7/cache-memories.pdf |
| 64 byte'lık line; satır/sütun gezmede 5-6 kat fark (tek makinede ölçüm) | https://pld.cs.luc.edu/courses/264/spr19/notes/cache.html |

Kaynağa bakılmayanlar: elektrik kesilince yükün kısa süre kalması ve cold boot saldırısı, tazelemeyi bellek denetleyicisinin başlatması, cache boyutlarının büyüklük mertebesi, önceden getirme (prefetch).
Oyundaki 4 / 14 / 45 / 200 cycle değerleri örnektir. Sızma hızı görülebilsin diye çok yavaşlatıldı. Cache mantığı `js/cekirdek/bellek.js` içinde test edilir.

## 6-9. bölümler

| Konu | Kaynak |
|---|---|
| x64 çağrı kuralı: RCX, RAX, RBX nonvolatile, shadow space | https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention |
| 1 MB varsayılan stack, guard page, C00000FD | https://msdn.microsoft.com/en-us/library/ms686774.aspx , https://devblogs.microsoft.com/oldnewthing/20220204-00/?p=106219 |
| /GS cookie, C0000409'un genel fast-fail kodu olarak da kullanılması | https://learn.microsoft.com/en-us/cpp/build/reference/gs-buffer-security-check , https://devblogs.microsoft.com/oldnewthing/20190108-00/?p=100655 |
| syscall'ın RCX, R11, RIP ve RSP'ye etkisi | https://www.felixcloutier.com/x86/syscall.html |
| ACE sırası, boş DACL ve DACL olmaması | https://learn.microsoft.com/en-us/windows/win32/secauthz/order-of-aces-in-a-dacl |
| PE alanları | https://learn.microsoft.com/en-us/windows/win32/debug/pe-format |
| CreateProcess aşamaları | https://www.oreilly.com/library/view/windows-internals-sixth/9780735671294/ch05s03.html (yalnızca arama özeti) |
| Öncelik düzeyleri, round-robin, preemption | https://osm.hpi.de/bsArch/2006/Slides/Unit04/4.4_ThreadScheduling.pdf (eski sürüm notları) |

Makine kodları clang ile derlenip objdump ile okundu. Kaynağa bakılmayanlar: NtReadFile servis numarasının 6 olması (arama sonucu başka bir örnek gösterdi, oyunda "sürüme göre değişir" yazıyor), swapgs ayrıntısı, starvation yükseltmesi, "Yanıt vermiyor" için 5 saniye. Adresler ve RVA'lar örnektir. Mantık `js/cekirdek/sistem.js` içinde test edilir.

## 10-13. bölümler

Bu bölümlerde sayfaların tamamı değil, arama özetleri okundu.

| Konu | Kaynak |
|---|---|
| 9/9/9/9/12 bit bölünme, CR3, P, R/W, U/S, NX, TLB | https://xem.github.io/minix86/manual/intel-x86-and-64-manual-vol3/o_fe12b1e2a880e0ce-122.html , https://wiki.osdev.org/User:Dbstream/Paging_on_x86 |
| IRQL maskeleme, DISPATCH_LEVEL = 2, 0xA ve 0xD1 | https://learn.microsoft.com/windows-hardware/drivers/debugger/bug-check-0xa--irql-not-less-or-equal , https://learn.microsoft.com/en-us/shows/inside/0xd1 |
| FTL, garbage collection, write amplification, TRIM | https://ar5iv.labs.arxiv.org/html/1208.1794 , https://www.cs.williams.edu/~jannen/teaching/s21/cs333/meetings/SSDs.html |
| NVMe kuyrukları ve doorbell | https://wiki.osdev.org/NVMe , https://blogs.oracle.com/linux/overview-of-nvme-architecture |
| MFT kaydı, bayraklar, resident $DATA, data run | https://people.cs.umass.edu/~brian/2023-fall-cs365/lecture-notes/more-on-ntfs |
| Hive dosyaları | https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives |
| Servis Start değerleri | https://learn.microsoft.com/windows-hardware/drivers/install/hklm-system-currentcontrolset-services-registry-tree |

Kaynağa bakılmayanlar (genel bilgi): IRQL tablosundaki 13 ve 15, ISR/DPC iş bölümü, IOMMU ve Kernel DMA Protection, NVMe'de denetleyicinin adım sırası, AHCI'nin 32 komutluk kuyruğu, bayrakların 16h konumu, $LogFile'ın redo/undo ayrıntısı, .LOG1/.LOG2, örnek servislerin Start değerleri. Bölünen adres, data run, FTL, IRQL ve kurtarma mantığı `js/cekirdek/aygit.js` içinde test edilir.

## 14-19. bölümler

Bu bölümlerde de sayfaların tamamı değil, çoğunlukla arama özetleri okundu.

| Konu | Kaynak |
|---|---|
| Command list, fence | https://learn.microsoft.com/en-us/windows/win32/direct3d12/executing-and-synchronizing-command-lists |
| Grafik pipeline'ı, top-left kuralı | https://learn.microsoft.com/en-us/windows/desktop/direct3d11/overviews-direct3d-11-graphics-pipeline , https://learn.microsoft.com/en-ie/Windows/Win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules |
| TDR 2 saniye, 0x116 | https://learn.microsoft.com/en-us/windows-hardware/drivers/display/tdr-registry-keys , https://learn.microsoft.com/en-us/WINDOWS-HARDWARE/DRIVERS/debugger/bug-check-0x116---video-tdr-failure |
| TCP, three-way handshake | https://www.rfc-editor.org/rfc/rfc9293 , https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/three-way-handshake-via-tcpip |
| Internet checksum, Ethernet II | https://www.rfc-editor.org/info/rfc1071 , https://www.wikipedia.org/wiki/Ethernet_II |
| TLS 1.3 | https://datatracker.ietf.org/doc/html/rfc9846.html |
| Wi-Fi kanalları | https://wics-wiki.eecs.umich.edu/index.php/IEEE_802.11:_Channels |
| Modülasyon, Gray kodu | https://www.southampton.ac.uk/~sqc/ELEC6214/AWCNS-L7.pdf |
| Boşlukta yol kaybı | https://applied-ee.github.io/ee-notebook/docs/radio-rf/propagation/free-space-path-loss |
| Rolling code, RollBack | https://wikipedia.com/wiki/Rolling_code , https://arxiv.org/pdf/2210.11923 |
| UWB ile uzaklık ölçümü ve sınırları | https://ar5iv.labs.arxiv.org/html/2305.09433 , https://arxiv.org/pdf/2010.10387 |
| PMF, WPA3-SAE | https://docs.espressif.com/projects/esp-idf/en/v5.1/esp32/api-guides/wifi-security.html , https://lirias.kuleuven.be/retrieve/667987 |
| Packing belirtileri | https://www.s3.eurecom.fr/docs/ndss20_mantovani.pdf |
| Process injection ve tespiti | https://attack.mitre.org/techniques/T1055/ , https://attack.mitre.org/detectionstrategies/DET0508 |
| Private ve çalıştırılabilir bölgeler (malfind), sınırları | https://volatility3.readthedocs.io/en/latest/_modules/volatility3/plugins/windows/malware/malfind.html , https://i.blackhat.com/eu-19/Thursday/eu-19-Block-Detecting-Un-Intentionally-Hidden-Injected-Code-By-Examining-Page-Table-Entries.pdf |
| Listeden çıkarılan process, cross-view | https://arxiv.org/pdf/1506.04129 , https://arxiv.org/pdf/2304.00473 |
| Run anahtarları | https://mitre.ptsecurity.com/en-US/T1547.001 |
| Ransomware: gölge kopyalar, yedek, müdahale | https://attack.mitre.org/techniques/T1490/ , https://www.cisa.gov/stopransomware/ransomware-guide , https://cisa.gov/ransomware-response-checklist |
| Beacon düzeni, jitter, yanlış alarmlar | https://www.elastic.co/security-labs/blog/identifying-beaconing-malware-using-elastic |
| HVCI, LSASS koruması | https://learn.microsoft.com/windows-hardware/drivers/bringup/device-guard-and-credential-guard , https://techcommunity.microsoft.com/t5/windows-it-pro-blog/comprehensive-protection-for-your-credentials-with-credential/ba-p/765314 |

Kaynağa bakılmayanlar (genel bilgi):
- 14: PCIe 4.0 x16 ve GDDR6 hızları (hesaplandı), divergence, reversed-Z, early-Z.
- 15: her durakta MAC ve TTL değişimi, SNI ve ECH, tracert, 169.254, üç yinelenen ACK.
- 16: çeyrek dalga anten, dBm, Shannon, hız uyarlama, CSMA/CA, mikrodalga fırın.
- 17: alarm sistemlerinde supervision, gürültü tabanı eşikleri. Cihazlar ve ölçümler hayali.
- 18: vakalar ve ölçümler kurgudur, önceki bölümlerin bilgisine dayanır.
- 19: svchost ve explorer'ın ebeveynleri, inline hook ve EDR hook'ları, PatchGuard, x64 kodunun yaklaşık entropisi, dosya entropisiyle ransomware tespiti, RAM'in diskten önce alınması ve müdahale adımlarının tam sırası.

Mantık `js/cekirdek/sinyal.js` içinde test edilir.
