import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { getMe, loginRequest, registerRequest } from "../services/api";

const TOKEN_KEY = "sunglow_token";

// Envuelve la app (en main.jsx): cualquier componente puede leer la sesión con useAuth()
const AuthProvider = ({ children }) => {
  // El token se guarda en localStorage para que la sesión sobreviva a recargar la página
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  // Si hay token guardado, al arrancar todavía no sabemos quién es: hay que preguntarlo a /me
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  // Al cargar la app (o recargar): si hay token, se recupera el usuario con GET /api/auth/me
  useEffect(() => {
    if (!token || user) return;
    let ignore = false;

    getMe(token)
      .then((data) => {
        if (!ignore) setUser(data.user);
      })
      .catch(() => {
        // Token caducado, manipulado o de una cuenta borrada: se descarta
        if (ignore) return;
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [token, user]);

  // Guarda la sesión que devuelve el back tras login o registro
  const saveSession = ({ token: newToken, user: newUser }) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const login = async (email, password) => {
    const data = await loginRequest(email, password);
    saveSession(data);
    return data.user;
  };

  const register = async (fields) => {
    const data = await registerRequest(fields);
    saveSession(data);
    return data.user;
  };

  // El JWT no se puede "anular" en el servidor: cerrar sesión es olvidarlo en el navegador
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  const value = { user, token, loading, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
