# Sistema de Gestión de Reportes e Incidencias

Aplicación web con panel de usuario (crear y consultar reportes con foto y mapa) y panel de administrador (bandeja, resumen y cambio de estado).

## Estructura

```
sistema_reportes/
├── docker-compose.yml
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── sql/init.sql
│   ├── uploads/
│   └── src/
│       ├── server.js
│       ├── db.js
│       ├── init-db.js
│       ├── middleware/auth.js
│       ├── middleware/upload.js
│       └── routes/  (auth, reportes, admin)
└── frontend/
    ├── package.json
    └── src/
        ├── App.jsx
        ├── context/AuthContext.jsx
        ├── components/ProtectedRoute.jsx
        ├── pages/AuthPage.jsx
        ├── pages/UsuarioPage.jsx
        └── pages/AdminPage.jsx
```

## Cuenta de prueba

| Rol   | Correo               | Contraseña |
|-------|----------------------|------------|
| ADMIN | admin@unap.edu.pe    | Admin123!  |

El registro público siempre crea rol `USUARIO`.

## 1. Base de datos

Elige una opción.

### Opción A — Docker

Desde la raíz del proyecto. El contenedor publica PostgreSQL en `localhost:5433` (usuario `postgres`, contraseña `postgres`) para no chocar con un PostgreSQL local que ya use el puerto 5432:

```powershell
docker compose up -d
```

El script `backend/sql/init.sql` se ejecuta solo la primera vez que se crea el volumen.

### Opción B — PostgreSQL ya instalado

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run db:init
```

`db:init` crea la base `sistema_reportes` si no existe y aplica el SQL (tablas + administrador).

Si tu usuario o clave no son `postgres` / `postgres`, edita `DATABASE_URL` en `backend/.env` antes de `npm run db:init`.

## 2. Backend

En una terminal:

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

API en `http://localhost:4000`.

Las fotos se guardan en `backend/uploads`. Si completas `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` en `.env`, se suben a Cloudinary.

## 3. Frontend

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`. Vite reenvía `/api` y `/uploads` al backend.

## Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/reportes` (USUARIO, multipart)
- `GET /api/reportes/mios` (USUARIO)
- `GET /api/admin/reportes?estado=RESUELTO|NO_RESUELTO` (ADMIN)
- `PATCH /api/admin/reportes/:id/estado` (ADMIN)
