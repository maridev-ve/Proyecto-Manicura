# Modelo de datos: app de citas de manicura

8 tablas en PostgreSQL. La **Cita** es el centro: une a la clienta, la manicurista, el servicio y el diseño que la inspiró.

**PK** clave primaria**FK** clave foránea**UQ** valor único**1 / N / 0..1** cardinalidad

En el móvil, desliza el diagrama hacia los lados. `manicurist_id` siempre apunta a `ManicuristProfile.id` (PerfilManicurista), y `client_id` a `User.id` (Usuario).

## Nombres en el código

El diagrama y este documento usan los nombres en español; en el código (modelos de Sequelize, tablas y columnas) están en inglés. Los valores guardados (`cliente`, `pendiente`, `francesa`…) siguen en español.

| Entidad | Modelo | Tabla | Columnas que cambian de nombre |
| --- | --- | --- | --- |
| Usuario | `User` | `users` | nombre → `name`, telefono → `phone`, rol → `role`, creado_en → `created_at` |
| PerfilManicurista | `ManicuristProfile` | `manicurist_profiles` | usuario_id → `user_id`, nombre_comercial → `business_name`, foto_url → `photo_url`, modalidad → `mode`, direccion → `address`, ciudad → `city`, zona_domicilio → `home_service_area`, suplemento_domicilio → `home_service_fee` |
| HorarioDisponible | `AvailableSlot` | `available_slots` | manicurista_id → `manicurist_id`, dia_semana → `weekday`, hora_inicio → `start_time`, hora_fin → `end_time` |
| TipoServicio | `ServiceType` | `service_types` | nombre → `name` |
| Servicio | `Service` | `services` | tipo_servicio_id → `service_type_id`, nombre → `name`, precio → `price`, duracion_min → `duration_min` |
| Diseño | `Design` | `designs` | autora_id → `author_id`, titulo → `title`, foto_url → `photo_url`, estilo → `style`, descripcion → `description` |
| Favorito | `Favorite` | `favorites` | cliente_id → `client_id`, diseno_id → `design_id` |
| Cita | `Appointment` | `appointments` | servicio_id → `service_id`, foto_referencia → `reference_photo_url`, fecha → `date`, hora_inicio → `start_time`, modalidad → `mode`, direccion_domicilio → `home_address`, precio_total → `total_price`, estado → `status` |

## Relaciones

| Relación | Tipo | Qué significa |
| --- | --- | --- |
| Usuario – PerfilManicurista | 1 : 0..1 | Solo los usuarios con rol manicurista tienen perfil profesional. |
| PerfilManicurista – HorarioDisponible | 1 : N | Su horario semanal, que limita los huecos que se pueden reservar. |
| PerfilManicurista – Servicio | 1 : N | Cada una fija su propio precio y duración. |
| TipoServicio – Servicio / Diseño | 1 : N | Gel, semipermanente, acrílico, nail art… Conecta un diseño con las manicuristas que pueden hacerlo. |
| PerfilManicurista – Diseño | 1 : N | La autora de cada foto de la galería; siempre conserva el crédito. |
| Usuario – Diseño (vía Favorito) | N : M | Las clientas guardan diseños; un diseño puede ser favorito de muchas. |
| Usuario – Cita | 1 : N | Una clienta reserva muchas citas. |
| PerfilManicurista – Cita | 1 : N | Quién hace el trabajo, que puede no ser la autora del diseño. |
| Servicio – Cita | 1 : N | Del servicio salen el precio y la duración de la cita. |
| Diseño – Cita | 0..1 : N | Opcional: la cita puede venir de un diseño de la galería o de una foto propia. |

## Reglas de negocio

### Estados de la cita

Al reservar, la cita queda `pendiente`. La manicurista la pasa a `confirmada` y, después, a `completada` o `no_asistio`.

### Cancelación

La clienta solo puede cancelar desde la app con más de 24 h de antelación. Con menos, tiene que contactar con la manicurista. La manicurista puede cancelar siempre.

### Sin solapamientos

La restricción `UQ` evita dos citas a la misma hora de inicio. Además, el backend comprueba que `[start_time, start_time + duración)` no choque con otra cita activa de esa manicurista y que caiga dentro de su horario.

### Domicilio

Si `mode = domicilio`, `home_address` es obligatoria y al precio se suma el `home_service_fee` de la manicurista.

## Decisiones de diseño

| Decisión | Por qué |
| --- | --- |
| Cita con `id` propio, no la hora como clave | La hora se repite cada día y entre manicuristas, cambia al reprogramar y no detecta solapamientos por duración. La regla "una cita a la vez" se valida aparte. |
| El diseño va separado de quién lo hace | Una clienta puede querer el diseño de una manicurista y hacérselo con otra. La cita guarda las dos cosas por separado. |
| Tabla `TipoServicio` | Permite filtrar qué manicuristas pueden hacer un diseño y evita escribir "gel" de diez formas distintas. |
| Redes sociales como columnas del perfil | Más sencillo para el plazo de entrega: `instagram_url` y `tiktok_url`, validadas con Regex. Una tabla aparte sería más escalable (mejora futura). |
| Sin pagos en esta versión | La entrega se centra en reservar y gestionar citas. Los pagos se diseñan como mejora futura para no comprometer el plazo. |
| Dos roles: cliente y manicurista | Cada rol tiene su zona protegida con JWT: la clienta reserva y guarda favoritos; la manicurista gestiona su perfil, servicios, diseños, horario y citas. |

## Qué entra en la entrega y qué queda como mejora

| Funcionalidad | Alcance | Nota |
| --- | --- | --- |
| Registro, login con JWT y rutas por rol | Entrega |  |
| Galería con filtros, ordenación y paginación | Entrega | El punto fuerte de la app. |
| CRUD de servicios, diseños y horarios | Entrega | Panel de la manicurista. |
| Reserva, gestión de estados, cancelación con regla de 24 h y favoritos | Entrega | La regla de 24 h es perfecta para un test unitario. |
| Señal del 30 % con Stripe (modo prueba) y tabla `Pago` | Mejora | Garantiza a la manicurista un % si la clienta no acude. Stripe guarda la tarjeta, no tu BBDD. |
| Reclamaciones con reembolso y rol admin | Mejora |  |
| Reseñas con foto del resultado | Mejora |  |
| Tabla `RedSocial` para cualquier red | Mejora |  |
| Aviso de retoque a las 3 semanas, mapa, emails | Mejora |  |