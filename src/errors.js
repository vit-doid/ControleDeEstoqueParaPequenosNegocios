// Erro "esperado": carrega o status HTTP e a mensagem que vai para o cliente.
export class AppError extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

// Converte o :id da URL em número. Valor inválido vira 0 (nunca existe -> 404).
export function lerId(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : 0;
}
