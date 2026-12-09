// Rutas de /api/auth (el prefijo se pone en index.js con app.use)
const express = require('express');
const { register, login, me } = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
// requireAuth va antes del controller: si no hay token válido, ni se llega a "me"
router.get('/me', requireAuth, me);

module.exports = router;
