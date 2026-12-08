# 💅 Sunglow

**Encuentra tu diseño. Reserva con quien lo hace.**

Sunglow es una aplicación web *mobile-first* para reservar citas de manicura. Las clientas buscan inspiración en una galería de diseños reales y reservan directamente con una manicurista que sabe hacerlo. Las manicuristas tienen su propia zona privada para gestionar su agenda, sus servicios, su horario y su escaparate de trabajos.

> Proyecto individual FullStack de fin de curso · React + Express + PostgreSQL

🔗 **App desplegada:** https://sunglow.onrender.com
🔗 **API desplegada:** https://sunglow.onrender.com/api/health
> ⏳ Está en el plan gratis de Render: si nadie la usa en 15 min se duerme, y la primera visita tarda ~1 min en despertarla.
🗂️ **Tablero Trello:** https://trello.com/b/ukKAsidG/proyecto-personal-manicura

---

## 📖 Índice

1. [La idea](#-la-idea)
2. [Funcionalidades](#-funcionalidades)
3. [Capturas](#-capturas)
4. [Tecnologías](#️-tecnologías)
5. [Modelo de datos](#️-modelo-de-datos)
6. [Reglas de negocio](#-reglas-de-negocio)
7. [API](#-api)
8. [Estructura del proyecto](#-estructura-del-proyecto)
9. [Cómo ejecutarlo en local](#-cómo-ejecutarlo-en-local)
10. [Tests](#-tests)
11. [Despliegue](#-despliegue)
12. [Metodología de trabajo](#-metodología-de-trabajo)
13. [Mejoras futuras](#-mejoras-futuras)
14. [Autora](#-autora)

---

## 💡 La idea

La idea nace de una necesidad real: mi madre es manicurista y gestiona sus citas a mano.

Ya existen muchas apps de reservas, así que Sunglow se diferencia por cómo llega la clienta a la cita: **a través de la inspiración**. Muchas clientas llegan al salón con una foto de Instagram o Pinterest y preguntan "¿me puedes hacer esto?". Sunglow convierte ese momento en una reserva:

1. La clienta navega por una **galería de diseños** hechos por manicuristas reales.
2. Elige el que le gusta y ve **qué manicuristas pueden hacérselo**, con su precio y su ubicación.
3. **Reserva** el día y la hora que le vienen bien, en el local o a domicilio.

Para la manicurista, la galería es su **escaparate**: cuantos más trabajos sube, más clientas la encuentran.

---

## ✨ Funcionalidades

### 👩 Zona clienta

| Funcionalidad | Descripción |
|---|---|
| Registro e inicio de sesión | Con validación de email, teléfono y contraseña |
| Galería de diseños | Filtros por tipo, estilo y color, ordenación y paginación |
| Buscar | Carrusel de novedades, colecciones por manicurista y buscador por diseño, color, estilo, tipo de servicio, manicurista o ciudad (sin importar mayúsculas ni tildes) |
| Detalle del diseño | Quién lo hizo y qué otras manicuristas pueden hacerlo |
| Perfil de la manicurista | Servicios, precios, modalidad (local o domicilio), redes sociales y sus diseños |
| Reservar cita | Servicio, día, hora libre, local o domicilio y foto de referencia opcional |
| Mis citas | Próximas e historial, con opción de cancelar |
| Favoritos | Guardar los diseños que más le gustan |

### 💼 Zona manicurista

| Funcionalidad | Descripción |
|---|---|
| Agenda | Citas del día; confirmar, cancelar, marcar como completada o como no asistida |
| Mis servicios | Crear, ver, editar y borrar servicios (CRUD) con precio y duración |
| Mi horario | Días y franjas en las que acepta citas |
| Mis diseños | Subir trabajos a la galería, editarlos y borrarlos (CRUD) |
| Mi perfil | Datos, dirección, modalidad, suplemento a domicilio y redes sociales |

Cada zona está **protegida por rol**: una clienta no puede entrar en la zona de la manicurista, ni al revés.

---

## 📸 Capturas

| Galería | Detalle | Reservar |
|---|---|---|
| ![Inicio](./docs/capturas/Inicio.png) | ![Detalle](./docs/capturas/Detalles.png) | ![Reservar](./docs/capturas/Reservar.png) |

| Mis citas | Perfil · Diseños | Perfil · Citas |
|---|---|---|
| ![Mis citas](./docs/capturas/Citas.png) | ![Perfil de la manicurista: diseños](./docs/capturas/Perfil-disenos.png) | ![Perfil de la manicurista: citas](./docs/capturas/Perfil-citas.png) |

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

### Decisiones de diseño

- **La cita tiene su propio `id`, no la hora como clave.** La hora se repite cada día y entre manicuristas. La regla de "una cita a la vez" se valida aparte.
- **El diseño va separado de quién lo hace.** Una clienta puede querer el diseño de una manicurista y hacérselo con otra.
- **`ServiceType` (TipoServicio) conecta diseños y servicios.** Así se sabe qué manicuristas pueden hacer cada diseño.

---

## 📏 Reglas de negocio

- 🕐 **Sin solapamientos:** una manicurista no puede tener dos citas a la vez. Se tiene en cuenta la duración del servicio y su horario.
- 📋 **Estados de la cita:** `pendiente` → `confirmada` → `completada` o `no_asistio`. También puede quedar `cancelada`.
- ❌ **Cancelación:** la clienta puede cancelar desde la app **hasta 24 horas antes**. Después tiene que contactar con la manicurista, que sí puede cancelar siempre.
- 🏠 **Domicilio:** si la cita es a domicilio, la dirección es obligatoria y se suma el suplemento de la manicurista.

---

## 🔌 API

Todas las rutas empiezan por `/api`. Las marcadas con 🔒 necesitan token JWT, y las de 💼, además, rol de manicurista. ✅ = ya implementada.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` ✅ | Comprueba que la API funciona y llega a la base de datos |

### Autenticación
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/register` ✅ | Registrar una cuenta de clienta |
| POST | `/auth/login` ✅ | Iniciar sesión y obtener token |
| GET | `/auth/me` 🔒 ✅ | Recuperar la sesión a partir del token |

### Galería y manicuristas
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/designs` ✅ | Listar diseños con filtro por estilo (`?style=`), búsqueda de texto (`?q=`) y paginación (`?page=&limit=`) |
| GET | `/designs/:id` ✅ | Ver un diseño con su autora y sus servicios |
| GET | `/manicurists` ✅ | Colecciones de Buscar: cada manicurista con sus últimos diseños. Con `?q=`, las que coinciden |
| GET | `/manicurists/:id` ✅ | Perfil público (sin email ni teléfono) con sus diseños |
| GET | `/manicurists/:id/slots` | Horas libres para un día |
| GET | `/service-types` ✅ | Catálogo de tipos de servicio (formulario de diseños) |

### Citas
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/appointments` 🔒 ✅ | Solicitar una cita (queda `pendiente`; solo clientas) |
| GET | `/appointments/mine` 🔒 ✅ | Citas de la clienta |
| PUT | `/appointments/:id/cancel` 🔒 ✅ | Cancelar (regla de 24 h) |
| GET | `/appointments/schedule` 🔒💼 ✅ | Agenda de la manicurista: pendientes y confirmadas de hoy en adelante |
| PUT | `/appointments/:id/status` 🔒💼 ✅ | Aceptar (`confirmada`) o rechazar (`cancelada`) una solicitud pendiente |

### Gestión de la manicurista
| Método | Ruta | Descripción |
|---|---|---|
| GET · POST · PUT · DELETE | `/services` 🔒💼 | CRUD de servicios |
| GET · POST · PUT · DELETE | `/designs` 🔒💼 | CRUD de diseños propios |
| GET · PUT | `/availability` 🔒💼 | Ver y actualizar el horario |
| PUT | `/profile` 🔒💼 | Editar el perfil |

### Favoritos
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/favorites` 🔒 | Ver favoritos |
| POST | `/favorites/:designId` 🔒 | Añadir a favoritos |
| DELETE | `/favorites/:designId` 🔒 | Quitar de favoritos |

---

## 📁 Estructura del proyecto

```
Proyecto-Manicura/
├── client/          → Frontend en React
│   └── src/
│       ├── components/   Piezas reutilizables (tarjetas, botones, barra de navegación…)
│       ├── pages/        Una carpeta por pantalla
│       ├── context/      Sesión del usuario (useContext)
│       ├── hooks/        Custom hooks
│       └── services/     Llamadas a la API
│
├── server/          → Backend en Express
│   └── src/
│       ├── config/       Conexión a la base de datos (Sequelize)
│       ├── models/       Las 8 tablas y sus relaciones
│       ├── seeders/      Creación de tablas y datos de ejemplo
│       ├── routes/       Rutas de la API
│       ├── controllers/  Lógica de cada ruta
│       ├── middlewares/  Comprobación del token y del rol
│       └── utils/        Validaciones (Regex) y reglas de negocio
│
└── docs/            → Diagrama E/R y capturas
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

   Y otro `.env` en `client/` con `VITE_API_URL`, la dirección de la API.

   > Con Supabase, copia la cadena de **Connect → Direct → Session pooler** (puerto 5432). La conexión directa solo funciona por IPv6.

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

Las reglas de negocio están en funciones puras (sin base de datos ni Express), así que se prueban sin arrancar nada.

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

- **Scrum con Trello:** Product Backlog, Sprint Backlog, En progreso, Testing, Hecho y Mejoras futuras. Prioridades con etiquetas MoSCoW (Must, Should, Could).
- **Git con ramas:**
  - `main` → versión estable y entregada
  - `develop` → rama de trabajo
  - `feature/nombre` → una rama por funcionalidad, que se mergea a `develop`

---

## 🔮 Mejoras futuras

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

**[TU NOMBRE]**
[LinkedIn] · [GitHub]

Hecho con 💅 para mi madre y para todas las manicuristas que quieren que su trabajo se vea.