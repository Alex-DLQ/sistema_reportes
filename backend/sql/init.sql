-- Sistema de Gestión de Reportes e Incidencias
-- Ejecutar sobre la base sistema_reportes (npm run db:init lo hace solo).
-- Administrador de prueba:
--   correo:    admin@unap.edu.pe
--   password:  Admin123!

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario SERIAL PRIMARY KEY,
  nombres VARCHAR(100) NOT NULL,
  correo VARCHAR(120) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol VARCHAR(10) NOT NULL DEFAULT 'USUARIO',
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  fecha_registro TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT usuarios_rol_chk CHECK (rol IN ('USUARIO', 'ADMIN'))
);

CREATE TABLE IF NOT EXISTS reportes (
  id_reporte SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL REFERENCES usuarios (id_usuario),
  titulo VARCHAR(120) NOT NULL,
  foto_url VARCHAR(255) NOT NULL,
  latitud DECIMAL(9, 6) NOT NULL,
  longitud DECIMAL(9, 6) NOT NULL,
  direccion_ref VARCHAR(200),
  descripcion TEXT NOT NULL,
  estado VARCHAR(12) NOT NULL DEFAULT 'NO_RESUELTO',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT NOW(),
  id_admin_gestor INT NULL REFERENCES usuarios (id_usuario),
  fecha_actualizacion TIMESTAMP NULL,
  CONSTRAINT reportes_estado_chk CHECK (estado IN ('RESUELTO', 'NO_RESUELTO')),
  CONSTRAINT reportes_descripcion_len CHECK (char_length(descripcion) <= 500)
);

CREATE INDEX IF NOT EXISTS idx_reportes_usuario ON reportes (id_usuario);
CREATE INDEX IF NOT EXISTS idx_reportes_estado_fecha ON reportes (estado, fecha_creacion DESC);

INSERT INTO usuarios (nombres, correo, password_hash, rol)
VALUES (
  'Administrador del Sistema',
  'admin@unap.edu.pe',
  '$2a$10$Kw0liX9zl9GGqMRKKq/Ho.5U3czlmPq6o5ILzLBUAPSHPikgrKMXW',
  'ADMIN'
)
ON CONFLICT (correo) DO NOTHING;
