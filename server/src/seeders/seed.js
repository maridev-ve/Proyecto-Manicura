// Crea las tables desde cero y las rellena con datos de ejemplo.
// Uso: npm run db:seed
// OJO: borra todo lo que haya en la BBDD (sync con force: true).
const bcrypt = require('bcryptjs');
const {
  sequelize,
  User,
  ManicuristProfile,
  AvailableSlot,
  ServiceType,
  Service,
  Design,
  Favorite,
  Appointment,
} = require('../models');

// Contraseña común de todas las cuentas de prueba (cumple PASSWORD_REGEX).
const DEMO_PASSWORD = 'Sunglow123';

// Fotos de ejemplo: viven en Supabase Storage (bucket "designs", carpeta seed/), subidas a mano.
// Mismo sitio que las fotos que suben las manicuristas desde la app.
const photo = (file) => `${process.env.SUPABASE_URL}/storage/v1/object/public/designs/seed/${file}`;

// Fecha YYYY-MM-DD a N días de hoy, para que las citas de ejemplo no caduquen.
const daysFromToday = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

async function seed() {
  await sequelize.authenticate();
  console.log('✔ Conectada a la base de datos');

  await sequelize.sync({ force: true });
  console.log('✔ Tablas creadas');

  // Seguridad en Supabase: publica las tables de "public" en una API REST propia,
  // accesible con la clave pública del proyecto. Sin RLS, cualquiera podría leer
  // la tabla users (emails, teléfonos, hashes). Activando RLS sin políticas se
  // cierra esa puerta, y nuestro back sigue entrando porque se conecta como "postgres",
  // que se salta RLS. Va aquí porque sync({ force: true }) recrea las tables sin RLS.
  const tables = [User, ManicuristProfile, AvailableSlot, ServiceType, Service, Design, Favorite, Appointment];
  for (const model of tables) {
    await sequelize.query(`ALTER TABLE "${model.tableName}" ENABLE ROW LEVEL SECURITY`);
  }
  console.log('✔ RLS activado en todas las tablas');

  const password_hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // Todo dentro de una transacción: o se carga entero o no se carga nada.
  await sequelize.transaction(async (transaction) => {
    const opts = { transaction, validate: true };

    // --- Tipos de servicio (catálogo común) ---
    const [gel, semi, acrylic, nailArt, russian] = await ServiceType.bulkCreate(
      [
        { name: 'Gel' },
        { name: 'Semipermanente' },
        { name: 'Acrílico' },
        { name: 'Nail art' },
        { name: 'Manicura rusa' },
      ],
      opts
    );

    // --- Usuarios: 3 manicuristas y 3 clientas ---
    const [uLucia, uCarmen, uAna, cSofia, cMarta, cElena] = await User.bulkCreate(
      [
        { name: 'Lucía Romero', email: 'lucia@sunglow.dev', phone: '612345678', password_hash, role: 'manicurista' },
        { name: 'Carmen Vidal', email: 'carmen@sunglow.dev', phone: '+34623456789', password_hash, role: 'manicurista' },
        { name: 'Ana Torres', email: 'ana@sunglow.dev', phone: '634567890', password_hash, role: 'manicurista' },
        { name: 'Sofía Martín', email: 'sofia@sunglow.dev', phone: '645678901', password_hash, role: 'cliente' },
        { name: 'Marta Gil', email: 'marta@sunglow.dev', phone: '656789012', password_hash, role: 'cliente' },
        { name: 'Elena Ruiz', email: 'elena@sunglow.dev', phone: '667890123', password_hash, role: 'cliente' },
      ],
      opts
    );

    // --- Perfiles profesionales ---
    const [lucia, carmen, ana] = await ManicuristProfile.bulkCreate(
      [
        {
          user_id: uLucia.id,
          business_name: 'Lucía Nails Studio',
          bio: 'Especialista en nail art y diseños a mano alzada. 8 años de experiencia.',
          photo_url: photo('perfil-lucia.jpg'),
          mode: 'ambas',
          address: 'Calle Alcalá 120',
          city: 'Madrid',
          home_service_area: 'Salamanca, Retiro y Chamberí',
          home_service_fee: 10,
          instagram_url: 'https://instagram.com/lucianails.studio',
          tiktok_url: 'https://tiktok.com/@lucianails',
        },
        {
          // Sin nombre comercial: el front mostrará "Carmen Vidal".
          user_id: uCarmen.id,
          business_name: null,
          bio: 'Manicura rusa y acabados naturales. Trabajo solo a domicilio.',
          photo_url: photo('perfil-carmen.jpg'),
          mode: 'domicilio',
          city: 'Madrid',
          home_service_area: 'Centro, Arganzuela y Latina',
          home_service_fee: 8,
          instagram_url: 'https://instagram.com/carmen.manicura',
        },
        {
          user_id: uAna.id,
          business_name: 'Glow Ana',
          bio: 'Acrílico, esculpidas y baby boomer. Te asesoro con el largo y la forma.',
          photo_url: photo('perfil-ana.png'),
          mode: 'local',
          address: 'Avenida de la Constitución 15',
          city: 'Sevilla',
          home_service_fee: 0,
          tiktok_url: 'https://tiktok.com/@glow.ana',
        },
      ],
      opts
    );

    // --- Horarios (1 = lunes … 7 = domingo) ---
    const shift = (manicurist_id, days, start_time, end_time) =>
      days.map((weekday) => ({ manicurist_id, weekday, start_time, end_time }));

    await AvailableSlot.bulkCreate(
      [
        // Lucía: lunes a viernes de mañana y tarde (dos franjas el mismo día)
        ...shift(lucia.id, [1, 2, 3, 4, 5], '10:00', '14:00'),
        ...shift(lucia.id, [1, 2, 3, 4, 5], '16:00', '20:00'),
        // Carmen: martes a sábado
        ...shift(carmen.id, [2, 3, 4, 5, 6], '09:00', '15:00'),
        // Ana: lunes, miércoles, viernes y sábado
        ...shift(ana.id, [1, 3, 5, 6], '11:00', '19:00'),
      ],
      opts
    );

    // --- Servicios: cada manicurista pone su precio y duración ---
    const [luciaGel, luciaSemi, luciaArt, carmenRussian, carmenSemi, anaAcrylic, anaGel] =
      await Service.bulkCreate(
        [
          { manicurist_id: lucia.id, service_type_id: gel.id, name: 'Uñas de gel', price: 35, duration_min: 75 },
          { manicurist_id: lucia.id, service_type_id: semi.id, name: 'Semipermanente', price: 20, duration_min: 45 },
          { manicurist_id: lucia.id, service_type_id: nailArt.id, name: 'Nail art personalizado', price: 45, duration_min: 90 },
          { manicurist_id: carmen.id, service_type_id: russian.id, name: 'Manicura rusa', price: 30, duration_min: 60 },
          { manicurist_id: carmen.id, service_type_id: semi.id, name: 'Semipermanente a domicilio', price: 22, duration_min: 45 },
          { manicurist_id: ana.id, service_type_id: acrylic.id, name: 'Acrílico esculpido', price: 40, duration_min: 120 },
          { manicurist_id: ana.id, service_type_id: gel.id, name: 'Relleno de gel', price: 28, duration_min: 60 },
        ],
        opts
      );

    // --- Diseños de la galería ---
    const designs = await Design.bulkCreate(
      [
        { author_id: lucia.id, service_type_id: nailArt.id, title: 'Flores de primavera', photo_url: photo('d1.jpg'), style: 'nail_art', color: 'lila', description: 'Flores blancas pintadas a mano sobre base nude, con uñas lila mate.' },
        { author_id: lucia.id, service_type_id: gel.id, title: 'Francesa clásica', photo_url: photo('d2.jpg'), style: 'francesa', color: 'blanco', description: 'La de siempre, con punta fina.' },
        { author_id: lucia.id, service_type_id: nailArt.id, title: 'Degradado azul', photo_url: photo('d3.jpg'), style: 'minimal', color: 'azul', description: 'De nude a azul cielo, con una línea negra fina.' },
        { author_id: lucia.id, service_type_id: semi.id, title: 'Burdeos con brillo', photo_url: photo('d4.jpg'), style: 'minimal', color: 'rojo' },
        { author_id: carmen.id, service_type_id: russian.id, title: 'Nude natural', photo_url: photo('d5.jpg'), style: 'minimal', color: 'nude', description: 'Cutícula perfecta y esmalte transparente rosado.' },
        { author_id: carmen.id, service_type_id: semi.id, title: 'Francesa roja con corazones', photo_url: photo('d6.jpg'), style: 'francesa', color: 'rojo', description: 'Punta roja y corazones pequeños sobre base nude.' },
        { author_id: carmen.id, service_type_id: russian.id, title: 'Cromo plateado', photo_url: photo('d7.jpg'), style: 'minimal', color: 'plata' },
        { author_id: ana.id, service_type_id: acrylic.id, title: 'Baby boomer almendra', photo_url: photo('d8.jpg'), style: 'baby_boomer', color: 'nude', description: 'Degradado de blanco a rosa en forma almendra.' },
        { author_id: ana.id, service_type_id: acrylic.id, title: 'Baby boomer coffin', photo_url: photo('d9.jpg'), style: 'baby_boomer', color: 'blanco' },
        { author_id: ana.id, service_type_id: gel.id, title: 'Verde salvia', photo_url: photo('d10.jpg'), style: 'minimal', color: 'verde' },
        { author_id: ana.id, service_type_id: acrylic.id, title: 'Leopardo', photo_url: photo('d11.jpg'), style: 'nail_art', color: 'marrón', description: 'Animal print sobre base beige.' },
        { author_id: ana.id, service_type_id: gel.id, title: 'Hojas de otoño', photo_url: photo('d12.jpg'), style: 'nail_art', color: 'marrón', description: 'Marrón y crema con hojas pintadas y una línea de brillantes.' },
      ],
      opts
    );
    const d = (n) => designs[n - 1].id;

    // --- Favoritos ---
    await Favorite.bulkCreate(
      [
        { client_id: cSofia.id, design_id: d(1) },
        { client_id: cSofia.id, design_id: d(8) },
        { client_id: cSofia.id, design_id: d(5) },
        { client_id: cMarta.id, design_id: d(3) },
        { client_id: cMarta.id, design_id: d(8) },
        { client_id: cElena.id, design_id: d(11) },
      ],
      opts
    );

    // --- Citas: una de cada estado, en el pasado y en el futuro ---
    await Appointment.bulkCreate(
      [
        // Diseño de Lucía hecho por Lucía, en su local
        { client_id: cSofia.id, manicurist_id: lucia.id, service_id: luciaArt.id, design_id: d(1), date: daysFromToday(3), start_time: '10:00', mode: 'local', total_price: 45, status: 'confirmada' },
        // Diseño de Ana hecho por Lucía: la autora y quien lo hace no tienen por qué coincidir
        { client_id: cMarta.id, manicurist_id: lucia.id, service_id: luciaGel.id, design_id: d(8), date: daysFromToday(3), start_time: '16:30', mode: 'local', total_price: 35, status: 'pendiente' },
        // A domicilio: lleva dirección y el precio incluye el suplemento (30 + 8)
        { client_id: cElena.id, manicurist_id: carmen.id, service_id: carmenRussian.id, design_id: d(5), date: daysFromToday(5), start_time: '11:00', mode: 'domicilio', home_address: 'Calle Toledo 45, 3ºB', total_price: 38, status: 'pendiente' },
        // Con foto propia en lugar de un diseño de la galería
        { client_id: cSofia.id, manicurist_id: ana.id, service_id: anaAcrylic.id, design_id: null, date: daysFromToday(7), start_time: '12:00', mode: 'local', total_price: 40, status: 'pendiente' },
        // Historial
        { client_id: cSofia.id, manicurist_id: lucia.id, service_id: luciaSemi.id, design_id: d(4), date: daysFromToday(-14), start_time: '17:00', mode: 'local', total_price: 20, status: 'completada' },
        { client_id: cMarta.id, manicurist_id: ana.id, service_id: anaGel.id, design_id: d(10), date: daysFromToday(-7), start_time: '11:00', mode: 'local', total_price: 28, status: 'no_asistio' },
        { client_id: cElena.id, manicurist_id: carmen.id, service_id: carmenSemi.id, design_id: d(6), date: daysFromToday(-3), start_time: '09:30', mode: 'domicilio', home_address: 'Paseo de las Delicias 30', total_price: 30, status: 'cancelada' },
      ],
      opts
    );
  });

  const counts = await Promise.all(
    [User, ManicuristProfile, AvailableSlot, ServiceType, Service, Design, Favorite, Appointment].map(
      async (m) => `${m.tableName}: ${await m.count()}`
    )
  );
  console.log('✔ Datos de ejemplo cargados\n  ' + counts.join('\n  '));
  console.log(`\nCuentas de prueba: <nombre>@sunglow.dev / ${DEMO_PASSWORD}`);
}

seed()
  .catch((err) => {
    console.error('✘ Error en el seed:', err.message);
    if (err.errors) err.errors.forEach((e) => console.error('  -', e.message));
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
