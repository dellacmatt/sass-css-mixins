// Serves docs/ the way GitHub Pages does.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const docs = path.join(__dirname, '../docs');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.txt': 'text/plain' };

http
  .createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const file = path.join(docs, pathname === '/' ? 'index.html' : path.normalize(pathname));
    fs.readFile(file, (error, content) => {
      response.writeHead(error ? 404 : 200, { 'Content-Type': types[path.extname(file)] ?? 'text/plain' });
      response.end(error ? 'Not found' : content);
    });
  })
  .listen(4173, '127.0.0.1');
