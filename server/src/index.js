require('dotenv').config({ quiet: true });
const path = require('path');
const express = require('express');
const designsRouter = require('./routes/designs.routes');
const authRouter = require('./routes/auth.routes');
const healthRouter = require('./routes/health.routes');
const appointmentsRouter = require('./routes/appointments.routes');
const serviceTypesRouter = require('./routes/serviceTypes.routes');
const manicuristsRouter = require('./routes/manicurists.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Rutas de la API: cada router añade sus rutas debajo de su prefijo
app.use('/api/designs', designsRouter);
app.use('/api/auth', authRouter);
app.use('/api/health', healthRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/service-types', serviceTypesRouter);
app.use('/api/manicurists', manicuristsRouter);

// Cualquier otra ruta de /api que no exista → 404 en JSON (y no la página del front)
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Esa ruta de la API no existe' });
});

// ---------- Front (solo en producción) ----------
// En Render, la API sirve también el front ya compilado (client/dist): una sola URL, sin CORS.
// En desarrollo no hace falta: Vite sirve el front en :5173 y reenvía /api aquí con su proxy.
const CLIENT_DIST = path.join(__dirname, '..', '..', 'client', 'dist');

if (process.env.NODE_ENV === 'production') {
  // Archivos estáticos: index.html, JS, CSS e imágenes del build de Vite
  app.use(express.static(CLIENT_DIST));

  // Rutas del front (/perfil, /diseno/3…): no existen como archivos, así que se responde con
  // index.html y React Router decide qué página pintar. Sin esto, recargar en /perfil daría 404.
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`API de Sunglow escuchando en http://localhost:${PORT}`);
});
