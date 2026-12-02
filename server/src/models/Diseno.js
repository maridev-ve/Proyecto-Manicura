const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// Lista cerrada en la v1. Pasarlo a tabla propia es una mejora futura.
const ESTILOS = ['francesa', 'minimal', 'nail_art', 'baby_boomer'];

// "Diseño" sin ñ en el código para evitar problemas de codificación.
const Diseno = sequelize.define(
  'Diseno',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    autora_id: { type: DataTypes.INTEGER, allowNull: false },
    tipo_servicio_id: { type: DataTypes.INTEGER, allowNull: false },
    titulo: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: true },
    },
    foto_url: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isUrl: true },
    },
    estilo: { type: DataTypes.ENUM(...ESTILOS), allowNull: false },
    color: { type: DataTypes.STRING(30), allowNull: false },
    descripcion: { type: DataTypes.TEXT },
  },
  { tableName: 'disenos' }
);

Diseno.ESTILOS = ESTILOS;
module.exports = Diseno;
