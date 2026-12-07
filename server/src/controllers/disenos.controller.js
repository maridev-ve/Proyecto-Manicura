// GET /api/disenos: lista de diseños con filtro por estilo y paginación
const { Diseno } = require('../models');

const LIMITE_POR_DEFECTO = 10;
const LIMITE_MAXIMO = 30;

// Convierte un texto de la URL en un número entero positivo; si no vale, usa el de por defecto
const aEnteroPositivo = (valor, porDefecto) => {
  const numero = Number.parseInt(valor, 10);
  return Number.isInteger(numero) && numero > 0 ? numero : porDefecto;
};

const listarDisenos = async (req, res) => {
  try {
    // 1. Leer la query: /api/disenos?estilo=francesa&page=2&limit=10
    const { estilo } = req.query;
    const page = aEnteroPositivo(req.query.page, 1);
    const limit = Math.min(aEnteroPositivo(req.query.limit, LIMITE_POR_DEFECTO), LIMITE_MAXIMO);

    // 2. Validar el estilo contra la lista cerrada del modelo
    if (estilo && !Diseno.ESTILOS.includes(estilo)) {
      return res.status(400).json({
        mensaje: `Estilo no válido. Usa uno de: ${Diseno.ESTILOS.join(', ')}`,
      });
    }

    // 3. Filtro: solo si llega estilo
    const where = estilo ? { estilo } : {};

    // 4. Cuántos diseños hay que saltarse para llegar a esta página
    const offset = (page - 1) * limit;

    // 5. Una consulta que trae las filas de esta página y otra que cuenta el total
    const { count, rows } = await Diseno.findAndCountAll({
      where,
      limit,
      offset,
      order: [['id', 'DESC']], // los más nuevos primero (el modelo no tiene createdAt)
    });

    // 6. Respuesta con lo que necesita el front para saber si hay "Ver más"
    res.json({
      disenos: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ mensaje: 'No se pudieron cargar los diseños' });
  }
};

module.exports = { listarDisenos };
