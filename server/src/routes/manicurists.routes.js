// Rutas de /api/manicurists (el prefijo se pone en index.js con app.use)
const express = require('express');
const { ManicuristProfile, User } = require('../models');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { getDisplayName } = require('../utils/displayName');

const router = express.Router();

// GET /api/manicurists/me (manicurista) → los datos de su perfil para la cabecera de /perfil
router.get('/me', requireAuth, requireRole('manicurista'), async (req, res) => {
  try {
    const profile = await ManicuristProfile.findOne({
      where: { user_id: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }],
    });
    if (!profile) return res.status(404).json({ message: 'Tu cuenta no tiene perfil de manicurista' });

    const data = profile.toJSON();
    res.json({ profile: { ...data, display_name: getDisplayName(data) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo cargar tu perfil' });
  }
});

module.exports = router;
