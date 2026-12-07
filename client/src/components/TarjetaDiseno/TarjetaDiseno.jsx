import { Link } from "react-router";

// Una tarjeta de la galería: foto con esquinas redondeadas y el título debajo
const TarjetaDiseno = ({ diseno }) => {
  return (
    // break-inside-avoid: en la cuadrícula de columnas, evita que una tarjeta se parta entre dos columnas
    <Link to={`/diseno/${diseno.id}`} className="mb-4 block break-inside-avoid">
      <img
        src={diseno.foto_url}
        alt={diseno.titulo}
        loading="lazy"
        className="w-full rounded-3xl bg-gray-100"
      />
      <p className="mt-2 px-2 text-sm text-gray-600">{diseno.titulo}</p>
    </Link>
  );
};

export default TarjetaDiseno;
