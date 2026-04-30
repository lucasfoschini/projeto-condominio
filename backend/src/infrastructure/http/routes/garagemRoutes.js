const express = require('express');
const router = express.Router();
const garagemRepository = require('../../repositories/GaragemRepository');
const { authMiddleware, requireRole } = require('../middlewares/auth');

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try { res.json(await garagemRepository.findAll()); } catch (err) { next(err); }
});

router.get('/sorteios', async (req, res, next) => {
  try { res.json(await garagemRepository.findSorteios()); } catch (err) { next(err); }
});

router.post('/', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const { numero, tipo } = req.body;
    if (!numero) return res.status(400).json({ error: 'Número da garagem é obrigatório' });
    const existe = await garagemRepository.findByNumero(numero);
    if (existe) return res.status(400).json({ error: 'Garagem já cadastrada' });
    res.status(201).json(await garagemRepository.create({ numero, tipo }));
  } catch (err) { next(err); }
});

router.put('/:id', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const g = await garagemRepository.findById(req.params.id);
    if (!g) return res.status(404).json({ error: 'Garagem não encontrada' });
    res.json(await garagemRepository.update(req.params.id, req.body));
  } catch (err) { next(err); }
});

router.patch('/:id/atribuir', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const { usuario_id } = req.body;
    if (!usuario_id) return res.status(400).json({ error: 'usuario_id é obrigatório' });
    const g = await garagemRepository.findById(req.params.id);
    if (!g) return res.status(404).json({ error: 'Garagem não encontrada' });
    await garagemRepository.liberarPorUsuario(usuario_id);
    res.json(await garagemRepository.atribuir(req.params.id, usuario_id));
  } catch (err) { next(err); }
});

router.patch('/:id/liberar', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const g = await garagemRepository.findById(req.params.id);
    if (!g) return res.status(404).json({ error: 'Garagem não encontrada' });
    res.json(await garagemRepository.liberar(req.params.id));
  } catch (err) { next(err); }
});

router.delete('/:id', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const g = await garagemRepository.findById(req.params.id);
    if (!g) return res.status(404).json({ error: 'Garagem não encontrada' });
    await garagemRepository.delete(req.params.id);
    res.json({ message: 'Removida com sucesso' });
  } catch (err) { next(err); }
});

module.exports = router;
