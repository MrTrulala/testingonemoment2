// Semua input klien/tamu WAJIB lewat sini sebelum masuk HTML.
// Ini menutup celah XSS yang ada di file contoh (innerHTML tanpa filter).

const HTML_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };

export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"'`]/g, (c) => HTML_MAP[c]);
}

// Hapus karakter kontrol, rapikan spasi, batasi panjang.
export function cleanText(value, max = 200) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, max);
}

// Teks multi-baris (quote, love story). Baris baru dipertahankan.
export function cleanMultiline(value, max = 1000) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .trim()
    .slice(0, max);
}

// Hanya izinkan http(s). Tolak javascript:, data:, dsb.
// allowedHosts (opsional): batasi ke domain tertentu, mis. ['youtube.com'].
export function safeUrl(value, { allowedHosts } = {}) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  let u;
  try { u = new URL(raw); } catch { return ''; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
  if (allowedHosts) {
    const host = u.hostname.replace(/^www\./, '');
    const ok = allowedHosts.some((h) => host === h || host.endsWith('.' + h));
    if (!ok) return '';
  }
  return u.toString();
}

// Foto: URL https penuh, atau path internal yang kita kelola (/media/...).
// allowDataImages: hanya untuk mode lokal/pratinjau (foto di-resize di browser).
// Worker produksi memanggil TANPA opsi ini, jadi data URL ditolak (foto wajib lewat R2).
const DATA_IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export function safePhoto(value, { allowDataImages = false } = {}) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (allowDataImages && raw.length <= 600000 && DATA_IMG.test(raw)) return raw;
  if (/^\/media\/[A-Za-z0-9._\-\/]+$/.test(raw) && !raw.includes('..')) return raw;
  return safeUrl(raw);
}

// Nomor HP Indonesia -> format wa.me (62xxxxxxxxxx). Kembalikan '' kalau tidak valid.
export function normalizePhoneID(value) {
  let d = String(value ?? '').replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  if (d.startsWith('0')) d = '62' + d.slice(1);
  else if (d.startsWith('8')) d = '62' + d;
  if (!/^62\d{8,13}$/.test(d)) return '';
  return d;
}

// Nama tamu dari ?to=... (bisa mengandung spasi, '&', dst.)
export function guestNameFromQuery(raw) {
  let s = String(raw ?? '');
  try { s = decodeURIComponent(s.replace(/\+/g, ' ')); } catch { /* biarkan apa adanya */ }
  return cleanText(s, 60) || 'Tamu Undangan';
}

// Slug untuk URL undangan: "Arjuna & Kirana" -> "arjuna-kirana"
export function slugify(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

// Isi template WA. Mengganti SEMUA kemunculan {nama} dan {link}
// (file contoh hanya mengganti yang pertama).
export function fillTemplate(template, vars) {
  return String(template ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
