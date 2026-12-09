// Jalankan: npm test   (atau: node test/run.js)
// Tanpa dependensi. Setiap tes mengunci satu aturan bisnis/keamanan.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PACKAGES, resolveInvitation, computeExpiry, isExpired, countdownTarget,
  buildGuestLink, escapeHTML, safeUrl, safePhoto, normalizePhoneID,
  guestNameFromQuery, slugify, fillTemplate, listThemes, parseGuestList,
} from '../src/index.js';

const sample = JSON.parse(readFileSync(new URL('../data/sample-wedding.json', import.meta.url)));
let pass = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ok  ' + name); }
  catch (e) { console.error('FAIL  ' + name + '\n      ' + e.message); process.exitCode = 1; }
}

console.log('\nPaket & hak akses');
t('Unlimited: semua fitur terbuka, tidak ada yang terkunci', () => {
  const r = resolveInvitation(sample, 'unlimited');
  assert.equal(r.ok, true, r.errors.join('; '));
  assert.equal(r.locked.length, 0);
  assert.equal(r.data.bankAccounts.length, 1);
  assert.equal(r.data.loveStory.length, 3);
});
t('Free: amplop, love story, dresscode, streaming, WA preview dikosongkan', () => {
  const r = resolveInvitation(sample, 'free');
  assert.deepEqual(r.data.bankAccounts, []);
  assert.deepEqual(r.data.loveStory, []);
  assert.deepEqual(r.data.dresscode, { title: '', colors: [] });
  assert.equal(r.data.streaming.youtube, '');
  assert.equal(r.data.waPreview.title, '');
  const fields = r.locked.map((l) => l.field).sort();
  assert.deepEqual(fields, ['bankAccounts', 'dresscode', 'font', 'loveStory', 'streaming', 'waPreview']);
});
t('Free: galeri dipotong 3, acara dipotong 1, musik kembali ke default', () => {
  const r = resolveInvitation(sample, 'free');
  assert.equal(r.data.gallery.length, 3);
  assert.equal(r.data.events.length, 1);
  assert.equal(r.data.musicId, 'emerald-waltz');
  assert.ok(r.warnings.length >= 3);
});
t('Gold: amplop & custom font terbuka, love story & dresscode terkunci', () => {
  const r = resolveInvitation(sample, 'gold');
  assert.equal(r.data.bankAccounts.length, 1);
  assert.equal(r.data.font, 'Cormorant Garamond');
  assert.deepEqual(r.data.loveStory, []);
  assert.equal(r.data.gallery.length, 6);
});
t('Pesan upgrade menunjuk paket termurah yang punya fitur', () => {
  const r = resolveInvitation(sample, 'free');
  const amplop = r.locked.find((l) => l.field === 'bankAccounts');
  assert.equal(amplop.upgradeFrom, 'Gold Package');
});
t('Paket tidak dikenal ditolak', () => {
  const r = resolveInvitation(sample, 'platinum-plus');
  assert.equal(r.ok, false);
});
t('Semua paket punya batas yang konsisten (naik, tidak turun)', () => {
  const order = ['free', 'silver', 'gold', 'platinum', 'diamond', 'unlimited'];
  for (let i = 1; i < order.length; i++) {
    const a = PACKAGES[order[i - 1]], b = PACKAGES[order[i]];
    assert.ok(b.maxBlast >= a.maxBlast, `maxBlast ${order[i]}`);
    assert.ok(b.maxEvents >= a.maxEvents, `maxEvents ${order[i]}`);
    assert.ok(b.priceIDR >= a.priceIDR, `harga ${order[i]}`);
  }
});

console.log('\nMasa aktif');
t('Silver aktif 10 hari sejak tayang', () => {
  assert.equal(computeExpiry('silver', '2027-01-01T00:00:00Z'), '2027-01-11T00:00:00.000Z');
});
t('Unlimited tidak pernah kedaluwarsa', () => {
  assert.equal(computeExpiry('unlimited', '2027-01-01T00:00:00Z'), null);
  assert.equal(isExpired(null), false);
});
t('isExpired membaca batas waktu dengan benar', () => {
  assert.equal(isExpired('2027-01-11T00:00:00.000Z', '2027-01-10T23:59:59Z'), false);
  assert.equal(isExpired('2027-01-11T00:00:00.000Z', '2027-01-11T00:00:00Z'), true);
});

console.log('\nKeamanan input');
t('escapeHTML menetralkan tag & atribut', () => {
  assert.equal(escapeHTML(`<img src=x onerror="alert(1)">`), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escapeHTML(`');alert(1);//`), '&#39;);alert(1);//');
});
t('safeUrl menolak javascript:, data:, dan host di luar daftar', () => {
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.equal(safeUrl('data:text/html,<script>1</script>'), '');
  assert.equal(safeUrl('https://evil.com/x', { allowedHosts: ['youtube.com'] }), '');
  assert.equal(safeUrl('https://www.youtube.com/watch?v=1', { allowedHosts: ['youtube.com'] }), 'https://www.youtube.com/watch?v=1');
  assert.equal(safeUrl('https://notyoutube.com', { allowedHosts: ['youtube.com'] }), '');
});
t('safePhoto hanya menerima /media/... atau https, tanpa ..', () => {
  assert.equal(safePhoto('/media/u/1.jpg'), '/media/u/1.jpg');
  assert.equal(safePhoto('/media/../secret'), '');
  assert.equal(safePhoto('javascript:1'), '');
});
t('Input jahat di data undangan ikut dibersihkan', () => {
  const evil = { ...sample, groomName: 'Budi\u0000<script>', bankAccounts: [{ bank: 'BCA', number: '12-34 abc 56', holder: 'x' }],
    events: [{ name: 'Akad', date: '2027-02-30', mapsUrl: 'javascript:alert(1)' }] };
  const r = resolveInvitation(evil, 'unlimited');
  assert.equal(r.data.bankAccounts[0].number, '123456');
  assert.equal(r.data.events[0].mapsUrl, '');
  assert.equal(r.data.events[0].date, '');          // 30 Feb bukan tanggal valid
  assert.equal(r.ok, false);                        // karena tanggal tidak valid
  assert.ok(!r.data.groomName.includes('\u0000'));
});

