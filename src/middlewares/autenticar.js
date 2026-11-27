import jwt from 'jsonwebtoken';
import { AppError } from '../errors.js';

// Nível "logado": exige um token válido no cabeçalho  Authorization: Bearer <token>
export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) throw new AppError(401, 'Token ausente ou inválido');

  try {
    const { sub } = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: Number(sub) };
    next();
  } catch {
    throw new AppError(401, 'Token ausente ou inválido');
  }
}
