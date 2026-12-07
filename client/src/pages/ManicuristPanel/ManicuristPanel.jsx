import { useEffect, useState } from "react";
import { getSchedule, updateAppointmentStatus } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import StatusBadge from "../../components/StatusBadge";
import { MODE_LABELS, formatDate } from "../../utils/format";

// /panel (solo manicuristas) → solicitudes por confirmar y próximas citas.
// Versión mínima de la Agenda de las capturas; aquí irá también la gestión de diseños (tarjeta CRUD)
const ManicuristPanel = () => {
  const { user, token } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    getSchedule(token)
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

  // Tras aceptar, la cita pasa a "Próximas"; tras rechazar, desaparece del panel
  const handleUpdated = (updated) =>
    setAppointments((previous) =>
      updated.status === "cancelada"
        ? previous.filter((a) => a.id !== updated.id)
        : previous.map((a) => (a.id === updated.id ? { ...a, status: updated.status } : a))
    );

  const pending = appointments.filter((a) => a.status === "pendiente");
  const confirmed = appointments.filter((a) => a.status === "confirmada");

  return (
    <section className="px-4 pt-8">
      <h1 className="text-4xl font-bold">Agenda</h1>
      <p className="mt-1 text-gray-500">Hola, {user.name}</p>

      {loading && <p className="py-6 text-center text-gray-500">Cargando…</p>}
      {error && <p className="py-6 text-center text-maroon">{error}</p>}

      {!loading && !error && (
        <>
          <h2 className="mt-8 mb-3 flex items-center gap-3 text-xl font-semibold">
            Por confirmar
            {pending.length > 0 && (
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-base text-amber-800">
                {pending.length}
              </span>
            )}
          </h2>
          {pending.length === 0 ? (
            <p className="text-gray-500">No tienes solicitudes pendientes.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {pending.map((a) => (
                <ScheduleCard key={a.id} appointment={a} token={token} onUpdated={handleUpdated} />
              ))}
            </div>
          )}

          <h2 className="mt-8 mb-3 text-xl font-semibold">Próximas</h2>
          {confirmed.length === 0 ? (
            <p className="text-gray-500">No tienes citas confirmadas.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {confirmed.map((a) => (
                <ScheduleCard key={a.id} appointment={a} token={token} onUpdated={handleUpdated} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};

const ScheduleCard = ({ appointment, token, onUpdated }) => {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const { client, service, design } = appointment;

  const changeStatus = async (status) => {
    setSending(true);
    setError(null);
    try {
      const data = await updateAppointmentStatus(token, appointment.id, status);
      onUpdated(data.appointment);
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  };

  return (
    <article className="rounded-3xl bg-gray-100 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm text-gray-500">
            {formatDate(appointment.date)} · {appointment.start_time}
          </p>
          <p className="text-xl font-bold">{client.name}</p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>
      <p className="mt-2">
        {service.name}
        {design && ` · ${design.title}`} · {service.duration_min} min
      </p>
      <p className="text-gray-500">
        {MODE_LABELS[appointment.mode]}
        {appointment.home_address && ` · ${appointment.home_address}`}
      </p>
      {/* tel: abre el marcador del móvil */}
      <a href={`tel:${client.phone}`} className="text-gray-500 underline">
        {client.phone}
      </a>

      {error && <p className="mt-3 text-sm text-maroon">{error}</p>}

      {appointment.status === "pendiente" && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => changeStatus("confirmada")}
            disabled={sending}
            className="h-12 rounded-full bg-maroon font-semibold text-white disabled:opacity-60"
          >
            Aceptar
          </button>
          <button
            type="button"
            onClick={() => changeStatus("cancelada")}
            disabled={sending}
            className="h-12 rounded-full bg-white disabled:opacity-60"
          >
            Rechazar
          </button>
        </div>
      )}
    </article>
  );
};

export default ManicuristPanel;
