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

// "Ana Martínez" → "Ana M." (como en la agenda de las capturas: más corto y más discreto)
export const shortName = (name = "") => {
  const [first, ...rest] = name.trim().split(/\s+/);
  return rest.length ? `${first} ${rest[0][0]}.` : first;
};

// Etiqueta del día en las listas de citas: "Hoy", "Mañana" o "Mar 8"
export const dayLabel = (date) => {
  const today = todayString();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const pad = (n) => String(n).padStart(2, "0");
  const tomorrowString = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;
  if (date === today) return "Hoy";
  if (date === tomorrowString) return "Mañana";
  return formatDate(date).split(" ").slice(0, 2).join(" "); // "Mar 8 dic" → "Mar 8"
};

// ¿La fecha cae en la semana actual (de lunes a domingo)?
export const isThisWeek = (date) => {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const nextMonday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
  const day = new Date(`${date}T00:00`);
  return day >= monday && day < nextMonday;
};

// "@usuario": el de Instagram si lo tiene; si no, la parte del email antes de la @ (solo en el perfil propio)
export const getHandle = (profile) => {
  const fromInstagram = profile.instagram_url?.match(/instagram\.com\/([^/?]+)/)?.[1];
  return fromInstagram || profile.user?.email?.split("@")[0] || "";
};

// Modalidad del perfil de la manicurista (incluye "ambas", que en la cita no existe)
export const PROFILE_MODE_LABELS = {
  local: "En salón",
  domicilio: "A domicilio",
  ambas: "En salón y a domicilio",
};
