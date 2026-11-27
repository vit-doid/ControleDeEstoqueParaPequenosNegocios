import { pool } from '../config/db.js';

const paraObjeto = (r) => r && { id: r.id, nome: r.nome, email: r.email, senhaHash: r.senha };

export async function buscarPorEmail(email) {
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
  return paraObjeto(rows[0]);
}

export async function buscarPorId(id) {
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [id]);
  return paraObjeto(rows[0]);
}

export async function criar({ nome, email, senhaHash }) {
  const [r] = await pool.query(
    'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
    [nome, email, senhaHash],
  );
  return r.insertId;
}
