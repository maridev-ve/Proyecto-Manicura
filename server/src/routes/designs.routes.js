// Rutas de /api/designs (el prefijo se pone en index.js con app.use)
const express = require('express');
const { listDesigns } = require('../controllers/designs.controller');

const router = express.Router();

// GET /api/designs?style=&page=&limit= → pública, sin login
router.get('/', listDesigns);

module.exports = router;
