// Studio klien: login token -> isi slot -> pratinjau langsung -> tayangkan -> kelola tamu & WA.
// Semua aturan paket datang dari core (resolveInvitation / PACKAGES). Studio tidak punya aturan sendiri.

import {
  PACKAGES, FEATURE_LABELS, THEMES, MUSIC, FONT_OPTIONS, BANK_NAMES, FREE_MUSIC,
  emptyInvitation, resolveInvitation, lowestPackageWith, buildGuestLink, fillTemplate,
  parseGuestList, escapeHTML as e,
} from '../core/src/index.js';
import * as api from './api.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let acc, pkg, raw, tab = 'editor', timer;
const openSecs = new Set(['tema', 'mempelai']);

// ---------- Utilitas ----------
const getPath = (p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), raw);
function setPath(p, v) {
  const keys = p.split('.');
  const last = keys.pop();
  const target = keys.reduce((o, k) => o[k], raw);
  target[last] = v;
}
const resolve = () => resolveInvitation(raw, acc.packageId, { allowDataImages: true });
const fmtDT = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}

async function fileToDataUrl(file, max = 1000, quality = 0.78) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', quality);
}

// ---------- Login ----------
$('#demoTokens').innerHTML = Object.keys(api.DEMO_TOKENS).map((t) => `<code data-token="${e(t)}">${e(t)}</code>`).join(' ');
$('#demoTokens').addEventListener('click', (ev) => { const c = ev.target.closest('[data-token]'); if (c) $('#tokenInput').value = c.dataset.token; });

$('#loginForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const res = await api.verifyToken($('#tokenInput').value);
  if (!res.ok) { $('#loginErr').textContent = res.error; return; }
  try { sessionStorage.setItem('osm:session', res.token); } catch { /* abaikan */ }
  await start(res);
});

$('#logoutBtn').addEventListener('click', () => {
  try { sessionStorage.removeItem('osm:session'); } catch { /* abaikan */ }
  location.reload();
});

(async () => {
  let t = null; try { t = sessionStorage.getItem('osm:session'); } catch { /* abaikan */ }
  if (t) { const res = await api.verifyToken(t); if (res.ok) await start(res); }
})();

async function start({ token, packageId }) {
  acc = await api.loadAccount(token, packageId);
  pkg = PACKAGES[packageId];
  raw = { ...emptyInvitation(), ...(acc.raw || {}) };
  $('#gate').hidden = true; $('#app').hidden = false;
  $('#pkgPill').textContent = pkg.name;
  paintExpiry();
  renderForm(); renderGuests(); setTab('editor');
  refresh(true);
}

function paintExpiry() {
  const p = acc.published;
  $('#expiryInfo').textContent = !p ? 'Belum tayang' : p.expiresAt ? `Aktif sampai ${fmtDT(p.expiresAt)}` : 'Aktif selamanya';
}

