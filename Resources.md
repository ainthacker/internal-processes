# Sources and verification status

## Checked against a source or tool

For web sources, the excerpts and summaries in the search results were read; the documents were not read in full.

| Topic | Source |
|---|---|
| Boot stages, `bootmgfw.efi`, `winload.efi`, `ntoskrnl.exe`, `smss.exe` | https://learn.microsoft.com/en-us/troubleshoot/windows-client/performance/windows-boot-issues-troubleshooting |
| `wininit`, `winlogon`, `LogonUI` | https://techcommunity.microsoft.com/blog/askperf/ws2008-startup-processes-and-delayed-automatic-start/372692 |
| `userinit.exe` and `explorer.exe` | Secondary sources (digital forensics notes) |
| First instruction address FFFFFFF0 | Intel SDM volume 3 (from a mirror site) and https://en.wikipedia.org/wiki/Reset_vector |
| PWR_OK delay of 100-500 ms | https://www.manualslib.com/manual/2754978/Intel-Atx-3-0.html?page=38 |
| Difference between Fast Startup and restart | https://learn.microsoft.com/en-us/windows-hardware/drivers/kernel/distinguishing-fast-startup-from-wake-from-hibernation |
| CMOS thresholds of 30% / 70% | https://www.rohm.com/products/faq-search/faqId/1944 |
| IRP and the driver stack | https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/i-o-request-packets |
| UART status register, bit 5 | https://ti.com/document-viewer/TL16C550C/datasheet/GUID-6E16A1B0-1301-4AD8-8351-FDBBF2E5B6A7 |
| Chapters of Windows Internals, Part 2 | https://www.pearson.com/store/en-us/p/windows-internals-part-2/P200000000695/9780135462409 |
| x86-64 machine code and the selected invalid opcodes | Compared with `llvm-objdump` output |

## Based on general knowledge, not separately checked against a source

- COM1 address being 0x3F8, bit 0 being sent first on a UART, RS-232 levels being inverted
- Details of the fault symptoms (these vary by motherboard)
- CSME / PSP running before the x86 cores
- CPU flag behavior (the tests compare against hand-written expected values)
- Chapter numbers of Windows Internals, Part 1

## Information added with the 3D version, not separately checked against a source

- The PCIe x16 slot supplying at most 75 W, the CPU's 12 V rail and the step-down to about 1 V
- Motherboard behavior and error lights when a part is missing (varies by model; some motherboards do not spin the fans without a CPU)
- The PS_ON# signal being active low was confirmed in a search result

The fault order in `js/cekirdek/teshis.js` and the Chapter 3 program are tested with `test/calistir.sh`.
The game's 3D library: Three.js 0.159.0 (MIT), https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js

## Chapter 4 (The Switch)

| Topic | Source |
|---|---|
| An electron channel forming once the gate voltage exceeds the threshold | https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/37d996acffe34616771f15f7834e33b0_xvojobO-1Hw.pdf and https://www.mks.com/n/mosfet-physics |
| N-type passing a weak 1 and P-type passing a weak 0; no supply-to-ground path in CMOS | https://wenbo-notes.gitbook.io/cg2027-notes/lec/lec-03-cmos-logic (lecture notes) |

Also not checked against a source: the indeterminate state of a floating output, building the adder from 9 NANDs / 36 transistors, the 8 or 16 levels in SSD cells. The 0.4 V threshold and 1 V supply are example values.
The gate and adder logic is in `js/cekirdek/devre.js`; all 256 cases of 4-bit addition are tested.

## Chapter 5 (The Big Warehouse)

| Topic | Source |
|---|---|
| The row buffer being made up of sense amplifiers; approximate values of 20 / 40 / 60 ns | https://my.eng.utah.edu/~cs6810/mem.pdf and https://my.eng.utah.edu/~cs6810/pres/12-6810-15.pdf |
| The DRAM cell, reads draining the cell, write-back, 64 ms refresh | Paper and patent texts in the search results, e.g. https://arxiv.org/pdf/2001.00856 |
| 32 ms in DDR5; the smallest transfer being 64 bytes | https://en.wikipedia.org/wiki/DDR5_SDRAM (search results conflict on the temperature at which 32 ms applies; the JEDEC document was not consulted) |
| SRAM cell: two NOT gates feeding each other, 6 transistors | https://en.wikipedia.org/wiki/Static_random-access_memory |
| Cache latencies (L1 4, L2 10-15, L3 30-75, RAM 150-300 cycles) | https://www.cs.cmu.edu/~213/lectures/10-cache-memories.pdf , https://www.uvm.edu/~cbcafier/cs2210/content/07_memory_hierarchy/memory_hierarchy.html , https://www.uio.no/studier/emner/matnat/ifi/IN3030/v22/lecture-materials-v22/l7/cache-memories.pdf |
| 64-byte lines; 5-6x difference between row and column traversal (measured on a single machine) | https://pld.cs.luc.edu/courses/264/spr19/notes/cache.html |

