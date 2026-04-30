const express = require('express');
const router = express.Router();
const reservaRepository = require('../../repositories/ReservaSalaoRepository');
const { authMiddleware, requireRole } = require('../middlewares/auth');

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try { res.json(await reservaRepository.findAll()); } catch (err) { next(err); }
});

router.get('/minhas', async (req, res, next) => {
  try { res.json(await reservaRepository.findByUsuario(req.usuario.id)); } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { data_evento, horario_inicio, horario_fim, descricao, num_convidados } = req.body;
    if (!data_evento || !horario_inicio || !horario_fim) {
      return res.status(400).json({ error: 'Data e horários são obrigatórios' });
    }
    const conflito = await reservaRepository.checkConflito(data_evento, horario_inicio, horario_fim);
    if (conflito) return res.status(400).json({ error: 'Já existe uma reserva neste horário' });
    res.status(201).json(await reservaRepository.create({
      usuario_id: req.usuario.id, data_evento, horario_inicio, horario_fim, descricao, num_convidados
    }));
  } catch (err) { next(err); }
});

router.patch('/:id/status', requireRole('ADMIN', 'SINDICO'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['PENDENTE', 'APROVADA', 'CANCELADA'].includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }
    const r = await reservaRepository.findById(req.params.id);
    if (!r) return res.status(404).json({ error: 'Reserva não encontrada' });
    res.json(await reservaRepository.updateStatus(req.params.id, status));
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const r = await reservaRepository.findById(req.params.id);
    if (!r) return res.status(404).json({ error: 'Reserva não encontrada' });
    if (r.usuario_id !== req.usuario.id && !['ADMIN', 'SINDICO'].includes(req.usuario.papel)) {
      return res.status(403).json({ error: 'Sem permissão para cancelar esta reserva' });
    }
    await reservaRepository.delete(req.params.id);
    res.json({ message: 'Reserva cancelada com sucesso' });
  } catch (err) { next(err); }
});

module.exports = router;
