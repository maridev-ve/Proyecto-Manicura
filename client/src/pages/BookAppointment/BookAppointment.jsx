import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { createAppointment, getDesign } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { formatDate, formatPrice } from "../../utils/format";

// En la v1 el día y la hora son una PREFERENCIA: la manicurista confirma después.
// Por eso se ofrecen horas fijas y no se calculan huecos libres (mejora para después de la v1).
const HOURS = ["10:00", "11:00", "12:00", "13:00", "16:00", "17:00", "18:00", "19:00"];
const DAYS_AHEAD = 14;

// Los próximos 14 días empezando mañana, en formato YYYY-MM-DD (hora local)
const nextDays = () => {
  const pad = (n) => String(n).padStart(2, "0");
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });
};

// /diseno/:id/reservar (solo clientas) → solicitud de cita a la autora del diseño
const BookAppointment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [design, setDesign] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const [serviceId, setServiceId] = useState(null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [mode, setMode] = useState(null);
  const [address, setAddress] = useState("");

  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  // useState con una función: la lista de días se calcula una sola vez, al montar la página
  const [days] = useState(nextDays);

  useEffect(() => {
    let ignore = false;
    getDesign(id)
      .then((data) => {
        if (ignore) return;
        const { author } = data.design;
        setDesign(data.design);
        // Valores por defecto: el primer servicio y la modalidad que ofrezca la manicurista
        setServiceId(author.services[0]?.id ?? null);
        setMode(author.mode === "domicilio" ? "domicilio" : "local");
      })
      .catch((err) => {
        if (!ignore) setLoadError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loadError) return <p className="px-6 py-10 text-center text-maroon">{loadError}</p>;
  if (!design) return <p className="py-10 text-center text-gray-500">Cargando…</p>;

  const { author } = design;
  const service = author.services.find((s) => s.id === serviceId);
  const fee = Number(author.home_service_fee);
  // Precio orientativo para el resumen; el que vale es el que calcula el back al guardar
  const total = service ? Number(service.price) + (mode === "domicilio" ? fee : 0) : 0;
  const ready = service && date && time && (mode !== "domicilio" || address.trim());

  // Al elegir algo, se borra su error
  const clearError = (field) => setErrors((previous) => ({ ...previous, [field]: undefined }));

  const handleSubmit = async () => {
    setSending(true);
    setError(null);
    setErrors({});
    try {
      await createAppointment(token, {
        service_id: serviceId,
        design_id: design.id,
        date,
        start_time: time,
        mode,
        home_address: mode === "domicilio" ? address : undefined,
      });
      // state: Mis citas lo usa para enseñar el aviso de "Solicitud enviada"
      navigate("/citas", { state: { justBooked: true } });
    } catch (err) {
      setErrors(err.errors || {});
      setError(err.message);
      setSending(false);
    }
  };

  // Nombre del mes encima de los días (el del día elegido, o el del primero)
  const month = new Date(`${date || days[0]}T00:00`).toLocaleDateString("es-ES", { month: "long" });

  return (
    // pb-44: deja sitio al pie fijo con el resumen y a la barra inferior
    <section className="px-4 pt-4 pb-44">
      <header className="relative mb-6 flex items-center justify-center">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Volver"
          className="absolute left-0 flex size-10 items-center justify-center"
        >
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold">Reservar cita</h1>
      </header>

      <h2 className="mb-2 font-semibold">Servicio</h2>
      <p className="mb-3 text-gray-500">Con {author.display_name}</p>
      <div className="flex flex-col gap-2">
        {author.services.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setServiceId(s.id);
              clearError("service_id");
            }}
            className={`flex items-center justify-between rounded-3xl border-2 px-5 py-4 text-left ${
              s.id === serviceId ? "border-gray-900 bg-white" : "border-transparent bg-gray-100"
            }`}
          >
            <span>
              <span className="block font-semibold">{s.name}</span>
              <span className="text-sm text-gray-500">{s.duration_min} min</span>
            </span>
            <span className="font-semibold">{formatPrice(s.price)}</span>
          </button>
        ))}
      </div>
      <FieldError text={errors.service_id} />

      <h2 className="mt-6 mb-3 font-semibold">Diseño de referencia</h2>
      <div className="flex items-center gap-4 rounded-3xl border-2 border-gray-900 p-3">
        <img src={design.photo_url} alt="" className="size-16 rounded-2xl bg-blush object-cover" />
        <span className="text-lg">{design.title}</span>
      </div>

      <h2 className="mt-6 mb-3 font-semibold first-letter:uppercase">{month}</h2>
      {/* Fila de días con scroll horizontal; -mx-4 px-4 para que llegue al borde */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {days.map((day) => {
          const [weekday, dayNumber] = formatDate(day).split(" ");
          return (
            <button
              key={day}
              type="button"
              onClick={() => {
                setDate(day);
                clearError("date");
              }}
              className={`flex h-20 w-16 shrink-0 flex-col items-center justify-center rounded-3xl ${
                day === date ? "bg-gray-900 text-white" : "bg-gray-100"
              }`}
            >
              <span className="text-sm">{weekday}</span>
              <span className="text-2xl font-semibold">{dayNumber}</span>
            </button>
          );
        })}
      </div>
      <FieldError text={errors.date} />

      <h2 className="mt-6 mb-1 font-semibold">Hora</h2>
      <p className="mb-3 text-sm text-gray-500">Es tu preferencia: {author.display_name} te confirmará la cita.</p>
      <div className="grid grid-cols-4 gap-2">
        {HOURS.map((hour) => (
          <button
            key={hour}
            type="button"
            onClick={() => {
              setTime(hour);
              clearError("start_time");
            }}
            className={`h-12 rounded-2xl ${hour === time ? "bg-gray-900 text-white" : "bg-gray-100"}`}
          >
            {hour}
          </button>
        ))}
      </div>
      <FieldError text={errors.start_time} />

      <h2 className="mt-6 mb-3 font-semibold">Modalidad</h2>
      {author.mode === "ambas" ? (
        <div className="grid grid-cols-2 rounded-full bg-gray-100 p-1">
          {[
            { value: "local", label: "En el salón" },
            { value: "domicilio", label: fee > 0 ? `A domicilio (+${formatPrice(fee)})` : "A domicilio" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                setMode(option.value);
                clearError("mode");
              }}
              className={`h-12 rounded-full ${mode === option.value ? "bg-white shadow" : ""}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : (
        // Si solo trabaja de una forma, no hay nada que elegir: se informa
        <p className="rounded-3xl bg-gray-100 px-5 py-4">
          {author.mode === "local"
            ? "Solo atiende en su salón"
            : `Solo a domicilio${fee > 0 ? ` (+${formatPrice(fee)})` : ""}`}
        </p>
      )}
      <FieldError text={errors.mode} />

      {mode === "domicilio" && (
        <label className="mt-4 flex flex-col gap-2">
          <span>Dirección</span>
          <input
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              clearError("home_address");
            }}
            autoComplete="street-address"
            placeholder="Calle, número, piso"
            className={`h-14 rounded-full border-2 px-5 outline-none focus:border-maroon ${
              errors.home_address ? "border-maroon" : "border-gray-300"
            }`}
          />
          <FieldError text={errors.home_address} />
        </label>
      )}

      {/* Pie fijo encima de la barra inferior (bottom-20 = alto de la barra) */}
      <div className="fixed inset-x-0 bottom-20 mx-auto w-full max-w-md border-t border-gray-200 bg-white px-4 py-3">
        {/* El error va aquí, junto al botón, para que se vea sin hacer scroll */}
        {error && (
          <p role="alert" className="mb-3 rounded-2xl bg-blush px-4 py-2 text-center text-sm text-maroon">
            {error}
          </p>
        )}
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-sm text-gray-500">
              {date ? formatDate(date) : "Elige día"} · {time || "hora"}
            </p>
            <p className="text-2xl font-bold">{formatPrice(total)}</p>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!ready || sending}
            className="h-14 shrink-0 rounded-full bg-maroon px-6 text-lg font-semibold text-white disabled:opacity-50"
          >
            {sending ? "Enviando…" : "Enviar solicitud"}
          </button>
        </div>
      </div>
    </section>
  );
};

const FieldError = ({ text }) => (text ? <p className="mt-2 px-2 text-sm text-maroon">{text}</p> : null);

export default BookAppointment;
