import { pool } from '../config/db.js';

const paraObjeto = (r) => r && {
  id: r.id,
  nome: r.nome,
  codigo: r.codigo,
  preco: Number(r.preco),
  quantidade: r.quantidade,
  estoqueMinimo: r.estoque_minimo,
  usuarioId: r.usuario_id,
};

export async function listarDoUsuario(usuarioId) {
  const [rows] = await pool.query(
    'SELECT * FROM produtos WHERE usuario_id = ? ORDER BY nome', [usuarioId]);
  return rows.map(paraObjeto);
}

// quantidade igual ou abaixo do estoque mínimo
export async function listarBaixoEstoque(usuarioId) {
  const [rows] = await pool.query(
    `SELECT * FROM produtos
      WHERE usuario_id = ? AND quantidade <= estoque_minimo
      ORDER BY nome`, [usuarioId]);
  return rows.map(paraObjeto);
}

// `conn` é opcional: dentro de uma transação, passe a conexão da transação.
export async function buscarPorId(id, conn = pool) {
  const [rows] = await conn.query('SELECT * FROM produtos WHERE id = ?', [id]);
  return paraObjeto(rows[0]);
}

// Igual à anterior, mas trava a linha até o fim da transação (evita corrida de estoque).
export async function buscarTravando(conn, id) {
  const [rows] = await conn.query('SELECT * FROM produtos WHERE id = ? FOR UPDATE', [id]);
  return paraObjeto(rows[0]);
}

export async function buscarPorCodigo(usuarioId, codigo) {
  const [rows] = await pool.query(
    'SELECT * FROM produtos WHERE usuario_id = ? AND codigo = ?', [usuarioId, codigo]);
  return paraObjeto(rows[0]);
}


export async function criar({
  nome,
  codigo,
  preco,
  quantidade,
  estoqueMinimo,
  usuarioId
}) {
  const [r] = await pool.query(
    `INSERT INTO produtos
      (nome, codigo, preco, quantidade, estoque_minimo, usuario_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [nome, codigo, preco, quantidade, estoqueMinimo, usuarioId],
  );

  return r.insertId;
}


// A quantidade NÃO é alterada aqui: ela só muda por movimentações.
export async function atualizar(id, { nome, codigo, preco, estoqueMinimo }) {
  await pool.query(
    'UPDATE produtos SET nome = ?, codigo = ?, preco = ?, estoque_minimo = ? WHERE id = ?',
    [nome, codigo, preco, estoqueMinimo, id],
  );
}

export async function definirQuantidade(conn, id, quantidade) {
  await conn.query('UPDATE produtos SET quantidade = ? WHERE id = ?', [quantidade, id]);
}

export async function remover(id) {
  await pool.query('DELETE FROM produtos WHERE id = ?', [id]); // movimentações saem por CASCADE
}
