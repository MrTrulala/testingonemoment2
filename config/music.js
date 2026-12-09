// =====================================================================
// KATALOG MUSIK: EDIT DI SINI untuk menambah / mengganti lagu.
//
// Cara tambah lagu:
//   1. Taruh file .mp3 di folder  media/music/
//   2. Tambah satu baris di bawah (id unik, huruf kecil, pakai tanda -)
//   3. Jalankan  npm run check-media  untuk memastikan file-nya ketemu
//
// free: true  -> boleh dipakai paket Free. Selain itu hanya paket berbayar.
// Hanya pakai lagu yang bebas hak cipta atau yang kamu punya lisensinya.
// =====================================================================

export const MUSIC = {
  'emerald-waltz': { id: 'emerald-waltz', name: 'Emerald Waltz (Piano)', file: '/media/music/emerald-waltz.mp3', free: true },
  'canon-luxury':  { id: 'canon-luxury',  name: 'Canon Luxury',          file: '/media/music/canon-luxury.mp3' },
  'gamelan-soft':  { id: 'gamelan-soft',  name: 'Javanese Gamelan Soft', file: '/media/music/gamelan-soft.mp3' },
};
