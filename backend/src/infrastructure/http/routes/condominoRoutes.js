const express = require('express');
const router = express.Router();
const condominoUseCases = require('../../../application/usecases/condomino/CondominoUseCases');
const { authMiddleware, requireRole } = require('../middlewares/auth');

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try { res.json(await condominoUseCases.listar()); } catch (err) { next(err); }
});

router.get('/todos', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try { res.json(await condominoUseCases.listarTodos()); } catch (err) { next(err); }
});

router.get('/dashboard', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try { res.json(await condominoUseCases.getDashboardStats()); } catch (err) { next(err); }
});

router.post('/', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try { res.status(201).json(await condominoUseCases.criar(req.body)); } catch (err) { next(err); }
});

router.put('/:id', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try { res.json(await condominoUseCases.atualizar(req.params.id, req.body)); } catch (err) { next(err); }
});

router.delete('/:id', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try { await condominoUseCases.remover(req.params.id); res.json({ message: 'Removido com sucesso' }); } catch (err) { next(err); }
});

router.post('/sorteio', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try { res.json(await condominoUseCases.realizarSorteio(req.usuario.id)); } catch (err) { next(err); }
});

module.exports = router;
