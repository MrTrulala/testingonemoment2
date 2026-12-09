// Halaman undangan publik: /u/<slug>?to=<Nama Tamu>
// mode=preview -> menunggu data dari studio lewat postMessage (tanpa cover & musik)
// mode=embed   -> undangan biasa tapi tanpa cover & musik (untuk bingkai HP di landing)

import { resolveInvitation, getTheme, MUSIC, guestNameFromQuery, isExpired, escapeHTML as e } from '../core/src/index.js';
import * as api from './api.js';
import * as emerald from './templates/emerald-serene.js';
import { placeholder } from './templates/shared.js';

const TEMPLATES = { [emerald.id]: emerald };
const params = new URLSearchParams(location.search);
const mode = params.get('mode');
const slug = (location.pathname.match(/^\/u\/([^/]+)/) || [])[1] || params.get('id') || '';
const guest = mode === 'preview' ? 'Nama Tamu' : guestNameFromQuery(params.get('to'));
const app = document.getElementById('app');
const state = { audio: null, timer: null, io: null };

// Foto yang gagal dimuat -> placeholder (dipasang sekali, berlaku untuk semua render ulang)
app.addEventListener('error', (ev) => {
  const img = ev.target;
  if (img?.tagName === 'IMG' && img.classList.contains('osm-img')) {
    const holder = document.createElement('div');
    holder.innerHTML = placeholder(img.alt, '');
    img.replaceWith(holder.firstChild);
  }
}, true);

function message(title, text) {
  document.body.classList.remove('is-locked');
  app.innerHTML = `<main class="msg"><h1>${e(title)}</h1><p>${e(text)}</p><a class="btn-ghost" href="/">Ke Beranda</a></main>`;
}

function show(raw, packageId, extra = {}) {
  const r = resolveInvitation(raw, packageId, { allowDataImages: true });
  const d = r.data;
  const tpl = TEMPLATES[getTheme(d.themeId).id] || emerald;
  const skipCover = mode === 'preview' || mode === 'embed';
  const wasLocked = document.body.classList.contains('is-locked');

  teardown();
  document.title = `Undangan Pernikahan ${d.nickGroom} & ${d.nickBride}`;
  if (d.font) document.documentElement.style.setProperty('--serif', `'${d.font}', Georgia, serif`);
  else document.documentElement.style.removeProperty('--serif');

  app.innerHTML = tpl.render(r, { guest, skipCover });
  document.body.classList.toggle('is-locked', !skipCover && (wasLocked || !extra.keepOpen));
  bind(r, { skipCover });
}

function teardown() {
  clearInterval(state.timer);
  state.io?.disconnect();
  if (state.audio) { state.audio.pause(); state.audio = null; }
}

function bind(r, { skipCover }) {
  const d = r.data;

  // Warna dresscode (lewat JS agar tidak butuh inline style di HTML)
  app.querySelectorAll('.dot[data-color]').forEach((el) => { el.style.background = el.dataset.color; });

  // Cover + musik
  const music = MUSIC[d.musicId];
  const musicBtn = document.getElementById('musicBtn');
  const startMusic = () => {
    if (skipCover || !music || !musicBtn) return;
    const a = new Audio(music.file);
    a.loop = true; a.volume = 0.6;
    a.addEventListener('error', () => { musicBtn.hidden = true; });
    a.play().then(() => { musicBtn.hidden = false; musicBtn.classList.add('on'); }).catch(() => { musicBtn.hidden = true; });
    state.audio = a;
  };
  musicBtn?.addEventListener('click', () => {
    const a = state.audio; if (!a) return;
    if (a.paused) { a.play().catch(() => {}); musicBtn.classList.add('on'); } else { a.pause(); musicBtn.classList.remove('on'); }
  });
  document.getElementById('openBtn')?.addEventListener('click', () => {
    const cover = document.getElementById('cover');
    cover.classList.add('gone');
    document.body.classList.remove('is-locked');
    document.getElementById('inv').classList.add('open');
    startMusic();
    setTimeout(() => cover.remove(), 900);
    window.scrollTo(0, 0);
  });

  // Countdown nyata ke acara paling awal
  const count = document.getElementById('count');
  if (count) {
    const target = new Date(count.dataset.target).getTime();
    const note = document.getElementById('cd-note');
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v).padStart(2, '0'); };
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        ['d', 'h', 'm', 's'].forEach((k) => set('cd-' + k, 0));
        if (note) note.textContent = Date.now() - target < 864e5 ? 'Acara sedang berlangsung. Mohon doa restu.' : 'Acara telah dilaksanakan. Terima kasih atas doa dan kehadiran Anda.';
        clearInterval(state.timer); return;
      }
      set('cd-d', Math.floor(diff / 864e5));
      set('cd-h', Math.floor(diff % 864e5 / 36e5));
      set('cd-m', Math.floor(diff % 36e5 / 6e4));
      set('cd-s', Math.floor(diff % 6e4 / 1e3));
    };
    tick(); state.timer = setInterval(tick, 1000);
  }

  // Lightbox galeri
  app.querySelectorAll('.g-item').forEach((btn) => btn.addEventListener('click', () => {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = '<button type="button" aria-label="Tutup">×</button><img alt="">';
    box.querySelector('img').src = btn.dataset.full;
    box.addEventListener('click', () => box.remove());
    document.body.appendChild(box);
  }));

  // Salin nomor rekening
  app.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch { /* abaikan */ } t.remove();
    }
    const old = btn.textContent; btn.textContent = 'Tersalin ✓'; setTimeout(() => { btn.textContent = old; }, 1600);
  }));

  // RSVP & ucapan (lokal untuk Fase 1)
  const list = document.getElementById('wishList');
  const key = slug || 'preview';
  const paint = (items) => {
    const label = { hadir: 'Hadir', ragu: 'Ragu', tidak: 'Berhalangan' };
    list.innerHTML = items.map((w) => `<li><b>${e(w.name)}</b> <span class="tag">${e(label[w.status] || '')}</span>${w.msg ? `<p>${e(w.msg)}</p>` : ''}</li>`).join('');
  };
  if (list) {
    if (mode === 'preview') paint([]); else api.listWishes(key).then(paint);
    document.getElementById('rsvpForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const f = new FormData(ev.target);
      const wish = { name: String(f.get('name')).slice(0, 60), status: String(f.get('status')), msg: String(f.get('msg')).slice(0, 300) };
      paint(mode === 'preview' ? [wish] : await api.addWish(key, wish));
      ev.target.reset();
    });
  }

  // Muncul halus saat di-scroll
  const items = app.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    state.io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); state.io.unobserve(en.target); } }), { threshold: 0.12 });
    items.forEach((el) => state.io.observe(el));
  } else items.forEach((el) => el.classList.add('in'));
}

async function boot() {
  if (mode === 'preview') {
    window.addEventListener('message', (ev) => {
      if (ev.origin !== location.origin || ev.data?.type !== 'osm-preview') return;
      show(ev.data.raw, ev.data.packageId, { keepOpen: true });
    });
    parent.postMessage({ type: 'osm-ready' }, location.origin);
    return;
  }
  if (!slug) return message('Undangan tidak ditemukan', 'Alamat undangan belum lengkap.');
  const rec = await api.getPublished(slug);
  if (!rec) return message('Undangan tidak ditemukan', 'Link ini belum tayang atau sudah dihapus.');
  if (isExpired(rec.expiresAt)) return message('Undangan telah berakhir', 'Masa aktif undangan ini sudah habis. Terima kasih atas doa dan kehadiran Anda.');
  show(rec.raw, rec.packageId);
}

boot();
