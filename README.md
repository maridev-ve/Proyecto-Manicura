# 💅 Sunglow

**Encuentra tu diseño. Reserva con quien lo hace.**

Sunglow es una aplicación web *mobile-first* para reservar citas de manicura. Las clientas buscan inspiración en una galería de diseños reales y piden cita directamente a la manicurista que lo hizo. Las manicuristas tienen su propia zona privada para subir sus trabajos y aceptar o rechazar las solicitudes de cita.

> Proyecto individual FullStack de fin de curso · React + Express + PostgreSQL

🔗 **App desplegada:** https://sunglow.onrender.com
🔗 **API desplegada:** https://sunglow.onrender.com/api/health
> ⏳ Está en el plan gratis de Render: si nadie la usa en 15 min se duerme, y la primera visita tarda ~1 min en despertarla.
🗂️ **Tablero Trello:** https://trello.com/b/ukKAsidG/proyecto-personal-manicura

---

## 📖 Índice

1. [La idea](#-la-idea)
2. [Funcionalidades](#-funcionalidades)
3. [Tecnologías](#️-tecnologías)
4. [Modelo de datos](#️-modelo-de-datos)
5. [Reglas de negocio](#-reglas-de-negocio)
6. [API](#-api)
7. [Estructura del proyecto](#-estructura-del-proyecto)
8. [Cómo ejecutarlo en local](#-cómo-ejecutarlo-en-local)
9. [Tests](#-tests)
10. [Despliegue](#-despliegue)
11. [Metodología de trabajo](#-metodología-de-trabajo)
12. [Mejoras futuras](#-mejoras-futuras)
13. [Autora](#-autora)

---

## 💡 La idea

La idea nace de una necesidad real: mi madre es manicurista y gestiona sus citas a mano.

Ya existen muchas apps de reservas, así que Sunglow se diferencia por cómo llega la clienta a la cita: **a través de la inspiración**. Muchas clientas llegan al salón con una foto de Instagram o Pinterest y preguntan "¿me puedes hacer esto?". Sunglow convierte ese momento en una reserva:

1. La clienta navega por una **galería de diseños** hechos por manicuristas reales.
2. Elige el que le gusta y ve **quién lo hizo**, con sus servicios y precios.
3. **Pide cita** para el día y la hora que le vienen bien, en el salón o a domicilio.
4. La manicurista **acepta o rechaza** la solicitud desde su perfil.

Para la manicurista, la galería es su **escaparate**: cuantos más trabajos sube, más clientas la encuentran.

---

## ✨ Funcionalidades

### 👩 Zona clienta

| Funcionalidad | Descripción |
|---|---|
| Galería (Inicio) | Diseños en columnas estilo Pinterest, filtro por estilo y botón "Ver más" (paginación). Se ve sin cuenta |
| Buscar | Carrusel de novedades, colecciones por manicurista y buscador por diseño, color, estilo, tipo de servicio, manicurista o ciudad (sin importar mayúsculas ni tildes) |
| Detalle del diseño | Foto grande, datos del diseño y quién lo hizo, con botón para reservar |
| Perfil público de la manicurista | Sus datos y sus diseños (sin email ni teléfono) |
| Registro e inicio de sesión | Con validación de email, teléfono y contraseña (Regex) y sesión con JWT |
| Solicitar cita | Servicio, día (próximos 14 días), hora preferida, en el salón o a domicilio (con dirección y suplemento) |
| Mis citas | Próximas e historial, con opción de cancelar hasta 24 h antes |

### 💼 Zona manicurista (`/perfil`)

| Funcionalidad | Descripción |
|---|---|
| Mis diseños | Subir trabajos con foto a la galería, editarlos y borrarlos (CRUD) |
| Mis citas | Resumen, solicitudes pendientes para aceptar o rechazar y citas programadas |

Las rutas privadas están **protegidas por rol**: sin sesión te lleva a Entrar, y una clienta no puede entrar en la zona de la manicurista, ni al revés. El back comprueba lo mismo con el token, así que no basta con saltarse el front.

---

## 🛠️ Tecnologías

**Frontend**
- React (hooks: `useState`, `useEffect`, `useContext`, `useParams`)
- React Router con rutas protegidas
- Tailwind CSS
- Tests unitarios con Vitest
- Diseño *mobile-first* con media queries y HTML5 semántico

**Backend**
- Node.js + Express (API REST)
- Autenticación con JWT y contraseñas cifradas
- Validaciones con expresiones regulares (Regex)
- Subida de fotos con multer (en memoria) a Supabase Storage
- Tests unitarios con Jest

**Base de datos**
- PostgreSQL alojado en Supabase
- ORM Sequelize (modelos, relaciones y datos de ejemplo)
- Row Level Security activado: la API automática de Supabase queda cerrada y solo se accede a los datos a través de la API de Express

**Despliegue**
- Front y back: Render (un solo servicio web: Express sirve la API y el front compilado)
- Base de datos y fotos: Supabase (PostgreSQL + Storage)

---

## 🗄️ Modelo de datos

![Diagrama entidad-relación](./docs/diagrama-er.png)

📄 Documento completo del modelo, con las decisiones de diseño y el alcance: [Modelo E/R](./docs/Modelo-E_R-manicura.md)

La base de datos tiene **8 tablas**, y la **Cita** es el centro: une a la clienta, la manicurista, el servicio y el diseño que la inspiró.

Los nombres del código (modelos, tablas, columnas y rutas de la API) están en inglés; los valores guardados (roles, estados, estilos) y los textos de la app, en español.

| Tabla | En el código | Qué guarda |
|---|---|---|
| **Usuario** | `User` · `users` | Todas las personas registradas, con su rol (clienta o manicurista) |
| **PerfilManicurista** | `ManicuristProfile` · `manicurist_profiles` | Datos profesionales: bio, dirección, ciudad, modalidad, suplemento a domicilio y redes sociales |
| **HorarioDisponible** | `AvailableSlot` · `available_slots` | Franjas de trabajo de cada manicurista por día de la semana |
| **TipoServicio** | `ServiceType` · `service_types` | Catálogo común: gel, semipermanente, acrílico, nail art… |
| **Servicio** | `Service` · `services` | Lo que ofrece cada manicurista, con su precio y duración |
| **Diseño** | `Design` · `designs` | Fotos de la galería, con su autora, tipo, estilo y color |
| **Favorito** | `Favorite` · `favorites` | Diseños guardados por cada clienta |
| **Cita** | `Appointment` · `appointments` | Las reservas: quién, con quién, qué servicio, qué diseño, cuándo, dónde y en qué estado |

### Relaciones

| Relación | Tipo |
|---|---|
| Usuario – PerfilManicurista | 1 : 0..1 |
| PerfilManicurista – HorarioDisponible | 1 : N |
| PerfilManicurista – Servicio | 1 : N |
| PerfilManicurista – Diseño (autora) | 1 : N |
| TipoServicio – Servicio | 1 : N |
| TipoServicio – Diseño | 1 : N |
| Usuario – Diseño (a través de Favorito) | N : M |
| Usuario – Cita | 1 : N |
| PerfilManicurista – Cita | 1 : N |
| Servicio – Cita | 1 : N |
| Diseño – Cita | 0..1 : N |

> Las 8 tablas existen y tienen datos de ejemplo. `Favorite` y `AvailableSlot` todavía no tienen pantalla en esta versión: quedan preparadas para las [mejoras futuras](#-mejoras-futuras).

### Decisiones de diseño

- **Una cita por hora:** que una manicurista no tenga dos citas a la misma hora lo asegura una restricción `UNIQUE (manicurist_id, date, start_time)`.

---

## 📏 Reglas de negocio

- 📨 **La reserva es una solicitud:** la clienta elige día y hora como **preferencia** y la cita queda `pendiente`. La manicurista la **acepta** (`confirmada`) o la **rechaza** (`cancelada`).
- 🕐 **Una cita por hora:** una manicurista no puede tener dos citas el mismo día a la misma hora de inicio; si ya está pedida, la API responde 409 y la clienta elige otra.
- ❌ **Cancelación:** la clienta puede cancelar desde la app **hasta 24 horas antes**. Después tiene que contactar con la manicurista.
- 🏠 **Modalidad:** solo se puede pedir en el salón o a domicilio si la manicurista trabaja así. A domicilio, la dirección es obligatoria y se suma su suplemento.
- 💶 **El precio lo calcula el back** a partir del servicio (y del suplemento): nunca se fía del que manda el front.
- 🏷️ **Nombre comercial opcional:** si la manicurista no tiene, se muestra su nombre.

---

## 🔌 API

Todas las rutas empiezan por `/api`. Las marcadas con 🔒 necesitan token JWT (cabecera `Authorization: Bearer <token>`); las de 👩 son solo para clientas y las de 💼, solo para manicuristas.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Comprueba que la API funciona y llega a la base de datos |

### Autenticación
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/register` | Registrar una cuenta (siempre como clienta) |
| POST | `/auth/login` | Iniciar sesión y obtener token |
| GET | `/auth/me` 🔒 | Recuperar la sesión a partir del token |

### Galería y manicuristas (públicas)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/designs` | Listar diseños con filtro por estilo (`?style=`), búsqueda de texto (`?q=`) y paginación (`?page=&limit=`) |
| GET | `/designs/:id` | Ver un diseño con su autora y sus servicios |
| GET | `/manicurists` | Colecciones de Buscar: cada manicurista con sus últimos diseños. Con `?q=`, las que coinciden |
| GET | `/manicurists/:id` | Perfil público (sin email ni teléfono) con sus diseños |
| GET | `/service-types` | Catálogo de tipos de servicio (formulario de diseños) |

### Citas
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/appointments` 🔒👩 | Solicitar una cita (queda `pendiente`) |
| GET | `/appointments/mine` 🔒👩 | Citas de la clienta |
| PUT | `/appointments/:id/cancel` 🔒👩 | Cancelar (regla de 24 h) |
| GET | `/appointments/schedule` 🔒💼 | Agenda de la manicurista: pendientes y confirmadas de hoy en adelante |
| PUT | `/appointments/:id/status` 🔒💼 | Aceptar (`confirmada`) o rechazar (`cancelada`) una solicitud pendiente |

### Zona de la manicurista
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/manicurists/me` 🔒💼 | Su propio perfil (para la página `/perfil`) |
| GET | `/designs/mine` 🔒💼 | Sus diseños |
| POST | `/designs` 🔒💼 | Subir un diseño con foto (`multipart/form-data`, campo `photo`) |
| PUT | `/designs/:id` 🔒💼 | Editar un diseño propio (la foto nueva es opcional) |
| DELETE | `/designs/:id` 🔒💼 | Borrar un diseño propio (y su foto del Storage) |

---

## 📁 Estructura del proyecto

```
Proyecto-Manicura/
├── client/          → Frontend en React
│   └── src/
│       ├── components/   Piezas reutilizables (tarjetas, botones, barra de navegación…)
│       ├── pages/        Una carpeta por pantalla
│       ├── context/      Sesión del usuario (useContext)
│       ├── hooks/        Custom hooks (useAuth)
│       ├── services/     Llamadas a la API
│       └── utils/        Formato de fechas y precios (+ sus tests)
│
├── server/          → Backend en Express
│   ├── src/
│   │   ├── config/       Conexión a la base de datos (Sequelize) y a Supabase Storage
│   │   ├── models/       Las 8 tablas y sus relaciones
│   │   ├── seeders/      Creación de tablas y datos de ejemplo
│   │   ├── routes/       Rutas de la API
│   │   ├── controllers/  Lógica de cada ruta
│   │   ├── middlewares/  Comprobación del token y del rol, y subida de fotos (multer)
│   │   └── utils/        Validaciones (Regex), reglas de negocio y búsqueda
│   └── tests/        Tests con Jest
│
├── docs/            → Diagrama E/R, modelo de datos y capturas
└── render.yaml      → Configuración del despliegue en Render
```

---

## 🚀 Cómo ejecutarlo en local

**Necesitas:** Node.js y una base de datos PostgreSQL (un proyecto gratuito de [Supabase](https://supabase.com) o PostgreSQL instalado en local).

1. **Clona el repositorio**
   ```
   git clone https://github.com/maridev-ve/Proyecto-Manicura.git
   cd Proyecto-Manicura
   ```

2. **Configura las variables de entorno:** crea un archivo `.env` dentro de `server/` siguiendo `.env.example`:

   | Variable | Para qué sirve |
   |---|---|
   | `DATABASE_URL` | Dirección de conexión a PostgreSQL |
   | `JWT_SECRET` | Clave para firmar los tokens |
   | `PORT` | Puerto del servidor (por ejemplo, 3000) |
   | `SUPABASE_URL` | Dirección del proyecto de Supabase (para subir las fotos) |
   | `SUPABASE_SECRET_KEY` | Clave secreta de Supabase. Solo va en el back, nunca en el front ni en GitHub |

   El front **no necesita `.env`**: en local, Vite reenvía las peticiones a `/api` al back (proxy), y en producción comparten dirección.

   > Con Supabase, copia la cadena de **Connect → Session pooler** (puerto 5432). La conexión directa solo funciona por IPv6.

3. **Crea las tablas y carga los datos de ejemplo**
   ```
   cd server
   npm install
   npm run db:seed
   ```
   ⚠️ `db:seed` borra y vuelve a crear todas las tablas. Úsalo solo en desarrollo.

4. **Arranca el backend**
   ```
   cd server
   npm run dev
   ```

5. **Arranca el frontend** (en otra terminal)
   ```
   cd client
   npm install
   npm run dev
   ```

### 👤 Usuarios de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Clienta | sofia@sunglow.dev | Sunglow123 |
| Manicurista | lucia@sunglow.dev | Sunglow123 |

Hay más cuentas en `server/src/seeders/seed.js`. Todas tienen la misma contraseña.

---

## 🧪 Tests

Las reglas de negocio están en funciones puras (sin base de datos ni Express), así que se prueban sin arrancar nada. Ahora mismo pasan **61 tests en el back y 7 en el front**.

```bash
cd server && npm test   # Jest
cd client && npm test   # Vitest
```

| Dónde | Qué se prueba |
|---|---|
| `server/tests/validators.test.js` | Regex de email, teléfono, contraseña, hora, Instagram y TikTok |
| `server/tests/displayName.test.js` | Nombre comercial opcional: si no hay, se muestra el nombre de la manicurista |
| `server/tests/appointmentRules.test.js` | Regla de las 24 h para cancelar, modalidades permitidas y fecha de hoy |
| `server/tests/search.test.js` | Texto del buscador: minúsculas, sin tildes (conserva la ñ), varias palabras |
| `client/src/utils/format.test.js` | Formato de fechas ("Mar 8 dic") y precios ("22,5 €") |

---

## ☁️ Despliegue

Todo va en **un solo servicio web de Render**, descrito en [`render.yaml`](./render.yaml):

1. **Build:** instala `server/` y `client/` y compila el front (`client/dist`).
2. **Start:** arranca Express. En producción (`NODE_ENV=production`), Express sirve:
   - `/api/...` → la API
   - cualquier otra ruta → el `index.html` del front, y React Router pinta la página

**Por qué un solo servicio y no front y back por separado:** una sola URL, sin CORS (el front y la API comparten origen) y sin configurar la URL de la API en el front: las peticiones a `/api` funcionan igual que en local con el proxy de Vite.

**Variables de entorno en Render** (nunca en el código):

| Variable | De dónde sale |
|---|---|
| `DATABASE_URL` | Supabase → Connect → **Session pooler** |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys |
| `JWT_SECRET` | La genera Render |
| `SUPABASE_URL`, `NODE_ENV` | Ya vienen en `render.yaml` |

---

## 🧭 Metodología de trabajo

- **Kanban en [Trello](https://trello.com/b/ukKAsidG/proyecto-personal-manicura):** listas Backlog, PROGRESS, DONE y "Versión completa (después de la v1)" para lo aplazado. Cada tarjeta tiene fecha límite y su prioridad en el título: 🔴 imprescindible, 🟠 importante, 🟢 extra. Los problemas detectados y aplazados a propósito llevan la etiqueta "Mejoras a futuro".
- **Git con ramas:**
  - `main` → versión estable y entregada
  - `develop` → rama de trabajo
  - `feature/nombre` → una rama por funcionalidad, que se mergea a `develop` con un pull request

---

## 🔮 Mejoras futuras

Para llegar a la entrega con un recorrido completo, la v1 se centró en: galería → diseño → solicitar cita → la manicurista acepta o rechaza. Esto queda para la versión completa:

**Lo siguiente (la base de datos ya está preparada)**
- ❤️ **Favoritos:** guardar diseños (la tabla `favorites` ya existe)
- 👯 **Reservar un diseño con otra manicurista:** ver qué manicuristas pueden hacer un diseño (las que ofrecen su mismo tipo de servicio) y pedir cita con cualquiera de ellas. La cita ya guarda por separado el diseño y la manicurista; ahora se reserva siempre con la autora
- 🗓️ **Horario de la manicurista** y **huecos libres reales** al reservar, teniendo en cuenta la duración del servicio y los solapamientos (la tabla `available_slots` ya existe)
- 🧾 **CRUD de servicios** y **editar perfil** (datos, modalidad, suplemento y redes sociales) desde la app; ahora vienen del seed
- ✅ **Gestionar citas:** marcar como completada o no asistida, y que la manicurista también pueda cancelar
- 📷 **Foto de referencia** al pedir cita

**Problemas detectados y aplazados**
- Una cita cancelada sigue ocupando su hora por el `UNIQUE`: debería poder volver a pedirse
- La cita no guarda la duración: si cambia la del servicio, afecta a citas ya pedidas
- Los estilos son una lista cerrada (`ENUM`): pasarlos a tabla propia permitiría añadir nuevos sin tocar el código

**Ideas para más adelante**
- 💳 **Señal del 30 % al reservar** con pasarela de pago (Stripe), para garantizar a la manicurista un porcentaje si la clienta no acude
- 📝 **Reclamaciones** con reembolso, revisadas por un administrador
- ⭐ **Reseñas** con foto del resultado
- 🔔 **Aviso de retoque** a las 3 semanas de la cita
- 🌐 Tabla de **redes sociales** para admitir cualquier red
- 🗺️ **Mapa** de manicuristas cercanas
- 📧 **Emails** de confirmación y recordatorio
- 📄 **Documentación de la API** con Swagger

---

## 👩‍💻 Autora

**Mariela**
[GitHub](https://github.com/maridev-ve)
