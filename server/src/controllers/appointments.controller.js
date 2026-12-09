// Citas (/api/appointments): la clienta pide y cancela; la manicurista acepta o rechaza
const { Op } = require('sequelize');
const { Appointment, Design, ManicuristProfile, Service, User } = require('../models');
const { TIME_REGEX } = require('../utils/validators');
const { canClientCancel, todayString, isModeOffered } = require('../utils/appointmentRules');
const { getDisplayName } = require('../utils/displayName');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD

// Lo que se incluye al listar citas: servicio, diseño y quién es la otra persona
const serviceInclude = { model: Service, as: 'service', attributes: ['id', 'name', 'duration_min'] };
const designInclude = { model: Design, as: 'design', attributes: ['id', 'title', 'photo_url'] };
const byDate = [
  ['date', 'ASC'],
  ['start_time', 'ASC'],
];

// "11:00:00" (formato de Postgres) → "11:00", más cómodo para el front
const formatAppointment = (appointment) => {
  const data = appointment.toJSON();
  data.start_time = data.start_time.slice(0, 5);
  return data;
};

// "/api/appointments/abc/cancel": un id que no es número se trata como cita inexistente
const parseId = (value) => {
  const id = Number.parseInt(value, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// El perfil de la manicurista que ha iniciado sesión (el token solo lleva el id de usuario)
const findMyProfile = (userId) => ManicuristProfile.findOne({ where: { user_id: userId } });

// POST /api/appointments (clienta) → crea una SOLICITUD de cita en estado "pendiente"
const createAppointment = async (req, res) => {
  try {
    const { service_id, design_id, date, mode } = req.body;
    const start_time = String(req.body.start_time || '');
    const home_address = String(req.body.home_address || '').trim();

    // 1. Validar los datos básicos
    const errors = {};
    if (!service_id) errors.service_id = 'Elige un servicio';
    if (!DATE_REGEX.test(date || '')) errors.date = 'Elige un día';
    else if (date < todayString()) errors.date = 'Ese día ya ha pasado'; // YYYY-MM-DD se puede comparar como texto
    if (!TIME_REGEX.test(start_time)) errors.start_time = 'Elige una hora';
    if (!Appointment.MODES.includes(mode)) errors.mode = 'Elige en el salón o a domicilio';
    if (mode === 'domicilio' && !home_address) errors.home_address = 'Escribe la dirección';
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Revisa los datos de la cita', errors });
    }

    // 2. El servicio decide la manicurista y el precio: nunca se fía del front para eso
    const service = await Service.findByPk(service_id, {
      include: [{ model: ManicuristProfile, as: 'manicurist' }],
    });
    if (!service) {
      return res.status(400).json({ message: 'Ese servicio no existe', errors: { service_id: 'Elige un servicio' } });
    }
    const profile = service.manicurist;

    // 3. ¿Trabaja en esa modalidad?
    if (!isModeOffered(profile.mode, mode)) {
      const text = profile.mode === 'local' ? 'solo atiende en su salón' : 'solo trabaja a domicilio';
      return res.status(400).json({ message: `Esta manicurista ${text}`, errors: { mode: `Esta manicurista ${text}` } });
    }

    // 4. El diseño es opcional, pero si llega tiene que existir
    if (design_id && !(await Design.findByPk(design_id))) {
      return res.status(400).json({ message: 'Ese diseño no existe' });
    }

    // 5. Precio final: servicio + suplemento si es a domicilio
    const total_price =
      Number(service.price) + (mode === 'domicilio' ? Number(profile.home_service_fee) : 0);

    const appointment = await Appointment.create({
      client_id: req.user.id, // del token, no del body: nadie puede pedir citas en nombre de otra
      manicurist_id: profile.id,
      service_id: service.id,
      design_id: design_id || null,
      date,
      start_time,
      mode,
      home_address: mode === 'domicilio' ? home_address : null,
      total_price,
      status: 'pendiente',
    });

    res.status(201).json({ appointment: formatAppointment(appointment) });
  } catch (err) {
    // El UNIQUE (manicurist_id, date, start_time) de la BBDD: esa hora ya la pidió alguien
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Esa hora ya está pedida, elige otra' });
    }
    console.error(err);
    res.status(500).json({ message: 'No se pudo enviar la solicitud' });
  }
};

