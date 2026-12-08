// Búsqueda de texto "permisiva" para el buscador: sin distinguir mayúsculas ni tildes y con varias palabras.
const { Op, fn, col, where } = require('sequelize');

const MAX_LENGTH = 50; // tope del texto, para no mandar a Postgres búsquedas enormes
const MAX_WORDS = 5;
const ACCENTS = 'áéíóúàèìòùäëïöü';
const PLAIN = 'aeiouaeiouaeiou';

// "  Uñas  FRANCÉSAS " → ['uñas', 'francesas']: minúsculas, sin tildes (la ñ se queda) y separado en palabras.
// Función pura (no toca la BBDD): por eso se puede probar con tests
const toSearchWords = (text) =>
  String(text || '')
    .slice(0, MAX_LENGTH)
    .toLowerCase()
    .replace(/[áéíóúàèìòùäëïöü]/g, (letter) => PLAIN[ACCENTS.indexOf(letter)])
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, MAX_WORDS);

// Condición SQL: "la columna, en minúsculas y sin tildes, contiene la palabra".
// translate() viene de serie en Postgres (no hace falta instalar extensiones como unaccent)
const columnContains = (column, word) =>
  where(fn('translate', fn('lower', col(column)), ACCENTS, PLAIN), { [Op.like]: `%${word}%` });

// Cada palabra tiene que aparecer en ALGUNA de las columnas (Op.or),
// y tienen que aparecer TODAS las palabras (Op.and): "francesa nude" = francesa Y nude.
// extra(word) permite añadir condiciones propias de cada modelo (p. ej. el estilo, que es un ENUM)
const matchAllWords = (words, columns, extra = () => []) => ({
  [Op.and]: words.map((word) => ({
    [Op.or]: [...columns.map((column) => columnContains(column, word)), ...extra(word)],
  })),
});

module.exports = { toSearchWords, matchAllWords };
