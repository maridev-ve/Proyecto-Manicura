// Registro, login y "quién soy" (/api/auth)
const bcrypt = require('bcryptjs');
const { Usuario } = require('../models');
const { firmarToken } = require('../utils/token');
const { EMAIL_REGEX, TELEFONO_REGEX, PASSWORD_REGEX } = require('../utils/validators');

const RONDAS_BCRYPT = 10;

// Lo que se devuelve al front: nunca el hash
const usuarioPublico = ({ id, nombre, email, telefono, rol }) => ({ id, nombre, email, telefono, rol });

// "Ana@Gmail.com " y "ana@gmail.com" son la misma cuenta
const normalizarEmail = (email) => String(email || '').trim().toLowerCase();

// POST /api/auth/registro → crea una cuenta de clienta y devuelve el token
const registro = async (req, res) => {
  try {
    const nombre = String(req.body.nombre || '').trim();
    const email = normalizarEmail(req.body.email);
    const telefono = String(req.body.telefono || '').replace(/\s/g, ''); // "612 345 678" → "612345678"
    const { password } = req.body;

    // 1. Validar con las Regex compartidas (las mismas que usan los modelos y los tests)
    const errores = {};
    if (!nombre) errores.nombre = 'El nombre es obligatorio';
    if (!EMAIL_REGEX.test(email)) errores.email = 'El email no tiene un formato válido';
    if (!TELEFONO_REGEX.test(telefono)) errores.telefono = 'El teléfono debe tener 9 cifras (con +34 opcional)';
    if (typeof password !== 'string' || !PASSWORD_REGEX.test(password)) {
      errores.password = 'La contraseña necesita 8 caracteres, una mayúscula, una minúscula y un número';
    }
    if (Object.keys(errores).length > 0) {
      return res.status(400).json({ mensaje: 'Revisa los datos del formulario', errores });
    }

    // 2. Email repetido → 409 Conflict
    if (await Usuario.findOne({ where: { email } })) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' });
    }

    // 3. Guardar el hash, nunca la contraseña. El rol NO se lee del body: el registro público es de clientas
    const password_hash = await bcrypt.hash(password, RONDAS_BCRYPT);
    const usuario = await Usuario.create({ nombre, email, telefono, password_hash, rol: 'cliente' });

    res.status(201).json({ token: firmarToken(usuario), usuario: usuarioPublico(usuario) });
  } catch (err) {
    // Dos registros con el mismo email a la vez: el UNIQUE de la BBDD frena al segundo
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' });
    }
    console.error(err);
    res.status(500).json({ mensaje: 'No se pudo crear la cuenta' });
  }
};

// POST /api/auth/login → comprueba email y contraseña y devuelve el token
const login = async (req, res) => {
  try {
    const email = normalizarEmail(req.body.email);
    const { password } = req.body;

    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ mensaje: 'Escribe tu email y tu contraseña' });
    }

    // El defaultScope oculta el hash: aquí se pide explícitamente con el scope "conPassword"
    const usuario = await Usuario.scope('conPassword').findOne({ where: { email } });
    const coincide = usuario && (await bcrypt.compare(password, usuario.password_hash));

    // Mismo mensaje si no existe el email o si falla la contraseña: así no se puede averiguar qué emails están registrados
    if (!coincide) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
    }

    res.json({ token: firmarToken(usuario), usuario: usuarioPublico(usuario) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ mensaje: 'No se pudo iniciar sesión' });
  }
};

// GET /api/auth/yo (con token) → el front lo usa al recargar para recuperar la sesión
const yo = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.usuario.id);
    // El token puede seguir vivo aunque la cuenta se haya borrado
    if (!usuario) {
      return res.status(401).json({ mensaje: 'La cuenta ya no existe' });
    }
    res.json({ usuario: usuarioPublico(usuario) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ mensaje: 'No se pudo recuperar la sesión' });
  }
};

module.exports = { registro, login, yo };
