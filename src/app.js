import express from 'express';
import path from 'node:path';
import routes from './routes/index.js';
import { rotaNaoEncontrada, tratarErros } from './middlewares/erros.js';

const app = express();
const PUBLIC_DIR = path.join(import.meta.dirname, '..', 'public');

app.use(express.json());
app.use(express.static(PUBLIC_DIR)); // login.html e index.html
app.use(routes);
app.use(rotaNaoEncontrada);
app.use(tratarErros);

export default app;