// ---------- Tab ----------
function setTab(t) {
  tab = t;
  $$('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
  $('#paneEditor').classList.toggle('show', t === 'editor');
  $('#paneGuests').classList.toggle('show', t === 'guests');
  $('#previewCol').classList.toggle('show', t === 'preview');
  if (t === 'guests') renderGuests();
}
$$('.tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));

// ---------- Form builder ----------
function field(label, path, o = {}) {
  const v = e(getPath(path) ?? '');
  const ph = e(o.ph || '');
  const control = o.rows
    ? `<textarea data-path="${path}" rows="${o.rows}" maxlength="${o.max || 400}" placeholder="${ph}">${v}</textarea>`
    : `<input data-path="${path}" type="${o.type || 'text'}" maxlength="${o.max || 120}" value="${v}" placeholder="${ph}"${o.list ? ` list="${o.list}"` : ''}>`;
  return `<label class="f">${label}${control}${o.help ? `<small>${o.help}</small>` : ''}</label>`;
}

function section(id, title, body) {
  return `<details class="sec" data-sec="${id}"${openSecs.has(id) ? ' open' : ''}><summary>${title}</summary><div class="sec-body">${body}</div></details>`;
}

function lock(feature, inner) {
  if (pkg.features[feature]) return inner;
  return `<div class="lock"><strong>Terkunci: ${e(FEATURE_LABELS[feature])}</strong><p>Tersedia mulai <b>${e(lowestPackageWith(feature))}</b>. Paket Anda saat ini ${e(pkg.name)}.</p></div>`;
}

function photoSlot(label, path, idx) {
  const isG = idx != null;
  const src = isG ? raw.gallery[idx] : getPath(path);
  const attrs = `data-path="${path}"${isG ? ` data-i="${idx}"` : ''}`;
  return `<div class="ph-slot">
    ${src ? `<img src="${e(src)}" alt="">` : '<span class="ph-empty">+</span>'}
    <span class="ph-label">${e(label)}</span>
    <input type="file" accept="image/*" data-photo="${path}"${isG ? ` data-i="${idx}" multiple` : ''} aria-label="Unggah ${e(label)}">
    ${src ? `<button type="button" class="ph-x" data-action="rm-photo" ${attrs} aria-label="Hapus ${e(label)}">×</button>` : ''}
  </div>`;
}

function renderForm() {
  const f = $('#editorForm');
  const cap = pkg.maxGallery ?? 24;
  const gSlots = Math.min(cap, raw.gallery.length + 1);

  const themePick = Object.values(THEMES).filter((t) => t.category === 'Pernikahan').map((t) => {
    const ready = t.status === 'ready';
    return `<label><input type="radio" name="theme" data-path="themeId" value="${e(t.id)}"${raw.themeId === t.id ? ' checked' : ''}${ready ? '' : ' disabled'}><b>${e(t.name)}</b><span class="note">${ready ? e(t.layout) : 'Segera hadir'}</span></label>`;
  }).join('');

  const musicOpts = Object.values(MUSIC).map((m) => {
    const ok = pkg.allMusic || FREE_MUSIC.includes(m.id);
    return `<option value="${e(m.id)}"${raw.musicId === m.id ? ' selected' : ''}${ok ? '' : ' disabled'}>${e(m.name)}${ok ? '' : ' (paket berbayar)'}</option>`;
  }).join('');

  const fontOpts = ['', ...FONT_OPTIONS].map((x) => `<option value="${e(x)}"${raw.font === x ? ' selected' : ''}>${x ? e(x) : 'Bawaan tema'}</option>`).join('');

  const events = raw.events.map((_, i) => `
    <div class="item">
      <div class="item-head"><span>Acara ${i + 1}</span>${raw.events.length > 1 ? `<button class="link-btn" type="button" data-action="rm-event" data-i="${i}">Hapus</button>` : ''}</div>
      <div class="grid2">${field('Nama acara', `events.${i}.name`, { ph: 'Akad Nikah', max: 60 })}${field('Tanggal', `events.${i}.date`, { type: 'date', max: 10 })}</div>
      <div class="grid2">${field('Jam', `events.${i}.time`, { ph: '09:00 - 11:00 WIB', max: 40 })}${field('Nama tempat', `events.${i}.location`, { max: 100 })}</div>
      ${field('Alamat', `events.${i}.address`, { max: 200 })}
      ${field('Link Google Maps', `events.${i}.mapsUrl`, { type: 'url', max: 300, ph: 'https://maps.google.com/...', help: 'Hanya link Google Maps yang diterima.' })}
    </div>`).join('');
  const eventAdd = raw.events.length < pkg.maxEvents
    ? '<button class="btn btn-line btn-sm" type="button" data-action="add-event">+ Tambah acara</button>'
    : `<p class="note">${e(pkg.name)} maksimal ${pkg.maxEvents} acara.</p>`;

  const banks = raw.bankAccounts.map((_, i) => `
    <div class="item">
      <div class="item-head"><span>Rekening ${i + 1}</span><button class="link-btn" type="button" data-action="rm-bank" data-i="${i}">Hapus</button></div>
      <div class="grid2">${field('Bank / e-wallet', `bankAccounts.${i}.bank`, { list: 'banks', max: 30 })}${field('Nomor', `bankAccounts.${i}.number`, { max: 24 })}</div>
      ${field('Atas nama', `bankAccounts.${i}.holder`, { max: 60 })}
    </div>`).join('');

  const story = raw.loveStory.map((_, i) => `
    <div class="item">
      <div class="item-head"><span>Momen ${i + 1}</span><button class="link-btn" type="button" data-action="rm-story" data-i="${i}">Hapus</button></div>
      <div class="grid2">${field('Tahun', `loveStory.${i}.year`, { max: 10, ph: '2022' })}</div>
      ${field('Cerita singkat', `loveStory.${i}.text`, { rows: 2, max: 240 })}
    </div>`).join('');

  const colors = (raw.dresscode.colors || []).map((c, i) => `
    <span style="display:inline-flex;align-items:center;gap:4px"><input type="color" data-path="dresscode.colors.${i}" value="${e(c)}" aria-label="Warna ${i + 1}"><button class="link-btn" type="button" data-action="rm-color" data-i="${i}" aria-label="Hapus warna ${i + 1}">×</button></span>`).join('');

  f.innerHTML = `
    <datalist id="banks">${BANK_NAMES.map((b) => `<option value="${e(b)}">`).join('')}</datalist>
    ${section('tema', 'Tema & Tampilan', `
      <div class="theme-pick" role="radiogroup" aria-label="Pilih tema">${themePick}</div>
      <div class="grid2">
        <label class="f">Musik latar<select data-path="musicId">${musicOpts}</select></label>
        ${lock('customFont', `<label class="f">Font judul<select data-path="font">${fontOpts}</select></label>`)}
      </div>`)}
    ${section('mempelai', 'Mempelai', `
      <p class="sub">Mempelai pria</p>
      <div class="grid2">${field('Nama lengkap', 'groomName', { max: 60, ph: 'Arjuna Pratama, S.T.' })}${field('Nama panggilan', 'nickGroom', { max: 20, ph: 'Arjuna' })}</div>
      ${field('Orang tua', 'groomParents', { max: 120, ph: 'Putra Bpk. ... & Ibu ...' })}
      <p class="sub">Mempelai wanita</p>
      <div class="grid2">${field('Nama lengkap', 'brideName', { max: 60, ph: 'Kirana Maheswari, S.Ars.' })}${field('Nama panggilan', 'nickBride', { max: 20, ph: 'Kirana' })}</div>
      ${field('Orang tua', 'brideParents', { max: 120, ph: 'Putri Bpk. ... & Ibu ...' })}
      ${field('Kata pembuka', 'opening', { rows: 3, max: 400 })}
      ${field('Quotes', 'quote', { rows: 3, max: 400 })}`)}
    ${section('foto', 'Foto', `
      <div class="photos">${photoSlot('Cover', 'photoCover')}${photoSlot('Pria', 'photoGroom')}${photoSlot('Wanita', 'photoBride')}</div>
      <p class="sub">Galeri (${raw.gallery.length}/${pkg.maxGallery ?? 'tanpa batas'})</p>
      <div class="photos">${Array.from({ length: gSlots }, (_, i) => photoSlot(`Foto ${i + 1}`, 'gallery', i)).join('')}</div>
      <p class="note">Foto otomatis diperkecil agar ringan dibuka di HP. Foto 1, 2, 3 tampil sesuai urutan ini.</p>`)}
    ${section('acara', 'Rangkaian Acara', `${events}${eventAdd}`)}
    ${section('fitur', 'Fitur Paket', `
      <p class="sub">Live streaming</p>
      ${lock('streaming', `<div class="grid2">${field('YouTube', 'streaming.youtube', { type: 'url', max: 300 })}${field('Instagram', 'streaming.instagram', { type: 'url', max: 300 })}</div>${field('TikTok', 'streaming.tiktok', { type: 'url', max: 300 })}`)}
      <p class="sub">Amplop digital</p>
      ${lock('amplop', `${banks}${raw.bankAccounts.length < 3 ? '<button class="btn btn-line btn-sm" type="button" data-action="add-bank">+ Tambah rekening</button>' : '<p class="note">Maksimal 3 rekening.</p>'}`)}
      <p class="sub">Love story</p>
      ${lock('loveStory', `${story}${raw.loveStory.length < 8 ? '<button class="btn btn-line btn-sm" type="button" data-action="add-story">+ Tambah momen</button>' : ''}`)}
      <p class="sub">Dresscode</p>
      ${lock('dresscode', `${field('Keterangan', 'dresscode.title', { max: 80, ph: 'Emerald Green, Gold & Ivory' })}<div class="colors">${colors}${(raw.dresscode.colors || []).length < 6 ? '<button class="btn btn-line btn-sm" type="button" data-action="add-color">+ Warna</button>' : ''}</div>`)}`)}
    ${section('wa', 'Share WhatsApp', `
      ${lock('waPreview', `${field('Judul pratinjau link', 'waPreview.title', { max: 70 })}${field('Deskripsi pratinjau', 'waPreview.description', { rows: 2, max: 160 })}<p class="note">Pratinjau link di WhatsApp baru aktif setelah server dipasang (Fase 2).</p>`)}
      ${field('Template pesan WA', 'waTemplate', { rows: 6, max: 600, help: 'Pakai <b>{nama}</b> untuk nama tamu dan <b>{link}</b> untuk link personalnya.' })}`)}
  `;
}

// ---------- Event form ----------
const form = $('#editorForm');
form.addEventListener('toggle', (ev) => {
  const d = ev.target; if (!d.dataset?.sec) return;
  d.open ? openSecs.add(d.dataset.sec) : openSecs.delete(d.dataset.sec);
}, true);

form.addEventListener('input', (ev) => {
  const el = ev.target; if (!el.dataset?.path || el.type === 'file') return;
  setPath(el.dataset.path, el.value); refresh();
});
form.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.type === 'file' && el.dataset.photo) return onFile(el);
  if (el.dataset?.path && el.tagName === 'SELECT') { setPath(el.dataset.path, el.value); refresh(); }
  if (el.type === 'radio' && el.dataset.path) { setPath(el.dataset.path, el.value); refresh(); }
});

