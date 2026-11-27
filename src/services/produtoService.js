import { AppError, lerId } from '../errors.js';
import * as Produto from '../models/produtoModel.js';

const vazio = (v) => v === undefined || v === null || String(v).trim() === '';


function validar(body) {
  if (typeof body !== 'object' || body === null) body = {};

  for (const campo of ['nome', 'codigo', 'preco']) {
    if (vazio(body[campo])) {
      throw new AppError(400, `Campo obrigatório ausente: ${campo}`);
    }
  }

  const preco = Number(body.preco);

  if (!Number.isFinite(preco) || preco <= 0) {
    throw new AppError(400, 'Preço deve ser maior que zero');
  }

  const quantidade = body.quantidade === undefined
    ? 0
    : Number(body.quantidade);

  if (!Number.isInteger(quantidade) || quantidade < 0) {
    throw new AppError(400, 'Quantidade deve ser um número inteiro maior ou igual a zero');
  }

  let estoqueMinimo;

  if (!vazio(body.estoqueMinimo)) {
    estoqueMinimo = Number(body.estoqueMinimo);

    if (!Number.isInteger(estoqueMinimo) || estoqueMinimo < 0) {
      throw new AppError(400, 'Estoque mínimo deve ser um número inteiro maior ou igual a zero');
    }
  }

  return {
    nome: String(body.nome).trim(),
    codigo: String(body.codigo).trim(),
    preco: Math.round(preco * 100) / 100,
    quantidade,
    estoqueMinimo,
  };
}


// 404 se não existe, 403 se existe mas é de outro usuário  (nível "dono")
export async function obterDoDono(id, usuarioId, mensagem403) {
  const produto = await Produto.buscarPorId(lerId(id));
  if (!produto) throw new AppError(404, 'Produto não encontrado');
  if (produto.usuarioId !== usuarioId) throw new AppError(403, mensagem403);
  return produto;
}

async function garantirCodigoLivre(usuarioId, codigo, idAtual = null) {
  const existente = await Produto.buscarPorCodigo(usuarioId, codigo);
  if (existente && existente.id !== idAtual)
    throw new AppError(400, 'Já existe um produto com este código');
}

const traduzirDuplicidade = (err) => {
  if (err.code === 'ER_DUP_ENTRY') throw new AppError(400, 'Já existe um produto com este código');
  throw err;
};

export const listar = (usuarioId) => Produto.listarDoUsuario(usuarioId);
export const listarBaixoEstoque = (usuarioId) => Produto.listarBaixoEstoque(usuarioId);

export const detalhar = (id, usuarioId) =>
  obterDoDono(id, usuarioId, 'Sem permissão para acessar este produto');

export async function criar(body, usuarioId) {
  const dados = validar(body);
  await garantirCodigoLivre(usuarioId, dados.codigo);
  try {
    const id = await Produto.criar({ ...dados, estoqueMinimo: dados.estoqueMinimo ?? 0, usuarioId });
    return await Produto.buscarPorId(id);
  } catch (err) {
    traduzirDuplicidade(err);
  }
}

export async function editar(id, body, usuarioId) {
  const atual = await obterDoDono(id, usuarioId, 'Sem permissão para alterar este produto');
  const dados = validar(body);
  await garantirCodigoLivre(usuarioId, dados.codigo, atual.id);
  try {
    await Produto.atualizar(atual.id, { ...dados, estoqueMinimo: dados.estoqueMinimo ?? atual.estoqueMinimo });
    return await Produto.buscarPorId(atual.id);
  } catch (err) {
    traduzirDuplicidade(err);
  }
}

export async function remover(id, usuarioId) {
  const produto = await obterDoDono(id, usuarioId, 'Sem permissão para remover este produto');
  await Produto.remover(produto.id);
}
