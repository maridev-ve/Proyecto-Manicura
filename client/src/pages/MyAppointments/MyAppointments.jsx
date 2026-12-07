import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { cancelAppointment, getMyAppointments } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import StatusBadge from "../../components/StatusBadge";
import { MODE_LABELS, formatDate, formatPrice, todayString } from "../../utils/format";

const ACTIVE = ["pendiente", "confirmada"];

// /citas (solo clientas) → sus citas en dos pestañas: próximas e historial
const MyAppointments = () => {
  const { token } = useAuth();
  const location = useLocation();
  // Si viene de Reservar, se enseña el aviso de "Solicitud enviada"
  const justBooked = location.state?.justBooked;

  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState("upcoming"); // "upcoming" | "history"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    getMyAppointments(token)
      .then((data) => {
        if (!ignore) setAppointments(data.appointments);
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
  }, [token]);

  // Próximas: activas y de hoy en adelante (orden: la más cercana primero).
  // Historial: el resto (pasadas o canceladas), la más reciente primero.
  const today = todayString();
  const isUpcoming = (a) => ACTIVE.includes(a.status) && a.date >= today;
  const upcoming = appointments.filter(isUpcoming);
  const history = appointments.filter((a) => !isUpcoming(a)).reverse();
  const list = tab === "upcoming" ? upcoming : history;

  // Sustituye una cita de la lista por su versión actualizada (tras cancelar)
  const replaceAppointment = (updated) =>
    setAppointments((previous) =>
      previous.map((a) => (a.id === updated.id ? { ...a, status: updated.status } : a))
    );

  return (
    <section className="px-4 pt-8">
      <h1 className="text-4xl font-bold">Mis citas</h1>

      <div className="mt-6 mb-5 flex gap-8 border-b border-gray-200" role="tablist">
        {[
          { value: "upcoming", label: "Próximas" },
          { value: "history", label: "Historial" },
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={tab === option.value}
            onClick={() => setTab(option.value)}
            className={`-mb-px border-b-4 pb-2 text-lg font-semibold ${
              tab === option.value ? "border-gray-900" : "border-transparent text-gray-500"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {justBooked && tab === "upcoming" && (
        <p className="mb-4 rounded-2xl bg-green-100 px-4 py-3 text-green-800">
          Solicitud enviada. Tu manicurista la confirmará pronto.
        </p>
      )}

      {loading && <p className="py-6 text-center text-gray-500">Cargando…</p>}
      {error && <p className="py-6 text-center text-maroon">{error}</p>}

      {!loading && !error && list.length === 0 && (
        <div className="py-10 text-center text-gray-500">
          <p>{tab === "upcoming" ? "No tienes citas próximas." : "Aún no hay citas en tu historial."}</p>
          {tab === "upcoming" && (
            <Link to="/" className="mt-3 inline-block underline">
              Buscar un diseño
            </Link>
          )}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {list.map((appointment) => (
          <AppointmentCard
            key={appointment.id}
            appointment={appointment}
            canCancel={tab === "upcoming"}
            token={token}
            onCancelled={replaceAppointment}
          />
        ))}
      </div>
    </section>
  );
};

const AppointmentCard = ({ appointment, canCancel, token, onCancelled }) => {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState(null);
  const { design, service, manicurist } = appointment;

  const handleCancel = async () => {
    // confirm(): cuadro nativo del navegador; suficiente para la v1
    if (!window.confirm("¿Seguro que quieres cancelar esta cita?")) return;
    setCancelling(true);
    setError(null);
    try {
      const data = await cancelAppointment(token, appointment.id);
      onCancelled(data.appointment);
    } catch (err) {
      // Aquí llega, por ejemplo, el aviso de la regla de 24 h
      setError(err.message);
      setCancelling(false);
    }
  };

  return (
    <article className="rounded-3xl bg-gray-100 p-4">
      <div className="flex gap-4">
        {design ? (
          <img src={design.photo_url} alt="" className="size-24 shrink-0 rounded-2xl bg-blush object-cover" />
        ) : (
          <div className="size-24 shrink-0 rounded-2xl bg-blush" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <StatusBadge status={appointment.status} />
            <span className="text-lg font-semibold">{formatPrice(appointment.total_price)}</span>
          </div>
          <p className="mt-2 text-xl font-bold">
            {formatDate(appointment.date)} · {appointment.start_time}
          </p>
          <p>
            {service.name}
            {design && ` · ${design.title}`}
          </p>
          <p className="text-gray-500">
            {MODE_LABELS[appointment.mode]} · {manicurist.display_name}
          </p>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-maroon">{error}</p>}

      {canCancel && (
        <button
          type="button"
          onClick={handleCancel}
          disabled={cancelling}
          className="mt-4 h-12 w-full rounded-full bg-white text-maroon disabled:opacity-60"
        >
          {cancelling ? "Cancelando…" : "Cancelar cita"}
        </button>
      )}
    </article>
  );
};

export default MyAppointments;
