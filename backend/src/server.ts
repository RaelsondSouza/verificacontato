/**
 * Servidor local (desenvolvimento ou hospedagem tradicional).
 * Na Vercel, o ponto de entrada é api/index.ts.
 * Se a pasta dist/ existir (após `npm run build`), também serve o frontend.
 */
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createApp } from './app.js';
import { config } from './config.js';

const app = createApp();
const dist = path.join(process.cwd(), 'dist');

if (fs.existsSync(dist)) {
  app.use(express.static(dist, { index: false, maxAge: '1h' }));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(config.port, () => {
  console.log(`VerificaContato API em http://localhost:${config.port}`);
});
