// Diseños de la galería (/api/designs): lista con filtros y detalle de uno
const { Design, ManicuristProfile, Service, ServiceType, User } = require('../models');
const { getDisplayName } = require('../utils/displayName');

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

// GET /api/designs/:id → un diseño con su tipo y su autora (con sus servicios, para poder reservar)
const getDesign = async (req, res) => {
  try {
    // "/api/designs/abc" no es un id válido: mejor 404 que dejar que Postgres lance un error
    const id = toPositiveInt(req.params.id, null);
    if (!id) {
      return res.status(404).json({ message: 'Ese diseño no existe' });
    }

    const design = await Design.findByPk(id, {
      include: [
        { model: ServiceType, as: 'type', attributes: ['id', 'name'] },
        {
          model: ManicuristProfile,
          as: 'author',
          attributes: ['id', 'business_name', 'photo_url', 'mode', 'city', 'home_service_fee'],
          include: [
            { model: User, as: 'user', attributes: ['name'] },
            { model: Service, as: 'services', attributes: ['id', 'name', 'price', 'duration_min'] },
          ],
        },
      ],
      // Servicios ordenados del más barato al más caro: el primero es el "Desde X €"
      order: [[{ model: ManicuristProfile, as: 'author' }, { model: Service, as: 'services' }, 'price', 'ASC']],
    });

    // findByPk devuelve null si no existe
    if (!design) {
      return res.status(404).json({ message: 'Ese diseño no existe' });
    }

    // toJSON() convierte la instancia de Sequelize en un objeto normal que se puede modificar
    const data = design.toJSON();
    const { user, ...author } = data.author;
    data.author = { ...author, display_name: getDisplayName(data.author) };

    res.json({ design: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo cargar el diseño' });
  }
};

module.exports = { listDesigns, getDesign };
