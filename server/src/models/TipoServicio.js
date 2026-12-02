const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Catálogo común (gel, semipermanente, acrílico…). Conecta diseños y servicios.
const TipoServicio = sequelize.define(
  'TipoServicio',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true,
      validate: { notEmpty: true },
    },
  },
  { tableName: 'tipos_servicio' }
);

module.exports = TipoServicio;
