// Server locale per le prove: node scripts/server.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('../public/', import.meta.url);
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', mp4: 'video/mp4' };

createServer(async (req, res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  try {
    if (!/^[\w-]+\.\w+$/.test(name)) throw new Error();
    const body = await readFile(new URL(name, root));
    const headers = { 'Content-Type': types[name.split('.').pop()], 'Accept-Ranges': 'bytes' };
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
    if (range) {
      const start = Number(range[1]);
      const end = Math.min(range[2] ? Number(range[2]) : body.length - 1, body.length - 1);
      headers['Content-Range'] = `bytes ${start}-${end}/${body.length}`;
      headers['Content-Length'] = end - start + 1;
      res.writeHead(206, headers).end(body.subarray(start, end + 1));
    } else {
      headers['Content-Length'] = body.length;
      res.writeHead(200, headers).end(body);
    }
  } catch {
    res.writeHead(404).end();
  }
}).listen(4173, () => console.log('http://localhost:4173'));
