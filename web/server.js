// Production server: thay react-router-serve để trang prerender không bị 301 sang URL có "/" cuối.
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createRequestHandler } from '@react-router/express';

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_DIR = path.resolve('build/client');
const build = await import('./build/server/index.js');

const app = express();
app.disable('x-powered-by');

// Asset có hash trong tên file: cache lâu
app.use('/assets', express.static(path.join(CLIENT_DIR, 'assets'), { immutable: true, maxAge: '1y' }));
// redirect: false — không 301 /gioi-thieu → /gioi-thieu/
app.use(express.static(CLIENT_DIR, { redirect: false, maxAge: '1h' }));

// Trang prerender nằm ở build/client/<path>/index.html
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const file = path.join(CLIENT_DIR, req.path, 'index.html');
  if (!file.startsWith(CLIENT_DIR + path.sep) || !fs.existsSync(file)) return next();
  res.sendFile(file);
});

// Còn lại: SSR
app.use(createRequestHandler({ build, mode: process.env.NODE_ENV }));

app.listen(PORT, () => console.log(`[server] http://localhost:${PORT}`));
