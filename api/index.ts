// Ponto de entrada da função serverless na Vercel: todas as rotas /api/* chegam aqui.
import { createApp } from '../backend/src/app.js';

const app = createApp();
export default app;
