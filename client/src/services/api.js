// Todas las llamadas a la API en un solo sitio: si cambia la URL o el formato, se toca aquí

// Pide una página de diseños, opcionalmente filtrada por estilo
export const getDesigns = async ({ style, page = 1, limit = 10 } = {}) => {
  // URLSearchParams arma "?style=francesa&page=2" y escapa los valores
  const params = new URLSearchParams({ page, limit });
  if (style) params.set("style", style);

  const res = await fetch(`/api/designs?${params}`);
  if (!res.ok) throw new Error("No se pudieron cargar los diseños");
  return res.json(); // { designs, total, page, totalPages }
};
