import { pool } from '../config/db.js';

const paraObjeto = (r) => r && {
  id: r.id,
  produtoId: r.produto_id,
  tipo: r.tipo,
  quantidade: r.quantidade,
  observacao: r.observacao,
  usuarioId: r.usuario_id,
  criadoEm: r.criado_em,
};

export async function listarDoProduto(produtoId) {
  const [rows] = await pool.query(
    'SELECT * FROM movimentacoes WHERE produto_id = ? ORDER BY criado_em DESC, id DESC',
    [produtoId]);
  return rows.map(paraObjeto);
}

export async function buscarPorId(id, conn = pool) {
  const [rows] = await conn.query('SELECT * FROM movimentacoes WHERE id = ?', [id]);
  return paraObjeto(rows[0]);
}

export async function buscarTravando(conn, id) {
  const [rows] = await conn.query('SELECT * FROM movimentacoes WHERE id = ? FOR UPDATE', [id]);
  return paraObjeto(rows[0]);
}

export async function criar(conn, { produtoId, tipo, quantidade, observacao, usuarioId }) {
  const [r] = await conn.query(
    `INSERT INTO movimentacoes (produto_id, tipo, quantidade, observacao, usuario_id)
     VALUES (?, ?, ?, ?, ?)`,
    [produtoId, tipo, quantidade, observacao, usuarioId],
  );
  return r.insertId;
}

export async function remover(conn, id) {
  await conn.query('DELETE FROM movimentacoes WHERE id = ?', [id]);
}
export async function listarTodas(usuarioId) {
  const [rows] = await pool.query(
    `SELECT
       m.*,
       p.nome AS produto_nome,
       p.codigo AS produto_codigo
     FROM movimentacoes m
     INNER JOIN produtos p ON p.id = m.produto_id
     WHERE m.usuario_id = ?
     ORDER BY m.criado_em DESC, m.id DESC`,
    [usuarioId]
  );

  return rows.map((r) => ({
    ...paraObjeto(r),
    produtoNome: r.produto_nome,
    produtoCodigo: r.produto_codigo
  }));
}