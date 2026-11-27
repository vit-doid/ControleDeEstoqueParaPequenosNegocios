import * as service from '../services/authService.js';

export const cadastro = async (req, res) => res.status(201).json(await service.cadastrar(req.body));
export const login = async (req, res) => res.json(await service.login(req.body));
export const perfil = async (req, res) => res.json(await service.perfil(req.usuario.id));
