import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

function hanziWriterDataPlugin(): Plugin {
  const dataDir = path.resolve(__dirname, 'node_modules/hanzi-writer-data');
  return {
    name: 'hanzi-writer-data-local',
    configureServer(server) {
      server.middlewares.use('/hanzi-data', (req, res, next) => {
        if (!req.url) return next();
        const decoded = decodeURIComponent(req.url.replace(/^\//, '').split('?')[0]);
        if (!decoded.endsWith('.json') || decoded.includes('..') || decoded.includes('/')) {
          return next();
        }
        const filePath = path.join(dataDir, decoded);
        if (fs.existsSync(filePath)) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'public, max-age=86400');
          fs.createReadStream(filePath).pipe(res);
          return;
        }
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Not found' }));
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), hanziWriterDataPlugin()],
  server: {
    port: 5173,
  },
});