form.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-action]'); if (!b) return;
  const i = b.dataset.i != null ? +b.dataset.i : null;
  const act = b.dataset.action;
  if (act === 'add-event') raw.events.push({ name: '', date: '', time: '', location: '', address: '', mapsUrl: '' });
  else if (act === 'rm-event') raw.events.splice(i, 1);
  else if (act === 'add-bank') raw.bankAccounts.push({ bank: '', number: '', holder: '' });
  else if (act === 'rm-bank') raw.bankAccounts.splice(i, 1);
  else if (act === 'add-story') raw.loveStory.push({ year: '', text: '' });
  else if (act === 'rm-story') raw.loveStory.splice(i, 1);
  else if (act === 'add-color') (raw.dresscode.colors ||= []).push('#C8A253');
  else if (act === 'rm-color') raw.dresscode.colors.splice(i, 1);
  else if (act === 'rm-photo') { if (i != null) raw.gallery.splice(i, 1); else raw[b.dataset.path] = ''; }
  renderForm(); refresh();
});

async function onFile(inp) {
  const files = [...inp.files]; inp.value = '';
  if (!files.length) return;
  const path = inp.dataset.photo;
  try {
    const urls = await Promise.all(files.map((x) => fileToDataUrl(x)));
    if (path === 'gallery') {
      const cap = pkg.maxGallery ?? 24;
      const start = inp.dataset.i != null ? +inp.dataset.i : raw.gallery.length;
      urls.forEach((u, k) => { if (start + k < cap) raw.gallery[start + k] = u; });
      if (start + urls.length > cap) toast(`${pkg.name} maksimal ${cap} foto galeri.`);
    } else raw[path] = urls[0];
    renderForm(); refresh();
  } catch { toast('Foto tidak bisa dibaca. Coba format JPG atau PNG.'); }
}

