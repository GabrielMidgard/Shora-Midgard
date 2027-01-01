// Servidor local mínimo: el navegador solo permite generar el video si la página se abre por http://
const http = require('http'), fs = require('fs'), path = require('path');
const { exec } = require('child_process');
const root = __dirname;
let port = Number(process.env.PORT) || 8765;
const types = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg' };

const server = http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400).end(); return; }
  if (rel === '/') rel = '/animacion.html';
  const file = path.join(root, rel);
  const type = types[path.extname(file).toLowerCase()];
  if (!file.startsWith(root + path.sep) || !type) { res.writeHead(404).end(); return; }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404).end(); return; }
    const headers = { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
    // Rangos: necesarios para poder adelantar/reiniciar el audio
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    let start = 0, end = st.size - 1;
    if (m) {
      start = Number(m[1]);
      if (m[2]) end = Math.min(Number(m[2]), end);
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end(); return; }
      headers['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(m ? 206 : 200, headers);
    fs.createReadStream(file, { start, end }).pipe(res);
  });
});

server.on('error', (e) => {
  // Puerto ocupado por otro programa: probar el siguiente
  if (e.code === 'EADDRINUSE' && !process.env.PORT) server.listen(++port, '127.0.0.1');
  else throw e;
});
server.on('listening', () => {
  const url = `http://localhost:${port}/`;
  console.log(`Animación lista en ${url}\nDeja esta ventana abierta mientras la uses.`);
  if (process.argv.includes('--abrir')) exec(`start "" "${url}"`);
});
server.listen(port, '127.0.0.1');
