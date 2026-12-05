// Todas las llamadas a la API en un solo sitio: si cambia la URL o el formato, se toca aquí

// Pide una página de diseños, opcionalmente filtrada por estilo
export const getDisenos = async ({ estilo, page = 1, limit = 10 } = {}) => {
  // URLSearchParams arma "?estilo=francesa&page=2" y escapa los valores
  const params = new URLSearchParams({ page, limit });
  if (estilo) params.set("estilo", estilo);

  const res = await fetch(`/api/disenos?${params}`);
  if (!res.ok) throw new Error("No se pudieron cargar los diseños");
  return res.json(); // { disenos, total, page, totalPages }
};
