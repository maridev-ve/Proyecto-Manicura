// Todas las llamadas a la API en un solo sitio: si cambia la URL o el formato, se toca aquí

// Petición genérica: añade el token si lo hay, envía JSON (o FormData con archivos)
// y convierte los errores de la API en excepciones
const request = async (path, { method = "GET", body, token } = {}) => {
  const headers = {};
  // FormData (formularios con foto) se envía tal cual: el navegador pone él solo el Content-Type
  // multipart con su "boundary". Si lo pusiéramos a mano, el back no sabría separar los campos.
  const isFormData = body instanceof FormData;
  if (body && !isFormData) headers["Content-Type"] = "application/json";
  // Las rutas protegidas del back (requireAuth) esperan: Authorization: Bearer <token>
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body && !isFormData ? JSON.stringify(body) : body,
  });

  // Si el servidor está caído (o es un 204 sin contenido), la respuesta puede no ser JSON
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // La API responde { message, errors }: se guardan en el error para que el formulario los muestre
    const error = new Error(data.message || "Algo ha fallado. Inténtalo de nuevo");
    error.status = res.status;
    error.errors = data.errors || {};
    throw error;
  }
  return data;
};

// --- Diseños ---

// Pide una página de diseños, opcionalmente filtrada por estilo y/o por texto (q)
export const getDesigns = ({ style, q, page = 1, limit = 10 } = {}) => {
  // URLSearchParams arma "?style=francesa&q=rojo&page=2" y escapa los valores (espacios, tildes…)
  const params = new URLSearchParams({ page, limit });
  if (style) params.set("style", style);
  if (q) params.set("q", q);
  return request(`/designs?${params}`); // { designs, total, page, totalPages }
};

// --- Sesión ---

export const loginRequest = (email, password) =>
  request("/auth/login", { method: "POST", body: { email, password } }); // { token, user }

export const registerRequest = ({ name, email, phone, password }) =>
  request("/auth/register", { method: "POST", body: { name, email, phone, password } }); // { token, user }

export const getMe = (token) => request("/auth/me", { token }); // { user }

// --- Detalle de diseño ---

export const getDesign = (id) => request(`/designs/${id}`); // { design } con su autora y sus servicios

// --- Citas ---

// Clienta
export const createAppointment = (token, data) =>
  request("/appointments", { method: "POST", body: data, token }); // { appointment }

export const getMyAppointments = (token) => request("/appointments/mine", { token }); // { appointments }

export const cancelAppointment = (token, id) =>
  request(`/appointments/${id}/cancel`, { method: "PUT", token }); // { appointment }

// Manicurista
export const getSchedule = (token) => request("/appointments/schedule", { token }); // { appointments }

export const updateAppointmentStatus = (token, id, status) =>
  request(`/appointments/${id}/status`, { method: "PUT", body: { status }, token }); // { appointment }

// --- Gestión de diseños (manicurista) ---

export const getServiceTypes = () => request("/service-types"); // { serviceTypes }

export const getMyDesigns = (token) => request("/designs/mine", { token }); // { designs }

// formData: título, estilo, tipo, color, descripción y la foto en el campo "photo"
export const createDesign = (token, formData) =>
  request("/designs", { method: "POST", body: formData, token }); // { design }

export const updateDesign = (token, id, formData) =>
  request(`/designs/${id}`, { method: "PUT", body: formData, token }); // { design }

export const deleteDesign = (token, id) => request(`/designs/${id}`, { method: "DELETE", token });

export const getMyProfile = (token) => request("/manicurists/me", { token }); // { profile }

// --- Manicuristas (públicas) ---

// Sin q: todas las que tienen diseños (colecciones de Buscar). Con q: las que coinciden con el texto
export const getManicurists = (q) =>
  request(q ? `/manicurists?${new URLSearchParams({ q })}` : "/manicurists"); // { manicurists } con sus últimos diseños

export const getManicurist = (id) => request(`/manicurists/${id}`); // { manicurist } con todos sus diseños
