import { Routes, Route } from "react-router";
import Inicio from "./pages/Inicio";
import Buscar from "./pages/Buscar";
import DetalleDiseno from "./pages/DetalleDiseno";
import Entrar from "./pages/Entrar";
import MisCitas from "./pages/MisCitas";
import NoEncontrada from "./pages/NoEncontrada";
import PerfilManicurista from "./pages/PerfilManicurista";
import Layout from "./components/Layout";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/buscar" element={<Buscar />} />
        <Route path="/diseno/:id" element={<DetalleDiseno />} />
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/citas" element={<MisCitas />} />
        <Route path="/manicurista/:id" element={<PerfilManicurista />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default App;
