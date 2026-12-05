// Crear y comprobar los JWT en un solo sitio: si cambia la caducidad o el contenido, se toca aquí
const jwt = require('jsonwebtoken');

const { JWT_SECRET } = process.env;
const CADUCIDAD = '7d';

// Sin secreto la API no puede firmar tokens: mejor fallar al arrancar que en el primer login
if (!JWT_SECRET) {
  throw new Error('Falta JWT_SECRET en el .env');
}

// En el token va solo lo imprescindible (id y rol): el token se puede LEER sin el secreto,
// solo no se puede FALSIFICAR. Por eso nunca se meten datos sensibles.
const firmarToken = (usuario) =>
  jwt.sign({ id: usuario.id, rol: usuario.rol }, JWT_SECRET, { expiresIn: CADUCIDAD });

// Devuelve el contenido ({ id, rol, iat, exp }) o lanza un error si está caducado o manipulado
const verificarToken = (token) => jwt.verify(token, JWT_SECRET);

module.exports = { firmarToken, verificarToken };
