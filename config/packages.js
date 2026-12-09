// =====================================================================
// PAKET & HAK AKSES FITUR
// Ubah angka di sini saja. Seluruh sistem (editor, undangan, Worker)
// membaca dari file ini, jadi tidak ada aturan paket yang tersebar.
//
// activeDays: masa aktif sejak undangan tayang. null = selamanya.
// maxGallery: null = unlimited.
// CATATAN: angka activeDays mengikuti harga di landing page.
//          Aturan "auto-delete 10 hari" masih menunggu keputusan bisnis.
//          Kalau mau semua 10 hari, ganti activeDays jadi 10 di semua paket.
// =====================================================================

export const DEFAULT_FONT = 'Cormorant Garamond';
export const DEFAULT_MUSIC = 'emerald-waltz';

const baseFeatures = {
  countdown: true,
  maps: true,
  quotes: true,
  rsvp: true,
  voiceComment: true,
  guestOnScreen: true,
  streaming: false,
  waPreview: false,
  customFont: false,
  amplop: false,
  loveStory: false,
  dresscode: false,
  planner: false,
};

export const PACKAGES = {
  free: {
    id: 'free', name: 'Free Package', priceIDR: 0,
    activeDays: 2, maxBlast: 10, maxGallery: 3, maxEvents: 1,
    allThemes: true, allMusic: false,
    features: { ...baseFeatures },
  },
  silver: {
    id: 'silver', name: 'Silver Package', priceIDR: 49000,
    activeDays: 10, maxBlast: 50, maxGallery: 3, maxEvents: 2,
    allThemes: true, allMusic: true,
    features: { ...baseFeatures, streaming: true, waPreview: true },
  },
  gold: {
    id: 'gold', name: 'Gold Package', priceIDR: 79000,
    activeDays: 30, maxBlast: 100, maxGallery: 6, maxEvents: 2,
    allThemes: true, allMusic: true,
    features: { ...baseFeatures, streaming: true, waPreview: true, customFont: true, amplop: true },
  },
  platinum: {
    id: 'platinum', name: 'Platinum Package', priceIDR: 119000,
    activeDays: 90, maxBlast: 200, maxGallery: 9, maxEvents: 3,
    allThemes: true, allMusic: true,
    features: { ...baseFeatures, streaming: true, waPreview: true, customFont: true, amplop: true, loveStory: true, dresscode: true },
  },
  diamond: {
    id: 'diamond', name: 'Diamond Package', priceIDR: 159000,
    activeDays: 150, maxBlast: 350, maxGallery: 18, maxEvents: 5,
    allThemes: true, allMusic: true,
    features: { ...baseFeatures, streaming: true, waPreview: true, customFont: true, amplop: true, loveStory: true, dresscode: true, planner: true },
  },
  unlimited: {
    id: 'unlimited', name: 'Unlimited Package', priceIDR: 249000,
    activeDays: null, maxBlast: 800, maxGallery: null, maxEvents: 10,
    allThemes: true, allMusic: true,
    features: { ...baseFeatures, streaming: true, waPreview: true, customFont: true, amplop: true, loveStory: true, dresscode: true, planner: true },
  },
};

// Add-on terpisah (dibeli di luar paket website)
export const ADDONS = {
  jepret_standard: { id: 'jepret_standard', name: 'Jepret Standar', priceIDR: 99000, maxGuests: 100, shotsPerGuest: 20 },
  jepret_pro: { id: 'jepret_pro', name: 'Jepret Pro', priceIDR: 179000, maxGuests: null, shotsPerGuest: 20 },
};

// Dipakai editor untuk pesan "upgrade untuk membuka fitur ini"
export const FEATURE_LABELS = {
  streaming: 'Link Live Streaming',
  waPreview: 'Custom Preview WhatsApp',
  customFont: 'Custom Font Tema',
  amplop: 'Amplop Digital',
  loveStory: 'Love Story',
  dresscode: 'Dresscode',
  planner: 'Akses Wedding Planner',
};