$('#sampleBtn').addEventListener('click', async () => {
  if (!confirm('Isi form dengan data contoh? Data yang sudah Anda ketik akan diganti.')) return;
  try { raw = { ...emptyInvitation(), ...(await api.sampleData()) }; renderForm(); refresh(); toast('Data contoh dimuat.'); }
  catch (err) { toast(err.message); }
});

// ---------- Simpan, validasi, pratinjau ----------
function refresh(now = false) {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    acc.raw = raw;
    if (!(await api.saveAccount(acc))) toast('Penyimpanan browser penuh. Kurangi jumlah foto.');
    const r = resolve();
    paintStatus(r); postPreview();
  }, now ? 0 : 250);
}

function paintStatus(r) {
  const box = $('#statusText');
  const warn = r.warnings.length ? `<div class="warn">${e(r.warnings[0])}${r.warnings.length > 1 ? ` (+${r.warnings.length - 1})` : ''}</div>` : '';
  if (r.ok) box.innerHTML = `<span class="ok">Siap ditayangkan</span>${warn}`;
  else box.innerHTML = `<ul>${r.errors.slice(0, 3).map((x) => `<li>${e(x)}</li>`).join('')}${r.errors.length > 3 ? `<li>+${r.errors.length - 3} lagi</li>` : ''}</ul>`;
  $('#publishBtn').disabled = !r.ok;
  $('#publishBtn').textContent = acc.published ? 'Perbarui Tayangan' : 'Tayangkan';
}

