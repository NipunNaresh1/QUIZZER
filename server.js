// Minimal static server for the quiz app
// Usage: node server.js [port]
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.argv[2]) || 5500;
const ROOT = path.resolve(__dirname);

const MIME = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function send(res, status, headers, body) {
  res.writeHead(status, headers);
  res.end(body);
}

const server = http.createServer((req, res) => {
  // Basic security: resolve path under ROOT only
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  let filePath = path.join(ROOT, urlPath);

  // If root path, serve index.html
  if (urlPath === '/' || urlPath === '') {
    filePath = path.join(ROOT, 'index.html');
  }

  // Prevent path traversal
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(ROOT)) {
    return send(res, 403, { 'Content-Type': 'text/plain' }, 'Forbidden');
  }

  fs.stat(resolved, (err, stat) => {
    if (err) {
      return send(res, 404, { 'Content-Type': 'text/plain' }, 'Not Found');
    }

    if (stat.isDirectory()) {
      // Try to serve index.html from directory
      const indexPath = path.join(resolved, 'index.html');
      return fs.readFile(indexPath, (e, data) => {
        if (e) return send(res, 403, { 'Content-Type': 'text/plain' }, 'Forbidden');
        send(res, 200, { 'Content-Type': MIME['.html'] || 'text/html' }, data);
      });
    }

    const ext = path.extname(resolved).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    fs.readFile(resolved, (e, data) => {
      if (e) return send(res, 500, { 'Content-Type': 'text/plain' }, 'Server Error');
      send(res, 200, { 'Content-Type': type }, data);
    });
  });
});

server.listen(PORT, () => {
  console.log(`Static server running at http://localhost:${PORT}`);
});