Not checked against a source: charge persisting briefly after power is cut and the cold boot attack, the memory controller initiating refresh, the order of magnitude of cache sizes, prefetching.
The 4 / 14 / 45 / 200 cycle values in the game are examples. The leakage rate was slowed down greatly so that it can be seen. The cache logic is tested in `js/cekirdek/bellek.js`.

## Chapters 6-9

| Topic | Source |
|---|---|
| x64 calling convention: RCX, RAX, RBX nonvolatile, shadow space | https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention |
| 1 MB default stack, guard page, C00000FD | https://msdn.microsoft.com/en-us/library/ms686774.aspx , https://devblogs.microsoft.com/oldnewthing/20220204-00/?p=106219 |
| /GS cookie, C0000409 also being used as a general fast-fail code | https://learn.microsoft.com/en-us/cpp/build/reference/gs-buffer-security-check , https://devblogs.microsoft.com/oldnewthing/20190108-00/?p=100655 |
| Effect of syscall on RCX, R11, RIP and RSP | https://www.felixcloutier.com/x86/syscall.html |
| ACE order, empty DACL and absence of a DACL | https://learn.microsoft.com/en-us/windows/win32/secauthz/order-of-aces-in-a-dacl |
| PE fields | https://learn.microsoft.com/en-us/windows/win32/debug/pe-format |
| CreateProcess stages | https://www.oreilly.com/library/view/windows-internals-sixth/9780735671294/ch05s03.html (search summary only) |
| Priority levels, round-robin, preemption | https://osm.hpi.de/bsArch/2006/Slides/Unit04/4.4_ThreadScheduling.pdf (notes for an older version) |

The machine code was compiled with clang and read with objdump. Not checked against a source: the NtReadFile service number being 6 (a search result showed a different example; the game says "varies by version"), the swapgs detail, the starvation boost, the 5 seconds for "Not responding". Addresses and RVAs are examples. The logic is tested in `js/cekirdek/sistem.js`.

## Chapters 10-13

For these chapters, search summaries were read rather than the full pages.

| Topic | Source |
|---|---|
| 9/9/9/9/12-bit split, CR3, P, R/W, U/S, NX, TLB | https://xem.github.io/minix86/manual/intel-x86-and-64-manual-vol3/o_fe12b1e2a880e0ce-122.html , https://wiki.osdev.org/User:Dbstream/Paging_on_x86 |
| IRQL masking, DISPATCH_LEVEL = 2, 0xA and 0xD1 | https://learn.microsoft.com/windows-hardware/drivers/debugger/bug-check-0xa--irql-not-less-or-equal , https://learn.microsoft.com/en-us/shows/inside/0xd1 |
| FTL, garbage collection, write amplification, TRIM | https://ar5iv.labs.arxiv.org/html/1208.1794 , https://www.cs.williams.edu/~jannen/teaching/s21/cs333/meetings/SSDs.html |
| NVMe queues and doorbells | https://wiki.osdev.org/NVMe , https://blogs.oracle.com/linux/overview-of-nvme-architecture |
| MFT record, flags, resident $DATA, data runs | https://people.cs.umass.edu/~brian/2023-fall-cs365/lecture-notes/more-on-ntfs |
| Hive files | https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives |
| Service Start values | https://learn.microsoft.com/windows-hardware/drivers/install/hklm-system-currentcontrolset-services-registry-tree |

Not checked against a source (general knowledge): 13 and 15 in the IRQL table, the ISR/DPC division of work, IOMMU and Kernel DMA Protection, the order of the controller's steps in NVMe, AHCI's 32-command queue, the flags being at offset 16h, the redo/undo details of $LogFile, .LOG1/.LOG2, the Start values of the example services. The address-splitting, data run, FTL, IRQL and recovery logic is tested in `js/cekirdek/aygit.js`.

