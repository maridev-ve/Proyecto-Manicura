// Crear y comprobar los JWT en un solo sitio: si cambia la caducidad o el contenido, se toca aquí
const jwt = require('jsonwebtoken');

const { JWT_SECRET } = process.env;
const EXPIRES_IN = '7d';

// Sin secreto la API no puede firmar tokens: mejor fallar al arrancar que en el primer login
if (!JWT_SECRET) {
  throw new Error('Falta JWT_SECRET en el .env');
}

// En el token va solo lo imprescindible (id y role): el token se puede LEER sin el secreto,
// solo no se puede FALSIFICAR. Por eso nunca se meten datos sensibles.
const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: EXPIRES_IN });

// Devuelve el contenido ({ id, role, iat, exp }) o lanza un error si está caducado o manipulado
const verifyToken = (token) => jwt.verify(token, JWT_SECRET);

module.exports = { signToken, verifyToken };
