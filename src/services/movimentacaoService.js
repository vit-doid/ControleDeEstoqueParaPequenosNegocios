import { pool } from '../config/db.js';
import { AppError, lerId } from '../errors.js';
import * as Produto from '../models/produtoModel.js';
import * as Movimentacao from '../models/movimentacaoModel.js';
import { obterDoDono } from './produtoService.js';

// Roda `trabalho(conn)` dentro de uma transação: ou tudo é salvo, ou nada.
async function emTransacao(trabalho) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const resultado = await trabalho(conn);
    await conn.commit();
    return resultado;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function registrar(produtoId, body, usuarioId) {
  return emTransacao(async (conn) => {
    const produto = await Produto.buscarTravando(conn, lerId(produtoId));
    if (!produto) throw new AppError(404, 'Produto não encontrado');
    if (produto.usuarioId !== usuarioId) throw new AppError(403, 'Sem permissão para movimentar este produto');

    const { tipo: tipoBruto, quantidade: qtdBruta, observacao } = body && typeof body === 'object' ? body : {};
    const tipo = tipoBruto === 'saída' ? 'saida' : tipoBruto;
    if (tipoBruto === undefined || tipoBruto === null || tipoBruto === '') throw new AppError(400, 'Campo obrigatório ausente: tipo');
    if (tipo !== 'entrada' && tipo !== 'saida') throw new AppError(400, "Tipo deve ser 'entrada' ou 'saída'");
    if (qtdBruta === undefined || qtdBruta === null || qtdBruta === '')
      throw new AppError(400, 'Campo obrigatório ausente: quantidade');

    const quantidade = Number(qtdBruta);
    if (!Number.isInteger(quantidade) || quantidade <= 0)
      throw new AppError(400, 'Quantidade deve ser maior que zero');
    if (tipo === 'saida' && quantidade > produto.quantidade)
      throw new AppError(400, 'Estoque insuficiente para esta saída');

    const novaQuantidade = produto.quantidade + (tipo === 'entrada' ? quantidade : -quantidade);
    await Produto.definirQuantidade(conn, produto.id, novaQuantidade);

    const id = await Movimentacao.criar(conn, {
      produtoId: produto.id,
      tipo,
      quantidade,
      observacao: typeof observacao === 'string' && observacao.trim() ? observacao.trim() : null,
      usuarioId,
    });
    return Movimentacao.buscarPorId(id, conn);
  });
}

export async function listarDoProduto(produtoId, usuarioId) {
  const produto = await obterDoDono(produtoId, usuarioId, 'Sem permissão para acessar este produto');
  return Movimentacao.listarDoProduto(produto.id);
}

export async function detalhar(id, usuarioId) {
  const mov = await Movimentacao.buscarPorId(lerId(id));
  if (!mov) throw new AppError(404, 'Movimentação não encontrada');
  if (mov.usuarioId !== usuarioId) throw new AppError(403, 'Sem permissão para acessar esta movimentação');
  return mov;
}

// Remove a movimentação e desfaz o efeito dela na quantidade do produto.
export async function remover(id, usuarioId) {
  return emTransacao(async (conn) => {
    const mov = await Movimentacao.buscarTravando(conn, lerId(id));
    if (!mov) throw new AppError(404, 'Movimentação não encontrada');
    if (mov.usuarioId !== usuarioId) throw new AppError(403, 'Sem permissão para remover esta movimentação');

    const produto = await Produto.buscarTravando(conn, mov.produtoId);
    const novaQuantidade = produto.quantidade + (mov.tipo === 'entrada' ? -mov.quantidade : mov.quantidade);
    if (novaQuantidade < 0)
      throw new AppError(400, 'Não é possível remover: o estoque ficaria negativo');

    await Produto.definirQuantidade(conn, produto.id, novaQuantidade);
    await Movimentacao.remover(conn, mov.id);
  });
}
export async function listarTodas(usuarioId) {
  return Movimentacao.listarTodas(usuarioId);
}