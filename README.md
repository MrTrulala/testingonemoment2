# OneStoryMoment

Platform undangan digital self-service: klien masukkan **token**, isi **slot** (nama, tanggal, foto, bank, dst.),
fitur yang aktif mengikuti **paket**, lalu undangan tayang. Domain: onestorymoment.my.id

## Jalankan di VS Code (butuh Node 18+)

```
npm test          # 26 tes aturan paket, keamanan input, tamu & WA
npm run dev       # build + server lokal -> http://localhost:8788
```

Halaman:

| Alamat | Isi |
|---|---|
| `/` | Landing, katalog tema, daftar paket (dirender dari `config/packages.js`) |
| `/studio` | Login token, form slot, pratinjau langsung, tayangkan, Tamu & WA |
| `/u/arjuna-kirana?to=Nama` | Undangan demo. Undangan klien: `/u/<slug>?to=<Nama Tamu>` |

**Token demo** (khusus uji coba): `DEMO-FREE`, `DEMO-SILVER`, `DEMO-GOLD`, `DEMO-PLATINUM`, `DEMO-DIAMOND`, `DEMO-UNLIMITED`.
Di Studio klik **Isi dengan data contoh**, lalu coba ganti-ganti token untuk melihat fitur yang terkunci per paket.

## Struktur

```
onestorymoment/
├── config/
│   ├── packages.js      <- EDIT: harga, masa aktif, batas, fitur per paket
│   └── music.js         <- EDIT: katalog musik (file di media/music/)
├── src/                 <- core: skema slot, tema, sanitasi, resolver, parser tamu (dipakai web + Worker)
├── public/              <- web statis (yang di-deploy ke Cloudflare Pages)
│   ├── index.html  studio.html  invitation.html
│   ├── css/  site.css (landing+studio)  invitation.css (undangan)
│   ├── js/   landing.js  studio.js  invitation.js  api.js  config.js
│   │   └── templates/  shared.js  emerald-serene.js   <- 1 file per tema
│   ├── _redirects  _headers
│   └── core/ media/ data/   <- HASIL BUILD, jangan diedit (npm run build)
├── media/music/         <- taruh .mp3 di sini (lihat README di dalamnya)
├── media/demo/          <- foto contoh
├── data/sample-wedding.json
├── scripts/  build.js  serve.js  check-media.js  make-demo-media.js
└── test/run.js
```

Alur data: `Studio (isi slot) -> resolveInvitation(data, paket) -> data bersih + fitur terbuka -> template membaca`.
Template tidak menyimpan data klien dan tidak punya aturan paket sendiri.

## Mengubah hal-hal umum

- **Harga / masa aktif / fitur paket**: `config/packages.js`, landing & Studio ikut berubah.
- **Nomor WA CS**: `public/js/config.js` (`csWa`, sekarang placeholder).
- **Tambah lagu**: taruh mp3 di `media/music/`, tambah satu baris di `config/music.js`, `npm run check-media`.
- **Tambah tema baru**: daftarkan di `src/themes.js` (`status: 'ready'`), buat `public/js/templates/<id>.js`
  (export `id` dan `render(r, ctx)`), lalu daftarkan di `TEMPLATES` pada `public/js/invitation.js`.
  Semua teks data WAJIB lewat `escapeHTML` (`e()` di `shared.js`).

## Deploy ke Cloudflare Pages

1. Push folder ini ke GitHub.
2. Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git.
3. Build command: `npm run build`   |   Build output directory: `public`
4. Setelah deploy, tambahkan custom domain `onestorymoment.my.id`.

`public/_redirects` sudah mengarahkan `/u/*` ke `invitation.html`.

## Status: apa yang sudah jalan, apa yang belum

**Sudah jalan (Fase 1):** landing, katalog 13 tema (1 siap: Emerald Serene), Studio dengan form per slot, hak akses
per paket + pesan upgrade, upload foto (diperkecil di browser), pratinjau langsung, tayangkan + masa aktif,
tamu (tempel / impor CSV/TXT, nomor 62, link `?to=`), WA via `wa.me` per tamu, undangan dengan cover, countdown nyata,
musik, galeri + lightbox, salin rekening, RSVP & ucapan, anti-XSS.

**Mode lokal (penting):** data tersimpan di localStorage browser. Link undangan klien hanya terbuka di browser yang sama;
yang bisa dibuka siapa saja baru undangan demo. Token `DEMO-*` BUKAN keamanan sungguhan.
`public/js/api.js` sengaja dibuat async dan berbentuk endpoint, jadi Fase 2 cukup mengganti isinya ke Worker.

**Belum ada:**
- Fase 2: Worker + D1/KV (token asli, simpan di server, link bisa dibuka siapa saja, Cron hapus otomatis, foto ke R2,
  pratinjau link WhatsApp). Foto data-URL ditolak di server (`resolveInvitation` tanpa `allowDataImages`).
- Tema Sogan Heritage, Midnight Serenade, dan 9 tema lain (terdaftar, template belum dibuat).
- Impor `.xlsx` langsung (sekarang CSV/TXT), voice comment, QR check-in + guest on screen, Wedding Planner, Jepret.
- File musik asli, Tailwind build (saat ini CSS biasa agar tanpa dependensi).

**Keputusan bisnis yang masih terbuka:** masa aktif ikut paket (sekarang) atau semua 10 hari (`activeDays`).
