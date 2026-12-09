// =====================================================================
// SKEMA SLOT UNDANGAN
// Satu-satunya tempat yang mendefinisikan "data apa saja yang diisi klien".
// Template (tema) hanya membaca slot ini, tidak pernah punya data sendiri.
//
// gate: nama fitur di PACKAGES[x].features. Kalau paket tidak punya
//       fitur itu, slot dikosongkan oleh resolver dan editor menampilkan
//       pesan upgrade.
// =====================================================================

import { MUSIC } from '../config/music.js';

export const FIELDS = {
  // --- Pasangan ---
  groomName:      { type: 'text', max: 60,  required: true,  label: 'Nama Mempelai Pria' },
  groomParents:   { type: 'text', max: 120, required: false, label: 'Orang Tua Pria' },
  brideName:      { type: 'text', max: 60,  required: true,  label: 'Nama Mempelai Wanita' },
  brideParents:   { type: 'text', max: 120, required: false, label: 'Orang Tua Wanita' },
  nickGroom:      { type: 'text', max: 20,  required: false, label: 'Nama Panggilan Pria' },
  nickBride:      { type: 'text', max: 20,  required: false, label: 'Nama Panggilan Wanita' },

  // --- Teks ---
  quote:          { type: 'multiline', max: 400, required: false, gate: 'quotes', label: 'Quotes' },
  opening:        { type: 'multiline', max: 400, required: false, label: 'Kata Pembuka' },

  // --- Foto (slot bernomor) ---
  photoCover:     { type: 'photo', required: false, label: 'Foto Cover' },
  photoGroom:     { type: 'photo', required: false, label: 'Foto Mempelai Pria' },
  photoBride:     { type: 'photo', required: false, label: 'Foto Mempelai Wanita' },
  gallery:        { type: 'photoList', required: false, label: 'Galeri Foto' }, // batas = paket.maxGallery

  // --- Acara (batas = paket.maxEvents) ---
  events:         { type: 'eventList', required: true, label: 'Rangkaian Acara' },

  // --- Fitur berbayar ---
  streaming:      { type: 'streaming', gate: 'streaming', label: 'Live Streaming' },
  bankAccounts:   { type: 'bankList', gate: 'amplop', label: 'Amplop Digital' },
  loveStory:      { type: 'storyList', gate: 'loveStory', label: 'Love Story' },
  dresscode:      { type: 'dresscode', gate: 'dresscode', label: 'Dresscode' },

  // --- Tampilan ---
  themeId:        { type: 'themeId', required: true, label: 'Tema' },
  font:           { type: 'font', gate: 'customFont', label: 'Custom Font' },
  musicId:        { type: 'musicId', label: 'Musik Latar' },

  // --- Share WhatsApp ---
  waPreview:      { type: 'waPreview', gate: 'waPreview', label: 'Custom Preview WhatsApp' },
  waTemplate:     { type: 'multiline', max: 600, required: false, label: 'Template Pesan WA' },
};

export const FONT_OPTIONS = ['Cormorant Garamond', 'Playfair Display', 'Plus Jakarta Sans'];

// Musik gratis (paket Free hanya boleh ini). Sisanya butuh allMusic.
// Diturunkan otomatis dari config/music.js (lagu dengan free: true).
export const FREE_MUSIC = Object.values(MUSIC).filter((m) => m.free).map((m) => m.id);

export const BANK_NAMES = ['BCA', 'BNI', 'BRI', 'Mandiri', 'BSI', 'CIMB Niaga', 'Permata', 'Jago', 'SeaBank', 'DANA', 'OVO', 'GoPay', 'ShopeePay', 'LinkAja'];

export const STREAM_HOSTS = {
  youtube: ['youtube.com', 'youtu.be'],
  instagram: ['instagram.com'],
  tiktok: ['tiktok.com'],
};

// Bentuk kosong undangan baru (dipakai editor sebagai nilai awal).
export function emptyInvitation() {
  return {
    themeId: 'emerald-serene',
    groomName: '', groomParents: '', brideName: '', brideParents: '',
    nickGroom: '', nickBride: '',
    quote: '', opening: '',
    photoCover: '', photoGroom: '', photoBride: '', gallery: [],
    events: [{ name: 'Akad Nikah', date: '', time: '', location: '', address: '', mapsUrl: '' }],
    streaming: { youtube: '', instagram: '', tiktok: '' },
    bankAccounts: [],
    loveStory: [],
    dresscode: { title: '', colors: [] },
    font: '', musicId: 'emerald-waltz',
    waPreview: { title: '', description: '' },
    waTemplate: "Assalamu'alaikum Yth. {nama},\n\nKami mengundang Anda ke acara pernikahan kami. Detail lengkap:\n{link}\n\nMerupakan kebahagiaan bagi kami apabila Anda berkenan hadir.",
  };
}
