import { createContext } from "react";

// El "canal" por el que viaja la sesión a toda la app.
// Va en su propio archivo para que AuthProvider.jsx solo exporte un componente (lo pide Vite para el recargado en caliente)
export const AuthContext = createContext(null);
