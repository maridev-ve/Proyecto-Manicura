import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  deleteDesign,
  getMyDesigns,
  getMyProfile,
  getSchedule,
  updateAppointmentStatus,
} from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import StatusBadge from "../../components/StatusBadge";
import { dayLabel, isThisWeek, shortName, todayString } from "../../utils/format";

// Nombres cortos de los tipos de servicio para la cuadrícula, como en la captura ("Semi")
const SHORT_TYPES = { Semipermanente: "Semi", "Manicura rusa": "Rusa" };

// "@usuario": el de Instagram si lo tiene; si no, la parte del email antes de la @
const getHandle = (profile) => {
  const fromInstagram = profile.instagram_url?.match(/instagram\.com\/([^/?]+)/)?.[1];
  return fromInstagram || profile.user?.email.split("@")[0] || "";
};

// /perfil (solo manicuristas) → su perfil con dos pestañas: Diseños y Citas.
// La pestaña va en la URL (?tab=citas): así el icono del calendario de la barra abre directamente las citas
const MyProfile = () => {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "citas" ? "citas" : "disenos";

  const [profile, setProfile] = useState(null);
  const [designs, setDesigns] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Las tres peticiones a la vez (Promise.all): la cabecera necesita datos de diseños y de citas
  useEffect(() => {
    let ignore = false;
    Promise.all([getMyProfile(token), getMyDesigns(token), getSchedule(token)])
      .then(([profileData, designsData, scheduleData]) => {
        if (ignore) return;
        setProfile(profileData.profile);
        setDesigns(designsData.designs);
        setAppointments(scheduleData.appointments);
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

  if (loading) return <p className="py-10 text-center text-gray-500">Cargando…</p>;
  if (error) return <p className="px-6 py-10 text-center text-maroon">{error}</p>;

  const pending = appointments.filter((a) => a.status === "pendiente");
  const confirmed = appointments.filter((a) => a.status === "confirmada");
  const weekCount = confirmed.filter((a) => isThisWeek(a.date)).length;
  const handle = getHandle(profile);

  const changeTab = (value) => setSearchParams(value === "citas" ? { tab: "citas" } : {});

  return (
    <section className="pt-4">
      {tab === "disenos" ? (
        // Cabecera grande (captura "Perfil · Diseños")
        <header className="px-4">
          <div className="flex items-center gap-3">
            <Link
              to="/buscar"
              className="flex h-12 flex-1 items-center gap-3 rounded-full border-2 border-gray-300 px-4 text-gray-500"
            >
              <SearchIcon /> Buscar diseños
            </Link>
            <Link to="/perfil/disenos/nuevo" aria-label="Subir diseño" className="p-2">
              <PlusIcon />
            </Link>
            <SettingsMenu />
          </div>

          <div className="mt-6 flex flex-col items-center text-center">
            <Avatar profile={profile} size="size-28" />
            <h1 className="mt-4 text-4xl font-bold">{profile.display_name}</h1>
            <p className="mt-2 font-medium">Manicurista · Citas con reserva previa</p>
            <p className="mt-1 text-gray-500">
              @{handle} · {profile.city}
            </p>
            <p className="mt-2">
              <strong>{designs.length}</strong> {designs.length === 1 ? "diseño" : "diseños"} ·{" "}
              <strong>{weekCount}</strong> {weekCount === 1 ? "cita" : "citas"} esta semana
            </p>

            <div className="mt-5 flex gap-3">
              <Link
                to="/perfil/disenos/nuevo"
                className="flex h-12 items-center gap-2 rounded-full bg-maroon px-6 font-semibold text-white"
              >
                <UploadIcon /> Subir diseño
              </Link>
              {/* Editar perfil llegará más adelante: se ve, pero todavía no hace nada */}
              <button
                type="button"
                disabled
                title="Próximamente"
                className="h-12 rounded-full bg-gray-100 px-6 font-semibold text-gray-400"
              >
                Editar perfil
              </button>
            </div>
          </div>
        </header>
      ) : (
        // Cabecera compacta (captura "perfil-manicurista": panel de citas)
        <header className="flex items-center gap-4 px-4">
          <Avatar profile={profile} size="size-16" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-bold">{profile.display_name}</h1>
            <p className="truncate text-gray-500">@{handle} · Panel de citas</p>
          </div>
          <SettingsMenu />
        </header>
      )}

      <div className="mt-6 flex justify-center gap-12 border-b border-gray-200" role="tablist">
        <TabButton active={tab === "disenos"} onClick={() => changeTab("disenos")}>
          Diseños
        </TabButton>
        <TabButton active={tab === "citas"} onClick={() => changeTab("citas")}>
          Citas
          {pending.length > 0 && (
            <span className="ml-2 inline-flex size-7 items-center justify-center rounded-full bg-maroon text-sm text-white">
              {pending.length}
            </span>
          )}
        </TabButton>
      </div>

      <div className="px-4 pt-6">
        {tab === "disenos" ? (
          <DesignsSection designs={designs} setDesigns={setDesigns} token={token} />
        ) : (
          <AppointmentsSection
            pending={pending}
            confirmed={confirmed}
            weekCount={weekCount}
            token={token}
            setAppointments={setAppointments}
          />
        )}
      </div>
    </section>
  );
};

// ---------- Pestaña Diseños ----------

const DesignsSection = ({ designs, setDesigns, token }) => {
  // "Organizar": modo edición que enseña Editar y Borrar en cada diseño
  const [organizing, setOrganizing] = useState(false);
  const [error, setError] = useState(null);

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
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Mis diseños</h2>
        {designs.length > 0 && (
          <button
            type="button"
            onClick={() => setOrganizing((value) => !value)}
            className={`rounded-full px-5 py-2 font-semibold ${
              organizing ? "bg-gray-900 text-white" : "bg-gray-100"
            }`}
          >
            {organizing ? "Listo" : "Organizar"}
          </button>
        )}
      </div>

      {error && <p className="mb-4 text-center text-maroon">{error}</p>}

      {designs.length === 0 ? (
        <div className="py-10 text-center text-gray-500">
          <p>Aún no has subido ningún diseño.</p>
          <Link to="/perfil/disenos/nuevo" className="mt-3 inline-block underline">
            Sube el primero
          </Link>
        </div>
      ) : (
        // columns-2 como en Inicio: cada foto ocupa su altura real (estilo Pinterest), sin recortar
        <div className="columns-2 gap-4">
          {designs.map((design) => (
            <article key={design.id} className="mb-4 break-inside-avoid">
              <div className="relative">
                <Link to={`/diseno/${design.id}`}>
                  <img
                    src={design.photo_url}
                    alt={design.title}
                    loading="lazy"
                    className="w-full rounded-3xl bg-blush"
                  />
                </Link>
                {organizing && (
                  <div className="absolute inset-x-2 bottom-2 grid grid-cols-2 gap-2">
                    <Link
                      to={`/perfil/disenos/${design.id}/editar`}
                      className="flex h-9 items-center justify-center rounded-full bg-white text-sm font-semibold shadow"
                    >
                      Editar
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(design)}
                      className="h-9 rounded-full bg-white text-sm font-semibold text-maroon shadow"
                    >
                      Borrar
                    </button>
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2 px-1">
                <p className="truncate font-semibold">{design.title}</p>
                {design.type && (
                  <p className="shrink-0 text-sm text-gray-500">
                    {SHORT_TYPES[design.type.name] || design.type.name}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
};

// ---------- Pestaña Citas ----------

const AppointmentsSection = ({ pending, confirmed, weekCount, token, setAppointments }) => {
  const [view, setView] = useState(pending.length > 0 ? "pending" : "scheduled");
  const todayCount = confirmed.filter((a) => a.date === todayString()).length;
  const list = view === "pending" ? pending : confirmed;

  // Tras aceptar, la cita pasa a Programadas; tras rechazar, desaparece
  const handleUpdated = (updated) =>
    setAppointments((previous) =>
      updated.status === "cancelada"
        ? previous.filter((a) => a.id !== updated.id)
        : previous.map((a) => (a.id === updated.id ? { ...a, status: updated.status } : a))
    );

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <StatCard value={pending.length} label="Por confirmar" className="bg-amber-50 text-amber-800" />
        <StatCard value={todayCount} label="Hoy" className="bg-pink-50 text-maroon" />
        <StatCard value={weekCount} label="Esta semana" className="bg-gray-100 text-gray-700" />
      </div>

      {/* Selector segmentado: Pendientes | Programadas */}
      <div className="mt-5 grid grid-cols-2 rounded-full bg-gray-100 p-1">
        {[
          { value: "pending", label: "Pendientes", count: pending.length, badge: "bg-amber-100 text-amber-800" },
          { value: "scheduled", label: "Programadas", count: confirmed.length, badge: "bg-green-100 text-green-800" },
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={view === option.value}
            onClick={() => setView(option.value)}
            className={`flex h-12 items-center justify-center gap-2 rounded-full font-semibold ${
              view === option.value ? "bg-white shadow" : ""
            }`}
          >
            {option.label}
            <span className={`inline-flex size-7 items-center justify-center rounded-full text-sm ${option.badge}`}>
              {option.count}
            </span>
          </button>
        ))}
      </div>

      <h2 className="mt-6 mb-2 text-2xl font-bold">
        {view === "pending" ? "Citas pendientes" : "Citas programadas"}
      </h2>

      {list.length === 0 ? (
        <p className="py-6 text-gray-500">
          {view === "pending" ? "No tienes solicitudes por confirmar." : "No tienes citas programadas."}
        </p>
      ) : (
        <ul>
          {list.map((appointment) => (
            <AppointmentRow
              key={appointment.id}
              appointment={appointment}
              token={token}
              onUpdated={handleUpdated}
            />
          ))}
        </ul>
      )}
    </>
  );
};

const AppointmentRow = ({ appointment, token, onUpdated }) => {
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
    <li className="border-b border-gray-200 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 shrink-0">
          <p className="text-gray-500">{dayLabel(appointment.date)}</p>
          <p className="text-xl font-bold">{appointment.start_time}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">{shortName(client.name)}</p>
          <p className="truncate text-gray-600">{design ? design.title : service.name}</p>
          {appointment.mode === "domicilio" && (
            <p className="truncate text-sm text-gray-500">A domicilio · {appointment.home_address}</p>
          )}
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      {error && <p className="mt-2 text-sm text-maroon">{error}</p>}

      {appointment.status === "pendiente" && (
        <div className="mt-3 grid grid-cols-2 gap-2 pl-20">
          <button
            type="button"
            onClick={() => changeStatus("confirmada")}
            disabled={sending}
            className="h-10 rounded-full bg-maroon font-semibold text-white disabled:opacity-60"
          >
            Aceptar
          </button>
          <button
            type="button"
            onClick={() => changeStatus("cancelada")}
            disabled={sending}
            className="h-10 rounded-full bg-gray-100 disabled:opacity-60"
          >
            Rechazar
          </button>
        </div>
      )}
    </li>
  );
};

// ---------- Piezas pequeñas ----------

const StatCard = ({ value, label, className }) => (
  <div className={`rounded-3xl px-4 py-4 ${className}`}>
    <p className="text-3xl font-bold">{value}</p>
    <p className="text-sm">{label}</p>
  </div>
);

const TabButton = ({ active, onClick, children }) => (
  <button
    type="button"
    role="tab"
    aria-selected={active}
    onClick={onClick}
    className={`-mb-px flex items-center border-b-4 pb-3 text-xl font-semibold ${
      active ? "border-gray-900" : "border-transparent text-gray-500"
    }`}
  >
    {children}
  </button>
);

// Foto de perfil con el aro granate; si no hay foto, el icono del esmalte sobre rosa
const Avatar = ({ profile, size }) => (
  <span className={`${size} shrink-0 overflow-hidden rounded-full border-4 border-maroon bg-blush p-1`}>
    {profile.photo_url ? (
      <img src={profile.photo_url} alt="" className="size-full rounded-full object-cover" />
    ) : (
      <span className="flex size-full items-center justify-center rounded-full text-maroon">
        <PolishIcon />
      </span>
    )}
  </span>
);

// Engranaje con el menú de cuenta (de momento solo "Cerrar sesión")
const SettingsMenu = () => {
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Ajustes"
        className="p-2"
      >
        <GearIcon />
      </button>
      {open && (
        <div className="absolute top-12 right-0 z-10 w-48 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg">
          <button
            type="button"
            onClick={logout}
            className="w-full rounded-xl px-3 py-2 text-left hover:bg-gray-100"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};

const Svg = ({ children, className = "size-6" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const SearchIcon = () => (
  <Svg className="size-5">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </Svg>
);

const PlusIcon = () => (
  <Svg className="size-8">
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

const UploadIcon = () => (
  <Svg className="size-5">
    <path d="M12 15V4M7 9l5-5 5 5M5 20h14" />
  </Svg>
);

const GearIcon = () => (
  <Svg className="size-7">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </Svg>
);

// Frasco de esmalte (el icono de la captura cuando no hay foto)
const PolishIcon = () => (
  <Svg className="size-1/2">
    <rect x="10" y="2" width="4" height="5" rx="1" />
    <path d="M8 10a2 2 0 0 1 2-3h4a2 2 0 0 1 2 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" />
    <path d="M8 14h8" />
  </Svg>
);

export default MyProfile;
