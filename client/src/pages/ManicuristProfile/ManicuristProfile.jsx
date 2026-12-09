import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getManicurist } from "../../services/api";
import ProfileAvatar from "../../components/ProfileAvatar";
import DesignCard from "../../components/DesignCard";
import { PROFILE_MODE_LABELS } from "../../utils/format";

// /manicurista/:id (pública) → perfil de una manicurista: cabecera y sus diseños.
// Para reservar, la clienta toca un diseño → detalle → Reservar
const ManicuristProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [manicurist, setManicurist] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    getManicurist(id)
      .then((data) => {
        if (!ignore) setManicurist(data.manicurist);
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
        <Link to="/buscar" className="mt-4 inline-block underline">
          Volver a buscar
        </Link>
      </section>
    );
  }

  if (!manicurist) return <p className="py-10 text-center text-gray-500">Cargando…</p>;

  const { designs } = manicurist;
  const place = [manicurist.city, PROFILE_MODE_LABELS[manicurist.mode]].filter(Boolean).join(" · ");

  return (
    <section className="px-4 pt-4">
      <button
        type="button"
        onClick={() => navigate(-1)}
        aria-label="Volver"
        className="flex size-10 items-center justify-center"
      >
        <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <header className="flex flex-col items-center text-center">
        <ProfileAvatar profile={manicurist} size="size-28" />
        <h1 className="mt-4 text-4xl font-bold">{manicurist.display_name}</h1>

        {place && (
          <p className="mt-2 flex items-center gap-1 text-gray-500">
            <PinIcon /> {place}
          </p>
        )}

        {(manicurist.instagram_url || manicurist.tiktok_url) && (
          <div className="mt-2 flex gap-5 font-semibold">
            {/* rel="noreferrer": enlace externo en pestaña nueva sin dar acceso a nuestra página */}
            {manicurist.instagram_url && (
              <a href={manicurist.instagram_url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                Instagram
              </a>
            )}
            {manicurist.tiktok_url && (
              <a href={manicurist.tiktok_url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                TikTok
              </a>
            )}
          </div>
        )}

        {manicurist.bio && <p className="mt-3 max-w-sm text-gray-700">{manicurist.bio}</p>}

        <p className="mt-3">
          <strong>{designs.length}</strong> {designs.length === 1 ? "diseño" : "diseños"}
        </p>
      </header>

      <h2 className="mt-8 mb-4 border-b border-gray-200 pb-3 text-2xl font-bold">Diseños</h2>

      {designs.length === 0 ? (
        <p className="py-6 text-center text-gray-500">Todavía no ha subido diseños.</p>
      ) : (
        // Columnas tipo Pinterest, como en Inicio: cada foto con su altura real
        <div className="columns-2 gap-4">
          {designs.map((design) => (
            <DesignCard key={design.id} design={design} />
          ))}
        </div>
      )}
    </section>
  );
};

const PinIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export default ManicuristProfile;
