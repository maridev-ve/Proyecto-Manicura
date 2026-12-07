import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { getDesigns } from "../../services/api";

const EMPTY_FORM = { name: "", email: "", phone: "", password: "" };

// Pantalla /entrar: iniciar sesión o crear cuenta con el mismo formulario
const Login = () => {
  const { user, loading: sessionLoading, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const isRegister = mode === "register";
  // Si llegó aquí desde una página que pedía sesión, vuelve a ella; si no, a Inicio
  const goTo = location.state?.from || "/";

  // Si ya hay sesión, esta pantalla no pinta nada
  if (!sessionLoading && user) return <Navigate to={goTo} replace />;

  // Un solo manejador para todos los inputs: usa el atributo name para saber qué campo cambia
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    // Al corregir un campo, su error desaparece
    if (fieldErrors[name]) setFieldErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const toggleMode = () => {
    setMode(isRegister ? "login" : "register");
    setFieldErrors({});
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // sin esto, el navegador recargaría la página al enviar
    setSending(true);
    setError(null);
    setFieldErrors({});
    try {
      if (isRegister) await register(form);
      else await login(form.email, form.password);
      navigate(goTo, { replace: true });
    } catch (err) {
      // El back manda { message, errors }: errors va debajo de cada campo y message arriba
      setFieldErrors(err.errors || {});
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="px-6 pb-8">
      <PhotoStrip />

      <div className="mx-auto -mt-2 mb-4 flex size-14 items-center justify-center rounded-full bg-maroon text-white">
        <SparkleIcon />
      </div>

      <h1 className="text-center text-3xl font-bold">
        {isRegister ? "Crea tu cuenta" : "Te damos la bienvenida"}
      </h1>
      <p className="mx-auto mt-3 mb-6 max-w-xs text-center text-gray-500">
        Entra para reservar tu cita y guardar tus diseños favoritos
      </p>

      {error && (
        <p role="alert" className="mb-4 rounded-2xl bg-blush px-4 py-3 text-center text-maroon">
          {error}
        </p>
      )}

      {/* noValidate: las validaciones las hace el back con las Regex compartidas, y sus mensajes se ven aquí */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {isRegister && (
          <Field
            label="Nombre"
            name="name"
            autoComplete="name"
            placeholder="Tu nombre"
            value={form.name}
            onChange={handleChange}
            error={fieldErrors.name}
          />
        )}

        <Field
          label="Correo electrónico"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="tucorreo@ejemplo.com"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
        />

        {isRegister && (
          <Field
            label="Teléfono"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="612 345 678"
            value={form.phone}
            onChange={handleChange}
            error={fieldErrors.phone}
          />
        )}

        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          placeholder="Tu contraseña"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
          hint={isRegister ? "Mínimo 8 caracteres, con mayúscula, minúscula y número" : undefined}
        />

        <button
          type="submit"
          disabled={sending}
          className="mt-2 h-14 rounded-full bg-maroon text-lg font-semibold text-white disabled:opacity-60"
        >
          {sending ? "Un momento…" : isRegister ? "Crear cuenta" : "Entrar"}
        </button>
      </form>

      <button
        type="button"
        onClick={toggleMode}
        className="mt-4 h-14 w-full rounded-full bg-gray-100 text-lg"
      >
        {isRegister ? "Ya tengo cuenta" : "Crear cuenta"}
      </button>

      <Link to="/" className="mt-6 block text-center text-gray-500 underline">
        Seguir viendo diseños sin entrar
      </Link>
    </section>
  );
};

// Campo con etiqueta, pista opcional y mensaje de error debajo
const Field = ({ label, name, error, hint, ...inputProps }) => (
  <label className="flex flex-col gap-2">
    <span>{label}</span>
    <input
      name={name}
      aria-invalid={Boolean(error)}
      className={`h-14 rounded-full border-2 px-5 outline-none focus:border-maroon ${
        error ? "border-maroon" : "border-gray-300"
      }`}
      {...inputProps}
    />
    {error ? (
      <span className="px-2 text-sm text-maroon">{error}</span>
    ) : (
      hint && <span className="px-2 text-sm text-gray-500">{hint}</span>
    )}
  </label>
);

// Tres fotos de la galería arriba, como en la captura; la del centro, más baja
const PhotoStrip = () => {
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    let ignore = false;
    getDesigns({ limit: 3 })
      .then((data) => {
        if (!ignore) setPhotos(data.designs);
      })
      .catch(() => {}); // si falla, se quedan los huecos de color: es solo decoración
    return () => {
      ignore = true;
    };
  }, []);

  const offsets = ["mt-0", "mt-12", "mt-4"];

  return (
    <div className="-mx-2 mb-6 grid grid-cols-3 gap-3 pt-4" aria-hidden="true">
      {offsets.map((offset, i) =>
        photos[i] ? (
          <img
            key={photos[i].id}
            src={photos[i].photo_url}
            alt=""
            className={`aspect-[2/3] w-full rounded-3xl bg-blush object-cover ${offset}`}
          />
        ) : (
          <div key={i} className={`aspect-[2/3] rounded-3xl bg-blush ${offset}`} />
        )
      )}
    </div>
  );
};

const SparkleIcon = () => (
  <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true">
    <path d="M12 2c.4 4.6 2.4 6.6 7 7-4.6.4-6.6 2.4-7 7-.4-4.6-2.4-6.6-7-7 4.6-.4 6.6-2.4 7-7zM19 15c.2 2 1 2.8 3 3-2 .2-2.8 1-3 3-.2-2-1-2.8-3-3 2-.2 2.8-1 3-3z" />
  </svg>
);

export default Login;
