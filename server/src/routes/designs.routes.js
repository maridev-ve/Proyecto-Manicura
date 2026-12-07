// Rutas de /api/designs (el prefijo se pone en index.js con app.use)
const express = require('express');
const { listDesigns, getDesign } = require('../controllers/designs.controller');

const router = express.Router();

// GET /api/designs?style=&page=&limit= → pública, sin login
router.get('/', listDesigns);
// GET /api/designs/:id → pública, el detalle de un diseño
router.get('/:id', getDesign);

module.exports = router;
