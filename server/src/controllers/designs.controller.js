// GET /api/designs: lista de diseños con filtro por estilo y paginación
const { Design } = require('../models');

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 30;

// Convierte un texto de la URL en un número entero positivo; si no vale, usa el de por defecto
const toPositiveInt = (value, fallback) => {
  const number = Number.parseInt(value, 10);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

const listDesigns = async (req, res) => {
  try {
    // 1. Leer la query: /api/designs?style=francesa&page=2&limit=10
    const { style } = req.query;
    const page = toPositiveInt(req.query.page, 1);
    const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_LIMIT), MAX_LIMIT);

    // 2. Validar el estilo contra la lista cerrada del modelo
    if (style && !Design.STYLES.includes(style)) {
      return res.status(400).json({
        message: `Estilo no válido. Usa uno de: ${Design.STYLES.join(', ')}`,
      });
    }

    // 3. Filtro: solo si llega style
    const where = style ? { style } : {};

    // 4. Cuántos diseños hay que saltarse para llegar a esta página
    const offset = (page - 1) * limit;

    // 5. Una consulta que trae las filas de esta página y otra que cuenta el total
    const { count, rows } = await Design.findAndCountAll({
      where,
      limit,
      offset,
      order: [['id', 'DESC']], // los más nuevos primero (el modelo no tiene createdAt)
    });

    // 6. Respuesta con lo que necesita el front para saber si hay "Ver más"
    res.json({
      designs: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudieron cargar los diseños' });
  }
};

module.exports = { listDesigns };
