// Tests de los formatos que se ven en la app (fechas y precios).
// Vitest: misma sintaxis que Jest; los imports explícitos evitan configurar globales en ESLint.
import { describe, test, expect } from "vitest";
import { formatDate, formatPrice, STATUS_LABELS, STYLE_LABELS, MODE_LABELS } from "./format";

describe("formatDate", () => {
  test('convierte "2026-12-08" en "Mar 8 dic", como en las capturas', () => {
    expect(formatDate("2026-12-08")).toBe("Mar 8 dic");
  });

  test("empieza en mayúscula y quita la coma y el punto que añade el navegador", () => {
    expect(formatDate("2026-12-12")).toBe("Sáb 12 dic");
  });

  test("funciona al cambiar de año", () => {
    expect(formatDate("2027-01-03")).toBe("Dom 3 ene");
  });
});

describe("formatPrice", () => {
  test("quita los decimales a cero que llegan de la BBDD", () => {
    expect(formatPrice("30.00")).toBe("30 €");
  });

  test("usa coma decimal, como en España", () => {
    expect(formatPrice("22.50")).toBe("22,5 €");
  });

  test("acepta números además de texto", () => {
    expect(formatPrice(45)).toBe("45 €");
  });
});

describe("Etiquetas", () => {
  test("traduce los valores de la BBDD a texto para la usuaria", () => {
    expect(STATUS_LABELS.no_asistio).toBe("No asistió");
    expect(STYLE_LABELS.nail_art).toBe("Nail art");
    expect(MODE_LABELS.domicilio).toBe("A domicilio");
  });
});
