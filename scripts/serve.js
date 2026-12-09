// Server lokal untuk public/. Meniru aturan Cloudflare Pages:
//   /u/<slug>  -> invitation.html   (lihat public/_redirects)
//   /studio    -> studio.html       (pretty URL)
// Jalankan: npm run dev   (buka http://localhost:8788)

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const PORT = Number(process.env.PORT) || 8788;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon',
};

async function pick(path) {
  const candidates = [path, path + '.html', path.replace(/\/$/, '') + '/index.html'];
  for (const c of candidates) {
    try { const s = await stat(c); if (s.isFile()) return c; } catch { /* lanjut */ }
  }
  return null;
}

createServer(async (req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (p.startsWith('/u/')) p = '/invitation.html';
  const file = await pick(normalize(join(root, p)));
  if (!file || !file.startsWith(root)) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('404 Tidak ditemukan'); return; }
  const body = await readFile(file);
  res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(body);
}).listen(PORT, () => console.log(`OneStoryMoment dev server: http://localhost:${PORT}`));
