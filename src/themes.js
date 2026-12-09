// =====================================================================
// REGISTRY TEMA
// Tiap tema = 1 layout berbeda + daftar slot foto yang dipakainya.
// Tema TIDAK menyimpan data klien, hanya bilang "aku butuh foto cover,
// foto pria, foto wanita, dan minimal N foto galeri".
//
// status:
//   'ready'   -> template HTML-nya sudah dibuat (Fase 1: 3 tema)
//   'planned' -> baru terdaftar di katalog
// =====================================================================

export const THEMES = {
  'emerald-serene': {
    id: 'emerald-serene', name: 'Emerald Serene Bloom', category: 'Pernikahan', tag: 'Popular',
    layout: 'arch-scroll', status: 'ready',
    palette: { primary: '#0E3B36', accent: '#C8A253', soft: '#E8D196', bg: '#FAF7F2' },
    slots: { photoCover: true, photoGroom: true, photoBride: true, galleryMin: 0 },
  },
  'sogan-heritage': {
    id: 'sogan-heritage', name: 'Simple Sogan Heritage', category: 'Pernikahan', tag: 'Adat',
    layout: 'batik-book', status: 'planned',
    palette: { primary: '#3B2618', accent: '#D4AF37', soft: '#E8D196', bg: '#F5EDE0' },
    slots: { photoCover: true, photoGroom: true, photoBride: true, galleryMin: 0 },
  },
  'midnight-serenade': {
    id: 'midnight-serenade', name: 'Midnight Serenade', category: 'Pernikahan', tag: 'Modern',
    layout: 'fullscreen-snap', status: 'planned',
    palette: { primary: '#0B192C', accent: '#E8D196', soft: '#E8D196', bg: '#07121F' },
    slots: { photoCover: true, photoGroom: false, photoBride: false, galleryMin: 3 },
  },

  // --- Terdaftar di katalog, template menyusul ---
  'secret-garden':   { id: 'secret-garden',   name: 'Secret Botanical Garden', category: 'Pernikahan', tag: 'New',      layout: 'botanical',  status: 'planned', palette: { primary: '#1B4332', accent: '#C8A253', soft: '#E8D196', bg: '#FAF7F2' }, slots: { photoCover: true, photoGroom: true, photoBride: true, galleryMin: 0 } },
  'royal-javanese':  { id: 'royal-javanese',  name: 'Jawa - Royal Javanese',   category: 'Pernikahan', tag: 'Adat',     layout: 'keraton',    status: 'planned', palette: { primary: '#2A1D12', accent: '#C8A253', soft: '#E8D196', bg: '#F5EDE0' }, slots: { photoCover: true, photoGroom: true, photoBride: true, galleryMin: 0 } },
  'the-reverie':     { id: 'the-reverie',     name: 'The Reverie',             category: 'Pernikahan', tag: 'Artistic', layout: 'editorial',  status: 'planned', palette: { primary: '#16534C', accent: '#E8D196', soft: '#E8D196', bg: '#FAF7F2' }, slots: { photoCover: true, photoGroom: true, photoBride: true, galleryMin: 0 } },
  'lunar-voyage':    { id: 'lunar-voyage',    name: 'Lunar Voyage',            category: 'Pernikahan', tag: 'Modern',   layout: 'celestial',  status: 'planned', palette: { primary: '#14213D', accent: '#E8D196', soft: '#E8D196', bg: '#0B1426' }, slots: { photoCover: true, photoGroom: false, photoBride: false, galleryMin: 3 } },
  'vintage-minang':  { id: 'vintage-minang',  name: 'Minang - Vintage Charm',  category: 'Pernikahan', tag: 'Legacy',   layout: 'songket',    status: 'planned', palette: { primary: '#2E3A24', accent: '#C8A253', soft: '#E8D196', bg: '#F5EDE0' }, slots: { photoCover: true, photoGroom: true, photoBride: true, galleryMin: 0 } },
  'planner-suite':   { id: 'planner-suite',   name: 'Royal Wedding Planner Suite', category: 'Planner', tag: 'Popular', layout: 'planner', status: 'planned', palette: { primary: '#0E3B36', accent: '#E8D196', soft: '#E8D196', bg: '#FAF7F2' }, slots: { photoCover: false, photoGroom: false, photoBride: false, galleryMin: 0 } },
  'khitan-sultan':   { id: 'khitan-sultan',   name: 'Khitanan Emerald Sultan', category: 'Khitanan',   tag: 'New',      layout: 'sultan',     status: 'planned', palette: { primary: '#0E3B36', accent: '#E8D196', soft: '#E8D196', bg: '#FAF7F2' }, slots: { photoCover: true, photoGroom: false, photoBride: false, galleryMin: 0 } },
  'birthday-gala':   { id: 'birthday-gala',   name: 'Champagne Gala Birthday', category: 'Birthday',   tag: 'Modern',   layout: 'gala',       status: 'planned', palette: { primary: '#16201F', accent: '#E8D196', soft: '#E8D196', bg: '#FAF7F2' }, slots: { photoCover: true, photoGroom: false, photoBride: false, galleryMin: 0 } },
  'bukber-ramadhan': { id: 'bukber-ramadhan', name: 'Lentera Bukber Ramadhan', category: 'Bukber',     tag: 'Popular',  layout: 'lantern',    status: 'planned', palette: { primary: '#0E3B36', accent: '#C8A253', soft: '#E8D196', bg: '#FAF7F2' }, slots: { photoCover: true, photoGroom: false, photoBride: false, galleryMin: 0 } },
  'natal-evergreen': { id: 'natal-evergreen', name: 'Evergreen Christmas Joy', category: 'Natal',      tag: 'Artistic', layout: 'evergreen',  status: 'planned', palette: { primary: '#0B3B2E', accent: '#E8D196', soft: '#E8D196', bg: '#FAF7F2' }, slots: { photoCover: true, photoGroom: false, photoBride: false, galleryMin: 0 } },
};

export const DEFAULT_THEME = 'emerald-serene';

export function getTheme(id) {
  return THEMES[id] || THEMES[DEFAULT_THEME];
}

export function listThemes({ category, readyOnly = false } = {}) {
  return Object.values(THEMES).filter(
    (t) => (!category || t.category === category) && (!readyOnly || t.status === 'ready')
  );
}

// Katalog musik sekarang ada di config/music.js (edit di sana).
export { MUSIC } from '../config/music.js';
