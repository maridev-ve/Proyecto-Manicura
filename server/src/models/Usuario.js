const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { EMAIL_REGEX, TELEFONO_REGEX } = require('../utils/validators');

const ROLES = ['cliente', 'manicurista'];

const Usuario = sequelize.define(
  'Usuario',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: true },
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: { is: { args: EMAIL_REGEX, msg: 'El email no tiene un formato válido' } },
    },
    telefono: {
      type: DataTypes.STRING(15),
      allowNull: false,
      validate: { is: { args: TELEFONO_REGEX, msg: 'El teléfono debe tener 9 cifras (con +34 opcional)' } },
    },
    // Se guarda el hash (bcrypt), nunca la contraseña en claro.
    password_hash: { type: DataTypes.STRING, allowNull: false },
    rol: {
      type: DataTypes.ENUM(...ROLES),
      allowNull: false,
      defaultValue: 'cliente',
    },
  },
  {
    tableName: 'usuarios',
    timestamps: true,
    createdAt: 'creado_en',
    updatedAt: false,
    // Que el hash no salga nunca en las respuestas de la API por accidente.
    defaultScope: { attributes: { exclude: ['password_hash'] } },
    scopes: { conPassword: { attributes: { include: ['password_hash'] } } },
  }
);

Usuario.ROLES = ROLES;
module.exports = Usuario;
