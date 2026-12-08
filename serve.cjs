const http = require('node:http');
const { readFile, realpath, stat } = require('node:fs/promises');
const path = require('node:path');

const host = '127.0.0.1';
const port = Number(process.argv[2] ?? 4173);
const root = __dirname;
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ics': 'text/calendar; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
};

function isPublicPath(file) {
  const relative = path.relative(root, file);
  return !path.isAbsolute(relative) &&
    relative.split(path.sep).every(part => !part.startsWith('.') && part !== 'node_modules');
}

async function findPage(pathname) {
  const requested = path.resolve(root, '.' + decodeURIComponent(pathname));
  if (!isPublicPath(requested)) return;

  const info = await stat(requested).catch(() => null);
  if (info?.isDirectory() && !pathname.endsWith('/')) return { directory: true };

  const file = info?.isDirectory() ? path.join(requested, 'index.html') : requested;
  const type = types[path.extname(file)];
  if (!type) return;

  const resolved = await realpath(file).catch(() => null);
  if (resolved && isPublicPath(resolved)) return { file: resolved, type };
}

function sendAudio(response, request, audio, type) {
  const range = request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes' };
  if (!range) {
    response.writeHead(200, { ...headers, 'Content-Length': audio.length });
    response.end(request.method === 'HEAD' ? undefined : audio);
    return;
  }

  const start = Number(range[1]);
  const end = Math.min(Number(range[2] || audio.length - 1), audio.length - 1);
  if (start > end) {
    response.writeHead(416, { ...headers, 'Content-Range': `bytes */${audio.length}` }).end();
    return;
  }

  response.writeHead(206, {
    ...headers,
    'Content-Length': end - start + 1,
    'Content-Range': `bytes ${start}-${end}/${audio.length}`,
  });
  response.end(request.method === 'HEAD' ? undefined : audio.subarray(start, end + 1));
}

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const url = new URL(request.url, `http://${host}`);
  const page = await findPage(url.pathname).catch(() => null);
  if (page?.directory) {
    response.writeHead(308, { Location: url.pathname + '/' + url.search }).end();
    return;
  }

  const data = page && await readFile(page.file).catch(() => null);
  if (data && page.type.startsWith('audio/')) {
    sendAudio(response, request, data, page.type);
    return;
  }

  const body = data || await readFile(path.join(root, '404.html'));
  response.writeHead(data ? 200 : 404, {
    'Content-Type': data ? page.type : types['.html'],
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  response.end(request.method === 'HEAD' ? undefined : body);
});

server.listen(port, host, () => {
  console.log(`Wedding preview on http://${host}:${server.address().port}/`);
});
