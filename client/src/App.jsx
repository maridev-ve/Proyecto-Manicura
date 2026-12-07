import { Routes, Route, Navigate } from "react-router";
import Home from "./pages/Home";
import Search from "./pages/Search";
import DesignDetail from "./pages/DesignDetail";
import Login from "./pages/Login";
import MyAppointments from "./pages/MyAppointments";
import BookAppointment from "./pages/BookAppointment";
import MyProfile from "./pages/MyProfile";
import DesignForm from "./pages/DesignForm";
import NotFound from "./pages/NotFound";
import ManicuristProfile from "./pages/ManicuristProfile";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

// Las URLs se quedan en español: son lo que ve la usuaria en el navegador
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Públicas: la galería se ve sin login */}
        <Route path="/" element={<Home />} />
        <Route path="/buscar" element={<Search />} />
        <Route path="/diseno/:id" element={<DesignDetail />} />
        <Route path="/manicurista/:id" element={<ManicuristProfile />} />
        <Route path="/entrar" element={<Login />} />

        {/* Solo clientas */}
        <Route element={<ProtectedRoute roles={["cliente"]} />}>
          <Route path="/citas" element={<MyAppointments />} />
          <Route path="/diseno/:id/reservar" element={<BookAppointment />} />
        </Route>

        {/* Solo manicuristas */}
        <Route element={<ProtectedRoute roles={["manicurista"]} />}>
          <Route path="/perfil" element={<MyProfile />} />
          <Route path="/perfil/disenos/nuevo" element={<DesignForm />} />
          <Route path="/perfil/disenos/:id/editar" element={<DesignForm />} />
          {/* El antiguo /panel ahora es el perfil */}
          <Route path="/panel" element={<Navigate to="/perfil" replace />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
