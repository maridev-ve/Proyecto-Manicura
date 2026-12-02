const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { HORA_REGEX } = require('../utils/validators');

const HorarioDisponible = sequelize.define(
  'HorarioDisponible',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    manicurista_id: { type: DataTypes.INTEGER, allowNull: false },
    // 1 = lunes … 7 = domingo
    dia_semana: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: { args: [1], msg: 'dia_semana va de 1 (lunes) a 7 (domingo)' }, max: { args: [7], msg: 'dia_semana va de 1 (lunes) a 7 (domingo)' } },
    },
    hora_inicio: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: { is: { args: HORA_REGEX, msg: 'La hora debe tener formato HH:MM' } },
    },
    hora_fin: {
      type: DataTypes.TIME,
      allowNull: false,
      validate: { is: { args: HORA_REGEX, msg: 'La hora debe tener formato HH:MM' } },
    },
  },
  {
    tableName: 'horarios_disponibles',
    validate: {
      finDespuesDeInicio() {
        // Mismo formato HH:MM(:SS), así que comparar texto ordena bien.
        if (this.hora_fin <= this.hora_inicio) {
          throw new Error('hora_fin tiene que ser posterior a hora_inicio');
        }
      },
    },
  }
);

module.exports = HorarioDisponible;
