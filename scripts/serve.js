import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT ?? 8080);
const HOST = process.env.HOST ?? '127.0.0.1';
const PUBLIC_ENTRIES = new Set(['index.html', 'css', 'js', 'data', 'icon.svg']);

/** @type {Record<string, string>} */
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

/** @param {string} url @returns {string | null} path below ROOT, or null if it must not be served */
function resolvePublicPath(url) {
  const { pathname } = new URL(url, 'http://localhost');
  const relative =
    pathname === '/' ? 'index.html' : normalize(decodeURIComponent(pathname)).slice(1);
  return PUBLIC_ENTRIES.has(relative.split(sep)[0]) ? join(ROOT, relative) : null;
}

const server = createServer(async (request, response) => {
  try {
    const path = resolvePublicPath(request.url ?? '/');
    if (!path || !(await stat(path)).isFile()) throw new Error('not a public file');
    response.writeHead(200, {
      'Content-Type': CONTENT_TYPES[extname(path)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    createReadStream(path).pipe(response);
  } catch (error) {
    console.error(`404 ${request.url}: ${error instanceof Error ? error.message : error}`);
    response.writeHead(404).end();
  }
});

server.listen(PORT, HOST, () => console.log(`http://${HOST}:${PORT}`));
