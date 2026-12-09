import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getDesign } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { STYLE_LABELS, formatPrice } from "../../utils/format";

// /diseno/:id → foto grande, datos del diseño y quién lo hizo, con el botón Reservar
const DesignDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [design, setDesign] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    getDesign(id)
      .then((data) => {
        if (!ignore) setDesign(data.design);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (error) {
    return (
      <section className="px-6 pt-10 text-center">
        <p className="text-maroon">{error}</p>
        <Link to="/" className="mt-4 inline-block underline">
          Volver a la galería
        </Link>
      </section>
    );
  }

  if (!design) return <p className="py-10 text-center text-gray-500">Cargando…</p>;

  const { author } = design;
  // El servicio más barato (el back los manda ordenados por precio) para el "Desde X €"
  const cheapest = author.services[0];
  const modeText = { local: "Salón", domicilio: "A domicilio", ambas: "Salón y domicilio" }[author.mode];
  // Las manicuristas no reservan citas: a ellas no se les enseña el botón
  const canBook = user?.role !== "manicurista";

  return (
    <article className="px-4 pt-4">
      <div className="relative">
        <img
          src={design.photo_url}
          alt={design.title}
          // Sin molde ni fondo: la imagen mide lo que la foto (w-auto + max-w-full), así no quedan huecos
          // a los lados. Si es muy alta, se limita al 75 % de la pantalla y se centra (mx-auto)
          className="mx-auto block h-auto max-h-[75vh] w-auto max-w-full rounded-3xl"
        />
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Volver"
          className="absolute top-4 left-4 flex size-11 items-center justify-center rounded-full bg-white"
        >
          <BackIcon />
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <h1 className="text-3xl font-bold">{design.title}</h1>
        {canBook && (
          <Link
            to={`/diseno/${design.id}/reservar`}
            className="shrink-0 rounded-full bg-maroon px-7 py-3 text-lg font-semibold text-white"
          >
            Reservar
          </Link>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Chip>{STYLE_LABELS[design.style] || design.style}</Chip>
        {design.type && <Chip>{design.type.name}</Chip>}
        <Chip>{design.color}</Chip>
      </div>

      {design.description && <p className="mt-4 text-gray-700">{design.description}</p>}

      {/* La autora enlaza a su perfil público, para ver el resto de sus diseños */}
      <Link
        to={`/manicurista/${author.id}`}
        className="mt-6 flex items-center gap-4 border-t border-gray-200 pt-5"
      >
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-maroon text-2xl font-semibold text-white">
          {author.display_name[0]}
        </span>
        <div>
          <p className="text-lg font-semibold">{author.display_name}</p>
          <p className="text-gray-500">
            {cheapest && `Desde ${formatPrice(cheapest.price)} · ${cheapest.duration_min} min · `}
            {modeText}
          </p>
        </div>
        <svg viewBox="0 0 24 24" className="ml-auto size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </article>
  );
};

const Chip = ({ children }) => (
  <span className="rounded-full bg-gray-100 px-4 py-1.5 first-letter:uppercase">{children}</span>
);

const BackIcon = () => (
  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default DesignDetail;
