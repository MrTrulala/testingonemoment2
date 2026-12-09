// Parser daftar tamu dari teks tempel / file CSV / TXT.
// Format yang dimengerti (pemisah: koma, titik koma, atau tab):
//   Nama, 0812xxxx            -> baris biasa
//   Nama;0812xxxx
//   Pak Budi 0812xxxx         -> nomor di ujung nama ikut dikenali
//   nama,hp   (baris header)  -> urutan kolom dibaca dari header
// Kalau nama mengandung koma (mis. "Budi, S.T."), pakai titik koma atau tab sebagai pemisah.

import { cleanText, normalizePhoneID } from './sanitize.js';

const PHONE_TAIL = /(\+?\d[\d\s-]{7,})$/;

export function parseGuestList(text, { max = 2000 } = {}) {
  const lines = String(text ?? '').replace(/^﻿/, '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];

  const split = (l) => l.split(/[;\t,]/).map((c) => c.trim().replace(/^"|"$/g, '').trim());
  let nameIdx = 0, phoneIdx = 1, start = 0;

  const head = split(lines[0]).map((c) => c.toLowerCase());
  const hn = head.findIndex((c) => /^(nama|name|tamu|guest)/.test(c));
  const hp = head.findIndex((c) => /^(hp|no|nomor|phone|wa|whatsapp|telepon|telp)/.test(c));
  if (hn >= 0 || hp >= 0) {
    start = 1;
    nameIdx = hn >= 0 ? hn : (hp === 0 ? 1 : 0);
    phoneIdx = hp >= 0 ? hp : (nameIdx === 0 ? 1 : 0);
  }

  const seen = new Set();
  const out = [];
  for (const line of lines.slice(start)) {
    const cols = split(line);
    let name = cleanText(cols[nameIdx], 60);
    let phone = normalizePhoneID(cols[phoneIdx]);
    if (!phone) {
      const m = PHONE_TAIL.exec(name);
      if (m) {
        const p = normalizePhoneID(m[1]);
        if (p) { phone = p; name = cleanText(name.slice(0, m.index), 60); }
      }
    }
    if (!name) continue;
    const key = name.toLowerCase() + '|' + phone;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name, phone, sent: false });
    if (out.length >= max) break;
  }
  return out;
}
