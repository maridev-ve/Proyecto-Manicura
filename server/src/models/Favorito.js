const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Tabla intermedia N:M entre Usuario (clienta) y Diseño.
// La clave primaria compuesta impide guardar el mismo favorito dos veces.
const Favorito = sequelize.define(
  'Favorito',
  {
    cliente_id: { type: DataTypes.INTEGER, primaryKey: true },
    diseno_id: { type: DataTypes.INTEGER, primaryKey: true },
  },
  { tableName: 'favoritos' }
);

module.exports = Favorito;
