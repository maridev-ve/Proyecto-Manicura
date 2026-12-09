const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { TIME_REGEX } = require('../utils/validators');

// Los valores se guardan en español (son datos, no nombres de código).
const MODES = ['local', 'domicilio'];
const STATUSES = ['pendiente', 'confirmada', 'completada', 'no_asistio', 'cancelada'];

// Cita: solicitud de una clienta que la manicurista confirma después
const Appointment = sequelize.define(
  'Appointment',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    client_id: { type: DataTypes.INTEGER, allowNull: false },
    manicurist_id: { type: DataTypes.INTEGER, allowNull: false },
    service_id: { type: DataTypes.INTEGER, allowNull: false },
    // Opcional: la cita puede venir de la galería o de una foto propia.
    design_id: { type: DataTypes.INTEGER, allowNull: true },
    reference_photo_url: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { isUrl: true },
    },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    start_time: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: { is: { args: TIME_REGEX, msg: 'La hora debe tener formato HH:MM' } },
    },
    mode: {
      type: DataTypes.ENUM(...MODES),
      allowNull: false,
      defaultValue: 'local',
    },
    home_address: { type: DataTypes.STRING(200), allowNull: true },
    total_price: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      validate: { min: 0 },
    },
    status: {
      type: DataTypes.ENUM(...STATUSES),
      allowNull: false,
      defaultValue: 'pendiente',
    },
  },
  {
    tableName: 'appointments',
    indexes: [
      // UQ del diagrama: una manicurista no puede tener dos citas que empiecen a la vez.
      { unique: true, fields: ['manicurist_id', 'date', 'start_time'] },
    ],
    validate: {
      // Regla de negocio: a domicilio, la dirección es obligatoria.
      homeAddressIfAtHome() {
        if (this.mode === 'domicilio' && !this.home_address) {
          throw new Error('Una cita a domicilio necesita home_address');
        }
      },
    },
  }
);

Appointment.MODES = MODES;
Appointment.STATUSES = STATUSES;
module.exports = Appointment;
