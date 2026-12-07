// Rutas de /api/service-types: el catálogo común (Gel, Semipermanente…), para los formularios y filtros
const express = require('express');
const { ServiceType } = require('../models');

const router = express.Router();

// GET /api/service-types → pública. Es tan corta que no merece controller aparte
router.get('/', async (req, res) => {
  try {
    const serviceTypes = await ServiceType.findAll({ order: [['name', 'ASC']] });
    res.json({ serviceTypes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudieron cargar los tipos de servicio' });
  }
});

module.exports = router;
