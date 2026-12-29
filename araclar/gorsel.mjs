// Ürün görsellerini üretir: node araclar/gorsel.mjs, sonra http://localhost:8151/araclar/gorsel.html sayfasında uret() çalıştırın.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const KOK = path.resolve(import.meta.dirname, '..'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.css': 'text/css' };
fs.mkdirSync(path.join(KOK, 'seramik/gorsel'), { recursive: true });
http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), m = /^\/kaydet\/([a-z0-9-]+\.(?:jpg|webp))$/.exec(u);
  if (q.method === 'POST' && m) { const b = []; q.on('data', c => b.push(c)); q.on('end', () => { fs.writeFileSync(path.join(KOK, 'seramik/gorsel', m[1]), Buffer.concat(b)); r.end('ok'); }); return; }
  const f = path.join(KOK, u); if (!f.startsWith(KOK + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(8151, '127.0.0.1', () => console.log('http://localhost:8151/araclar/gorsel.html'));
