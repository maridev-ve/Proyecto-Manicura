import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth";

// "Portero" de rutas: se usa como ruta padre en App.jsx y deja pasar a sus rutas hijas solo si hay sesión
// (y, si se indica, el rol correcto). Ej.: <Route element={<ProtectedRoute roles={["cliente"]} />}>
//
// OJO: esto solo cuida la experiencia en el front (no enseñar pantallas que no tocan).
// La seguridad de verdad está en el back: requireAuth y requireRole rechazan la petición aunque alguien se salte esto.
const ProtectedRoute = ({ roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Al recargar con token guardado, todavía se está preguntando a /me quién es: esperar antes de decidir
  if (loading) {
    return <p className="py-10 text-center text-gray-500">Cargando…</p>;
  }

  // Sin sesión → a Entrar, recordando a dónde quería ir (Login.jsx la devuelve aquí al terminar)
  if (!user) {
    return <Navigate to="/entrar" replace state={{ from: location.pathname }} />;
  }

  // Con sesión pero sin el rol necesario → a Inicio
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // Todo bien: <Outlet /> pinta la ruta hija que toque
  return <Outlet />;
};

export default ProtectedRoute;
