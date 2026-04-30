const express = require('express');
const router = express.Router();
const chatRepository = require('../../repositories/ChatRepository');
const { authMiddleware } = require('../middlewares/auth');

router.use(authMiddleware);

router.get('/historico', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    res.json(await chatRepository.findHistorico(limit));
  } catch (err) { next(err); }
});

module.exports = router;
