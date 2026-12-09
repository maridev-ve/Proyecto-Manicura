// Registro, login y "quién soy" (/api/auth)
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { signToken } = require('../utils/token');
const { EMAIL_REGEX, PHONE_REGEX, PASSWORD_REGEX } = require('../utils/validators');

const BCRYPT_ROUNDS = 10;

// Lo que se devuelve al front: nunca el hash
const publicUser = ({ id, name, email, phone, role }) => ({ id, name, email, phone, role });

// "Ana@Gmail.com " y "ana@gmail.com" son la misma cuenta
const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

// POST /api/auth/register → crea una cuenta de clienta y devuelve el token
const register = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = normalizeEmail(req.body.email);
    const phone = String(req.body.phone || '').replace(/\s/g, ''); // "612 345 678" → "612345678"
    const { password } = req.body;

    // 1. Validar con las Regex compartidas (las mismas que usan los modelos y los tests)
    const errors = {};
    if (!name) errors.name = 'El nombre es obligatorio';
    if (!EMAIL_REGEX.test(email)) errors.email = 'El email no tiene un formato válido';
    if (!PHONE_REGEX.test(phone)) errors.phone = 'El teléfono debe tener 9 cifras (con +34 opcional)';
    if (typeof password !== 'string' || !PASSWORD_REGEX.test(password)) {
      errors.password = 'La contraseña necesita 8 caracteres, una mayúscula, una minúscula y un número';
    }
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Revisa los datos del formulario', errors });
    }

    // 2. Email repetido → 409 Conflict
    if (await User.findOne({ where: { email } })) {
      return res.status(409).json({ message: 'Ya existe una cuenta con ese email' });
    }

    // 3. Guardar el hash, nunca la contraseña. El rol NO se lee del body: el registro público es de clientas
    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({ name, email, phone, password_hash, role: 'cliente' });

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    // Dos registros con el mismo email a la vez: el UNIQUE de la BBDD frena al segundo
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Ya existe una cuenta con ese email' });
    }
    console.error(err);
    res.status(500).json({ message: 'No se pudo crear la cuenta' });
  }
};

// POST /api/auth/login → comprueba email y contraseña y devuelve el token
const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Escribe tu email y tu contraseña' });
    }

    // El defaultScope oculta el hash: aquí se pide explícitamente con el scope "withPassword"
    const user = await User.scope('withPassword').findOne({ where: { email } });
    const matches = user && (await bcrypt.compare(password, user.password_hash));

    // Mismo mensaje si no existe el email o si falla la contraseña: así no se puede averiguar qué emails están registrados
    if (!matches) {
      return res.status(401).json({ message: 'Email o contraseña incorrectos' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo iniciar sesión' });
  }
};

// GET /api/auth/me (con token) → el front lo usa al recargar para recuperar la sesión
const me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    // El token puede seguir vivo aunque la cuenta se haya borrado
    if (!user) {
      return res.status(401).json({ message: 'La cuenta ya no existe' });
    }
    res.json({ user: publicUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'No se pudo recuperar la sesión' });
  }
};

module.exports = { register, login, me };
