import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

function segaJacketProxyPlugin(): Plugin {
  return {
    name: 'sega-jacket-proxy',
    configureServer(server) {
      server.middlewares.use('/sega-jacket', async (req, res, next) => {
        const fileName = (req.url || '').replace(/^\/+/, '').split('?')[0];
        if (!fileName || !/^[a-zA-Z0-9_.-]+$/.test(fileName)) {
          return next();
        }
        try {
          const upstream = await fetch(
            `https://maimaidx.jp/maimai-mobile/img/Music/${fileName}`
          );
          if (!upstream.ok) {
            res.statusCode = upstream.status;
            res.end();
            return;
          }
          const buf = Buffer.from(await upstream.arrayBuffer());
          res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/png');
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.end(buf);
        } catch {
          res.statusCode = 502;
          res.end();
        }
      });
      server.middlewares.use('/sega-icon', async (req, res, next) => {
        const fileName = (req.url || '').replace(/^\/+/, '').split('?')[0];
        if (!fileName || !/^[a-zA-Z0-9_.-]+$/.test(fileName)) {
          return next();
        }
        try {
          const upstream = await fetch(
            `https://maimaidx.jp/maimai-mobile/img/Icon/${fileName}`
          );
          if (!upstream.ok) {
            res.statusCode = upstream.status;
            res.end();
            return;
          }
          const buf = Buffer.from(await upstream.arrayBuffer());
          res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/png');
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.end(buf);
        } catch {
          res.statusCode = 502;
          res.end();
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), segaJacketProxyPlugin()],
  server: {
    proxy: {
      '/maishift-api': {
        target: 'https://maimai.shiftpsh.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/maishift-api/, '/api'),
      },
      '/maishift-web': {
        target: 'https://maimai.shiftpsh.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/maishift-web/, ''),
      },
    },
  },
})
