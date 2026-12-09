// Reglas de negocio de las citas como funciones puras (sin BBDD ni Express):
// así se pueden probar con tests unitarios pasándoles datos inventados.

const HOURS_TO_CANCEL = 24;

// Une "2026-12-10" y "11:00" (o "11:00:00") en un Date con la hora del servidor.
// Limitación v1: en local coincide con la hora de España; en un servidor en UTC habría 1 h de diferencia.
const toDateTime = (date, startTime) => new Date(`${date}T${startTime.slice(0, 5)}:00`);

// Regla de las 24 h: la clienta solo puede cancelar desde la app si faltan 24 h o más.
// "now" se recibe como parámetro para que los tests puedan fijar el momento actual.
const canClientCancel = (date, startTime, now = new Date()) => {
  const msLeft = toDateTime(date, startTime) - now;
  return msLeft >= HOURS_TO_CANCEL * 60 * 60 * 1000;
};

// Fecha de hoy en formato YYYY-MM-DD según la hora local (toISOString usaría UTC y podría dar "ayer")
const todayString = (now = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// ¿La manicurista ofrece esta modalidad? Su perfil dice 'local', 'domicilio' o 'ambas'
const isModeOffered = (profileMode, requestedMode) =>
  profileMode === 'ambas' || profileMode === requestedMode;

module.exports = { canClientCancel, todayString, isModeOffered, HOURS_TO_CANCEL };
