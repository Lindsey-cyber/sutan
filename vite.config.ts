import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
// @ts-expect-error 纯 JS 模块
import { proxyChat } from './api/chat.js';

/** 本地开发时模拟 Vercel 的 /api/chat 代理 */
function devApi(): Plugin {
  return {
    name: 'dev-api-chat',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const request = new Request('http://localhost/api/chat', {
          method: req.method,
          headers: req.headers as Record<string, string>,
          body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
        });
        try {
          const r: Response = await proxyChat(request);
          res.statusCode = r.status;
          res.setHeader('content-type', r.headers.get('content-type') || 'text/plain');
          res.end(Buffer.from(await r.arrayBuffer()));
        } catch (e) {
          res.statusCode = 502;
          res.end(String(e));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devApi()],
  build: {
    rollupOptions: {
      input: { main: 'index.html', nook: 'nook.html' },
    },
  },
});
