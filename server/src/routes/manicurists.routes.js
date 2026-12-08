// Rutas de /api/manicurists (el prefijo se pone en index.js con app.use)
const express = require('express');
const { Design, ManicuristProfile, ServiceType, User } = require('../models');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { getDisplayName } = require('../utils/displayName');
const { toSearchWords, matchAllWords } = require('../utils/search');

const router = express.Router();

const COLLECTION_SIZE = 4; // fotos por colección en la página Buscar

// Datos públicos del perfil: lo que cualquiera puede ver. NUNCA email ni teléfono
const PUBLIC_PROFILE = ['id', 'business_name', 'photo_url', 'bio', 'mode', 'city', 'instagram_url', 'tiktok_url'];
const DESIGN_FIELDS = ['id', 'title', 'photo_url', 'style'];

// Quita "user" (solo hacía falta para el nombre) y añade display_name
const toPublic = (profile) => {
  const { user, ...data } = profile.toJSON();
  return { ...data, display_name: getDisplayName({ ...data, user }) };
};

// Columnas del perfil donde busca el buscador (nombre comercial, ciudad, bio y nombre de la usuaria)
const SEARCH_COLUMNS = ['ManicuristProfile.business_name', 'ManicuristProfile.city', 'ManicuristProfile.bio', 'user.name'];

// GET /api/manicurists?q= (pública) → una colección por manicurista para la página Buscar:
// sus datos básicos y sus últimos diseños. Con ?q=, solo las que coinciden con el texto
router.get('/', async (req, res) => {
  try {
    const words = toSearchWords(req.query.q);

    const profiles = await ManicuristProfile.findAll({
      attributes: ['id', 'business_name', 'photo_url', 'city'],
      where: words.length ? matchAllWords(words, SEARCH_COLUMNS) : {},
      include: [
        { model: User, as: 'user', attributes: ['name'] },
        // Sin búsqueda, required: true → solo las que tienen algún diseño (las colecciones no salen vacías).
        // Buscando, también salen las que aún no han subido nada: puede que la clienta busque su nombre
        { model: Design, as: 'designs', attributes: DESIGN_FIELDS, required: !words.length },
      ],
      order: [
        ['id', 'ASC'],
        [{ model: Design, as: 'designs' }, 'id', 'DESC'], // dentro de cada una, el diseño más nuevo primero
      ],
    });

    // Sequelize no sabe limitar "4 diseños POR manicurista" en la misma consulta: se recorta aquí.
    // Con pocos datos es lo más simple; con miles de diseños convendría otra consulta.
    const manicurists = profiles.map((profile) => {
      const data = toPublic(profile);
      return { ...data, designs: data.designs.slice(0, COLLECTION_SIZE) };
    });

    res.json({ manicurists });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudieron cargar las manicuristas' });
  }
});

// GET /api/manicurists/me (manicurista) → los datos de su perfil para la cabecera de /perfil.
// OJO con el orden: tiene que ir ANTES que '/:id'; si no, Express entendería "me" como un id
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

// GET /api/manicurists/:id (pública) → su perfil público y todos sus diseños
router.get('/:id', async (req, res) => {
  try {
    // "/api/manicurists/abc" no es un id válido: 404 en vez de un error de Postgres
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(404).json({ message: 'Esa manicurista no existe' });
    }

    const profile = await ManicuristProfile.findByPk(id, {
      attributes: PUBLIC_PROFILE,
      include: [
        { model: User, as: 'user', attributes: ['name'] },
        {
          model: Design,
          as: 'designs',
          attributes: DESIGN_FIELDS,
          include: [{ model: ServiceType, as: 'type', attributes: ['id', 'name'] }],
        },
      ],
      order: [[{ model: Design, as: 'designs' }, 'id', 'DESC']],
    });
    if (!profile) return res.status(404).json({ message: 'Esa manicurista no existe' });

    res.json({ manicurist: toPublic(profile) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo cargar el perfil' });
  }
});

module.exports = router;
