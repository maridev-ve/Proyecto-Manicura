// Rutas de /api/health (el prefijo se pone en index.js con app.use)
const express = require('express');
const { sequelize } = require('../models');

const router = express.Router();

// GET /api/health → comprueba que la API está viva y que llega a la base de datos.
router.get('/', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ api: 'ok', db: 'ok' });
  } catch (err) {
    res.status(503).json({ api: 'ok', db: 'error', message: err.message });
  }
});

module.exports = router;