// GET /api/appointments/mine (clienta) → sus citas, con el nombre de la manicurista
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      where: { client_id: req.user.id },
      include: [
        serviceInclude,
        designInclude,
        {
          model: ManicuristProfile,
          as: 'manicurist',
          attributes: ['id', 'business_name'],
          include: [{ model: User, as: 'user', attributes: ['name'] }],
        },
      ],
      order: byDate,
    });

    const data = appointments.map((appointment) => {
      const item = formatAppointment(appointment);
      item.manicurist = { id: item.manicurist.id, display_name: getDisplayName(item.manicurist) };
      return item;
    });

    res.json({ appointments: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudieron cargar tus citas' });
  }
};

// PUT /api/appointments/:id/cancel (clienta) → cancela si faltan 24 h o más
const cancelAppointment = async (req, res) => {
  try {
    // Se busca por id Y por clienta: si la cita es de otra persona, es como si no existiera (404)
    const id = parseId(req.params.id);
    const appointment = id && (await Appointment.findOne({ where: { id, client_id: req.user.id } }));
    if (!appointment) {
      return res.status(404).json({ message: 'No encontramos esa cita' });
    }

    if (!['pendiente', 'confirmada'].includes(appointment.status)) {
      return res.status(409).json({ message: 'Esta cita ya no se puede cancelar' });
    }

    // Regla de negocio: menos de 24 h → tiene que hablar con la manicurista
    if (!canClientCancel(appointment.date, appointment.start_time)) {
      return res.status(409).json({ message: 'Quedan menos de 24 h: contacta con tu manicurista para cancelar' });
    }

    appointment.status = 'cancelada';
    await appointment.save();
    res.json({ appointment: formatAppointment(appointment) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo cancelar la cita' });
  }
};

// GET /api/appointments/schedule (manicurista) → sus citas de hoy en adelante, con los datos de la clienta
const getSchedule = async (req, res) => {
  try {
    const profile = await findMyProfile(req.user.id);
    if (!profile) {
      return res.status(404).json({ message: 'Tu cuenta no tiene perfil de manicurista' });
    }

    const appointments = await Appointment.findAll({
      where: {
        manicurist_id: profile.id,
        date: { [Op.gte]: todayString() }, // Op.gte = "mayor o igual que"
        status: { [Op.in]: ['pendiente', 'confirmada'] },
      },
      include: [
        serviceInclude,
        designInclude,
        { model: User, as: 'client', attributes: ['id', 'name', 'phone'] },
      ],
      order: byDate,
    });

    res.json({ appointments: appointments.map(formatAppointment) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo cargar tu agenda' });
  }
};

// PUT /api/appointments/:id/status (manicurista) → acepta (confirmada) o rechaza (cancelada) una solicitud
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['confirmada', 'cancelada'].includes(status)) {
      return res.status(400).json({ message: 'El estado tiene que ser confirmada o cancelada' });
    }

    const profile = await findMyProfile(req.user.id);
    // Solo sus propias citas: si es de otra manicurista, 404
    const id = parseId(req.params.id);
    const appointment =
      profile && id ? await Appointment.findOne({ where: { id, manicurist_id: profile.id } }) : null;
    if (!appointment) {
      return res.status(404).json({ message: 'No encontramos esa cita' });
    }

    if (appointment.status !== 'pendiente') {
      return res.status(409).json({ message: 'Esta cita ya no está pendiente' });
    }

    appointment.status = status;
    await appointment.save();
    res.json({ appointment: formatAppointment(appointment) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo actualizar la cita' });
  }
};

module.exports = { createAppointment, getMyAppointments, cancelAppointment, getSchedule, updateStatus };
