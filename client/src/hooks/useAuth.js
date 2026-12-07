import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// Atajo para leer la sesión: const { user, login, logout } = useAuth();
export const useAuth = () => {
  const context = useContext(AuthContext);
  // Si alguien usa useAuth fuera de <AuthProvider>, mejor un error claro que un "undefined" misterioso
  if (!context) throw new Error("useAuth tiene que usarse dentro de <AuthProvider>");
  return context;
};
