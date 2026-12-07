const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Lista cerrada en la v1. Pasarlo a tabla propia es una mejora futura.
// Los valores se guardan en español (son datos, no nombres de código).
const STYLES = ['francesa', 'minimal', 'nail_art', 'baby_boomer'];

const Design = sequelize.define(
  'Design',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    author_id: { type: DataTypes.INTEGER, allowNull: false },
    service_type_id: { type: DataTypes.INTEGER, allowNull: false },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: true },
    },
    photo_url: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isUrl: true },
    },
    style: { type: DataTypes.ENUM(...STYLES), allowNull: false },
    color: { type: DataTypes.STRING(30), allowNull: false },
    description: { type: DataTypes.TEXT },
  },
  { tableName: 'designs' }
);

Design.STYLES = STYLES;
module.exports = Design;
