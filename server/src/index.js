require('dotenv').config({ quiet: true });
const express = require('express');
const designsRouter = require('./routes/designs.routes');
const authRouter = require('./routes/auth.routes');
const healthRouter = require('./routes/health.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Rutas de la API: cada router añade sus rutas debajo de su prefijo
app.use('/api/designs', designsRouter);
app.use('/api/auth', authRouter);
app.use('/api/health', healthRouter);

app.listen(PORT, () => {
  console.log(`API de Sunglow escuchando en http://localhost:${PORT}`);
});
