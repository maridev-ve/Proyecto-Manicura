import { Routes, Route } from "react-router";
import Home from "./pages/Home";
import Search from "./pages/Search";
import DesignDetail from "./pages/DesignDetail";
import Login from "./pages/Login";
import MyAppointments from "./pages/MyAppointments";
import NotFound from "./pages/NotFound";
import ManicuristProfile from "./pages/ManicuristProfile";
import Layout from "./components/Layout";

// Las URLs se quedan en español: son lo que ve la usuaria en el navegador
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/buscar" element={<Search />} />
        <Route path="/diseno/:id" element={<DesignDetail />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/citas" element={<MyAppointments />} />
        <Route path="/manicurista/:id" element={<ManicuristProfile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
