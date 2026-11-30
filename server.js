  import express from 'express';
  import https from 'https';
  import { readFileSync } from 'fs';
  import { fileURLToPath } from 'url';
  import { dirname, join } from 'path';
  import { createProxyMiddleware } from 'http-proxy-middleware';

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  const app = express();
  const PORT = 3000;

  // 1. Proxy FIRST - before static files
  app.use('/api', createProxyMiddleware({
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
      pathRewrite: { '^/api': '' }
  }));

  // 2. Static files second
  app.use(express.static(join(__dirname, 'dist')));

  // 3. Catch-all last
  app.get('/{*path}', (req, res) => {
      res.sendFile(join(__dirname, 'dist', 'index.html'));
  });

  // 4. Start server
  https.createServer({
      pfx: readFileSync(join(__dirname, 'cert.pfx')),
      passphrase: 'LumenPass123'
  }, app).listen(PORT, () => {
      console.log(`Server running on https://0.0.0.0:${PORT}`);
  });