// Landing: katalog tema & paket dirender dari core (config/packages.js, src/themes.js).
// Mengubah harga / fitur di config otomatis mengubah halaman ini.

import { PACKAGES, FEATURE_LABELS, listThemes, escapeHTML as e } from '../core/src/index.js';
import { SITE, waLink } from './config.js';

const idr = (n) => (n === 0 ? 'Gratis' : 'Rp ' + n.toLocaleString('id-ID'));

// ---- Katalog ----
const themes = listThemes();
const cats = ['Semua', ...new Set(themes.map((t) => t.category))];
let current = 'Semua';
const chips = document.getElementById('chips');
const catalog = document.getElementById('catalog');

function drawChips() {
  chips.innerHTML = cats.map((c) => `<button class="chip" type="button" aria-pressed="${c === current}" data-c="${e(c)}">${e(c)}</button>`).join('');
}
function drawCatalog() {
  const list = themes.filter((t) => current === 'Semua' || t.category === current);
  catalog.innerHTML = list.map((t) => {
    const ready = t.status === 'ready';
    return `<article class="theme">
      <div class="swatch" data-bg="${e(t.palette.primary)}" data-ac="${e(t.palette.accent)}">
        <span class="badge ${ready ? '' : 'soon'}">${ready ? e(t.tag) : 'Segera hadir'}</span>
        <div class="mini-arch"></div>
      </div>
      <div class="theme-body">
        <small>${e(t.category)} &middot; ${e(t.layout)}</small>
        <h3>${e(t.name)}</h3>
        ${ready
          ? `<a class="btn btn-em btn-sm" href="/u/${SITE.demoSlug}?to=Tamu%20Undangan">Lihat Demo</a>`
          : '<span class="btn btn-line btn-sm" aria-disabled="true" style="opacity:.5;cursor:default">Dalam pengerjaan</span>'}
      </div>
    </article>`;
  }).join('');
  catalog.querySelectorAll('.swatch').forEach((s) => {
    s.style.background = `linear-gradient(160deg, ${s.dataset.bg}, #0A2B27)`;
    const a = s.querySelector('.mini-arch');
    a.style.borderColor = s.dataset.ac; a.style.background = 'rgba(255,255,255,.08)';
  });
}
chips.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-c]'); if (!b) return;
  current = b.dataset.c; drawChips(); drawCatalog();
});
drawChips(); drawCatalog();

// ---- Paket ----
function planHTML(p) {
  const days = p.activeDays == null ? 'Aktif selamanya' : `Aktif ${p.activeDays} hari`;
  const base = [
    days,
    `${p.maxGallery == null ? 'Unlimited' : p.maxGallery} foto galeri`,
    `${p.maxEvents} acara`,
    `WA Blast hingga ${p.maxBlast} tamu`,
    p.allMusic ? 'Semua pilihan musik' : '1 musik dasar',
  ];
  const feats = Object.entries(FEATURE_LABELS).map(([k, label]) => `<li class="${p.features[k] ? '' : 'off'}">${e(label)}</li>`);
  const pop = p.id === 'gold';
  const msg = `Halo OneStoryMoment, saya mau pesan ${p.name} (${idr(p.priceIDR)}).`;
  return `<article class="plan${pop ? ' pop' : ''}">
    ${pop ? '<span class="pop-tag">Paling diminati</span>' : ''}
    <h3>${e(p.name.replace(' Package', ''))}</h3>
    <div class="price">${e(idr(p.priceIDR))}${p.priceIDR ? ' <small>sekali bayar</small>' : ''}</div>
    <ul>${base.map((b) => `<li>${e(b)}</li>`).join('')}${feats.join('')}</ul>
    <a class="btn ${pop ? 'btn-gold' : 'btn-line'}" href="${e(waLink(msg))}" target="_blank" rel="noopener noreferrer">${p.priceIDR ? 'Pesan Paket Ini' : 'Coba Gratis'}</a>
  </article>`;
}
document.getElementById('plans').innerHTML = Object.values(PACKAGES).map(planHTML).join('');
