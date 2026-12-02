const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Servicio = sequelize.define(
  'Servicio',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    manicurista_id: { type: DataTypes.INTEGER, allowNull: false },
    tipo_servicio_id: { type: DataTypes.INTEGER, allowNull: false },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: true },
    },
    precio: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    duracion_min: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 5, max: 480 },
    },
  },
  { tableName: 'servicios' }
);

module.exports = Servicio;
