const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Catálogo común (gel, semipermanente, acrílico…). Conecta diseños y servicios.
const ServiceType = sequelize.define(
  'ServiceType',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true,
      validate: { notEmpty: true },
    },
  },
  { tableName: 'service_types' }
);

module.exports = ServiceType;
