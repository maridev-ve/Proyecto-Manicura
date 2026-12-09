// Middleware para rutas que necesitan sesión: comprueba el token y deja el usuario en req.user
const { verifyToken } = require('../utils/token');

const requireAuth = (req, res, next) => {
  // El front lo envía en la cabecera: Authorization: Bearer <token>
  const [type, token] = (req.headers.authorization || '').split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Necesitas iniciar sesión' });
  }

  try {
    const { id, role } = verifyToken(token);
    req.user = { id, role };
    next(); // todo bien: pasa al controller
  } catch {
    // Caducado, manipulado o firmado con otro secreto: se trata igual
    res.status(401).json({ message: 'Tu sesión no es válida o ha caducado' });
  }
};

// Para rutas de un solo rol, p. ej. router.post('/', requireAuth, requireRole('manicurista'), create)
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({ message: 'No tienes permiso para hacer esto' });
  }
  next();
};

module.exports = { requireAuth, requireRole };
