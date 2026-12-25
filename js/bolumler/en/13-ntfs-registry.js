(function () {
  var SARI = Lab.SARI, MAVI = Lab.MAVI, YESIL = Lab.YESIL, KIRMIZI = Lab.KIRMIZI, tablo = Lab.tablo, SOLUK = '#8a97a5', AMBER = '#ffcf94', BUZ = '#9fd4ff', KOTU = '#ff9d92', IYI = '#9df0bf';
  function hx(n) { return n.toString(16).toUpperCase(); }
  var RUN = [0x21, 0x18, 0x34, 0x56, 0x11, 0x08, 0xF0, 0x00], R = Aygit.run(RUN);

  function mftSahne(g) {
    var S = { h: tablo(g, 'MFT RECORD: HEADER', 4, 13, 0, 6.1, { y: .46 }), a: tablo(g, 'ATTRIBUTES', 3, 13, 0, 3.55, { y: .46 }), acik: true };
    S.ciz = function () {
      [['00', '46 49 4C 45', 'signature: "FILE"'], ['14', '38 00', 'offset of first attribute: 38h'], ['16', S.acik ? '01 00' : '00 00', S.acik ? 'flags: in use' : 'flags: NOT in use'], ['1C', '00 04 00 00', 'allocated record size: 400h = 1024']].forEach(function (x, i) { S.h[i].yaz([[x[0], .02, SOLUK], [x[1], .1], [x[2], .4, BUZ]]).isik(i === 2 ? (S.acik ? YESIL : KIRMIZI) : 0, .16); });
      [['10', '$STANDARD_INFORMATION', 'timestamps, file flags'], ['30', '$FILE_NAME', 'report.docx, parent folder'], ['80', '$DATA', '21 18 34 56 11 08 F0 00']].forEach(function (x, i) { S.a[i].yaz([[x[0], .02, SOLUK], [x[1], .1, AMBER], [x[2], .48]]); });
    }; S.ciz(); return S;
  }

  var LOG = [[1, 'MFT record 57: in use'], [2, 'bitmap: 5634h allocated'], [1, 'directory index: +note.txt'], [1, 'commit'], [2, 'MFT record 58: in use']];
  function logSahne(g) { var S = { t: tablo(g, '$LogFile (time runs top to bottom)', 6, 11.4, 0, 6, { y: .5 }) }; LOG.forEach(function (x, i) { S.t[i].yaz([['txn ' + x[0], .03, x[0] === 1 ? AMBER : BUZ], [x[1], .22, x[1] === 'commit' ? IYI : '#fff']]); }); S.t[5].yaz([['power lost', .22, KOTU]]).isik(KIRMIZI, .2); return S; }

  var YOL = [['HKLM\\SYSTEM', 'C:\\Windows\\System32\\config\\SYSTEM'], ['HKLM\\SOFTWARE', 'C:\\Windows\\System32\\config\\SOFTWARE'], ['HKCU', 'C:\\Users\\<name>\\NTUSER.DAT'], ['HKLM\\HARDWARE', 'no file, built in RAM at boot']];
  function hiveSahne(g) { var S = { t: tablo(g, 'REGISTRY PATH → HIVE FILE', 4, 13.4, 0, 6, { y: .54 }) }; S.ciz = function (n) { YOL.forEach(function (y, i) { S.t[i].yaz([[y[0], .02, AMBER], [i < n ? y[1] : '?', .34, i < n ? '#fff' : SOLUK]]).isik(i === n ? SARI : i < n ? MAVI : 0, .18); }); }; S.ciz(0); return S; }

  var SRV = [['stornvme', 0, 'Boot', 'winload.exe, before Windows starts'], ['Dhcp', 2, 'Automatic', 'services.exe, at boot'], ['usbxhci', 3, 'Demand', 'when the device is found'], ['OldDriver', 4, 'Disabled', 'never']];
  function srvSahne(g) { var S = { t: tablo(g, 'HKLM\\SYSTEM\\CurrentControlSet\\Services', 5, 13.4, 0, 6, { y: .52 }) }; S.t[0].yaz([['Key', .02, SOLUK], ['Start (REG_DWORD)', .22, SOLUK], ['Bytes', .46, SOLUK], ['Who loads it, and when?', .64, SOLUK]]); S.ciz = function (n) { SRV.forEach(function (x, i) { S.t[i + 1].yaz([[x[0], .02, AMBER], [x[1] + (i < n ? ' = ' + x[2] : ''), .22], ['0' + x[1] + ' 00 00 00', .46, BUZ], [i < n ? x[3] : '?', .64]]).isik(i === n ? SARI : 0, .25); }); }; S.ciz(0); return S; }

  Oyun.ekle({ ad: 'NTFS and the Registry', ozet: 'Decode a file\'s MFT record from its bytes, repair a disk after a crash, and find where the registry lives.',
    ogren: ['How a file is stored in an MFT record', 'Turning data run bytes into cluster addresses', 'What really changes when a file is deleted', 'How $LogFile makes the file system consistent after a crash', 'The registry\'s hive files and the Start value of services'],
    kartlar: [['What is the MFT?', 'The main table of NTFS. Every file and folder has at least one record, and a record is usually 1024 bytes.'], ['What does the data run 21 18 34 56 mean?', '21: the length takes 1 byte, the start takes 2 bytes. The length is 18h = 24 clusters, and the start is cluster number 5634h.'], ['What is a resident file?', 'A small file whose content fits inside its MFT record. It uses no separate clusters.'], ['What happens in NTFS when a file is deleted?', 'The MFT record\'s "in use" flag is cleared and the clusters are marked free in the bitmap. The content may remain until it is overwritten or TRIM is applied.'], ['What does the NTFS journal protect?', 'The structure of the file system (metadata). It doesn\'t guarantee that the file content you last wrote reached the disk.'], ['What is a hive?', 'A part of the registry kept on disk as a single file. For example, HKCU is the user\'s NTUSER.DAT file.'], ['What are the service Start values?', '0 Boot, 1 System, 2 Automatic, 3 Demand, 4 Disabled.']],
    oyna: async function (b) {
      var lab = Lab.yonet(b), S, i;
      S = await lab.ac(mftSahne, 14.2, 6.2, 3.9);
      await b.soyle('A disk knows only numbered blocks. What makes a file exist is the record <b>NTFS</b> keeps for it. All the records live in the <b>MFT</b> (Master File Table). This is the record of report.docx.', { gercek: 'this sample record is shortened. The $DATA row shows only the data run list, the attribute headers are left out.' });
      await lab.sor('At offset 1Ch in the header you see <span class="mono">00 04 00 00</span>. How many bytes is that?', [['1024', true], ['4', false, 'Little-endian: the least significant byte comes first. 00000400h.'], ['262144', false, '00 04 00 00 → 00000400h, not 00040000h.']], 'Little-endian');
      await b.soyle('The file\'s content is in $DATA. If the content fits in the record, it sits right there: <b>resident</b>. If it doesn\'t, the record only says <b>where it is</b>: a list of <b>data runs</b>. You are going to decode it.');
      await lab.sor('The first byte is <span class="mono">21</span>. The right digit says how many bytes the length takes, the left digit how many bytes the start takes. Which one is the length?', [['18h = 24 clusters', true], ['1834h clusters', false, 'The right digit is 1: the length is only one byte.'], ['5634h clusters', false, 'That is the start field.']], '21 18 34 56');
      await lab.sor('The remaining two bytes are <span class="mono">34 56</span>. What is the starting cluster (LCN)?', [['5634h', true], ['3456h', false, 'Little-endian: read the bytes in reverse order.'], ['8Ah', false, 'They are not added, they are read side by side.']], '21 18 34 56');
      await lab.sor('Second run: <span class="mono">11 08 F0</span>. The length is 8. The start is <b>signed</b> and given <b>relative to the start of the previous run</b>. F0 = −16. LCN?', [['5624h', true], ['F0h', false, 'It is not absolute but relative to the previous one: 5634h + (−10h).'], ['5644h', false, 'The most significant bit of F0 is 1, so the number is negative.']], '11 08 F0');
      await b.soyle('The file is in two pieces: ' + R[0].uz + ' clusters at ' + hx(R[0].lcn) + 'h and ' + R[1].uz + ' clusters at ' + hx(R[1].lcn) + 'h. 32 × 4096 = 128 KB. More than one run means the file is <b>fragmented</b>. 00 ends the list.', { tur: 'iyi' });
      await lab.sor('A program reads <b>cluster 26</b> of the file (counting from 0). Which cluster is that on disk?', [['5626h', true], ['564Eh', false, 'The first run only covers 0-23. 26 is in the second run.'], ['5624h', false, 'That is the start of the second run, which is cluster 24 of the file.']], 'File offset → disk');

      await b.soyle('Now you delete the file permanently (Shift+Delete).'); S.acik = false; S.ciz(); M.ses.tak();
      await lab.sor('The flag went from 01 to 00 and the clusters were marked free in the bitmap. What about the content at 5634h?', [['It may still be there', true], ['It was zeroed', false, 'NTFS doesn\'t write 128 KB of zeros when deleting, it only changes the records.'], ['It is in the Recycle Bin', false, 'Shift+Delete skips the Recycle Bin.']], 'Deletion');
      await b.soyle('Recovery programs look for unused MFT records and read their data runs. On an SSD, <b>TRIM</b> soon closes this path. This is why you don\'t write to the disk in forensics: any write could overwrite a cluster that only looks empty.', { tur: 'iyi' });

      S = await lab.ac(logSahne, 12.8, 5.8, 4.1);
      await b.soyle('Creating a file changes several separate places: the MFT, the bitmap, the directory index. Together these changes form a <b>transaction</b> (txn in the table). If the power goes out halfway, the structure is damaged. So NTFS writes each change <b>to $LogFile first</b> (write-ahead logging). The computer is back on, and the repair is up to you.');
      var K = Aygit.kurtar(LOG);
      for (i = 1; i <= 2; i++) { LOG.forEach(function (x, j) { S.t[j].isik(x[0] === i ? SARI : 0, .28); }); await lab.sor('What do you do with transaction ' + i + '?', [['Redo: apply the changes again', K[i] === 'redo', 'This transaction has no commit record, it was left half-finished.'], ['Undo: roll the changes back', K[i] === 'undo', 'It has a commit record. The transaction counts as complete.']], 'Recovery'); }
      await b.soyle('A transaction with a commit is completed, one without is rolled back. In the end the file either fully exists or doesn\'t exist at all. But be careful: the log protects the <b>structure</b>, not the file\'s <b>content</b>. The text you just wrote may still be lost.', { tur: 'iyi' });

      S = await lab.ac(hiveSahne, 14.6, 5.2, 4.4);
      await b.soyle('The <b>registry</b> is the Windows settings database. It looks like a tree, but on disk it is a handful of files: <b>hives</b>. Find which file each path lives in.');
      var IPUC = ['System and driver settings that belong to the computer.', 'Settings of the programs installed on the computer.', 'CU = Current User. The settings should follow the user.', 'The hardware list is rebuilt at every boot.'];
      for (i = 0; i < 4; i++) { S.ciz(i); await lab.sor('Where is <span class="mono">' + YOL[i][0] + '</span>?', YOL.map(function (y, j) { return [y[1], j === i, IPUC[i]]; }), 'Hive'); S.ciz(i + 1); }
      await b.soyle('Because HKCU is a separate file, two users\' settings don\'t get mixed up. The registry keeps its own logs too (.LOG1, .LOG2): the same write-ahead idea.', { tur: 'iyi' });

      S = await lab.ac(srvSahne, 14.6, 5.6, 4.2);
      await b.soyle('In chapter 2, drivers were loaded while Windows booted. Which one loads when is written here: the <b>Start</b> value.', { gercek: 'CurrentControlSet is not a real copy but a link to a key such as ControlSet001. OldDriver in the table is a made-up example. The values of the others can also vary from system to system.' });
      for (i = 0; i < 4; i++) { S.ciz(i); await lab.sor('<b>' + SRV[i][0] + '</b>, Start = ' + SRV[i][1] + '. Who loads it, and when?', SRV.map(function (y, j) { return [y[3], j === i, ['Without this driver, Windows can\'t even read its own disk.', 'A service that must start at boot without the user asking.', '3 = Demand: when needed.', '4 = Disabled.'][i]]; }), 'Start value'); S.ciz(i + 1); }

      await lab.sinav([
        { s: 'The disk controller was changed, and Windows showed <span class="mono">INACCESSIBLE_BOOT_DEVICE</span> while booting. What is the most likely cause?', o: [['The new controller\'s driver is not set to Boot (0)', true], ['The files were deleted', false, 'The files are in place, but Windows can\'t reach them.'], ['Not enough RAM', false, 'The error\'s name says the boot device can\'t be accessed.']], son: 'The disk driver is on the disk. Reading it from the disk takes a driver: winload solves this knot by loading the Boot drivers into memory beforehand.' },
        { kod: 'setup.exe:Zone.Identifier\n[ZoneTransfer]\nZoneId=3', s: 'What is this?', o: [['A second $DATA stream of the file: a note that it came from the internet', true], ['A hidden virus', false, 'It is a mark that Windows itself adds.'], ['A separate file', false, 'The part after the colon is a named stream (ADS) in the same MFT record.']], son: 'The SmartScreen warning looks at this mark. The same feature can also be abused to hide data, so defenders list the streams too: dir /r.' },
        { s: 'C:\\ has 50 GB free, and a 100-byte file shows "Size on disk: 0 bytes". Why?', o: [['The content is inside the MFT record (resident)', true], ['The file is corrupted', false, 'The file opens. Think about where small content is kept.'], ['The file is compressed', false, 'No need at this size, it already fits in the record.']] },
        { s: 'You noticed a program starting by itself at startup. What is the first place to look in the registry?', o: [['...\\CurrentVersion\\Run under HKCU and HKLM', true], ['HKLM\\HARDWARE', false, 'That is the hardware list built at boot.'], ['Only SAM', false, 'SAM holds the local accounts.']], son: 'Services and scheduled tasks are also places to look. Sysinternals Autoruns shows them all in one list. We\'ll come back to this in the last module.' }]);
      await b.soyle('You can now follow a file from the window to the bytes, and from the bytes to the flash page. The next part is the picture: the <b>GPU</b>, with its thousands of cores.', { dugme: 'Finish the chapter' });
    } });
})();
