const { toSearchWords } = require('../src/utils/search');

describe('toSearchWords (texto del buscador)', () => {
  test('pasa a minúsculas y separa en palabras', () => {
    expect(toSearchWords('Francesa NUDE')).toEqual(['francesa', 'nude']);
  });

  test('quita las tildes pero conserva la ñ', () => {
    expect(toSearchWords('Lucía Uñas Rosé')).toEqual(['lucia', 'uñas', 'rose']);
  });

  test('ignora espacios de más', () => {
    expect(toSearchWords('   rojo    cereza  ')).toEqual(['rojo', 'cereza']);
  });

  test('vacío, solo espacios o sin texto → ninguna palabra', () => {
    expect(toSearchWords('')).toEqual([]);
    expect(toSearchWords('    ')).toEqual([]);
    expect(toSearchWords(undefined)).toEqual([]);
  });

  test('como mucho 5 palabras', () => {
    expect(toSearchWords('a b c d e f g')).toHaveLength(5);
  });
});
