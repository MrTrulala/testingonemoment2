// TEMA: Emerald Serene Bloom  |  layout: arch-scroll
// Template hanya MEMBACA hasil resolveInvitation (r.data). Tidak ada data klien di sini.
// ctx = { guest, skipCover }

import { e, fmtDate, ORN, photo } from './shared.js';

export const id = 'emerald-serene';

export function render(r, ctx) {
  const d = r.data;
  const first = d.events[0];
  const hasStream = Object.values(d.streaming).some(Boolean);
  const names = `${e(d.nickGroom)} <span class="amp">&amp;</span> ${e(d.nickBride)}`;

  const cover = ctx.skipCover ? '' : `
  <section id="cover" class="cover" aria-label="Sampul undangan">
    <div class="cover-in">
      <p class="eyebrow">The Wedding of</p>
      <div class="arch cover-arch">${photo(d.photoCover, 'Foto cover')}</div>
      <h1 class="cover-names">${names}</h1>
      ${first ? `<p class="cover-date">${e(fmtDate(first.date, { day: 'numeric', month: 'long', year: 'numeric' }))}</p>` : ''}
      <div class="cover-guest"><small>Kepada Yth. Bapak/Ibu/Saudara/i</small><strong>${e(ctx.guest)}</strong></div>
      <button id="openBtn" class="btn-gold" type="button">Buka Undangan</button>
    </div>
  </section>`;

  const events = d.events.map((ev) => `
    <article class="card event reveal">
      <h3>${e(ev.name)}</h3>
      <p class="when">${e(fmtDate(ev.date))}</p>
      ${ev.time ? `<p class="time">${e(ev.time)}</p>` : ''}
      <p class="where"><strong>${e(ev.location)}</strong>${ev.address ? `<br>${e(ev.address)}` : ''}</p>
      ${ev.mapsUrl ? `<a class="btn-ghost" href="${e(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer">Buka Google Maps</a>` : ''}
    </article>`).join('');

  const stream = hasStream ? `
    <section class="sec reveal" id="streaming">
      <p class="eyebrow">Live Streaming</p><h2>Saksikan dari Jauh</h2>${ORN}
      <p class="muted">Bagi yang berhalangan hadir, kami siarkan langsung acara kami.</p>
      <div class="row">
        ${d.streaming.youtube ? `<a class="btn-ghost" href="${e(d.streaming.youtube)}" target="_blank" rel="noopener noreferrer">YouTube</a>` : ''}
        ${d.streaming.instagram ? `<a class="btn-ghost" href="${e(d.streaming.instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a>` : ''}
        ${d.streaming.tiktok ? `<a class="btn-ghost" href="${e(d.streaming.tiktok)}" target="_blank" rel="noopener noreferrer">TikTok</a>` : ''}
      </div>
    </section>` : '';

  const story = d.loveStory.length ? `
    <section class="sec reveal" id="story">
      <p class="eyebrow">Love Story</p><h2>Perjalanan Kami</h2>${ORN}
      <ol class="timeline">${d.loveStory.map((s) => `<li><b>${e(s.year)}</b><p>${e(s.text)}</p></li>`).join('')}</ol>
    </section>` : '';

  const gallery = d.gallery.length ? `
    <section class="sec reveal" id="gallery">
      <p class="eyebrow">Gallery</p><h2>Momen Bahagia</h2>${ORN}
      <div class="gallery">${d.gallery.map((src, i) => `<button class="g-item" type="button" data-full="${e(src)}" aria-label="Perbesar foto ${i + 1}">${photo(src, `Foto galeri ${i + 1}`)}</button>`).join('')}</div>
    </section>` : '';

  const dress = (d.dresscode.title || d.dresscode.colors.length) ? `
    <section class="sec reveal" id="dresscode">
      <p class="eyebrow">Dresscode</p><h2>Busana Tamu</h2>${ORN}
      ${d.dresscode.title ? `<p>${e(d.dresscode.title)}</p>` : ''}
      <div class="dots">${d.dresscode.colors.map((c) => `<span class="dot" data-color="${e(c)}" title="${e(c)}"></span>`).join('')}</div>
    </section>` : '';

  const gift = d.bankAccounts.length ? `
    <section class="sec reveal" id="gift">
      <p class="eyebrow">Amplop Digital</p><h2>Tanda Kasih</h2>${ORN}
      <p class="muted">Doa restu Anda sudah sangat berarti. Bila berkenan memberi tanda kasih, dapat melalui:</p>
      ${d.bankAccounts.map((b) => `
      <div class="card bank">
        <span class="bank-name">${e(b.bank)}</span>
        <span class="bank-num">${e(b.number)}</span>
        <span class="muted">a.n. ${e(b.holder)}</span>
        <button class="btn-ghost" type="button" data-copy="${e(b.number)}">Salin Nomor</button>
      </div>`).join('')}
    </section>` : '';

  return `${cover}
  <main id="inv" class="inv${ctx.skipCover ? ' open' : ''}">
    <section class="hero" id="home">
      <p class="eyebrow">Undangan Pernikahan</p>
      <h1 class="hero-names">${names}</h1>
      ${first ? `<p class="hero-date">${e(fmtDate(first.date))}</p>` : ''}
      ${r.countdownTarget ? `
      <div class="count" id="count" data-target="${e(r.countdownTarget)}" aria-live="off">
        <div><b id="cd-d">0</b><small>Hari</small></div><div><b id="cd-h">0</b><small>Jam</small></div>
        <div><b id="cd-m">0</b><small>Menit</small></div><div><b id="cd-s">0</b><small>Detik</small></div>
      </div><p class="muted" id="cd-note"></p>` : ''}
    </section>

    <section class="sec reveal" id="couple">
      <p class="eyebrow">Mempelai</p><h2>Dua Hati, Satu Cerita</h2>${ORN}
      ${d.opening ? `<p class="muted pre">${e(d.opening)}</p>` : ''}
      <div class="couple">
        <div class="person"><div class="arch">${photo(d.photoGroom, d.groomName)}</div><h3>${e(d.groomName)}</h3><p class="muted">${e(d.groomParents)}</p></div>
        <div class="person"><div class="arch">${photo(d.photoBride, d.brideName)}</div><h3>${e(d.brideName)}</h3><p class="muted">${e(d.brideParents)}</p></div>
      </div>
    </section>

    ${d.quote ? `<section class="sec quote reveal"><blockquote class="pre">${e(d.quote)}</blockquote></section>` : ''}

    <section class="sec reveal" id="events">
      <p class="eyebrow">Rangkaian Acara</p><h2>Save the Date</h2>${ORN}
      ${events}
    </section>

    ${stream}${story}${gallery}${dress}${gift}

    <section class="sec reveal" id="rsvp">
      <p class="eyebrow">RSVP</p><h2>Konfirmasi &amp; Ucapan</h2>${ORN}
      <form id="rsvpForm" class="rsvp" autocomplete="off">
        <label>Nama<input name="name" required maxlength="60" value="${e(ctx.guest === 'Tamu Undangan' ? '' : ctx.guest)}"></label>
        <label>Kehadiran
          <select name="status"><option value="hadir">Insyaallah hadir</option><option value="ragu">Masih ragu</option><option value="tidak">Berhalangan hadir</option></select>
        </label>
        <label>Ucapan &amp; Doa<textarea name="msg" rows="3" maxlength="300" placeholder="Tulis ucapan untuk mempelai"></textarea></label>
        <button class="btn-gold" type="submit">Kirim</button>
      </form>
      <ul id="wishList" class="wishes"></ul>
    </section>

    <footer class="foot">
      ${ORN}
      <p class="hero-names small">${names}</p>
      <p class="muted">Terima kasih atas doa dan kehadiran Anda.</p>
      <p class="credit">Dibuat dengan OneStoryMoment</p>
    </footer>
  </main>
  <button id="musicBtn" class="music-btn" type="button" aria-label="Putar atau jeda musik" hidden>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="16.5" cy="16" r="2.5" fill="currentColor"/></svg>
  </button>`;
}
