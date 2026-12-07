import { Link } from "react-router";

// Una tarjeta de la galería: foto con esquinas redondeadas y el título debajo
const DesignCard = ({ design }) => {
  return (
    // break-inside-avoid: en la cuadrícula de columnas, evita que una tarjeta se parta entre dos columnas
    <Link to={`/diseno/${design.id}`} className="mb-4 block break-inside-avoid">
      <img
        src={design.photo_url}
        alt={design.title}
        loading="lazy"
        className="w-full rounded-3xl bg-gray-100"
      />
      <p className="mt-2 px-2 text-sm text-gray-600">{design.title}</p>
    </Link>
  );
};

export default DesignCard;
