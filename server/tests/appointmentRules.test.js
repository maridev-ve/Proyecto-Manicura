// Reglas de las citas. "now" se pasa a mano: así el test da siempre el mismo resultado,
// lo ejecutes hoy o dentro de un año (si usara la hora real, el test caducaría).
const { canClientCancel, isModeOffered, todayString } = require('../src/utils/appointmentRules');

describe('canClientCancel (regla de las 24 h)', () => {
  // Cita el 10 de diciembre a las 11:00
  const DATE = '2026-12-10';
  const TIME = '11:00';

  test('permite cancelar con más de 24 h de antelación', () => {
    const now = new Date('2026-12-09T10:00:00'); // faltan 25 h
    expect(canClientCancel(DATE, TIME, now)).toBe(true);
  });

  test('permite cancelar justo a 24 h (el límite cuenta como permitido)', () => {
    const now = new Date('2026-12-09T11:00:00'); // faltan 24 h exactas
    expect(canClientCancel(DATE, TIME, now)).toBe(true);
  });

  test('no permite cancelar con menos de 24 h', () => {
    const now = new Date('2026-12-09T11:01:00'); // faltan 23 h 59 min
    expect(canClientCancel(DATE, TIME, now)).toBe(false);
  });

  test('no permite cancelar una cita que ya ha pasado', () => {
    const now = new Date('2026-12-11T09:00:00');
    expect(canClientCancel(DATE, TIME, now)).toBe(false);
  });

  test('acepta la hora con segundos, como la devuelve Postgres ("11:00:00")', () => {
    const now = new Date('2026-12-09T10:00:00');
    expect(canClientCancel(DATE, '11:00:00', now)).toBe(true);
  });
});

describe('isModeOffered', () => {
  test('una manicurista con modalidad "ambas" acepta salón y domicilio', () => {
    expect(isModeOffered('ambas', 'local')).toBe(true);
    expect(isModeOffered('ambas', 'domicilio')).toBe(true);
  });

  test('"local" solo acepta citas en el salón', () => {
    expect(isModeOffered('local', 'local')).toBe(true);
    expect(isModeOffered('local', 'domicilio')).toBe(false);
  });

  test('"domicilio" solo acepta citas a domicilio', () => {
    expect(isModeOffered('domicilio', 'domicilio')).toBe(true);
    expect(isModeOffered('domicilio', 'local')).toBe(false);
  });
});

describe('todayString', () => {
  test('devuelve la fecha en formato YYYY-MM-DD con ceros a la izquierda', () => {
    expect(todayString(new Date('2026-03-05T12:00:00'))).toBe('2026-03-05');
  });

  test('usa la fecha local, no la de UTC (a las 00:30 sigue siendo "hoy")', () => {
    expect(todayString(new Date('2026-12-07T00:30:00'))).toBe('2026-12-07');
  });
});
