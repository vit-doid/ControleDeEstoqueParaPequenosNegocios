import app from './app.js';
import { pool } from './config/db.js';

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.error('ERRO: defina JWT_SECRET no arquivo .env (copie de .env.example).');
  process.exit(1);
}

try {
  await pool.query('SELECT 1');
} catch (err) {
  console.error(`ERRO: não consegui conectar ao MySQL (${err.code ?? err.message}).`);
  console.error('Confira o .env e se o banco foi criado:  mysql -u root -p < database/controle_estoque.sql');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`Login: http://localhost:${PORT}/login.html`);
});
