// Fotos de los diseños en Supabase Storage (bucket público "designs").
// En la BBDD solo se guarda la URL; el archivo vive en Storage.
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const BUCKET = 'designs';
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

let client = null;

// El cliente se crea la primera vez que hace falta: así la API arranca aunque falten las variables
// (la galería y el login siguen funcionando) y solo falla, con un mensaje claro, al subir una foto.
const getClient = () => {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    throw new Error('Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en el .env');
  }
  // La clave secreta solo vive en el back: con ella se puede escribir en Storage saltándose RLS.
  // Nunca debe llegar al front.
  client ??= createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  return client;
};

// Sube la foto (el buffer que deja multer en memoria) y devuelve su URL pública
const uploadDesignPhoto = async (file, manicuristId) => {
  const supabase = getClient();
  // Nombre único: carpeta por manicurista + fecha + trozo aleatorio. Así dos fotos nunca se pisan
  const path = `${manicuristId}/${Date.now()}-${crypto.randomUUID()}.${EXTENSIONS[file.mimetype]}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file.buffer, { contentType: file.mimetype });
  if (error) throw new Error(`No se pudo subir la foto: ${error.message}`);

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
};

// Borra una foto a partir de su URL. Las fotos de ejemplo (picsum) no son nuestras: se ignoran.
// No lanza errores: si falla, el diseño ya está borrado y una foto huérfana no rompe nada.
const deleteDesignPhoto = async (url) => {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  if (!url || !url.includes(marker)) return;
  try {
    const path = decodeURIComponent(url.split(marker)[1]);
    const { error } = await getClient().storage.from(BUCKET).remove([path]);
    if (error) console.error('No se pudo borrar la foto:', error.message);
  } catch (err) {
    console.error('No se pudo borrar la foto:', err.message);
  }
};

module.exports = { uploadDesignPhoto, deleteDesignPhoto, ALLOWED_TYPES: Object.keys(EXTENSIONS) };
