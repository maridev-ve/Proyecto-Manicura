import { useEffect, useState } from "react";
import { getDesigns } from "../../services/api";
import DesignCard from "../../components/DesignCard";

// Chips de filtro: "value" es lo que espera la API (Design.STYLES), null = sin filtro
const STYLES = [
  { value: null, label: "Todo" },
  { value: "francesa", label: "Francesa" },
  { value: "minimal", label: "Minimal" },
  { value: "nail_art", label: "Nail art" },
  { value: "baby_boomer", label: "Baby boomer" },
];

const Home = () => {
  const [style, setStyle] = useState(null);
  const [designs, setDesigns] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Al entrar y cada vez que cambia el chip: página 1 y la lista se SUSTITUYE
  useEffect(() => {
    // Si el chip cambia antes de que llegue la respuesta, la vieja se ignora y no pisa a la nueva
    let ignore = false;

    getDesigns({ style, page: 1 })
      .then((data) => {
        if (ignore) return;
        setDesigns(data.designs);
        setPage(1);
        setTotalPages(data.totalPages);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    // Cleanup: React lo ejecuta antes del siguiente efecto (o al salir de la página)
    return () => {
      ignore = true;
    };
  }, [style]);

  // Clic en un chip: se prepara el estado aquí (en el evento) y el useEffect hace la petición
  const changeStyle = (value) => {
    if (value === style) return;
    setStyle(value);
    setDesigns([]);
    setLoading(true);
    setError(null);
  };

  // "Ver más": siguiente página y la lista se AMPLÍA
  const loadMore = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDesigns({ style, page: page + 1 });
      setDesigns((previous) => [...previous, ...data.designs]);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const hasMore = page < totalPages;

  return (
    <section className="px-4 pt-4">
      {/* Chips: fila con scroll horizontal; -mx-4 px-4 deja que lleguen al borde de la pantalla */}
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {STYLES.map(({ value, label }) => (
          <button
            key={label}
            type="button"
            onClick={() => changeStyle(value)}
            className={`shrink-0 rounded-full px-5 py-2 font-medium ${
              style === value ? "bg-gray-900 text-white" : "bg-gray-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="mb-4 text-center text-maroon">{error}</p>}

      {!loading && !error && designs.length === 0 && (
        <p className="text-center text-gray-500">No hay diseños de este estilo todavía.</p>
      )}

      {/* columns-2: cuadrícula tipo Pinterest; cada foto ocupa su altura real */}
      <div className="columns-2 gap-4">
        {designs.map((design) => (
          <DesignCard key={design.id} design={design} />
        ))}
      </div>

      {loading && <p className="py-4 text-center text-gray-500">Cargando…</p>}

      {hasMore && !loading && (
        <button
          type="button"
          onClick={loadMore}
          className="mx-auto my-4 block rounded-full bg-gray-100 px-6 py-3 font-medium"
        >
          Ver más
        </button>
      )}
    </section>
  );
};

export default Home;
