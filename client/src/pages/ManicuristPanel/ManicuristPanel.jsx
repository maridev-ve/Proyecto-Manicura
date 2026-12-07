import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { deleteDesign, getMyDesigns, getSchedule, updateAppointmentStatus } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import StatusBadge from "../../components/StatusBadge";
import { MODE_LABELS, STYLE_LABELS, formatDate } from "../../utils/format";

// /panel (solo manicuristas) → dos pestañas: la agenda de citas y la gestión de sus diseños.
// La pestaña va en la URL (?tab=disenos): así, al volver del formulario de diseño, se abre la buena
const ManicuristPanel = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "disenos" ? "disenos" : "agenda";

  return (
    <section className="px-4 pt-8">
      <h1 className="text-4xl font-bold">Mi panel</h1>
      <p className="mt-1 text-gray-500">Hola, {user.name}</p>

      <div className="mt-6 flex gap-8 border-b border-gray-200" role="tablist">
        {[
          { value: "agenda", label: "Agenda" },
          { value: "disenos", label: "Mis diseños" },
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={tab === option.value}
            onClick={() => setSearchParams(option.value === "agenda" ? {} : { tab: option.value })}
            className={`-mb-px border-b-4 pb-2 text-lg font-semibold ${
              tab === option.value ? "border-gray-900" : "border-transparent text-gray-500"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {tab === "agenda" ? <AgendaTab /> : <DesignsTab />}
    </section>
  );
};

// Pestaña Agenda: solicitudes por confirmar y próximas citas (versión mínima de la Agenda de las capturas)
const AgendaTab = () => {
  const { token } = useAuth();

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
    <>
      {loading && <p className="py-6 text-center text-gray-500">Cargando…</p>}
      {error && <p className="py-6 text-center text-maroon">{error}</p>}

      {!loading && !error && (
        <>
          <h2 className="mt-6 mb-3 flex items-center gap-3 text-xl font-semibold">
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
    </>
  );
};

// Pestaña Mis diseños: los suyos, con botones para crear, editar y borrar
const DesignsTab = () => {
  const { token } = useAuth();
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    getMyDesigns(token)
      .then((data) => {
        if (!ignore) setDesigns(data.designs);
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

  const handleDelete = async (design) => {
    if (!window.confirm(`¿Borrar "${design.title}"? Desaparecerá de la galería.`)) return;
    try {
      await deleteDesign(token, design.id);
      setDesigns((previous) => previous.filter((d) => d.id !== design.id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Link
        to="/panel/disenos/nuevo"
        className="mt-6 mb-5 flex h-14 items-center justify-center rounded-full bg-maroon text-lg font-semibold text-white"
      >
        + Nuevo diseño
      </Link>

      {loading && <p className="py-6 text-center text-gray-500">Cargando…</p>}
      {error && <p className="mb-4 text-center text-maroon">{error}</p>}
      {!loading && !error && designs.length === 0 && (
        <p className="text-center text-gray-500">Aún no has subido ningún diseño.</p>
      )}

      <div className="grid grid-cols-2 gap-4">
        {designs.map((design) => (
          <article key={design.id}>
            <Link to={`/diseno/${design.id}`}>
              <img
                src={design.photo_url}
                alt={design.title}
                loading="lazy"
                className="aspect-[4/5] w-full rounded-3xl bg-blush object-cover"
              />
            </Link>
            <p className="mt-2 truncate px-1 font-semibold">{design.title}</p>
            <p className="truncate px-1 text-sm text-gray-500">
              {STYLE_LABELS[design.style]}
              {design.type && ` · ${design.type.name}`}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                to={`/panel/disenos/${design.id}/editar`}
                className="flex h-10 items-center justify-center rounded-full bg-gray-100 text-sm"
              >
                Editar
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(design)}
                className="h-10 rounded-full bg-gray-100 text-sm text-maroon"
              >
                Borrar
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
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
