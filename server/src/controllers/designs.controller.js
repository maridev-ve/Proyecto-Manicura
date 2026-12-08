// Diseños de la galería (/api/designs): lista con filtros y detalle de uno
const { Op } = require('sequelize');
const { Design, ManicuristProfile, Service, ServiceType, User } = require('../models');
const { getDisplayName } = require('../utils/displayName');
const { uploadDesignPhoto, deleteDesignPhoto } = require('../config/storage');

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 30;

// Convierte un texto de la URL en un número entero positivo; si no vale, usa el de por defecto
const toPositiveInt = (value, fallback) => {
  const number = Number.parseInt(value, 10);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

const listDesigns = async (req, res) => {
  try {
    // 1. Leer la query: /api/designs?style=francesa&q=rojo&page=2&limit=10
    const { style } = req.query;
    // Texto del buscador: sin espacios a los lados y con tope, para no mandar a Postgres textos enormes
    const q = String(req.query.q || '').trim().slice(0, 50);
    const page = toPositiveInt(req.query.page, 1);
    const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_LIMIT), MAX_LIMIT);

    // 2. Validar el estilo contra la lista cerrada del modelo
    if (style && !Design.STYLES.includes(style)) {
      return res.status(400).json({
        message: `Estilo no válido. Usa uno de: ${Design.STYLES.join(', ')}`,
      });
    }

    // 3. Filtros: estilo (si llega) y texto (si llega). Se pueden combinar.
    const where = {};
    if (style) where.style = style;
    if (q) {
      // iLike = LIKE sin distinguir mayúsculas ("Rojo" encuentra "rojo"). Los % significan "lo que sea
      // antes y después". Busca en título, color o descripción: basta con que coincida uno (Op.or)
      const pattern = `%${q}%`;
      where[Op.or] = [
        { title: { [Op.iLike]: pattern } },
        { color: { [Op.iLike]: pattern } },
        { description: { [Op.iLike]: pattern } },
      ];
    }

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

// ---------- Gestión de diseños propios (solo manicuristas) ----------

// El perfil de la manicurista que ha iniciado sesión (el token solo lleva el id de usuario)
const findMyProfile = (userId) => ManicuristProfile.findOne({ where: { user_id: userId } });

// Busca un diseño SOLO si es de esa manicurista: si es de otra, se responde como si no existiera
const findMyDesign = (id, profileId) => {
  const designId = toPositiveInt(id, null);
  return designId ? Design.findOne({ where: { id: designId, author_id: profileId } }) : null;
};

// Valida los campos del formulario. Con FormData todo llega como texto: hay que convertir y limpiar.
const validateDesign = async (body) => {
  const values = {
    title: String(body.title || '').trim(),
    style: body.style,
    service_type_id: toPositiveInt(body.service_type_id, null),
    color: String(body.color || '').trim(),
    description: String(body.description || '').trim() || null,
  };

  const errors = {};
  if (!values.title) errors.title = 'Ponle un título';
  else if (values.title.length > 100) errors.title = 'Máximo 100 caracteres';
  if (!Design.STYLES.includes(values.style)) errors.style = 'Elige un estilo';
  if (!values.service_type_id || !(await ServiceType.findByPk(values.service_type_id))) {
    errors.service_type_id = 'Elige un tipo de servicio';
  }
  if (!values.color) errors.color = 'Indica el color principal';
  else if (values.color.length > 30) errors.color = 'Máximo 30 caracteres';

  return { values, errors };
};

const formError = (res, errors) => res.status(400).json({ message: 'Revisa los datos del diseño', errors });

// GET /api/designs/mine → los diseños de la manicurista, el más nuevo primero
const listMyDesigns = async (req, res) => {
  try {
    const profile = await findMyProfile(req.user.id);
    if (!profile) return res.status(404).json({ message: 'Tu cuenta no tiene perfil de manicurista' });

    const designs = await Design.findAll({
      where: { author_id: profile.id },
      include: [{ model: ServiceType, as: 'type', attributes: ['id', 'name'] }],
      order: [['id', 'DESC']],
    });
    res.json({ designs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudieron cargar tus diseños' });
  }
};

// POST /api/designs (multipart con "photo") → crea un diseño con su foto
const createDesign = async (req, res) => {
  let photoUrl = null;
  try {
    const profile = await findMyProfile(req.user.id);
    if (!profile) return res.status(404).json({ message: 'Tu cuenta no tiene perfil de manicurista' });

    const { values, errors } = await validateDesign(req.body);
    if (!req.file) errors.photo = 'Sube una foto del diseño';
    if (Object.keys(errors).length > 0) return formError(res, errors);

    // Primero la foto (si falla, no se crea nada) y luego la fila con su URL
    photoUrl = await uploadDesignPhoto(req.file, profile.id);
    const design = await Design.create({ ...values, photo_url: photoUrl, author_id: profile.id });

    res.status(201).json({ design });
  } catch (err) {
    // Si la foto se subió pero la fila no se guardó, se borra para no dejar archivos huérfanos
    if (photoUrl) await deleteDesignPhoto(photoUrl);
    console.error(err);
    res.status(500).json({ message: 'No se pudo guardar el diseño' });
  }
};

// PUT /api/designs/:id (multipart; "photo" opcional) → edita un diseño propio
const updateDesign = async (req, res) => {
  let newPhotoUrl = null;
  try {
    const profile = await findMyProfile(req.user.id);
    const design = profile && (await findMyDesign(req.params.id, profile.id));
    if (!design) return res.status(404).json({ message: 'No encontramos ese diseño' });

    const { values, errors } = await validateDesign(req.body);
    if (Object.keys(errors).length > 0) return formError(res, errors);

    // Foto nueva: se sube, se guarda la URL y, cuando todo ha ido bien, se borra la antigua
    const oldPhotoUrl = design.photo_url;
    if (req.file) {
      newPhotoUrl = await uploadDesignPhoto(req.file, profile.id);
      values.photo_url = newPhotoUrl;
    }

    await design.update(values);
    if (newPhotoUrl) await deleteDesignPhoto(oldPhotoUrl);

    res.json({ design });
  } catch (err) {
    if (newPhotoUrl) await deleteDesignPhoto(newPhotoUrl);
    console.error(err);
    res.status(500).json({ message: 'No se pudo actualizar el diseño' });
  }
};

// DELETE /api/designs/:id → borra un diseño propio y su foto.
// Las citas que lo usaban se quedan sin diseño (SET NULL) y los favoritos se borran en cascada.
const deleteDesign = async (req, res) => {
  try {
    const profile = await findMyProfile(req.user.id);
    const design = profile && (await findMyDesign(req.params.id, profile.id));
    if (!design) return res.status(404).json({ message: 'No encontramos ese diseño' });

    const photoUrl = design.photo_url;
    await design.destroy();
    await deleteDesignPhoto(photoUrl);

    res.status(204).end(); // 204 No Content: borrado, no hay nada que devolver
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo borrar el diseño' });
  }
};

module.exports = { listDesigns, getDesign, listMyDesigns, createDesign, updateDesign, deleteDesign };
