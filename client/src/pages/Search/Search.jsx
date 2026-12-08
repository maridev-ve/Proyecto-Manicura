import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { getDesigns, getManicurists } from "../../services/api";
import DesignCard from "../../components/DesignCard";
import ProfileAvatar from "../../components/ProfileAvatar";
import { STYLE_LABELS } from "../../utils/format";

const SLIDES = 5; // diseños en el carrusel
const SLIDE_MS = 4000; // cada cuánto pasa solo

// /buscar → sin texto: carrusel + una colección por manicurista. Con texto (?q=): resultados.
// El texto va en la URL: así el buscador de /perfil puede mandar aquí, y atrás/recargar lo conservan
const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim() || "";
  // Lo que se está escribiendo; la búsqueda solo se lanza al pulsar Enter (no en cada letra)
  const [text, setText] = useState(q);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = text.trim();
    setSearchParams(value ? { q: value } : {});
  };

  const clear = () => {
    setText("");
    setSearchParams({});
  };

  const searchBox = (
    <form onSubmit={handleSubmit} role="search" className="relative">
      <SearchIcon />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Buscar diseños de uñas"
        aria-label="Buscar diseños de uñas"
        enterKeyHint="search"
        className="h-14 w-full rounded-2xl border-2 border-gray-200 bg-white pr-4 pl-12 text-lg shadow-sm outline-none focus:border-maroon"
      />
    </form>
  );

  // key={q}: al cambiar de búsqueda, React crea los resultados de cero (estado limpio, página 1)
  return q ? (
    <section className="px-4 pt-4">
      {searchBox}
      <Results key={q} q={q} onClear={clear} />
    </section>
  ) : (
    <section>
      <Hero searchBox={searchBox} />
      <Collections />
    </section>
  );
};

// ---------- Carrusel ----------

