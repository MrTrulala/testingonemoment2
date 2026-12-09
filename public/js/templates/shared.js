// Helper bersama semua template. Aturan: SEMUA teks data masuk HTML lewat escapeHTML.
import { escapeHTML as e } from '../../core/src/index.js';

export { e };

export function fmtDate(iso, opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00+07:00');
  return d.toLocaleDateString('id-ID', { ...opts, timeZone: 'Asia/Jakarta' });
}

export const ORN = '<svg class="orn" viewBox="0 0 120 12" aria-hidden="true"><path d="M0 6h48M72 6h48" stroke="currentColor" stroke-width="1" fill="none"/><path d="M60 1l5 5-5 5-5-5z" fill="currentColor"/></svg>';

// Foto bila ada, placeholder elegan bila kosong / gagal dimuat.
export function photo(src, alt, cls = '') {
  if (src) return `<img class="osm-img ${cls}" src="${e(src)}" alt="${e(alt)}" loading="lazy" decoding="async">`;
  return placeholder(alt, cls);
}

export function placeholder(alt, cls = '') {
  return `<div class="ph ${cls}" role="img" aria-label="${e(alt)}"><svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M24 6l7 18-7 18-7-18z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="24" cy="24" r="3" fill="currentColor"/></svg></div>`;
}
