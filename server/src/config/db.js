require('dotenv').config({ quiet: true });
const { Sequelize } = require('sequelize');

if (!process.env.DATABASE_URL) {
  throw new Error('Falta DATABASE_URL en server/.env (mira server/.env.example)');
}

// Supabase exige conexión cifrada (SSL).
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
  dialectOptions: {
    ssl: { require: true, rejectUnauthorized: false },
  },
  define: {
    // Columnas en snake_case, como en el diagrama E/R.
    underscored: true,
    // Solo Usuario guarda fecha de creación; el resto no lleva timestamps.
    timestamps: false,
  },
});

module.exports = sequelize;
