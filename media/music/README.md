# Folder Musik

Taruh file lagu (`.mp3`) di sini.

## Cara tambah lagu (2 langkah)

1. **Copy file** ke folder ini. Nama file: huruf kecil, tanpa spasi, pakai tanda `-`.
   Contoh: `canon-luxury.mp3`
2. **Daftarkan** di `config/music.js`, tambah satu baris:
   ```js
   'canon-luxury': { id: 'canon-luxury', name: 'Canon Luxury', file: '/media/music/canon-luxury.mp3' },
   ```
   Tambahkan `free: true` kalau lagu ini boleh dipakai paket Free.

Lalu cek: `npm run check-media`

## Aturan file

- Format **MP3**, bitrate 128 kbps sudah cukup untuk musik latar.
- Ukuran ideal **di bawah 4 MB** per lagu (undangan dibuka lewat HP dan data seluler).
- Durasi 2-4 menit, nanti diputar berulang.
- **Hanya pakai lagu bebas hak cipta atau yang kamu punya lisensinya.** Lagu populer
  yang diunggah ke undangan komersial bisa kena klaim hak cipta.

## Catatan Cloudflare

Saat di-deploy, folder `media/` ikut ke Cloudflare Pages (batas satu file 25 MB, jadi aman).
Kalau nanti katalog musik membesar, pindahkan ke R2 dan ubah `file` jadi URL R2.
