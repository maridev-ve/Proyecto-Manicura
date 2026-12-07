import { useState } from "react";
import { NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth";

// Clases comunes de cada pestaña; la activa lleva el borde granate de las capturas
const tabClass = ({ isActive }) =>
  `flex h-12 items-center justify-center gap-2 rounded-full border-2 px-6 ${
    isActive ? "border-maroon" : "border-transparent"
  }`;

const BottomNav = () => {
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
  };

  return (
    <nav className="fixed inset-x-0 bottom-0 mx-auto flex h-20 w-full max-w-md items-center justify-around border-t border-gray-200 bg-white">
      <NavLink to="/" end className={tabClass} aria-label="Inicio">
        <HomeIcon />
      </NavLink>

      <NavLink to="/buscar" className={tabClass} aria-label="Buscar">
        <SearchIcon />
      </NavLink>

      {/* Mientras se comprueba el token guardado, hueco vacío: así no parpadea "Entrar" al recargar con sesión */}
      {loading ? (
        <span className="size-10" />
      ) : user ? (
        <>
          {/* Cada rol ve su pestaña: la clienta, sus citas; la manicurista, su panel */}
          {user.role === "manicurista" ? (
            <NavLink to="/panel" className={tabClass} aria-label="Mi panel">
              <PanelIcon />
            </NavLink>
          ) : (
            <NavLink to="/citas" className={tabClass} aria-label="Mis citas">
              <CalendarIcon />
            </NavLink>
          )}

          {/* Avatar con la inicial: al pulsarlo se abre el menú de cuenta */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-label="Mi cuenta"
              className="flex size-10 items-center justify-center rounded-full bg-blush font-semibold text-maroon"
            >
              {user.name[0].toUpperCase()}
            </button>

            {menuOpen && (
              <div className="absolute right-0 bottom-14 w-52 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg">
                <p className="truncate px-3 py-2 text-sm text-gray-500">{user.name}</p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-xl px-3 py-2 text-left hover:bg-gray-100"
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <NavLink
          to="/entrar"
          className={(state) => `${tabClass(state)} bg-gray-100`}
        >
          <UserIcon />
          Entrar
        </NavLink>
      )}
    </nav>
  );
};

// Iconos SVG en línea: sin librería extra; stroke="currentColor" toma el color del texto
const Icon = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    className="size-7"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const HomeIcon = () => (
  <Icon>
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
  </Icon>
);

const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </Icon>
);

const CalendarIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Icon>
);

const PanelIcon = () => (
  <Icon>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </Icon>
);

const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
);

export default BottomNav;
