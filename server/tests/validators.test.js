// Tests de las Regex compartidas: las usan los modelos (al guardar) y el registro (al validar el formulario).
// test.each recibe una tabla de casos y ejecuta el mismo test con cada uno: "%s" se sustituye por el valor.
const {
  EMAIL_REGEX,
  PHONE_REGEX,
  PASSWORD_REGEX,
  TIME_REGEX,
  INSTAGRAM_REGEX,
  TIKTOK_REGEX,
} = require('../src/utils/validators');

describe('EMAIL_REGEX', () => {
  test.each(['ana@gmail.com', 'lucia@sunglow.dev', 'ana.lopez+citas@correo.es'])('acepta %s', (email) => {
    expect(EMAIL_REGEX.test(email)).toBe(true);
  });

  test.each([
    'anagmail.com', // sin @
    'ana@gmail', // sin extensión
    'ana@gmail.c', // extensión de 1 letra
    'ana @gmail.com', // con espacio
    '', // vacío
  ])('rechaza "%s"', (email) => {
    expect(EMAIL_REGEX.test(email)).toBe(false);
  });
});

describe('PHONE_REGEX', () => {
  test.each([
    '612345678', // móvil
    '712345678', // móvil que empieza por 7
    '912345678', // fijo
    '+34612345678', // con prefijo
  ])('acepta %s', (phone) => {
    expect(PHONE_REGEX.test(phone)).toBe(true);
  });

  test.each([
    '61234567', // 8 cifras
    '6123456789', // 10 cifras
    '512345678', // empieza por 5
    '61234567a', // con letra
    '+33612345678', // prefijo que no es español
  ])('rechaza %s', (phone) => {
    expect(PHONE_REGEX.test(phone)).toBe(false);
  });
});

describe('PASSWORD_REGEX', () => {
  test.each(['Sunglow123', 'Manicura2026', 'aB3aB3aB'])('acepta %s', (password) => {
    expect(PASSWORD_REGEX.test(password)).toBe(true);
  });

  test.each([
    ['sunglow123', 'sin mayúscula'],
    ['SUNGLOW123', 'sin minúscula'],
    ['Sunglowww', 'sin número'],
    ['Sun12', 'menos de 8 caracteres'],
  ])('rechaza %s (%s)', (password) => {
    expect(PASSWORD_REGEX.test(password)).toBe(false);
  });
});

describe('TIME_REGEX', () => {
  test.each(['09:00', '00:00', '23:59', '10:30:00', '23:59:59'])('acepta %s', (time) => {
    expect(TIME_REGEX.test(time)).toBe(true);
  });

  test.each(['24:00', '9:00', '10:60', '10:00:60', 'diez'])('rechaza %s', (time) => {
    expect(TIME_REGEX.test(time)).toBe(false);
  });
});

describe('Redes sociales', () => {
  test.each(['https://instagram.com/lucianails.studio', 'https://www.instagram.com/carmen.manicura/'])(
    'INSTAGRAM_REGEX acepta %s',
    (url) => {
      expect(INSTAGRAM_REGEX.test(url)).toBe(true);
    }
  );

  test.each(['http://instagram.com/lucianails', 'https://instagram.com/', 'https://facebook.com/lucianails'])(
    'INSTAGRAM_REGEX rechaza %s',
    (url) => {
      expect(INSTAGRAM_REGEX.test(url)).toBe(false);
    }
  );

  test('TIKTOK_REGEX acepta un perfil con @', () => {
    expect(TIKTOK_REGEX.test('https://tiktok.com/@glow.ana')).toBe(true);
  });

  test('TIKTOK_REGEX rechaza un perfil sin @', () => {
    expect(TIKTOK_REGEX.test('https://tiktok.com/glow.ana')).toBe(false);
  });
});
