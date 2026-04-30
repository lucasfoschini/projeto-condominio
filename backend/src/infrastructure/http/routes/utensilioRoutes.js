const express = require('express');
const router = express.Router();
const utensilioRepository = require('../../repositories/UtensilioRepository');
const { authMiddleware, requireRole } = require('../middlewares/auth');

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try { res.json(await utensilioRepository.findAll()); } catch (err) { next(err); }
});

router.post('/', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const { nome, quantidade, estado, observacao } = req.body;
    if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });
    res.status(201).json(await utensilioRepository.create({ nome, quantidade, estado, observacao }));
  } catch (err) { next(err); }
});

router.put('/:id', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const u = await utensilioRepository.findById(req.params.id);
    if (!u) return res.status(404).json({ error: 'Utensílio não encontrado' });
    res.json(await utensilioRepository.update(req.params.id, req.body));
  } catch (err) { next(err); }
});

router.delete('/:id', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const u = await utensilioRepository.findById(req.params.id);
    if (!u) return res.status(404).json({ error: 'Utensílio não encontrado' });
    await utensilioRepository.delete(req.params.id);
    res.json({ message: 'Removido com sucesso' });
  } catch (err) { next(err); }
});

module.exports = router;
