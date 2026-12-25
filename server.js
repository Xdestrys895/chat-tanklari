// Oyunu bu bilgisayarda açan küçük dosya sunucusu. Sohbeti tarayıcı doğrudan Kick'ten okur.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const KAMU = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mp3': 'audio/mpeg', '.png': 'image/png' };
const PORT = Number(process.env.PORT) || 4747;

const sunucu = http.createServer(async (req, res) => {
  const son = (kod, govde, tip = 'text/plain; charset=utf-8') => { res.writeHead(kod, { 'Content-Type': tip, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); res.end(req.method === 'HEAD' ? undefined : govde); };
  try {
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host ?? '')) return son(403, 'Yalnız bu bilgisayardan.');
    if (req.method !== 'GET' && req.method !== 'HEAD') return son(405, 'Yalnız GET.');
    const yol = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const dosya = path.join(KAMU, yol === '/' ? 'index.html' : path.normalize(yol)); const tip = TIP[path.extname(dosya)];
    if (!dosya.startsWith(KAMU + path.sep) || !tip) return son(404, 'Bulunamadı');
    return son(200, await fs.promises.readFile(dosya), tip);
  } catch (e) { return son(e.code === 'ENOENT' ? 404 : 400, 'Bulunamadı'); }
});
sunucu.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `\n  ${PORT} portu dolu. Oyun zaten açık olabilir: http://localhost:${PORT}/\n` : e.message); process.exit(1); });
sunucu.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}/`;
  console.log(`\n  CHAT TANKLARI hazır: ${url}\n  Bu pencere açık kaldıkça oyun çalışır.\n`);
  if (!process.argv.includes('--no-open') && process.platform === 'win32') spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { detached: true, stdio: 'ignore' }).unref();
});
