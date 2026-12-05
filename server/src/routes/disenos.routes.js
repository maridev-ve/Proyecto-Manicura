// Rutas de /api/disenos (el prefijo se pone en index.js con app.use)
const express = require('express');
const { listarDisenos } = require('../controllers/disenos.controller');

const router = express.Router();

// GET /api/disenos?estilo=&page=&limit= → pública, sin login
router.get('/', listarDisenos);

module.exports = router;
