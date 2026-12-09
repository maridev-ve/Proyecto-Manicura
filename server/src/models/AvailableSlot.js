const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { TIME_REGEX } = require('../utils/validators');

// Franja de horario semanal de una manicurista (p. ej. lunes de 10:00 a 14:00)
const AvailableSlot = sequelize.define(
  'AvailableSlot',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    manicurist_id: { type: DataTypes.INTEGER, allowNull: false },
    // 1 = lunes … 7 = domingo
    weekday: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: { args: [1], msg: 'weekday va de 1 (lunes) a 7 (domingo)' }, max: { args: [7], msg: 'weekday va de 1 (lunes) a 7 (domingo)' } },
    },
    start_time: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: { is: { args: TIME_REGEX, msg: 'La hora debe tener formato HH:MM' } },
    },
    end_time: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: { is: { args: TIME_REGEX, msg: 'La hora debe tener formato HH:MM' } },
    },
  },
  {
    tableName: 'available_slots',
    validate: {
      endAfterStart() {
        // Mismo formato HH:MM(:SS), así que comparar texto ordena bien.
        if (this.end_time <= this.start_time) {
          throw new Error('end_time tiene que ser posterior a start_time');
        }
      },
    },
  }
);

module.exports = AvailableSlot;
