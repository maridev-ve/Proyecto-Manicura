import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { createDesign, getDesign, getServiceTypes, updateDesign } from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { STYLE_LABELS } from "../../utils/format";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;
const EMPTY_FORM = { title: "", style: "", service_type_id: "", color: "", description: "" };

// Mismas reglas que el back: así la manicurista ve los fallos al momento, sin esperar a la API.
// (El back vuelve a validar siempre: el front se puede saltar, el back no.)
const validate = (form, photo, isEdit) => {
  const errors = {};
  if (!form.title.trim()) errors.title = "Ponle un título";
  else if (form.title.trim().length > 100) errors.title = "Máximo 100 caracteres";
  if (!form.style) errors.style = "Elige un estilo";
  if (!form.service_type_id) errors.service_type_id = "Elige un tipo de servicio";
  if (!form.color.trim()) errors.color = "Indica el color principal";
  else if (form.color.trim().length > 30) errors.color = "Máximo 30 caracteres";
  if (!photo && !isEdit) errors.photo = "Sube una foto del diseño";
  return errors;
};

// /perfil/disenos/nuevo y /perfil/disenos/:id/editar → el mismo formulario para crear y para editar
const DesignForm = () => {
  const { id } = useParams(); // solo existe al editar
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { token } = useAuth();
  // useRef: acceso directo al <input type="file"> (oculto) para abrirlo desde el botón de la foto
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [photo, setPhoto] = useState(null); // el File elegido
  const [preview, setPreview] = useState(null); // URL para enseñarlo antes de subirlo
  const [serviceTypes, setServiceTypes] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  // Tipos de servicio para el select y, si se edita, los datos actuales del diseño
  useEffect(() => {
    let ignore = false;
    getServiceTypes()
      .then((data) => {
        if (!ignore) setServiceTypes(data.serviceTypes);
      })
      .catch(() => {});

    if (isEdit) {
      getDesign(id)
        .then(({ design }) => {
          if (ignore) return;
          setForm({
            title: design.title,
            style: design.style,
            service_type_id: String(design.service_type_id),
            color: design.color,
            description: design.description || "",
          });
          setPreview(design.photo_url);
        })
        .catch((err) => {
          if (!ignore) setError(err.message);
        })
        .finally(() => {
          if (!ignore) setLoading(false);
        });
    }
    return () => {
      ignore = true;
    };
  }, [id, isEdit]);

  // URL.createObjectURL reserva memoria para la vista previa: se libera al cambiar de foto o al salir
  useEffect(() => {
    if (!preview?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Se comprueba aquí para no hacer esperar a la usuaria subiendo un archivo que el back va a rechazar
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors((previous) => ({ ...previous, photo: "La foto tiene que ser JPG, PNG o WebP" }));
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, photo: `La foto no puede pasar de ${MAX_MB} MB` }));
      return;
    }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setErrors((previous) => ({ ...previous, photo: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validate(form, photo, isEdit);
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      setError("Revisa los datos del diseño");
      return;
    }

    // FormData: el "sobre" que permite enviar texto y archivos en la misma petición
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (photo) data.append("photo", photo);

    setSending(true);
    setError(null);
    try {
      if (isEdit) await updateDesign(token, id, data);
      else await createDesign(token, data);
      navigate("/perfil");
    } catch (err) {
      setErrors(err.errors || {});
      setError(err.message);
      setSending(false);
    }
  };

  if (loading) return <p className="py-10 text-center text-gray-500">Cargando…</p>;

  return (
    <section className="px-4 pt-4 pb-8">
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
        <h1 className="text-2xl font-bold">{isEdit ? "Editar diseño" : "Nuevo diseño"}</h1>
      </header>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {/* Foto: el input real está oculto; el botón grande lo abre a través de la ref */}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_TYPES.join(",")}
            onChange={handlePhoto}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            // Sin foto: hueco 4/5 donde tocar. Con foto: la caja se adapta a la foto (se ve tal cual se publicará)
            className={`flex w-full items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed ${
              preview ? "" : "aspect-[4/5]"
            } ${
              errors.photo ? "border-maroon" : "border-gray-300"
            } bg-gray-50`}
          >
            {preview ? (
              <img src={preview} alt="Vista previa del diseño" className="max-h-[70vh] w-full object-contain" />
            ) : (
              <span className="text-center text-gray-500">
                <span className="block text-4xl">+</span>
                Subir foto
                <span className="block text-sm">JPG, PNG o WebP · máx. {MAX_MB} MB</span>
              </span>
            )}
          </button>
          {preview && (
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              className="mt-2 w-full text-center text-gray-500 underline"
            >
              Cambiar foto
            </button>
          )}
          <FieldError text={errors.photo} />
        </div>

        <label className="flex flex-col gap-2">
          <span>Título</span>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={100}
            placeholder="Francesa clásica"
            className={inputClass(errors.title)}
          />
          <FieldError text={errors.title} />
        </label>

        <fieldset>
          <legend className="mb-2">Estilo</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(STYLE_LABELS).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={form.style === value}
                onClick={() => handleChange({ target: { name: "style", value } })}
                className={`rounded-full px-5 py-2 font-medium ${
                  form.style === value ? "bg-gray-900 text-white" : "bg-gray-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <FieldError text={errors.style} />
        </fieldset>

        <label className="flex flex-col gap-2">
          <span>Tipo de servicio</span>
          <select
            name="service_type_id"
            value={form.service_type_id}
            onChange={handleChange}
            className={`${inputClass(errors.service_type_id)} bg-white`}
          >
            <option value="">Elige uno</option>
            {serviceTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
          <FieldError text={errors.service_type_id} />
        </label>

        <label className="flex flex-col gap-2">
          <span>Color principal</span>
          <input
            name="color"
            value={form.color}
            onChange={handleChange}
            maxLength={30}
            placeholder="Nude y blanco"
            className={inputClass(errors.color)}
          />
          <FieldError text={errors.color} />
        </label>

        <label className="flex flex-col gap-2">
          <span>
            Descripción <span className="text-gray-500">(opcional)</span>
          </span>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Base nude rosada con punta blanca fina…"
            className="rounded-3xl border-2 border-gray-300 px-5 py-3 outline-none focus:border-maroon"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-center text-maroon">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="h-14 rounded-full bg-maroon text-lg font-semibold text-white disabled:opacity-60"
        >
          {sending ? "Guardando…" : isEdit ? "Guardar cambios" : "Publicar diseño"}
        </button>
      </form>
    </section>
  );
};

const inputClass = (error) =>
  `h-14 rounded-full border-2 px-5 outline-none focus:border-maroon ${error ? "border-maroon" : "border-gray-300"}`;

const FieldError = ({ text }) => (text ? <p className="mt-1 px-2 text-sm text-maroon">{text}</p> : null);

export default DesignForm;
