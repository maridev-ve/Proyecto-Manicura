// Carga los 8 modelos y define todas las relaciones del diagrama E/R en un solo sitio.
const sequelize = require('../config/db');
const User = require('./User');
const ManicuristProfile = require('./ManicuristProfile');
const AvailableSlot = require('./AvailableSlot');
const ServiceType = require('./ServiceType');
const Service = require('./Service');
const Design = require('./Design');
const Favorite = require('./Favorite');
const Appointment = require('./Appointment');

// User 1 : 0..1 ManicuristProfile
User.hasOne(ManicuristProfile, { foreignKey: 'user_id', as: 'profile', onDelete: 'CASCADE' });
ManicuristProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ManicuristProfile 1 : N AvailableSlot
ManicuristProfile.hasMany(AvailableSlot, { foreignKey: 'manicurist_id', as: 'slots', onDelete: 'CASCADE' });
AvailableSlot.belongsTo(ManicuristProfile, { foreignKey: 'manicurist_id', as: 'manicurist' });

// ManicuristProfile 1 : N Service
ManicuristProfile.hasMany(Service, { foreignKey: 'manicurist_id', as: 'services', onDelete: 'CASCADE' });
Service.belongsTo(ManicuristProfile, { foreignKey: 'manicurist_id', as: 'manicurist' });

// ServiceType 1 : N Service. RESTRICT: no se borra un tipo que esté en uso.
ServiceType.hasMany(Service, { foreignKey: 'service_type_id', as: 'services', onDelete: 'RESTRICT' });
Service.belongsTo(ServiceType, { foreignKey: 'service_type_id', as: 'type' });

// ServiceType 1 : N Design
ServiceType.hasMany(Design, { foreignKey: 'service_type_id', as: 'designs', onDelete: 'RESTRICT' });
Design.belongsTo(ServiceType, { foreignKey: 'service_type_id', as: 'type' });

// ManicuristProfile 1 : N Design (autora)
ManicuristProfile.hasMany(Design, { foreignKey: 'author_id', as: 'designs', onDelete: 'CASCADE' });
Design.belongsTo(ManicuristProfile, { foreignKey: 'author_id', as: 'author' });

// User N : M Design, a través de Favorite
User.belongsToMany(Design, { through: Favorite, foreignKey: 'client_id', otherKey: 'design_id', as: 'favorites' });
Design.belongsToMany(User, { through: Favorite, foreignKey: 'design_id', otherKey: 'client_id', as: 'savedBy' });

// User 1 : N Appointment (la clienta que reserva).
// RESTRICT en todas las FK obligatorias de Appointment: el historial de citas no se borra en cascada.
User.hasMany(Appointment, { foreignKey: 'client_id', as: 'appointments', onDelete: 'RESTRICT' });
Appointment.belongsTo(User, { foreignKey: 'client_id', as: 'client' });

// ManicuristProfile 1 : N Appointment (quién hace el trabajo)
ManicuristProfile.hasMany(Appointment, { foreignKey: 'manicurist_id', as: 'appointments', onDelete: 'RESTRICT' });
Appointment.belongsTo(ManicuristProfile, { foreignKey: 'manicurist_id', as: 'manicurist' });

// Service 1 : N Appointment
Service.hasMany(Appointment, { foreignKey: 'service_id', as: 'appointments', onDelete: 'RESTRICT' });
Appointment.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

// Design 0..1 : N Appointment. Si se borra el diseño, la cita se queda sin él (SET NULL).
Design.hasMany(Appointment, { foreignKey: 'design_id', as: 'appointments', onDelete: 'SET NULL' });
Appointment.belongsTo(Design, { foreignKey: 'design_id', as: 'design' });

module.exports = {
  sequelize,
  User,
  ManicuristProfile,
  AvailableSlot,
  ServiceType,
  Service,
  Design,
  Favorite,
  Appointment,
};