const frame = $('#previewFrame');
function postPreview() {
  if (!acc) return; // belum login
  frame.contentWindow?.postMessage({ type: 'osm-preview', raw, packageId: acc.packageId }, location.origin);
}
frame.addEventListener('load', () => { if (acc) postPreview(); });
window.addEventListener('message', (ev) => {
  if (ev.origin === location.origin && ev.data?.type === 'osm-ready') postPreview();
});

// ---------- Tayangkan ----------
$('#publishBtn').addEventListener('click', async () => {
  const r = resolve(); if (!r.ok) return;
  const was = !!acc.published;
  const p = await api.publish(acc, { slug: r.slug, raw });
  if (!p) return toast('Gagal menyimpan. Penyimpanan browser mungkin penuh.');
  paintExpiry(); paintStatus(r); renderGuests();
  const link = `${location.origin}/u/${p.slug}`;
  $('#pubInfo').textContent = was ? 'Perubahan sudah diterapkan. Masa aktif tidak berubah.' : (p.expiresAt ? `Aktif sampai ${fmtDT(p.expiresAt)}.` : 'Aktif selamanya.');
  $('#pubLink').value = link; $('#pubOpen').href = link;
  $('#pubDlg').showModal();
});
$('#pubClose').addEventListener('click', () => $('#pubDlg').close());
$('#pubCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#pubLink').value); toast('Link disalin.'); }
  catch { $('#pubLink').select(); toast('Tekan Ctrl+C untuk menyalin.'); }
});

// ---------- Tamu & WA ----------
function guestLink(g) {
  const slug = acc.published?.slug || resolve().slug || 'undangan';
  return buildGuestLink(location.origin, slug, g.name);
}
function waHref(g) {
  const msg = fillTemplate(raw.waTemplate, { nama: g.name, link: guestLink(g) });
  return `https://wa.me/${g.phone || ''}?text=${encodeURIComponent(msg)}`;
}

