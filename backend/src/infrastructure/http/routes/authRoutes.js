const express = require('express');
const router = express.Router();
const loginUseCase = require('../../../application/usecases/auth/LoginUseCase');
const { authMiddleware } = require('../middlewares/auth');

router.post('/login', async (req, res, next) => {
  try {
    const result = await loginUseCase.execute(req.body);
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/me', authMiddleware, (req, res) => {
  res.json(req.usuario);
});

module.exports = router;
