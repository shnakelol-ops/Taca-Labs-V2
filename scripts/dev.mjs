import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const root = process.cwd();
const port = Number(process.env.PORT || 5173);

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8'
};

createServer((req, res) => {
  const rawPath = req.url === '/' ? '/index.html' : req.url || '/index.html';
  const safePath = normalize(rawPath).replace(/^\.\.(\/|\\|$)/, '');
  const filePath = join(root, safePath);

  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ext = extname(filePath);
  res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'text/plain; charset=utf-8' });
  createReadStream(filePath).pipe(res);
}).listen(port, () => {
  console.log(`dev server running at http://localhost:${port}`);
});
