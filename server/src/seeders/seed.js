// Crea las tablas desde cero y las rellena con datos de ejemplo.
// Uso: npm run db:seed
// OJO: borra todo lo que haya en la BBDD (sync con force: true).
const bcrypt = require('bcryptjs');
const {
  sequelize,
  Usuario,
  PerfilManicurista,
  HorarioDisponible,
  TipoServicio,
  Servicio,
  Diseno,
  Favorito,
  Cita,
} = require('../models');

// Contraseña común de todas las cuentas de prueba (cumple PASSWORD_REGEX).
const PASSWORD_DEMO = 'Sunglow123';

// Fotos provisionales; se sustituirán por fotos reales al hacer el CRUD de diseños.
const foto = (semilla) => `https://picsum.photos/seed/sunglow-${semilla}/600/800`;

// Fecha YYYY-MM-DD a N días de hoy, para que las citas de ejemplo no caduquen.
const diasDesdeHoy = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

async function seed() {
  await sequelize.authenticate();
  console.log('✔ Conectada a la base de datos');

  await sequelize.sync({ force: true });
  console.log('✔ Tablas creadas');

  // Seguridad en Supabase: publica las tablas de "public" en una API REST propia,
  // accesible con la clave pública del proyecto. Sin RLS, cualquiera podría leer
  // la tabla usuarios (emails, teléfonos, hashes). Activando RLS sin políticas se
  // cierra esa puerta, y nuestro back sigue entrando porque se conecta como "postgres",
  // que se salta RLS. Va aquí porque sync({ force: true }) recrea las tablas sin RLS.
  const tablas = [Usuario, PerfilManicurista, HorarioDisponible, TipoServicio, Servicio, Diseno, Favorito, Cita];
  for (const modelo of tablas) {
    await sequelize.query(`ALTER TABLE "${modelo.tableName}" ENABLE ROW LEVEL SECURITY`);
  }
  console.log('✔ RLS activado en todas las tablas');

  const password_hash = await bcrypt.hash(PASSWORD_DEMO, 10);

  // Todo dentro de una transacción: o se carga entero o no se carga nada.
  await sequelize.transaction(async (transaction) => {
    const opts = { transaction, validate: true };

    // --- Tipos de servicio (catálogo común) ---
    const [gel, semi, acrilico, nailArt, rusa] = await TipoServicio.bulkCreate(
      [
        { nombre: 'Gel' },
        { nombre: 'Semipermanente' },
        { nombre: 'Acrílico' },
        { nombre: 'Nail art' },
        { nombre: 'Manicura rusa' },
      ],
      opts
    );

    // --- Usuarios: 3 manicuristas y 3 clientas ---
    const [uLucia, uCarmen, uAna, cSofia, cMarta, cElena] = await Usuario.bulkCreate(
      [
        { nombre: 'Lucía Romero', email: 'lucia@sunglow.dev', telefono: '612345678', password_hash, rol: 'manicurista' },
        { nombre: 'Carmen Vidal', email: 'carmen@sunglow.dev', telefono: '+34623456789', password_hash, rol: 'manicurista' },
        { nombre: 'Ana Torres', email: 'ana@sunglow.dev', telefono: '634567890', password_hash, rol: 'manicurista' },
        { nombre: 'Sofía Martín', email: 'sofia@sunglow.dev', telefono: '645678901', password_hash, rol: 'cliente' },
        { nombre: 'Marta Gil', email: 'marta@sunglow.dev', telefono: '656789012', password_hash, rol: 'cliente' },
        { nombre: 'Elena Ruiz', email: 'elena@sunglow.dev', telefono: '667890123', password_hash, rol: 'cliente' },
      ],
      opts
    );

    // --- Perfiles profesionales ---
    const [lucia, carmen, ana] = await PerfilManicurista.bulkCreate(
      [
        {
          usuario_id: uLucia.id,
          nombre_comercial: 'Lucía Nails Studio',
          bio: 'Especialista en nail art y diseños a mano alzada. 8 años de experiencia.',
          foto_url: foto('perfil-lucia'),
          modalidad: 'ambas',
          direccion: 'Calle Alcalá 120',
          ciudad: 'Madrid',
          zona_domicilio: 'Salamanca, Retiro y Chamberí',
          suplemento_domicilio: 10,
          instagram_url: 'https://instagram.com/lucianails.studio',
          tiktok_url: 'https://tiktok.com/@lucianails',
        },
        {
          // Sin nombre comercial: el front mostrará "Carmen Vidal".
          usuario_id: uCarmen.id,
          nombre_comercial: null,
          bio: 'Manicura rusa y acabados naturales. Trabajo solo a domicilio.',
          foto_url: foto('perfil-carmen'),
          modalidad: 'domicilio',
          ciudad: 'Madrid',
          zona_domicilio: 'Centro, Arganzuela y Latina',
          suplemento_domicilio: 8,
          instagram_url: 'https://instagram.com/carmen.manicura',
        },
        {
          usuario_id: uAna.id,
          nombre_comercial: 'Glow Ana',
          bio: 'Acrílico, esculpidas y baby boomer. Te asesoro con el largo y la forma.',
          foto_url: foto('perfil-ana'),
          modalidad: 'local',
          direccion: 'Avenida de la Constitución 15',
          ciudad: 'Sevilla',
          suplemento_domicilio: 0,
          tiktok_url: 'https://tiktok.com/@glow.ana',
        },
      ],
      opts
    );

    // --- Horarios (1 = lunes … 7 = domingo) ---
    const turno = (manicurista_id, dias, hora_inicio, hora_fin) =>
      dias.map((dia_semana) => ({ manicurista_id, dia_semana, hora_inicio, hora_fin }));

    await HorarioDisponible.bulkCreate(
      [
        // Lucía: lunes a viernes de mañana y tarde (dos franjas el mismo día)
        ...turno(lucia.id, [1, 2, 3, 4, 5], '10:00', '14:00'),
        ...turno(lucia.id, [1, 2, 3, 4, 5], '16:00', '20:00'),
        // Carmen: martes a sábado
        ...turno(carmen.id, [2, 3, 4, 5, 6], '09:00', '15:00'),
        // Ana: lunes, miércoles, viernes y sábado
        ...turno(ana.id, [1, 3, 5, 6], '11:00', '19:00'),
      ],
      opts
    );

    // --- Servicios: cada manicurista pone su precio y duración ---
    const [luciaGel, luciaSemi, luciaArt, carmenRusa, carmenSemi, anaAcrilico, anaGel] =
      await Servicio.bulkCreate(
        [
          { manicurista_id: lucia.id, tipo_servicio_id: gel.id, nombre: 'Uñas de gel', precio: 35, duracion_min: 75 },
          { manicurista_id: lucia.id, tipo_servicio_id: semi.id, nombre: 'Semipermanente', precio: 20, duracion_min: 45 },
          { manicurista_id: lucia.id, tipo_servicio_id: nailArt.id, nombre: 'Nail art personalizado', precio: 45, duracion_min: 90 },
          { manicurista_id: carmen.id, tipo_servicio_id: rusa.id, nombre: 'Manicura rusa', precio: 30, duracion_min: 60 },
          { manicurista_id: carmen.id, tipo_servicio_id: semi.id, nombre: 'Semipermanente a domicilio', precio: 22, duracion_min: 45 },
          { manicurista_id: ana.id, tipo_servicio_id: acrilico.id, nombre: 'Acrílico esculpido', precio: 40, duracion_min: 120 },
          { manicurista_id: ana.id, tipo_servicio_id: gel.id, nombre: 'Relleno de gel', precio: 28, duracion_min: 60 },
        ],
        opts
      );

    // --- Diseños de la galería ---
    const disenos = await Diseno.bulkCreate(
      [
        { autora_id: lucia.id, tipo_servicio_id: nailArt.id, titulo: 'Flores de primavera', foto_url: foto('d1'), estilo: 'nail_art', color: 'rosa', descripcion: 'Flores pintadas a mano sobre base nude.' },
        { autora_id: lucia.id, tipo_servicio_id: gel.id, titulo: 'Francesa clásica', foto_url: foto('d2'), estilo: 'francesa', color: 'blanco', descripcion: 'La de siempre, con punta fina.' },
        { autora_id: lucia.id, tipo_servicio_id: nailArt.id, titulo: 'Galaxia', foto_url: foto('d3'), estilo: 'nail_art', color: 'azul', descripcion: 'Degradado azul y morado con purpurina.' },
        { autora_id: lucia.id, tipo_servicio_id: semi.id, titulo: 'Rojo cereza', foto_url: foto('d4'), estilo: 'minimal', color: 'rojo' },
        { autora_id: carmen.id, tipo_servicio_id: rusa.id, titulo: 'Nude natural', foto_url: foto('d5'), estilo: 'minimal', color: 'nude', descripcion: 'Cutícula perfecta y esmalte transparente rosado.' },
        { autora_id: carmen.id, tipo_servicio_id: semi.id, titulo: 'Francesa de colores', foto_url: foto('d6'), estilo: 'francesa', color: 'multicolor', descripcion: 'Cada uña con la punta de un color.' },
        { autora_id: carmen.id, tipo_servicio_id: rusa.id, titulo: 'Línea dorada', foto_url: foto('d7'), estilo: 'minimal', color: 'dorado' },
        { autora_id: ana.id, tipo_servicio_id: acrilico.id, titulo: 'Baby boomer almendra', foto_url: foto('d8'), estilo: 'baby_boomer', color: 'nude', descripcion: 'Degradado de blanco a rosa en forma almendra.' },
        { autora_id: ana.id, tipo_servicio_id: acrilico.id, titulo: 'Baby boomer coffin', foto_url: foto('d9'), estilo: 'baby_boomer', color: 'blanco' },
        { autora_id: ana.id, tipo_servicio_id: gel.id, titulo: 'Verde salvia', foto_url: foto('d10'), estilo: 'minimal', color: 'verde' },
        { autora_id: ana.id, tipo_servicio_id: acrilico.id, titulo: 'Leopardo', foto_url: foto('d11'), estilo: 'nail_art', color: 'marrón', descripcion: 'Animal print sobre base beige.' },
        { autora_id: ana.id, tipo_servicio_id: gel.id, titulo: 'Francesa invertida', foto_url: foto('d12'), estilo: 'francesa', color: 'negro' },
      ],
      opts
    );
    const d = (n) => disenos[n - 1].id;

    // --- Favoritos ---
    await Favorito.bulkCreate(
      [
        { cliente_id: cSofia.id, diseno_id: d(1) },
        { cliente_id: cSofia.id, diseno_id: d(8) },
        { cliente_id: cSofia.id, diseno_id: d(5) },
        { cliente_id: cMarta.id, diseno_id: d(3) },
        { cliente_id: cMarta.id, diseno_id: d(8) },
        { cliente_id: cElena.id, diseno_id: d(11) },
      ],
      opts
    );

    // --- Citas: una de cada estado, en el pasado y en el futuro ---
    await Cita.bulkCreate(
      [
        // Diseño de Lucía hecho por Lucía, en su local
        { cliente_id: cSofia.id, manicurista_id: lucia.id, servicio_id: luciaArt.id, diseno_id: d(1), fecha: diasDesdeHoy(3), hora_inicio: '10:00', modalidad: 'local', precio_total: 45, estado: 'confirmada' },
        // Diseño de Ana hecho por Lucía: la autora y quien lo hace no tienen por qué coincidir
        { cliente_id: cMarta.id, manicurista_id: lucia.id, servicio_id: luciaGel.id, diseno_id: d(8), fecha: diasDesdeHoy(3), hora_inicio: '16:30', modalidad: 'local', precio_total: 35, estado: 'pendiente' },
        // A domicilio: lleva dirección y el precio incluye el suplemento (30 + 8)
        { cliente_id: cElena.id, manicurista_id: carmen.id, servicio_id: carmenRusa.id, diseno_id: d(5), fecha: diasDesdeHoy(5), hora_inicio: '11:00', modalidad: 'domicilio', direccion_domicilio: 'Calle Toledo 45, 3ºB', precio_total: 38, estado: 'pendiente' },
        // Con foto propia en lugar de un diseño de la galería
        { cliente_id: cSofia.id, manicurista_id: ana.id, servicio_id: anaAcrilico.id, diseno_id: null, foto_referencia: foto('ref-sofia'), fecha: diasDesdeHoy(7), hora_inicio: '12:00', modalidad: 'local', precio_total: 40, estado: 'pendiente' },
        // Historial
        { cliente_id: cSofia.id, manicurista_id: lucia.id, servicio_id: luciaSemi.id, diseno_id: d(4), fecha: diasDesdeHoy(-14), hora_inicio: '17:00', modalidad: 'local', precio_total: 20, estado: 'completada' },
        { cliente_id: cMarta.id, manicurista_id: ana.id, servicio_id: anaGel.id, diseno_id: d(10), fecha: diasDesdeHoy(-7), hora_inicio: '11:00', modalidad: 'local', precio_total: 28, estado: 'no_asistio' },
        { cliente_id: cElena.id, manicurista_id: carmen.id, servicio_id: carmenSemi.id, diseno_id: d(6), fecha: diasDesdeHoy(-3), hora_inicio: '09:30', modalidad: 'domicilio', direccion_domicilio: 'Paseo de las Delicias 30', precio_total: 30, estado: 'cancelada' },
      ],
      opts
    );
  });

  const conteo = await Promise.all(
    [Usuario, PerfilManicurista, HorarioDisponible, TipoServicio, Servicio, Diseno, Favorito, Cita].map(
      async (m) => `${m.tableName}: ${await m.count()}`
    )
  );
  console.log('✔ Datos de ejemplo cargados\n  ' + conteo.join('\n  '));
  console.log(`\nCuentas de prueba: <nombre>@sunglow.dev / ${PASSWORD_DEMO}`);
}

seed()
  .catch((err) => {
    console.error('✘ Error en el seed:', err.message);
    if (err.errors) err.errors.forEach((e) => console.error('  -', e.message));
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
