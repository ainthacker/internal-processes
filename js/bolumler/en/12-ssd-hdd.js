(function () {
  var SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';
  var IST = [90, 10, 80, 20], BAS = 50;

  function hddSahne(g) {
    var S = { q: tablo(g, 'PENDING READS', 4, 5.6, -3.7, 6, { y: .52 }), d: tablo(g, 'HEAD', 4, 6, 3.5, 6, { y: .52 }), sira: [] };
    S.ciz = function () { var bas = S.sira.length ? S.sira[S.sira.length - 1] : BAS;
      IST.forEach(function (t, i) { var k = S.sira.indexOf(t); S.q[i].yaz([['track ' + t, .04, k < 0 ? '#fff' : '#55606c'], [k < 0 ? 'distance ' + Math.abs(t - bas) : 'read #' + (k + 1), .4, k < 0 ? BUZ : '#55606c']]).isik(k < 0 ? 0 : MAVI, .12); });
      S.d[0].yaz([['Head position', .04, SOLUK], ['track ' + bas, .55, AMBER]]); S.d[1].yaz([['Reads done', .04, SOLUK], [S.sira.length + ' / 4', .55]]); S.d[2].yaz([['Total travel', .04, SOLUK], [Aygit.yol(BAS, S.sira) + ' tracks', .55, AMBER]]); S.d[3].yaz([['In arrival order', .04, SOLUK], [Aygit.yol(BAS, IST) + ' tracks', .55]]); }; S.ciz(); return S;
  }

  function flashSahne(g) {
    var S = { f: new Aygit.Ftl(3, 4), b: [], m: tablo(g, 'FTL: LBA → physical page', 5, 5.4, -3.6, 2.7, { y: .44 }), s: tablo(g, 'COUNTERS', 3, 5.4, 3.6, 2.7, { y: .44 }) };
    for (var i = 0; i < 3; i++) S.b.push(tablo(g, 'BLOCK ' + i, 4, 4, -4.4 + i * 4.4, 6, { y: .5 }));
    S.ciz = function () {
      S.b.forEach(function (t, i) { t.forEach(function (r, j) { var x = S.f.s[i][j]; r.yaz([['p' + j, .05, SOLUK], [x ? 'LBA ' + x.lba : 'empty', .24, x ? (x.eski ? '#7d8894' : '#fff') : '#55606c'], [x && x.eski ? 'stale' : '', .7, KOTU]]).isik(x ? (x.eski ? KIRMIZI : YESIL) : 0, .16); }); });
      ['A', 'B', 'C', 'D', 'E'].forEach(function (l, i) { var y = S.f.harita[l]; S.m[i].yaz([['LBA ' + l, .05, AMBER], [y ? 'block ' + y[0] + ', page ' + y[1] : '-', .36]]); });
      S.s[0].yaz([['Windows wrote', .04, SOLUK], [S.f.host + ' pages', .64]]); S.s[1].yaz([['Written to flash', .04, SOLUK], [S.f.nand + ' pages', .64]]); S.s[2].yaz([['Write amplification', .04, SOLUK], [S.f.host ? (S.f.nand / S.f.host).toFixed(3).replace('.', '.') : '-', .64, AMBER]]);
    }; S.ciz(); return S;
  }

  Oyun.ekle({ ad: 'SSD and HDD', ozet: 'Move a disk head along the shortest path, then manage pages and blocks as an SSD controller.',
    ogren: ['Why random reads are slow on an HDD', 'That flash is written page by page and erased block by block', 'The FTL, garbage collection and write amplification', 'What TRIM is for and how it affects deleted files', 'How NVMe queues carry a read'],
    kartlar: [['What is the average rotational latency of a 7200 rpm disk?', 'One revolution takes 60 / 7200 = 8.33 ms. On average you wait half a revolution: about 4.17 ms. The time the head takes to reach the track (seek) is added on top.'], ['Why can\'t an SSD overwrite a page directly?', 'A flash page must be erased before it is written. But erasing applies to a whole block, not to a single page.'], ['What does the FTL do?', 'It maps the block number Windows sees (LBA) to the real page in flash. On an overwrite, the data goes to a new page and the mapping is updated.'], ['What is write amplification?', 'The ratio of the data actually written to flash to the data the computer wrote. The pages moved by garbage collection increase it.'], ['What is TRIM?', 'The operating system telling the SSD "the data in these LBAs is no longer needed". That way the SSD doesn\'t move those pages for nothing.'], ['What is an NVMe doorbell?', 'The MMIO register a driver writes to say "I put new commands in the queue" or "I have read the completed ones".']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S, i;
      S = await lab.ac(hddSahne, 14, 5.6, 4.2);
      await b.soyle('First, the <b>HDD</b>. Data sits in circular <b>tracks</b> on spinning platters. To read, the head moves to the right track (<b>seek</b>), then waits for the wanted sector to rotate under it (<b>rotational latency</b>).');
      await lab.sor('The disk spins at 7200 revolutions per minute. On average you wait half a revolution. How many ms?', [['About 4.17 ms', true], ['About 8.33 ms', false, 'That is a full revolution: 60,000 / 7200. The average wait is half a revolution.'], ['About 0.1 ms', false, '60,000 ms / 7200 revolutions = 8.33 ms per revolution. Take half of it.']], 'Rotational latency');
      await lab.sor('In that same time, about how many clocks go by on a 4 GHz CPU?', [['17 million', true], ['17 thousand', false, '4 GHz means 4 million clocks per millisecond.'], ['4', false, '4 GHz = 4 billion clocks per second.']], '4.17 ms');
      await b.soyle('That is why a thread waiting for the disk is put in Waiting and the CPU is given other work. Four read requests are queued and the head is at track 50. You choose <b>the order</b> they are read in. Make the total travel as short as possible.', { gercek: 'the track numbers are examples. When real disks order requests, they also take the rotation angle into account (NCQ).' });
      for (;;) {
        S.sira = []; S.ciz(); b.gorev('Pick the requests in order.', 'Goal: 120 tracks in total at most.');
        Oyun.ipucu = function () { return 't' + [80, 90, 20, 10].filter(function (t) { return S.sira.indexOf(t) < 0; })[0]; };
        await b.koru(new Promise(function (ok) { IST.forEach(function (t, k) { M.sec('t' + t, S.q[k], 'track ' + t, function () { if (S.sira.indexOf(t) >= 0) return; S.sira.push(t); M.ses.tik(); S.ciz(); if (S.sira.length === 4) { M.secme(); setTimeout(ok, 700); } }); }); })); Oyun.ipucu = null; b.gorev('');
        var yol = Aygit.yol(BAS, S.sira); if (yol <= 120) break;
        await b.soyle('A total of ' + yol + ' tracks. The head went back and forth. Finish the requests in one direction, then turn around.', { tur: 'kotu' });
      }
      await b.soyle('120 tracks instead of 250. But even the best order still moves the head. An HDD is good at <b>sequential</b> reads and slow at <b>random</b> reads: roughly a hundred random reads per second.', { tur: 'iyi' });

      S = await lab.ac(flashSahne, 14.4, 6.6, 3.6);
      await b.soyle('An <b>SSD</b> has no moving parts. Data is held as electric charge in NAND flash cells. In return there is an odd rule: <b>it is written page by page and erased block by block</b>. You can\'t write to a page that hasn\'t been erased.', { gercek: 'a block has 4 pages here. In reality a page is usually 4-16 KB, and a block is hundreds or thousands of pages.' });
      'ABCD'.split('').forEach(function (x) { S.f.yaz(x); }); S.f.acik = 1; S.ciz(); M.ses.tak();
      await b.soyle('Windows wrote blocks A, B, C and D. Windows reaches them by <b>LBA</b> number. Only the <b>FTL</b> (Flash Translation Layer) inside the SSD knows the physical location. You are the controller now.');
      var o = { eski: S.b[0][0], yeni: S.b[1][0], ileri: S.b[1][2] }, ad = { eski: 'Block 0, page 0', yeni: 'Block 1, page 0', ileri: 'Block 1, page 2' };
      await b.tikla('Windows is overwriting LBA A with new data. Which page do you put it in?', o, 'yeni', { eski: 'That page is full. To rewrite it you would have to erase the whole block, and B, C and D would be lost too.', ileri: 'The pages in a block are written in order, from first to last.', genel: 'Pick the first erased page that is next in order.' }, ad); b.gorev('');
      S.f.yaz('A'); S.ciz(); M.ses.tak();
      await b.soyle('The new A went to another page and the mapping changed. The old copy is now <b>stale</b> (no longer valid), but it is still there. Next, B, C and a new E are written.', { tur: 'iyi' });
      'BCE'.split('').forEach(function (x) { S.f.yaz(x); }); S.ciz();
      await lab.sor('Free space is running low. Which block takes the <b>least</b> copying to clean?', [['Block 0: only D is still valid', true], ['Block 1: it is newer', false, 'All four pages in block 1 are valid, so you would have to move all four.'], ['Block 2: it is already empty', false, 'Erasing an empty block frees no space.']], 'Garbage collection');
      var tasi = S.f.topla(0, 2); S.ciz(); M.ses.tak();
      await b.soyle('The valid data, ' + tasi + ' page (D), was moved to block 2, then block 0 was erased. This is called <b>garbage collection</b>. Look at the counters: Windows wrote ' + S.f.host + ' pages, and ' + S.f.nand + ' pages were written to flash. The ratio, or <b>write amplification</b>: 9 / 8 = 1.125.', { tur: 'iyi' });
      await lab.sor('The user deleted the file containing E. NTFS only changed its own records. How does the SSD know E is no longer needed?', [['It knows if Windows sends TRIM', true], ['It reads the file system and works it out', false, 'An SSD generally sees only LBAs, not files.'], ['The data erases itself', false, 'The charge stays in the cell until something erases it.']], 'TRIM');
      S.f.trim('E'); S.ciz(); await b.soyle('With TRIM, E\'s mapping was removed and its page became stale. The next garbage collection won\'t move it. The side effect: after TRIM, <b>recovering a deleted file is usually not possible</b>.', { tur: 'iyi', gercek: 'what a read returns after TRIM depends on the drive, and the data may not be physically erased right away.' });
      await lab.sor('Each block can only be erased a limited number of times. What if the controller keeps using the same block?', [['That block wears out early, so erases are spread across blocks', true], ['It gets faster', false, 'This creates a lifespan problem, not a speed gain.'], ['Nothing happens', false, 'Every erase wears the cell\'s insulator a little.']], 'Wear leveling');

      var Z = await lab.sirala('ONE NVMe READ', [['Driver', 'puts command in submission queue', 'First the command must be written to the queue in RAM.'], ['Driver', 'writes the SQ tail doorbell', 'The command is ready, but the controller doesn\'t know yet.'], ['Controller', 'fetches command from RAM via DMA', 'The doorbell rang. The controller first finds out what is wanted.'], ['Controller', 'reads flash, writes data to RAM', 'The command is known. Now for the data.'], ['Controller', 'writes entry to completion queue', 'The data is in place. The result must be reported.'], ['Controller', 'sends an MSI-X interrupt', 'The entry is ready, but the CPU doesn\'t know.'], ['Driver', 'reads entry, writes CQ head doorbell', 'Last, the driver handles the result and frees space in the queue.']]);
      await b.soyle('How does a command reach this SSD? <b>NVMe</b> uses two kinds of ring queue in RAM: <b>submission</b> for commands and <b>completion</b> for results. Build the path with the parts from chapter 11 (MMIO, DMA, interrupt).'); await Z.basla();
      await b.soyle('SATA/AHCI has a single queue of 32 commands. With NVMe each core can have its own queue, so cores don\'t wait for the same lock.', { tur: 'iyi', gercek: 'the standard allows up to 65,535 I/O queues. Real drives offer far fewer.' });

      await lab.sinav([
        { s: 'Why is it not recommended to <b>defrag</b> an SSD (join up file fragments) like an HDD?', o: [['The gain is small and the extra writes use up its life', true], ['SSDs have no fragmentation', false, 'At the NTFS level, files get fragmented on an SSD too.'], ['It corrupts the data', false, 'It doesn\'t, it is just mostly unnecessary.']], son: 'On an SSD, the Windows drive optimization tool mainly sends TRIM (retrim).' },
        { s: 'Writes got slower on an almost full SSD. Why?', o: [['Few empty blocks, so more pages are moved before each write', true], ['The head travels farther', false, 'An SSD has no head.'], ['It ran out of LBAs', false, 'The number of LBAs doesn\'t change.']], son: 'Leaving free space makes garbage collection easier and lowers write amplification.' },
        { s: 'You wrote zeros over a secret file, under the same file name. Is the old data definitely gone from the SSD?', o: [['No, the zeros may have gone to another page', true], ['Yes, it was overwritten', false, 'The LBA is the same, but the FTL sends the write to a new page.']], son: 'The safe way: disk encryption from the start (BitLocker) or the drive\'s own sanitize / secure erase command.' },
        { s: 'A program said "saved" without calling fsync / FlushFileBuffers, and the power went out. Where was the data?', o: [['Most likely in the file cache in RAM', true], ['Definitely in flash', false, 'WriteFile returning doesn\'t show that the data reached the disk.'], ['In a CPU register', false, 'File data is held in RAM.']], son: 'Windows groups writes together and sends them later. The mechanism that repairs half-finished work is in the next chapter.' }]);
      await b.soyle('A disk knows only numbered blocks. Where does "report.docx" start, who owns it, and what happens if the power goes out? Up next: <b>NTFS and the Registry</b>.', { dugme: 'Finish the chapter' });
    } });
})();
