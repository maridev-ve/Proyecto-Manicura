// Rutas de /api/appointments (el prefijo se pone en index.js con app.use)
const express = require('express');
const {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  getSchedule,
  updateStatus,
} = require('../controllers/appointments.controller');
const { requireAuth, requireRole } = require('../middlewares/auth');

const router = express.Router();

// Todas las rutas de citas necesitan sesión: se aplica una vez para todo el router
router.use(requireAuth);

// Clienta
router.post('/', requireRole('cliente'), createAppointment);
router.get('/mine', requireRole('cliente'), getMyAppointments);
router.put('/:id/cancel', requireRole('cliente'), cancelAppointment);

// Manicurista
router.get('/schedule', requireRole('manicurista'), getSchedule);
router.put('/:id/status', requireRole('manicurista'), updateStatus);

module.exports = router;
