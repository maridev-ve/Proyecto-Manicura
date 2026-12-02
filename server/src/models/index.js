// Carga los 8 modelos y define todas las relaciones del diagrama E/R en un solo sitio.
const sequelize = require('../config/db');
const Usuario = require('./Usuario');
const PerfilManicurista = require('./PerfilManicurista');
const HorarioDisponible = require('./HorarioDisponible');
const TipoServicio = require('./TipoServicio');
const Servicio = require('./Servicio');
const Diseno = require('./Diseno');
const Favorito = require('./Favorito');
const Cita = require('./Cita');

// Usuario 1 : 0..1 PerfilManicurista
Usuario.hasOne(PerfilManicurista, { foreignKey: 'usuario_id', as: 'perfil', onDelete: 'CASCADE' });
PerfilManicurista.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// PerfilManicurista 1 : N HorarioDisponible
PerfilManicurista.hasMany(HorarioDisponible, { foreignKey: 'manicurista_id', as: 'horarios', onDelete: 'CASCADE' });
HorarioDisponible.belongsTo(PerfilManicurista, { foreignKey: 'manicurista_id', as: 'manicurista' });

// PerfilManicurista 1 : N Servicio
PerfilManicurista.hasMany(Servicio, { foreignKey: 'manicurista_id', as: 'servicios', onDelete: 'CASCADE' });
Servicio.belongsTo(PerfilManicurista, { foreignKey: 'manicurista_id', as: 'manicurista' });

// TipoServicio 1 : N Servicio. RESTRICT: no se borra un tipo que esté en uso.
TipoServicio.hasMany(Servicio, { foreignKey: 'tipo_servicio_id', as: 'servicios', onDelete: 'RESTRICT' });
Servicio.belongsTo(TipoServicio, { foreignKey: 'tipo_servicio_id', as: 'tipo' });

// TipoServicio 1 : N Diseño
TipoServicio.hasMany(Diseno, { foreignKey: 'tipo_servicio_id', as: 'disenos', onDelete: 'RESTRICT' });
Diseno.belongsTo(TipoServicio, { foreignKey: 'tipo_servicio_id', as: 'tipo' });

// PerfilManicurista 1 : N Diseño (autora)
PerfilManicurista.hasMany(Diseno, { foreignKey: 'autora_id', as: 'disenos', onDelete: 'CASCADE' });
Diseno.belongsTo(PerfilManicurista, { foreignKey: 'autora_id', as: 'autora' });

// Usuario N : M Diseño, a través de Favorito
Usuario.belongsToMany(Diseno, { through: Favorito, foreignKey: 'cliente_id', otherKey: 'diseno_id', as: 'favoritos' });
Diseno.belongsToMany(Usuario, { through: Favorito, foreignKey: 'diseno_id', otherKey: 'cliente_id', as: 'guardadoPor' });

// Usuario 1 : N Cita (la clienta que reserva).
// RESTRICT en todas las FK obligatorias de Cita: el historial de citas no se borra en cascada.
Usuario.hasMany(Cita, { foreignKey: 'cliente_id', as: 'citas', onDelete: 'RESTRICT' });
Cita.belongsTo(Usuario, { foreignKey: 'cliente_id', as: 'cliente' });

// PerfilManicurista 1 : N Cita (quién hace el trabajo)
PerfilManicurista.hasMany(Cita, { foreignKey: 'manicurista_id', as: 'citas', onDelete: 'RESTRICT' });
Cita.belongsTo(PerfilManicurista, { foreignKey: 'manicurista_id', as: 'manicurista' });

// Servicio 1 : N Cita
Servicio.hasMany(Cita, { foreignKey: 'servicio_id', as: 'citas', onDelete: 'RESTRICT' });
Cita.belongsTo(Servicio, { foreignKey: 'servicio_id', as: 'servicio' });

// Diseño 0..1 : N Cita. Si se borra el diseño, la cita se queda sin él (SET NULL).
Diseno.hasMany(Cita, { foreignKey: 'diseno_id', as: 'citas', onDelete: 'SET NULL' });
Cita.belongsTo(Diseno, { foreignKey: 'diseno_id', as: 'diseno' });

module.exports = {
  sequelize,
  Usuario,
  PerfilManicurista,
  HorarioDisponible,
  TipoServicio,
  Servicio,
  Diseno,
  Favorito,
  Cita,
};