## Chapters 14-19

For these chapters too, mostly search summaries were read rather than the full pages.

| Topic | Source |
|---|---|
| Command lists, fences | https://learn.microsoft.com/en-us/windows/win32/direct3d12/executing-and-synchronizing-command-lists |
| Graphics pipeline, top-left rule | https://learn.microsoft.com/en-us/windows/desktop/direct3d11/overviews-direct3d-11-graphics-pipeline , https://learn.microsoft.com/en-ie/Windows/Win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules |
| TDR 2 seconds, 0x116 | https://learn.microsoft.com/en-us/windows-hardware/drivers/display/tdr-registry-keys , https://learn.microsoft.com/en-us/WINDOWS-HARDWARE/DRIVERS/debugger/bug-check-0x116---video-tdr-failure |
| TCP, three-way handshake | https://www.rfc-editor.org/rfc/rfc9293 , https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/three-way-handshake-via-tcpip |
| Internet checksum, Ethernet II | https://www.rfc-editor.org/info/rfc1071 , https://www.wikipedia.org/wiki/Ethernet_II |
| TLS 1.3 | https://datatracker.ietf.org/doc/html/rfc9846.html |
| Wi-Fi channels | https://wics-wiki.eecs.umich.edu/index.php/IEEE_802.11:_Channels |
| Modulation, Gray code | https://www.southampton.ac.uk/~sqc/ELEC6214/AWCNS-L7.pdf |
| Free-space path loss | https://applied-ee.github.io/ee-notebook/docs/radio-rf/propagation/free-space-path-loss |
| Rolling code, RollBack | https://wikipedia.com/wiki/Rolling_code , https://arxiv.org/pdf/2210.11923 |
| Distance measurement with UWB and its limits | https://ar5iv.labs.arxiv.org/html/2305.09433 , https://arxiv.org/pdf/2010.10387 |
| PMF, WPA3-SAE | https://docs.espressif.com/projects/esp-idf/en/v5.1/esp32/api-guides/wifi-security.html , https://lirias.kuleuven.be/retrieve/667987 |
| Signs of packing | https://www.s3.eurecom.fr/docs/ndss20_mantovani.pdf |
| Process injection and its detection | https://attack.mitre.org/techniques/T1055/ , https://attack.mitre.org/detectionstrategies/DET0508 |
| Private and executable regions (malfind), limitations | https://volatility3.readthedocs.io/en/latest/_modules/volatility3/plugins/windows/malware/malfind.html , https://i.blackhat.com/eu-19/Thursday/eu-19-Block-Detecting-Un-Intentionally-Hidden-Injected-Code-By-Examining-Page-Table-Entries.pdf |
| Processes unlinked from the list, cross-view | https://arxiv.org/pdf/1506.04129 , https://arxiv.org/pdf/2304.00473 |
| Run keys | https://mitre.ptsecurity.com/en-US/T1547.001 |
| Ransomware: shadow copies, backup, response | https://attack.mitre.org/techniques/T1490/ , https://www.cisa.gov/stopransomware/ransomware-guide , https://cisa.gov/ransomware-response-checklist |
| Beacon regularity, jitter, false positives | https://www.elastic.co/security-labs/blog/identifying-beaconing-malware-using-elastic |
| HVCI, LSASS protection | https://learn.microsoft.com/windows-hardware/drivers/bringup/device-guard-and-credential-guard , https://techcommunity.microsoft.com/t5/windows-it-pro-blog/comprehensive-protection-for-your-credentials-with-credential/ba-p/765314 |

Not checked against a source (general knowledge):
- 14: PCIe 4.0 x16 and GDDR6 speeds (calculated), divergence, reversed-Z, early-Z.
- 15: MAC and TTL changing at every hop, SNI and ECH, tracert, 169.254, three duplicate ACKs.
- 16: quarter-wave antenna, dBm, Shannon, rate adaptation, CSMA/CA, microwave ovens.
- 17: supervision in alarm systems, noise floor thresholds. The devices and measurements are fictional.
- 18: the cases and measurements are fictional and build on knowledge from earlier chapters.
- 19: the parents of svchost and explorer, inline hooks and EDR hooks, PatchGuard, the approximate entropy of x64 code, ransomware detection via file entropy, acquiring RAM before disk, and the exact order of the response steps.

The logic is tested in `js/cekirdek/sinyal.js`.
