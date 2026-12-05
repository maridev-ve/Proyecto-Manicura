require('dotenv').config({ quiet: true });
const express = require('express');
const { sequelize } = require('./models');
const disenosRouter = require('./routes/disenos.routes');
const authRouter = require('./routes/auth.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Comprueba que la API está viva y que llega a la base de datos.
app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ api: 'ok', db: 'ok' });
  } catch (err) {
    res.status(503).json({ api: 'ok', db: 'error', mensaje: err.message });
  }
});

// Rutas de la API: cada router añade sus rutas debajo de su prefijo
app.use('/api/disenos', disenosRouter);
app.use('/api/auth', authRouter);

app.listen(PORT, () => {
  console.log(`API de Sunglow escuchando en http://localhost:${PORT}`);
});
