import { useEffect, useState } from "react";
import { getDisenos } from "../../services/api";
import TarjetaDiseno from "../../components/TarjetaDiseno";

// Chips de filtro: "valor" es lo que espera la API (Diseno.ESTILOS), null = sin filtro
const ESTILOS = [
  { valor: null, texto: "Todo" },
  { valor: "francesa", texto: "Francesa" },
  { valor: "minimal", texto: "Minimal" },
  { valor: "nail_art", texto: "Nail art" },
  { valor: "baby_boomer", texto: "Baby boomer" },
];

const Inicio = () => {
  const [estilo, setEstilo] = useState(null);
  const [disenos, setDisenos] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Al entrar y cada vez que cambia el chip: página 1 y la lista se SUSTITUYE
  useEffect(() => {
    // Si el chip cambia antes de que llegue la respuesta, la vieja se ignora y no pisa a la nueva
    let ignorar = false;

    getDisenos({ estilo, page: 1 })
      .then((datos) => {
        if (ignorar) return;
        setDisenos(datos.disenos);
        setPage(1);
        setTotalPages(datos.totalPages);
      })
      .catch((err) => {
        if (!ignorar) setError(err.message);
      })
      .finally(() => {
        if (!ignorar) setCargando(false);
      });

    // Cleanup: React lo ejecuta antes del siguiente efecto (o al salir de la página)
    return () => {
      ignorar = true;
    };
  }, [estilo]);

  // Clic en un chip: se prepara el estado aquí (en el evento) y el useEffect hace la petición
  const cambiarEstilo = (valor) => {
    if (valor === estilo) return;
    setEstilo(valor);
    setDisenos([]);
    setCargando(true);
    setError(null);
  };

  // "Ver más": siguiente página y la lista se AMPLÍA
  const verMas = async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await getDisenos({ estilo, page: page + 1 });
      setDisenos((anteriores) => [...anteriores, ...datos.disenos]);
      setPage(datos.page);
      setTotalPages(datos.totalPages);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const quedanMas = page < totalPages;

  return (
    <section className="px-4 pt-4">
      {/* Chips: fila con scroll horizontal; -mx-4 px-4 deja que lleguen al borde de la pantalla */}
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {ESTILOS.map(({ valor, texto }) => (
          <button
            key={texto}
            type="button"
            onClick={() => cambiarEstilo(valor)}
            className={`shrink-0 rounded-full px-5 py-2 font-medium ${
              estilo === valor ? "bg-gray-900 text-white" : "bg-gray-100"
            }`}
          >
            {texto}
          </button>
        ))}
      </div>

      {error && <p className="mb-4 text-center text-granate">{error}</p>}

      {!cargando && !error && disenos.length === 0 && (
        <p className="text-center text-gray-500">No hay diseños de este estilo todavía.</p>
      )}

      {/* columns-2: cuadrícula tipo Pinterest; cada foto ocupa su altura real */}
      <div className="columns-2 gap-4">
        {disenos.map((diseno) => (
          <TarjetaDiseno key={diseno.id} diseno={diseno} />
        ))}
      </div>

      {cargando && <p className="py-4 text-center text-gray-500">Cargando…</p>}

      {quedanMas && !cargando && (
        <button
          type="button"
          onClick={verMas}
          className="mx-auto my-4 block rounded-full bg-gray-100 px-6 py-3 font-medium"
        >
          Ver más
        </button>
      )}
    </section>
  );
};

export default Inicio;