const Hero = ({ searchBox }) => {
  const [slides, setSlides] = useState([]);
  const [current, setCurrent] = useState(0);
  // useRef: acceso directo a la tira de fotos para moverla con scrollTo y leer por dónde va
  const trackRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    getDesigns({ limit: SLIDES })
      .then((data) => {
        if (!ignore) setSlides(data.designs);
      })
      .catch(() => {}); // si falla, queda solo el buscador: la página sigue siendo usable
    return () => {
      ignore = true;
    };
  }, []);

  // Las fotos van en fila dentro de una caja con scroll horizontal y "scroll-snap": el navegador
  // ya sabe deslizar con el dedo (o con el trackpad) y el snap hace que siempre pare en una foto entera.
  // Al deslizar, se calcula qué foto se ve dividiendo lo desplazado entre el ancho de una foto
  const handleScroll = () => {
    const track = trackRef.current;
    setCurrent(Math.round(track.scrollLeft / track.clientWidth));
  };

  const goTo = (index) => {
    const track = trackRef.current;
    track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  };

  // Pasa solo: cada 4 s se desplaza a la siguiente (y de la última vuelve a la primera).
  // Depende de "current": si la usuaria desliza a mano, el contador vuelve a empezar y no salta enseguida.
  // El cleanup para el intervalo al salir de la página o antes de crear el siguiente
  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => {
      const track = trackRef.current;
      const next = (Math.round(track.scrollLeft / track.clientWidth) + 1) % slides.length;
      track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
    }, SLIDE_MS);
    return () => clearInterval(timer);
  }, [slides.length, current]);

  return (
    <div className="relative h-[62vh] max-h-[560px] min-h-[380px]">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex size-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {slides.map((design) => (
          <Link
            key={design.id}
            to={`/diseno/${design.id}`}
            className="relative size-full shrink-0 snap-center"
          >
            {/* Aquí sí se recorta (object-cover): es una portada y tiene que llenar el hueco */}
            <img src={design.photo_url} alt={design.title} className="size-full object-cover" />
            {/* Texto sin caja: blanco con sombra para que se lea sobre cualquier foto */}
            <div className="absolute inset-x-0 bottom-12 px-6 text-center text-white text-shadow-lg/40">
              <p className="text-lg font-medium">{STYLE_LABELS[design.style] || design.style}</p>
              <p className="mt-1 text-3xl leading-tight font-bold">{design.title}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="absolute inset-x-4 top-4 z-10">{searchBox}</div>

      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center gap-2">
          {slides.map((design, i) => (
            <button
              key={design.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ver diseño ${i + 1}`}
              aria-current={i === current}
              className={`size-2.5 rounded-full shadow ${i === current ? "bg-white" : "bg-white/50"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ---------- Colecciones (una por manicurista) ----------

const Collections = () => {
  const [manicurists, setManicurists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    getManicurists()
      .then((data) => {
        if (!ignore) setManicurists(data.manicurists);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <p className="py-8 text-center text-gray-500">Cargando…</p>;
  if (error) return <p className="py-8 text-center text-maroon">{error}</p>;

  return (
    <div className="px-4">
      {manicurists.map((manicurist) => (
        <section key={manicurist.id} className="mt-7">
          {/* Toda la cabecera es el enlace (más fácil de tocar en el móvil que solo la flechita) */}
          <Link to={`/manicurista/${manicurist.id}`} className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-gray-500">Ideas de</p>
              <h2 className="truncate text-2xl font-bold">{manicurist.display_name}</h2>
            </div>
            <span className="pb-1" aria-hidden="true">
              <ChevronIcon />
            </span>
          </Link>

          {/* 4 fotos pegadas en una tira con las esquinas exteriores redondeadas, como en la captura */}
          <div className="mt-3 grid grid-cols-4 gap-0.5 overflow-hidden rounded-3xl">
            {manicurist.designs.map((design) => (
              <Link key={design.id} to={`/diseno/${design.id}`}>
                <img
                  src={design.photo_url}
                  alt={design.title}
                  loading="lazy"
                  className="aspect-[3/4] w-full object-cover"
                />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

// ---------- Resultados de búsqueda ----------

const Results = ({ q, onClear }) => {
  const [manicurists, setManicurists] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    // Las dos búsquedas a la vez: manicuristas (por nombre, ciudad, bio) y diseños
    Promise.all([getManicurists(q), getDesigns({ q })])
      .then(([manicuristsData, data]) => {
        if (ignore) return;
        setManicurists(manicuristsData.manicurists);
        setDesigns(data.designs);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [q]);

  const loadMore = async () => {
    setLoading(true);
    try {
      const data = await getDesigns({ q, page: page + 1 });
      setDesigns((previous) => [...previous, ...data.designs]);
      setPage(data.page);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mt-5 mb-4 flex items-baseline justify-between gap-4">
        <h1 className="min-w-0 truncate text-xl font-bold">Resultados para «{q}»</h1>
        <button type="button" onClick={onClear} className="shrink-0 text-gray-500 underline">
          Limpiar
        </button>
      </div>

      {error && <p className="mb-4 text-center text-maroon">{error}</p>}

      {!loading && !error && designs.length === 0 && manicurists.length === 0 && (
        <p className="py-8 text-center text-gray-500">
          No encontramos nada. Prueba con un color, un estilo, un tipo de servicio, una ciudad o el nombre
          de una manicurista: «rojo», «francesa», «gel», «Madrid»…
        </p>
      )}

      {manicurists.length > 0 && (
        <>
          <h2 className="mb-3 text-lg font-bold">Manicuristas</h2>
          {/* Fila con scroll horizontal, por si coinciden muchas */}
          <div className="-mx-4 mb-6 flex gap-4 overflow-x-auto px-4 pb-1">
            {manicurists.map((manicurist) => (
              <Link
                key={manicurist.id}
                to={`/manicurista/${manicurist.id}`}
                className="flex w-24 shrink-0 flex-col items-center text-center"
              >
                <ProfileAvatar profile={manicurist} size="size-20" />
                <span className="mt-2 line-clamp-2 text-sm font-semibold">{manicurist.display_name}</span>
                {manicurist.city && <span className="text-xs text-gray-500">{manicurist.city}</span>}
              </Link>
            ))}
          </div>
        </>
      )}

      {designs.length > 0 && (
        <h2 className="mb-3 text-lg font-bold">
          Diseños <span className="font-normal text-gray-500">· {total}</span>
        </h2>
      )}

      <div className="columns-2 gap-4">
        {designs.map((design) => (
          <DesignCard key={design.id} design={design} />
        ))}
      </div>

      {loading && <p className="py-4 text-center text-gray-500">Cargando…</p>}

      {page < totalPages && !loading && (
        <button
          type="button"
          onClick={loadMore}
          className="mx-auto my-4 block rounded-full bg-gray-100 px-6 py-3 font-medium"
        >
          Ver más
        </button>
      )}
    </>
  );
};

// ---------- Iconos ----------

const SearchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="pointer-events-none absolute top-1/2 left-4 size-6 -translate-y-1/2 text-gray-700"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </svg>
);

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export default Search;
