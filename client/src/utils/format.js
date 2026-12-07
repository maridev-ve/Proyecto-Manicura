// Textos y formatos que se repiten en varias pantallas: así se ven igual en toda la app

// Los valores de la BBDD están en español "de máquina" (nail_art, no_asistio): aquí, cómo se muestran
export const STYLE_LABELS = {
  francesa: "Francesa",
  minimal: "Minimal",
  nail_art: "Nail art",
  baby_boomer: "Baby boomer",
};

export const MODE_LABELS = {
  local: "En el salón",
  domicilio: "A domicilio",
};

export const STATUS_LABELS = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  completada: "Completada",
  no_asistio: "No asistió",
  cancelada: "Cancelada",
};

// "2026-12-08" → "Mar 8 dic". Se añade T00:00 para que JavaScript la lea en hora local y no en UTC
export const formatDate = (date) => {
  const text = new Date(`${date}T00:00`)
    .toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })
    .replace(",", "")
    .replace(".", "");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// "30.00" (DECIMAL llega como texto) → "30 €"; "22.50" → "22,5 €"
export const formatPrice = (price) =>
  `${Number(price).toLocaleString("es-ES", { maximumFractionDigits: 2 })} €`;

// Fecha de hoy YYYY-MM-DD en hora local (para separar próximas e historial)
export const todayString = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};
