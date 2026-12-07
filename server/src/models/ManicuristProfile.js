const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { INSTAGRAM_REGEX, TIKTOK_REGEX } = require('../utils/validators');

// Dónde trabaja: solo en su local, solo a domicilio o las dos cosas.
const MODES = ['local', 'domicilio', 'ambas'];

const ManicuristProfile = sequelize.define(
  'ManicuristProfile',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    // Opcional: si no hay, se muestra User.name (regla del backend).
    business_name: { type: DataTypes.STRING(100), allowNull: true },
    bio: { type: DataTypes.TEXT },
    photo_url: { type: DataTypes.STRING, validate: { isUrl: true } },
    mode: {
      type: DataTypes.ENUM(...MODES),
      allowNull: false,
      defaultValue: 'local',
    },
    address: { type: DataTypes.STRING(200) },
    city: { type: DataTypes.STRING(100), allowNull: false },
    // Zona que cubre a domicilio y lo que cobra de más por ir
    home_service_area: { type: DataTypes.STRING(200) },
    home_service_fee: {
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
  { tableName: 'manicurist_profiles' }
);

ManicuristProfile.MODES = MODES;
module.exports = ManicuristProfile;
