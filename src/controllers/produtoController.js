import * as service from '../services/produtoService.js';

export const listar = async (req, res) => res.json(await service.listar(req.usuario.id));
export const baixoEstoque = async (req, res) => res.json(await service.listarBaixoEstoque(req.usuario.id));
export const detalhar = async (req, res) => res.json(await service.detalhar(req.params.id, req.usuario.id));
export const criar = async (req, res) => res.status(201).json(await service.criar(req.body, req.usuario.id));
export const editar = async (req, res) => res.json(await service.editar(req.params.id, req.body, req.usuario.id));
export const remover = async (req, res) => {
  await service.remover(req.params.id, req.usuario.id);
  res.status(204).end();
};
