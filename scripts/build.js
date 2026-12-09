// Menyalin core, media, dan data ke public/ supaya Cloudflare Pages bisa menyajikannya.
// Jalankan: npm run build   (otomatis dipanggil oleh npm run dev)

import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pub = root + 'public/';
const skipReadme = (src) => !src.endsWith('README.md') && !src.endsWith('.gitkeep');

for (const p of ['core', 'media', 'data']) rmSync(pub + p, { recursive: true, force: true });
mkdirSync(pub + 'core', { recursive: true });
cpSync(root + 'config', pub + 'core/config', { recursive: true });
cpSync(root + 'src', pub + 'core/src', { recursive: true });
cpSync(root + 'media', pub + 'media', { recursive: true, filter: skipReadme });
cpSync(root + 'data', pub + 'data', { recursive: true });
console.log('build: public/core, public/media, public/data siap');
