const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { HORA_REGEX } = require('../utils/validators');

const MODALIDADES = ['local', 'domicilio'];
const ESTADOS = ['pendiente', 'confirmada', 'completada', 'no_asistio', 'cancelada'];

const Cita = sequelize.define(
  'Cita',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    cliente_id: { type: DataTypes.INTEGER, allowNull: false },
    manicurista_id: { type: DataTypes.INTEGER, allowNull: false },
    servicio_id: { type: DataTypes.INTEGER, allowNull: false },
    // Opcional: la cita puede venir de la galería o de una foto propia.
    diseno_id: { type: DataTypes.INTEGER, allowNull: true },
    foto_referencia: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { isUrl: true },
    },
    fecha: { type: DataTypes.DATEONLY, allowNull: false },
    hora_inicio: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: { is: { args: HORA_REGEX, msg: 'La hora debe tener formato HH:MM' } },
    },
    modalidad: {
      type: DataTypes.ENUM(...MODALIDADES),
      allowNull: false,
      defaultValue: 'local',
    },
    direccion_domicilio: { type: DataTypes.STRING(200), allowNull: true },
    precio_total: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    estado: {
      type: DataTypes.ENUM(...ESTADOS),
      allowNull: false,
      defaultValue: 'pendiente',
    },
  },
  {
    tableName: 'citas',
    indexes: [
      // UQ del diagrama: una manicurista no puede tener dos citas que empiecen a la vez.
      { unique: true, fields: ['manicurista_id', 'fecha', 'hora_inicio'] },
    ],
    validate: {
      // Regla de negocio: a domicilio, la dirección es obligatoria.
      direccionSiEsDomicilio() {
        if (this.modalidad === 'domicilio' && !this.direccion_domicilio) {
          throw new Error('Una cita a domicilio necesita direccion_domicilio');
        }
      },
    },
  }
);

Cita.MODALIDADES = MODALIDADES;
Cita.ESTADOS = ESTADOS;
module.exports = Cita;
