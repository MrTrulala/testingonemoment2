// =====================================================================
// RESOLVER: data mentah klien + paket -> data bersih + hak akses.
//
// Ini "otak" sistem paket. Dipanggil di 3 tempat dengan hasil identik:
//   1. Editor     -> tahu slot mana yang terkunci (tampilkan "Upgrade")
//   2. Worker     -> tolak/bersihkan data sebelum simpan ke D1
//   3. Undangan   -> render hanya fitur yang dibeli klien
// =====================================================================

import { PACKAGES, DEFAULT_MUSIC } from '../config/packages.js';
import { FEATURE_LABELS } from '../config/packages.js';
import { FIELDS, FONT_OPTIONS, FREE_MUSIC, STREAM_HOSTS, BANK_NAMES } from './schema.js';
import { THEMES, DEFAULT_THEME, MUSIC } from './themes.js';
import { cleanText, cleanMultiline, safeUrl, safePhoto, slugify } from './sanitize.js';

const DAY_MS = 86400000;
const MAPS_HOSTS = ['google.com', 'goo.gl', 'g.co', 'maps.app.goo.gl'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function isRealDate(s) {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function cleanEvent(e = {}) {
  const date = cleanText(e.date, 10);
  return {
    name: cleanText(e.name, 60),
    date: isRealDate(date) ? date : '',
    time: cleanText(e.time, 40),
    location: cleanText(e.location, 100),
    address: cleanText(e.address, 200),
    mapsUrl: safeUrl(e.mapsUrl, { allowedHosts: MAPS_HOSTS }),
  };
}

export function getPackage(id) {
  return PACKAGES[id] || null;
}

// Waktu kedaluwarsa. publishedAt = Date | ISO string | ms. null = selamanya.
export function computeExpiry(packageId, publishedAt) {
  const pkg = getPackage(packageId);
  if (!pkg || pkg.activeDays == null) return null;
  const start = new Date(publishedAt).getTime();
  if (Number.isNaN(start)) return null;
  return new Date(start + pkg.activeDays * DAY_MS).toISOString();
}

export function isExpired(expiresAt, now = Date.now()) {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() <= new Date(now).getTime();
}

// Target countdown: acara paling awal, jam pertama yang tertulis, zona WIB (+07:00).
// "09:00 - 11:00 WIB" -> 09:00. Kalau jam tidak terbaca, pakai 00:00.
export function countdownTarget(events = []) {
  const dated = events.filter((e) => isRealDate(e.date));
  if (!dated.length) return null;
  const list = dated.map((e) => {
    const m = /(\d{1,2})[:.](\d{2})/.exec(e.time || '');
    const hh = m ? String(Math.min(+m[1], 23)).padStart(2, '0') : '00';
    const mm = m ? String(Math.min(+m[2], 59)).padStart(2, '0') : '00';
    return `${e.date}T${hh}:${mm}:00+07:00`;
  });
  list.sort();
  return list[0];
}

export function buildGuestLink(baseUrl, slug, guestName) {
  const base = String(baseUrl).replace(/\/+$/, '');
  return `${base}/u/${slug}?to=${encodeURIComponent(guestName)}`;
}

// ---------------------------------------------------------------------
// resolveInvitation
// ---------------------------------------------------------------------
// opts.allowDataImages: izinkan foto data URL (mode lokal). Worker: jangan diisi.
export function resolveInvitation(raw = {}, packageId, opts = {}) {
  const photoOpts = { allowDataImages: !!opts.allowDataImages };
  const pkg = getPackage(packageId);
  if (!pkg) {
    return { ok: false, data: null, errors: [`Paket tidak dikenal: "${packageId}"`], warnings: [], locked: [], features: {}, limits: {} };
  }

  const errors = [];
  const warnings = [];
  const locked = [];
  const out = {};

  const gateOpen = (fieldKey) => {
    const gate = FIELDS[fieldKey]?.gate;
    if (!gate) return true;
    if (pkg.features[gate]) return true;
    locked.push({ field: fieldKey, feature: gate, label: FEATURE_LABELS[gate] || FIELDS[fieldKey].label, upgradeFrom: lowestPackageWith(gate) });
    return false;
  };

  // --- Tema ---
  let themeId = String(raw.themeId || '');
  if (!THEMES[themeId]) {
    if (themeId) warnings.push(`Tema "${themeId}" tidak ditemukan, dipakai tema default.`);
    themeId = DEFAULT_THEME;
  }
  const theme = THEMES[themeId];
  out.themeId = themeId;

  // --- Teks pasangan ---
  out.groomName = cleanText(raw.groomName, 60);
  out.brideName = cleanText(raw.brideName, 60);
  out.groomParents = cleanText(raw.groomParents, 120);
  out.brideParents = cleanText(raw.brideParents, 120);
  out.nickGroom = cleanText(raw.nickGroom, 20) || out.groomName.split(/[ ,]/)[0];
  out.nickBride = cleanText(raw.nickBride, 20) || out.brideName.split(/[ ,]/)[0];
  out.opening = cleanMultiline(raw.opening, 400);
  out.quote = gateOpen('quote') ? cleanMultiline(raw.quote, 400) : '';

  if (!out.groomName) errors.push('Nama mempelai pria wajib diisi.');
  if (!out.brideName) errors.push('Nama mempelai wanita wajib diisi.');

  // --- Foto ---
  out.photoCover = safePhoto(raw.photoCover, photoOpts);
  out.photoGroom = safePhoto(raw.photoGroom, photoOpts);
  out.photoBride = safePhoto(raw.photoBride, photoOpts);
  let gallery = (Array.isArray(raw.gallery) ? raw.gallery : []).map((p) => safePhoto(p, photoOpts)).filter(Boolean);
  if (pkg.maxGallery != null && gallery.length > pkg.maxGallery) {
    warnings.push(`Galeri dipotong ke ${pkg.maxGallery} foto sesuai ${pkg.name}.`);
    gallery = gallery.slice(0, pkg.maxGallery);
  }
  out.gallery = gallery;

  if (theme.slots.photoCover && !out.photoCover) errors.push(`Tema ${theme.name} membutuhkan Foto Cover.`);
  if (theme.slots.photoGroom && !out.photoGroom) warnings.push('Foto mempelai pria belum diisi.');
  if (theme.slots.photoBride && !out.photoBride) warnings.push('Foto mempelai wanita belum diisi.');
  if (gallery.length < (theme.slots.galleryMin || 0)) {
    errors.push(`Tema ${theme.name} membutuhkan minimal ${theme.slots.galleryMin} foto galeri.`);
  }

  // --- Acara ---
  let events = (Array.isArray(raw.events) ? raw.events : []).map(cleanEvent).filter((e) => e.name);
  if (events.length > pkg.maxEvents) {
    warnings.push(`Acara dipotong ke ${pkg.maxEvents} sesuai ${pkg.name}.`);
    events = events.slice(0, pkg.maxEvents);
  }
  if (!events.length) errors.push('Minimal 1 acara wajib diisi.');
  events.forEach((e, i) => { if (!e.date) errors.push(`Acara #${i + 1} ("${e.name}") belum punya tanggal yang valid (YYYY-MM-DD).`); });
  out.events = events;

  // --- Fitur berbayar ---
  if (gateOpen('streaming')) {
    const s = raw.streaming || {};
    out.streaming = {
      youtube: safeUrl(s.youtube, { allowedHosts: STREAM_HOSTS.youtube }),
      instagram: safeUrl(s.instagram, { allowedHosts: STREAM_HOSTS.instagram }),
      tiktok: safeUrl(s.tiktok, { allowedHosts: STREAM_HOSTS.tiktok }),
    };
  } else out.streaming = { youtube: '', instagram: '', tiktok: '' };

  if (gateOpen('bankAccounts')) {
    out.bankAccounts = (Array.isArray(raw.bankAccounts) ? raw.bankAccounts : []).slice(0, 3).map((b) => {
      const bank = cleanText(b?.bank, 30);
      return {
        bank: BANK_NAMES.includes(bank) ? bank : bank, // bebas, daftar hanya saran
        number: String(b?.number ?? '').replace(/[^\d]/g, '').slice(0, 24),
        holder: cleanText(b?.holder, 60),
      };
    }).filter((b) => b.bank && b.number);
  } else out.bankAccounts = [];

  if (gateOpen('loveStory')) {
    out.loveStory = (Array.isArray(raw.loveStory) ? raw.loveStory : []).slice(0, 8).map((s) => ({
      year: cleanText(s?.year, 10),
      text: cleanText(s?.text, 240),
    })).filter((s) => s.text);
  } else out.loveStory = [];

  if (gateOpen('dresscode')) {
    const d = raw.dresscode || {};
    out.dresscode = {
      title: cleanText(d.title, 80),
      colors: (Array.isArray(d.colors) ? d.colors : []).filter((c) => HEX_RE.test(String(c))).slice(0, 6),
    };
  } else out.dresscode = { title: '', colors: [] };

  // --- Tampilan ---
  if (gateOpen('font')) {
    out.font = FONT_OPTIONS.includes(raw.font) ? raw.font : '';
  } else out.font = '';

  let musicId = String(raw.musicId || DEFAULT_MUSIC);
  if (!MUSIC[musicId]) musicId = DEFAULT_MUSIC;
  if (!pkg.allMusic && !FREE_MUSIC.includes(musicId)) {
    warnings.push(`Musik pilihan hanya untuk paket berbayar, dipakai musik default.`);
    musicId = DEFAULT_MUSIC;
  }
  out.musicId = musicId;

  // --- Share WA ---
  if (gateOpen('waPreview')) {
    const w = raw.waPreview || {};
    out.waPreview = { title: cleanText(w.title, 70), description: cleanText(w.description, 160) };
  } else out.waPreview = { title: '', description: '' };
  out.waTemplate = cleanMultiline(raw.waTemplate, 600);

  return {
    ok: errors.length === 0,
    data: out,
    errors,
    warnings,
    locked,
    features: { ...pkg.features },
    limits: { maxBlast: pkg.maxBlast, maxGallery: pkg.maxGallery, maxEvents: pkg.maxEvents, activeDays: pkg.activeDays },
    slug: slugify(`${out.nickGroom} ${out.nickBride}`),
    countdownTarget: countdownTarget(events),
  };
}

// Paket termurah yang punya fitur tertentu (untuk teks "Upgrade ke ...").
export function lowestPackageWith(feature) {
  const order = ['free', 'silver', 'gold', 'platinum', 'diamond', 'unlimited'];
  for (const id of order) if (PACKAGES[id].features[feature]) return PACKAGES[id].name;
  return null;
}
