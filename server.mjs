import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const RECORDINGS_DIR = process.env.RECORDINGS_DIR || path.join(__dirname, 'recordings');
const PORT = Number(process.env.PORT || 80);
const MAX_BODY_BYTES = 5 * 1024 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function safeKeyToFilename(rawKey) {
  const cleaned = rawKey.replace(/[^a-zA-Z0-9:_-]/g, '');
  if (!cleaned) return null;
  return `${cleaned.replace(/:/g, '__')}.wav`;
}

function filenameToKey(filename) {
  if (!filename.endsWith('.wav')) return null;
  return filename.slice(0, -4).replace(/__/g, ':');
}

async function readBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      throw new Error('Payload too large');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function handleApi(req, res, pathname) {
  await fs.mkdir(RECORDINGS_DIR, { recursive: true });

  if (pathname === '/api/recordings' && req.method === 'GET') {
    const entries = await fs.readdir(RECORDINGS_DIR);
    const keys = entries.map(filenameToKey).filter(Boolean);
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(keys));
    return;
  }

  if (pathname.startsWith('/api/recordings/')) {
    const rawKey = decodeURIComponent(pathname.slice('/api/recordings/'.length));
    const fname = safeKeyToFilename(rawKey);
    if (!fname) {
      res.writeHead(400);
      res.end('Invalid recording key');
      return;
    }
    const filePath = path.join(RECORDINGS_DIR, fname);

    if (req.method === 'GET') {
      try {
        const data = await fs.readFile(filePath);
        res.writeHead(200, {
          'Content-Type': 'audio/wav',
          'Cache-Control': 'no-store',
          'Content-Length': data.length,
        });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
      return;
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      try {
        const body = await readBody(req);
        if (body.length <= 44) {
          res.writeHead(400);
          res.end('Empty audio');
          return;
        }
        await fs.writeFile(filePath, body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, key: rawKey, bytes: body.length }));
      } catch (err) {
        res.writeHead(413);
        res.end(err.message || 'Upload failed');
      }
      return;
    }

    if (req.method === 'DELETE') {
      await fs.unlink(filePath).catch(() => {});
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }
  }

  res.writeHead(404);
  res.end('Not found');
}

async function handleStatic(res, pathname) {
  const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolved = path.resolve(DIST_DIR, relPath);
  if (!resolved.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let target = resolved;
  try {
    const stat = await fs.stat(target);
    if (stat.isDirectory()) target = path.join(target, 'index.html');
  } catch {
    target = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(target).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const data = await fs.readFile(target);
  const cacheHeader =
    ext === '.html' || target.endsWith('sw.js')
      ? 'no-cache'
      : 'public, max-age=604800';

  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': cacheHeader,
    'Content-Length': data.length,
  });
  res.end(data);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url.pathname);
    } else {
      await handleStatic(res, url.pathname);
    }
  } catch (err) {
    res.writeHead(500);
    res.end(err.message || 'Internal error');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Fledge listening on :${PORT}, recordings dir: ${RECORDINGS_DIR}`);
});
