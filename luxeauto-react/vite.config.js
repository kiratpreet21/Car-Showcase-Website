import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import healthHandler from './api/health.js';
import carsHandler from './api/cars/index.js';
import carByIdHandler from './api/cars/[id].js';
import inquiriesHandler from './api/inquiries.js';
import testDrivesHandler from './api/test-drives.js';

function localRestApiPlugin() {
  return {
    name: 'luxeauto-local-rest-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        if (!pathname.startsWith('/api/')) {
          return next();
        }

        if (pathname === '/api/health') {
          return healthHandler(req, res);
        }
        if (pathname === '/api/cars') {
          return carsHandler(req, res);
        }
        if (pathname.startsWith('/api/cars/')) {
          return carByIdHandler(req, res);
        }
        if (pathname === '/api/inquiries') {
          return inquiriesHandler(req, res);
        }
        if (pathname === '/api/test-drives') {
          return testDrivesHandler(req, res);
        }

        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: `API route "${pathname}" not found.` }));
      });
    },
  };
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/Car-Showcase-Website/' : '/',
  plugins: [react(), localRestApiPlugin()],
  server: {
    port: 5173,
    open: false,
  },
});
