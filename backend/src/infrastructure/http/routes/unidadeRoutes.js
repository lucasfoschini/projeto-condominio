const express = require('express');
const router = express.Router();
const unidadeRepository = require('../../repositories/UnidadeRepository');
const { authMiddleware, requireRole } = require('../middlewares/auth');

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try { res.json(await unidadeRepository.findAll()); } catch (err) { next(err); }
});

router.post('/', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const { numero, andar, descricao } = req.body;
    if (!numero) return res.status(400).json({ error: 'Número da unidade é obrigatório' });
    const existe = await unidadeRepository.findByNumero(numero);
    if (existe) return res.status(400).json({ error: 'Unidade já cadastrada' });
    res.status(201).json(await unidadeRepository.create({ numero, andar, descricao }));
  } catch (err) { next(err); }
});

router.put('/:id', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const unidade = await unidadeRepository.findById(req.params.id);
    if (!unidade) return res.status(404).json({ error: 'Unidade não encontrada' });
    res.json(await unidadeRepository.update(req.params.id, req.body));
  } catch (err) { next(err); }
});

router.delete('/:id', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const unidade = await unidadeRepository.findById(req.params.id);
    if (!unidade) return res.status(404).json({ error: 'Unidade não encontrada' });
    await unidadeRepository.delete(req.params.id);
    res.json({ message: 'Removida com sucesso' });
  } catch (err) { next(err); }
});

module.exports = router;
