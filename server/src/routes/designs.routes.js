// Rutas de /api/designs (el prefijo se pone en index.js con app.use)
const express = require('express');
const {
  listDesigns,
  getDesign,
  listMyDesigns,
  createDesign,
  updateDesign,
  deleteDesign,
} = require('../controllers/designs.controller');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { uploadPhoto } = require('../middlewares/upload');

const router = express.Router();
const onlyManicurist = [requireAuth, requireRole('manicurista')];

// GET /api/designs?style=&q=&page=&limit= → pública, sin login (q = texto del buscador)
router.get('/', listDesigns);

// OJO con el orden: '/mine' tiene que ir ANTES que '/:id'; si no, Express entendería "mine" como un id
router.get('/mine', ...onlyManicurist, listMyDesigns);

// GET /api/designs/:id → pública, el detalle de un diseño
router.get('/:id', getDesign);

// Gestión de diseños propios: sesión + rol manicurista + (al crear/editar) la foto con multer
router.post('/', ...onlyManicurist, uploadPhoto, createDesign);
router.put('/:id', ...onlyManicurist, uploadPhoto, updateDesign);
router.delete('/:id', ...onlyManicurist, deleteDesign);

module.exports = router;
