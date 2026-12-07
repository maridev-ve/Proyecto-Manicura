// Regla del nombre comercial: si la manicurista tiene, se muestra; si no, su nombre de usuaria.
const { getDisplayName } = require('../src/utils/displayName');

describe('getDisplayName', () => {
  test('usa el nombre comercial si existe', () => {
    const profile = { business_name: 'Lucía Nails Studio', user: { name: 'Lucía Romero' } };
    expect(getDisplayName(profile)).toBe('Lucía Nails Studio');
  });

  test('usa el nombre de la usuaria si el nombre comercial es null', () => {
    const profile = { business_name: null, user: { name: 'Carmen Vidal' } };
    expect(getDisplayName(profile)).toBe('Carmen Vidal');
  });

  test('usa el nombre de la usuaria si el nombre comercial está vacío o solo tiene espacios', () => {
    expect(getDisplayName({ business_name: '', user: { name: 'Carmen Vidal' } })).toBe('Carmen Vidal');
    expect(getDisplayName({ business_name: '   ', user: { name: 'Carmen Vidal' } })).toBe('Carmen Vidal');
  });

  test('quita los espacios de los extremos del nombre comercial', () => {
    expect(getDisplayName({ business_name: '  Glow Ana ', user: { name: 'Ana Torres' } })).toBe('Glow Ana');
  });

  test('devuelve texto vacío (y no rompe) si no hay perfil o falta la usuaria', () => {
    expect(getDisplayName(null)).toBe('');
    expect(getDisplayName(undefined)).toBe('');
    expect(getDisplayName({ business_name: null })).toBe('');
  });
});
