// A tiny static file server for local development.
//
// Why not open index.html directly? Browsers refuse to load ES modules
// (<script type="module">) from file:// URLs for security reasons, so the
// page must come from a real HTTP server, even on your own computer.
//
// Usage: npm run dev            (serves the project folder)
//        npm run preview        (serves dist/, the folder that gets deployed)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const port = Number(process.env.PORT ?? 5173);

// The Content-Type header tells the browser how to interpret each file.
// A JS module served as text/plain will not run.
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    // normalize() removes ".." segments so a request cannot escape the root folder.
    let file = join(root, normalize(decodeURIComponent(url.pathname)));
    if (!file.startsWith(root)) throw Object.assign(new Error('Forbidden'), { code: 'EACCES' });
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store', // always serve the latest version while developing
    });
    res.end(body);
  } catch (err) {
    const status = err.code === 'ENOENT' ? 404 : err.code === 'EACCES' ? 403 : 500;
    res.writeHead(status, { 'Content-Type': 'text/plain' });
    res.end(`${status}`);
  }
  console.log(`${res.statusCode} ${req.method} ${req.url}`);
}).listen(port, () => {
  console.log(`Serving ${root} at http://localhost:${port}`);
});
