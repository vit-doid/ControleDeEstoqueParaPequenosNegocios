import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors.js';
import * as Usuario from '../models/usuarioModel.js';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const texto = (v) => (typeof v === 'string' ? v.trim() : '');
const publico = ({ id, nome, email }) => ({ id, nome, email }); // a senha nunca sai

export async function cadastrar(body = {}) {
  const nome = texto(body.nome);
  const email = texto(body.email).toLowerCase();
  const senha = typeof body.senha === 'string' ? body.senha : '';

  if (!nome) throw new AppError(400, 'Campo obrigatório ausente: nome');
  if (!email) throw new AppError(400, 'Campo obrigatório ausente: email');
  if (!senha) throw new AppError(400, 'Campo obrigatório ausente: senha');
  if (!EMAIL_VALIDO.test(email)) throw new AppError(400, 'E-mail inválido');
  if (senha.length < 6) throw new AppError(400, 'A senha deve ter pelo menos 6 caracteres');

  if (await Usuario.buscarPorEmail(email)) throw new AppError(400, 'E-mail já cadastrado');

  const senhaHash = await bcrypt.hash(senha, 10);
  try {
    const id = await Usuario.criar({ nome, email, senhaHash });
    return { id, nome, email };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw new AppError(400, 'E-mail já cadastrado'); // corrida
    throw err;
  }
}

export async function login(body = {}) {
  const email = texto(body.email).toLowerCase();
  const senha = typeof body.senha === 'string' ? body.senha : '';
  // a ficha prevê só 401 no login: campo vazio também é "e-mail ou senha errados"

  const usuario = await Usuario.buscarPorEmail(email);
  const confere = usuario && (await bcrypt.compare(senha, usuario.senhaHash));
  // mesma mensagem nos dois casos: não revela se o e-mail existe
  if (!confere) throw new AppError(401, 'E-mail ou senha incorretos');

  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(usuario.id),
    expiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  });
  return { token, usuario: publico(usuario) };
}

export async function perfil(usuarioId) {
  const usuario = await Usuario.buscarPorId(usuarioId);
  if (!usuario) throw new AppError(401, 'Token ausente ou inválido'); // conta apagada
  return publico(usuario);
}
