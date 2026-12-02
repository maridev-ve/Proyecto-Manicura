const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { INSTAGRAM_REGEX, TIKTOK_REGEX } = require('../utils/validators');

// Dónde trabaja: solo en su local, solo a domicilio o las dos cosas.
const MODALIDADES = ['local', 'domicilio', 'ambas'];

const PerfilManicurista = sequelize.define(
  'PerfilManicurista',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    usuario_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    // Opcional: si no hay, se muestra Usuario.nombre (regla del backend).
    nombre_comercial: { type: DataTypes.STRING(100), allowNull: true },
    bio: { type: DataTypes.TEXT },
    foto_url: { type: DataTypes.STRING, validate: { isUrl: true } },
    modalidad: {
      type: DataTypes.ENUM(...MODALIDADES),
      allowNull: false,
      defaultValue: 'local',
    },
    direccion: { type: DataTypes.STRING(200) },
    ciudad: { type: DataTypes.STRING(100), allowNull: false },
    zona_domicilio: { type: DataTypes.STRING(200) },
    suplemento_domicilio: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    instagram_url: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { is: { args: INSTAGRAM_REGEX, msg: 'El enlace de Instagram no es válido' } },
    },
    tiktok_url: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { is: { args: TIKTOK_REGEX, msg: 'El enlace de TikTok no es válido' } },
    },
  },
  { tableName: 'perfiles_manicurista' }
);

PerfilManicurista.MODALIDADES = MODALIDADES;
module.exports = PerfilManicurista;
