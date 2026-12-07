const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Lo que ofrece cada manicurista, con su propio precio y duración
const Service = sequelize.define(
  'Service',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    manicurist_id: { type: DataTypes.INTEGER, allowNull: false },
    service_type_id: { type: DataTypes.INTEGER, allowNull: false },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: true },
    },
    price: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    duration_min: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 5, max: 480 },
    },
  },
  { tableName: 'services' }
);

module.exports = Service;
