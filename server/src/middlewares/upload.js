// Recibe UNA foto en el campo "photo" de un formulario multipart (FormData en el front).
// express.json() no sabe leer archivos: para eso está multer.
const multer = require('multer');
const { ALLOWED_TYPES } = require('../config/storage');

const MAX_MB = 5;

const upload = multer({
  // En memoria (req.file.buffer): la foto va directa a Supabase, no se guarda en el disco del servidor
  // (en Render el disco se borra en cada despliegue)
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'photo'));
  },
}).single('photo');

// Envoltorio: convierte los errores de multer en una respuesta 400 con el mismo formato que el resto de la API
const uploadPhoto = (req, res, next) => {
  upload(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `La foto no puede pasar de ${MAX_MB} MB`
        : 'La foto tiene que ser JPG, PNG o WebP';
    res.status(400).json({ message, errors: { photo: message } });
  });
};

module.exports = { uploadPhoto };
