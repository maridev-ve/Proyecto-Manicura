// Rutas de /api/auth (el prefijo se pone en index.js con app.use)
const express = require('express');
const { registro, login, yo } = require('../controllers/auth.controller');
const { requiereSesion } = require('../middlewares/auth');

const router = express.Router();

router.post('/registro', registro);
router.post('/login', login);
// requiereSesion va antes del controller: si no hay token válido, ni se llega a "yo"
router.get('/yo', requiereSesion, yo);

module.exports = router;
