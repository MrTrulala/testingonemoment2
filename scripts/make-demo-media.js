// Membuat foto placeholder (SVG) di media/demo/ supaya data contoh langsung tampil.
// Jalankan: node scripts/make-demo-media.js
// Ganti dengan foto asli kapan saja (nama sama, ekstensi disesuaikan di data contoh).

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../media/demo/', import.meta.url));
mkdirSync(dir, { recursive: true });

const items = {
  cover: ['Foto Cover', '#16534C', '#0A2B27'],
  groom: ['Mempelai Pria', '#1d5a52', '#0E3B36'],
  bride: ['Mempelai Wanita', '#2a6b61', '#0E3B36'],
  g1: ['Galeri 1', '#16534C', '#0E3B36'], g2: ['Galeri 2', '#1d5a52', '#0A2B27'],
  g3: ['Galeri 3', '#0E3B36', '#16534C'], g4: ['Galeri 4', '#2a6b61', '#0A2B27'],
  g5: ['Galeri 5', '#16534C', '#0A2B27'], g6: ['Galeri 6', '#0E3B36', '#1d5a52'],
};

for (const [id, [label, a, b]] of Object.entries(items)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="600" height="800" fill="url(#g)"/>
<g fill="none" stroke="#C8A253" stroke-opacity=".55" stroke-width="2">
<circle cx="300" cy="330" r="120"/><circle cx="300" cy="330" r="150" stroke-opacity=".3"/>
<path d="M300 210v240M180 330h240" stroke-opacity=".25"/></g>
<path d="M300 292l38 38-38 38-38-38z" fill="#E8D196" fill-opacity=".85"/>
<text x="300" y="560" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#E8D196" letter-spacing="3">${label}</text>
<text x="300" y="600" text-anchor="middle" font-family="Georgia,serif" font-size="18" fill="#E8D196" fill-opacity=".6">ganti dengan foto asli</text>
</svg>`;
  writeFileSync(dir + id + '.svg', svg);
}
console.log('media/demo: 9 placeholder SVG dibuat');