console.log('\nWhatsApp & link tamu');
t('Nomor HP dinormalkan ke 62...', () => {
  assert.equal(normalizePhoneID('0812-3456-7890'), '6281234567890');
  assert.equal(normalizePhoneID('+62 812 3456 7890'), '6281234567890');
  assert.equal(normalizePhoneID('812345'), '');
  assert.equal(normalizePhoneID('abc'), '');
});
t('Template mengganti SEMUA {nama} dan {link}', () => {
  const out = fillTemplate('Hai {nama}, {link}. Sekali lagi {nama}.', { nama: 'Siti', link: 'https://x.id' });
  assert.equal(out, 'Hai Siti, https://x.id. Sekali lagi Siti.');
});
t('Nama tamu dari ?to= didekode & dibatasi', () => {
  assert.equal(guestNameFromQuery('Budi%20Santoso%20%26%20Partner'), 'Budi Santoso & Partner');
  assert.equal(guestNameFromQuery('Budi+Santoso'), 'Budi Santoso');
  assert.equal(guestNameFromQuery(''), 'Tamu Undangan');
  assert.equal(guestNameFromQuery('x'.repeat(200)).length, 60);
});
t('Link tamu & slug', () => {
  assert.equal(slugify('Arjuna & Kirana'), 'arjuna-kirana');
  assert.equal(buildGuestLink('https://onestorymoment.my.id/', 'arjuna-kirana', 'Budi & Partner'),
    'https://onestorymoment.my.id/u/arjuna-kirana?to=Budi%20%26%20Partner');
});

console.log('\nCountdown & tema');
t('Countdown memakai acara paling awal, zona WIB', () => {
  assert.equal(countdownTarget(sample.events), '2027-02-14T09:00:00+07:00');
  assert.equal(countdownTarget([]), null);
});
t('Midnight Serenade wajib min. 3 foto galeri', () => {
  const r = resolveInvitation({ ...sample, themeId: 'midnight-serenade', gallery: ['/media/a.jpg'] }, 'unlimited');
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('minimal 3 foto galeri')));
});
t('Tema tak dikenal jatuh ke default dengan peringatan', () => {
  const r = resolveInvitation({ ...sample, themeId: 'ngawur' }, 'unlimited');
  assert.equal(r.data.themeId, 'emerald-serene');
  assert.ok(r.warnings.some((w) => w.includes('ngawur')));
});
t('Katalog: 1 tema siap (Emerald Serene), 13 total', () => {
  assert.equal(listThemes({ readyOnly: true }).length, 1);
  assert.equal(listThemes().length, 13);
});


console.log('\nFoto lokal & daftar tamu');
t('Foto data URL ditolak kecuali mode lokal; svg/script tidak pernah lolos', () => {
  const px = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  assert.equal(safePhoto(px), '');
  assert.equal(safePhoto(px, { allowDataImages: true }), px);
  assert.equal(safePhoto('data:image/svg+xml;base64,PHN2Zz4=', { allowDataImages: true }), '');
  assert.equal(safePhoto('data:text/html;base64,PHNjcmlwdD4=', { allowDataImages: true }), '');
});
t('resolveInvitation meneruskan opsi foto lokal', () => {
  const px = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  assert.equal(resolveInvitation({ ...sample, photoCover: px }, 'unlimited').data.photoCover, '');
  assert.equal(resolveInvitation({ ...sample, photoCover: px }, 'unlimited', { allowDataImages: true }).data.photoCover, px);
});
t('parseGuestList: koma, titik koma, tab, header, nomor di ujung nama, duplikat', () => {
  const g = parseGuestList('nama,hp\nBudi Santoso,0812-3456-7890\nSiti;+62 813 1111 2222\nPak Anton 081299998888\nBudi Santoso,0812-3456-7890\nTanpa Nomor\n');
  assert.equal(g.length, 4);
  assert.deepEqual(g.map((x) => x.name), ['Budi Santoso', 'Siti', 'Pak Anton', 'Tanpa Nomor']);
  assert.equal(g[0].phone, '6281234567890');
  assert.equal(g[2].phone, '6281299998888');
  assert.equal(g[3].phone, '');
});
t('parseGuestList: urutan kolom dari header & BOM', () => {
  const g = parseGuestList('\uFEFFno hp;nama\n0812 111 2222;Ayu');
  assert.equal(g[0].name, 'Ayu');
  assert.equal(g[0].phone, '62812' + '1112222');
});

console.log(`\n${pass} tes lulus${process.exitCode ? ', ADA YANG GAGAL' : ''}.\n`);
