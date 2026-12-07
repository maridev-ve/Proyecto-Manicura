const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Tabla intermedia N:M entre User (clienta) y Design.
// La clave primaria compuesta impide guardar el mismo favorito dos veces.
const Favorite = sequelize.define(
  'Favorite',
  {
    client_id: { type: DataTypes.INTEGER, primaryKey: true },
    design_id: { type: DataTypes.INTEGER, primaryKey: true },
  },
  { tableName: 'favorites' }
);

module.exports = Favorite;
