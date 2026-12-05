// Middleware para rutas que necesitan sesión: comprueba el token y deja el usuario en req.usuario
const { verificarToken } = require('../utils/token');

const requiereSesion = (req, res, next) => {
  // El front lo envía en la cabecera: Authorization: Bearer <token>
  const [tipo, token] = (req.headers.authorization || '').split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Necesitas iniciar sesión' });
  }

  try {
    const { id, rol } = verificarToken(token);
    req.usuario = { id, rol };
    next(); // todo bien: pasa al controller
  } catch {
    // Caducado, manipulado o firmado con otro secreto: se trata igual
    res.status(401).json({ mensaje: 'Tu sesión no es válida o ha caducado' });
  }
};

// Para rutas de un solo rol, p. ej. router.post('/', requiereSesion, soloRol('manicurista'), crear)
const soloRol = (...roles) => (req, res, next) => {
  if (!roles.includes(req.usuario?.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permiso para hacer esto' });
  }
  next();
};

module.exports = { requiereSesion, soloRol };
