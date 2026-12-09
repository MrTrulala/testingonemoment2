// =====================================================================
// API LOKAL (Fase 1): semua data disimpan di localStorage browser ini.
//
// Setiap fungsi di sini async dan bentuknya sengaja dibuat sama dengan
// endpoint Worker yang akan datang (Fase 2), jadi nanti cukup diganti
// isinya menjadi fetch('/api/...') tanpa mengubah studio.js / invitation.js.
//
// PENTING: token di bawah hanya token DEMO. Verifikasi token yang sungguhan
// harus di server (Worker + KV). Jangan jual berdasarkan token ini.
// Konsekuensi mode lokal: link undangan hanya terbuka di browser yang sama
// (kecuali undangan demo "arjuna-kirana" yang dimuat dari data/sample-wedding.json).
// =====================================================================

import { computeExpiry } from '../core/src/index.js';
import { SITE } from './config.js';

const P = 'osm:v1:';
const read = (k) => { try { return JSON.parse(localStorage.getItem(P + k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch { return false; } };

export const DEMO_TOKENS = {
  'DEMO-FREE': 'free', 'DEMO-SILVER': 'silver', 'DEMO-GOLD': 'gold',
  'DEMO-PLATINUM': 'platinum', 'DEMO-DIAMOND': 'diamond', 'DEMO-UNLIMITED': 'unlimited',
};

export async function verifyToken(input) {
  const token = String(input || '').trim().toUpperCase();
  const packageId = DEMO_TOKENS[token];
  if (!packageId) return { ok: false, error: 'Token tidak dikenal. Periksa lagi penulisannya.' };
  return { ok: true, token, packageId };
}

export async function loadAccount(token, packageId) {
  return read('acc:' + token) || { token, packageId, raw: null, published: null, guests: [] };
}

export async function saveAccount(acc) {
  return write('acc:' + acc.token, acc);
}

// Tayangkan: simpan salinan data (terpisah dari draft) + hitung masa aktif.
// Tayang ulang TIDAK mengulang masa aktif dan mempertahankan slug lama.
export async function publish(acc, { slug: wanted, raw }) {
  const now = new Date().toISOString();
  const first = acc.published?.publishedAt || now;
  let slug = acc.published?.slug || wanted || 'undangan';
  if (!acc.published) {
    const base = slug; let n = 2;
    for (;;) {
      const owner = read('slug:' + slug);
      if (!owner || owner === acc.token) break;
      slug = `${base}-${n++}`;
    }
  }
  acc.published = { slug, raw: structuredClone(raw), publishedAt: first, updatedAt: now, expiresAt: computeExpiry(acc.packageId, first) };
  const ok = write('slug:' + slug, acc.token) && (await saveAccount(acc));
  return ok ? acc.published : null;
}

// Dipakai halaman undangan. Mengembalikan { raw, packageId, publishedAt, expiresAt } atau null.
export async function getPublished(slug) {
  const token = read('slug:' + slug);
  const acc = token && read('acc:' + token);
  if (acc?.published) {
    return { raw: acc.published.raw, packageId: acc.packageId, publishedAt: acc.published.publishedAt, expiresAt: acc.published.expiresAt };
  }
  if (slug === SITE.demoSlug) {
    try {
      const res = await fetch('/data/sample-wedding.json');
      if (res.ok) return { raw: await res.json(), packageId: 'unlimited', publishedAt: null, expiresAt: null, demo: true };
    } catch { /* abaikan */ }
  }
  return null;
}

export async function sampleData() {
  const res = await fetch('/data/sample-wedding.json');
  if (!res.ok) throw new Error('Data contoh tidak ditemukan. Jalankan npm run build.');
  return res.json();
}

// RSVP & ucapan (lokal; nanti pindah ke D1)
export async function listWishes(slug) { return read('wish:' + slug) || []; }
export async function addWish(slug, wish) {
  const list = read('wish:' + slug) || [];
  list.unshift({ ...wish, at: new Date().toISOString() });
  write('wish:' + slug, list.slice(0, 200));
  return list;
}
