const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { EMAIL_REGEX, PHONE_REGEX } = require('../utils/validators');

// Los valores se guardan en español (son datos, no nombres de código).
const ROLES = ['cliente', 'manicurista'];

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: {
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
    phone: {
      type: DataTypes.STRING(15),
      allowNull: false,
      validate: { is: { args: PHONE_REGEX, msg: 'El teléfono debe tener 9 cifras (con +34 opcional)' } },
    },
    // Se guarda el hash (bcrypt), nunca la contraseña en claro.
    password_hash: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM(...ROLES),
      allowNull: false,
      defaultValue: 'cliente',
    },
  },
  {
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    // Que el hash no salga nunca en las respuestas de la API por accidente.
    defaultScope: { attributes: { exclude: ['password_hash'] } },
    scopes: { withPassword: { attributes: { include: ['password_hash'] } } },
  }
);

User.ROLES = ROLES;
module.exports = User;
