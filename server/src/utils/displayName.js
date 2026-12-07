// Regla acordada: el nombre comercial es opcional; si no hay, se muestra el nombre de la usuaria.
// Ej.: Carmen no tiene nombre comercial → se ve "Carmen Vidal".
// Recibe un ManicuristProfile que incluya su "user".
const getDisplayName = (profile) => {
  const businessName = profile?.business_name?.trim();
  return businessName || profile?.user?.name || '';
};

module.exports = { getDisplayName };
