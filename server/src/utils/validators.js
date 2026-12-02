// Expresiones regulares compartidas por los modelos y, más adelante,
// por el registro/login y los tests unitarios.

// algo@dominio.ext
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Móvil o fijo español: 9 cifras que empiezan por 6, 7, 8 o 9, con +34 opcional.
const TELEFONO_REGEX = /^(\+34)?[6789]\d{8}$/;

// Mínimo 8 caracteres, con al menos una mayúscula, una minúscula y un número.
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const INSTAGRAM_REGEX = /^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._]{1,30}\/?$/;
const TIKTOK_REGEX = /^https:\/\/(www\.)?tiktok\.com\/@[A-Za-z0-9._]{2,24}\/?$/;

// HH:MM o HH:MM:SS (formato TIME de PostgreSQL)
const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

module.exports = {
  EMAIL_REGEX,
  TELEFONO_REGEX,
  PASSWORD_REGEX,
  INSTAGRAM_REGEX,
  TIKTOK_REGEX,
  HORA_REGEX,
};