function renderGuests() {
  if (!acc) return;
  const limit = pkg.maxBlast, n = acc.guests.length;
  const sent = acc.guests.filter((g) => g.sent).length;
  const rows = acc.guests.map((g, i) => {
    const over = i >= limit;
    return `<div class="guest-row${over ? ' over' : ''}">
      <div><div class="g-name">${e(g.name)}</div><div class="g-sub">${g.phone ? '+' + e(g.phone) : 'Tanpa nomor (pilih kontak di WhatsApp)'}${over ? ' · melebihi batas paket' : ''}${g.sent ? ' · <span class="sent">Terkirim ✓</span>' : ''}</div></div>
      <div class="guest-actions">
        <button class="btn btn-line btn-sm" type="button" data-g="copy" data-i="${i}">Salin link</button>
        ${over ? '' : `<a class="btn btn-em btn-sm" data-g="wa" data-i="${i}" href="${e(waHref(g))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`}
        <button class="link-btn" type="button" data-g="rm" data-i="${i}" aria-label="Hapus ${e(g.name)}">×</button>
      </div>
    </div>`;
  }).join('');

  $('#paneGuests').innerHTML = `
    <div class="sec" style="padding:20px">
      <h2 style="font-size:28px;margin-bottom:4px">Daftar Tamu</h2>
      <p class="note" style="margin-bottom:12px">${acc.published ? 'Link tamu memakai alamat undangan Anda yang sudah tayang.' : 'Undangan belum tayang. Tayangkan dulu agar link tamu bisa dibuka.'}</p>
      <div class="guest-tools">
        <label class="f">Tempel daftar tamu
          <textarea id="guestPaste" rows="5" placeholder="Budi Santoso, 0812-3456-7890&#10;Siti Aminah; 0813 1111 2222&#10;Keluarga Pak Anton"></textarea>
          <small>Satu tamu per baris: <b>Nama, Nomor HP</b> (koma, titik koma, atau tab). Nomor boleh dikosongkan.</small>
        </label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-gold btn-sm" type="button" id="guestAdd">Tambah ke daftar</button>
          <label class="btn btn-line btn-sm" style="cursor:pointer">Impor file CSV / TXT<input type="file" id="guestFile" accept=".csv,.txt,text/csv,text/plain" hidden></label>
        </div>
        <p class="note">Excel (.xlsx)? Simpan dulu sebagai CSV dari Excel. Dukungan .xlsx langsung menyusul.</p>
      </div>
    </div>
    <div class="sec" style="padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap">
        <h3 style="font-size:24px">${n} tamu</h3><span class="note">Kuota WA Blast ${Math.min(n, limit)}/${limit} · terkirim ${sent}</span>
      </div>
      <div class="meter" style="margin:8px 0 12px"><i style="width:${Math.min(100, (Math.min(n, limit) / limit) * 100)}%"></i></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-em btn-sm" type="button" id="guestNext"${n ? '' : ' disabled'}>Kirim ke berikutnya</button>
        <button class="btn btn-line btn-sm" type="button" id="guestClear"${n ? '' : ' disabled'}>Hapus semua</button>
      </div>
      <p class="note" style="margin-top:8px">WhatsApp membuka satu chat per klik (aman dari pemblokiran nomor). Klik "Kirim ke berikutnya" berulang untuk lanjut ke tamu berikutnya.</p>
      <div class="guest-list">${rows || '<p class="muted">Belum ada tamu.</p>'}</div>
    </div>`;
}

const guestsPane = $('#paneGuests');
async function saveGuests() { await api.saveAccount(acc); renderGuests(); }

function addGuests(list) {
  const key = (g) => g.name.toLowerCase() + '|' + g.phone;
  const have = new Set(acc.guests.map(key));
  let added = 0;
  for (const g of list) if (!have.has(key(g))) { acc.guests.push(g); have.add(key(g)); added++; }
  toast(added ? `${added} tamu ditambahkan.` : 'Tidak ada tamu baru.');
  return saveGuests();
}

guestsPane.addEventListener('click', async (ev) => {
  const t = ev.target.closest('button, a'); if (!t) return;
  if (t.id === 'guestAdd') { const l = parseGuestList($('#guestPaste').value); if (l.length) await addGuests(l); else toast('Tidak ada nama yang terbaca.'); return; }
  if (t.id === 'guestClear') { if (confirm('Hapus semua tamu?')) { acc.guests = []; await saveGuests(); } return; }
  if (t.id === 'guestNext') {
    const i = acc.guests.findIndex((g, k) => k < pkg.maxBlast && !g.sent);
    if (i < 0) return toast('Semua tamu dalam kuota sudah dikirim.');
    window.open(waHref(acc.guests[i]), '_blank', 'noopener');
    acc.guests[i].sent = true; await saveGuests(); return;
  }
  const i = t.dataset.i != null ? +t.dataset.i : null; if (i == null) return;
  if (t.dataset.g === 'rm') { acc.guests.splice(i, 1); await saveGuests(); }
  else if (t.dataset.g === 'copy') { try { await navigator.clipboard.writeText(guestLink(acc.guests[i])); toast('Link tamu disalin.'); } catch { toast(guestLink(acc.guests[i])); } }
  else if (t.dataset.g === 'wa') { acc.guests[i].sent = true; await api.saveAccount(acc); setTimeout(renderGuests, 0); }
});

guestsPane.addEventListener('change', async (ev) => {
  if (ev.target.id !== 'guestFile') return;
  const file = ev.target.files[0]; if (!file) return;
  if (file.size > 1024 * 1024) return toast('File terlalu besar (maks 1 MB).');
  const l = parseGuestList(await file.text());
  if (l.length) await addGuests(l); else toast('Tidak ada nama yang terbaca di file ini.');
});
