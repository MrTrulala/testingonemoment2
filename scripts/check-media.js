// Jalankan: npm run check-media
// Memeriksa setiap lagu di config/music.js: file ada? ukuran wajar? ekstensi benar?

import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MUSIC } from '../config/music.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const MAX_MB = 4;
let missing = 0;

for (const m of Object.values(MUSIC)) {
  const path = root + m.file.replace(/^\//, '');
  if (!m.file.endsWith('.mp3')) { console.log(`  !!  ${m.id}: ekstensi harus .mp3 (${m.file})`); missing++; continue; }
  if (!existsSync(path)) { console.log(`  --  ${m.id}: file belum ada -> ${m.file}`); missing++; continue; }
  const mb = statSync(path).size / 1024 / 1024;
  console.log(`  ok  ${m.id}: ${mb.toFixed(1)} MB${mb > MAX_MB ? `  (lebih dari ${MAX_MB} MB, sebaiknya dikompres)` : ''}`);
}

console.log(missing ? `\n${missing} lagu belum siap.\n` : '\nSemua lagu siap.\n');
