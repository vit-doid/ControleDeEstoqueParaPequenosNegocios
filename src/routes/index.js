import { Router } from 'express';
import { autenticar } from '../middlewares/autenticar.js';
import * as auth from '../controllers/authController.js';
import * as produtos from '../controllers/produtoController.js';
import * as movs from '../controllers/movimentacaoController.js';

// Rotas exatamente como estão na Ficha de planejamento da API (seção 5).
const router = Router();

// ── ABERTO: qualquer pessoa, sem token ──────────────────────────
router.post('/auth/cadastro', auth.cadastro);               // 201 | 400
router.post('/auth/login', auth.login);                     // 200 + token | 401
router.get('/status', (req, res) => res.json({ status: 'ok' })); // 200

// ── LOGADO: qualquer usuário com token válido ───────────────────
router.get('/auth/perfil', autenticar, auth.perfil);                          // 200 | 401
router.get('/produtos', autenticar, produtos.listar);                         // 200 | 401
router.post('/auth/produtos', autenticar, produtos.criar);                    // 201 | 400, 401
router.get('/auth/produtos/baixo-estoque', autenticar, produtos.baixoEstoque); // 200 | 401  (antes do /:id)

// ── DONO: só quem criou o registro (o service confere: 403 / 404) ─
router.get('/auth/produtos/:id', autenticar, produtos.detalhar);              // 200 | 401, 403, 404
router.put('/auth/produtos/:id', autenticar, produtos.editar);                // 200 | 400, 401, 403, 404
router.delete('/auth/produtos/:id', autenticar, produtos.remover);            // 204 | 401, 403, 404

// Na ficha o caminho é escrito "movimentação"; na URL usamos sem acento/cedilha.
router.post('/produto/:id/movimentacao', autenticar, movs.registrar);         // 201 | 400, 401, 403, 404
router.get('/produto/:id/movimentacao', autenticar, movs.listarDoProduto);    // 200 | 401, 403, 404
router.get('/movimentacao/:id', autenticar, movs.detalhar);                   // 200 | 401, 403, 404
router.delete('/movimentacao/:id', autenticar, movs.remover);                 // 204 | 401, 403, 404
router.get('/movimentacoes', autenticar, movs.listarTodas);

export default router;
