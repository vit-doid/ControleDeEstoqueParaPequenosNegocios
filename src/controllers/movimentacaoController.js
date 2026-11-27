import * as service from '../services/movimentacaoService.js';

export const registrar = async (req, res) =>
  res.status(201).json(await service.registrar(req.params.id, req.body, req.usuario.id));
export const listarDoProduto = async (req, res) =>
  res.json(await service.listarDoProduto(req.params.id, req.usuario.id));
export const detalhar = async (req, res) =>
  res.json(await service.detalhar(req.params.id, req.usuario.id));
export const remover = async (req, res) => {
  await service.remover(req.params.id, req.usuario.id);
  res.status(204).end();
};

export const listarTodas = async (req, res) =>
  res.json(await service.listarTodas(req.usuario.id));