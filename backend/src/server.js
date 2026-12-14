import 'dotenv/config';
import path from 'path';
import express from 'express';
import cors from 'cors';
import { HttpError } from './http.js';
import { uploadsDir } from './middleware/upload.js';
import authRoutes from './routes/auth.js';
import reportesRoutes from './routes/reportes.js';
import adminRoutes from './routes/admin.js';

const app = express();
const port = Number(process.env.PORT) || 4000;
const origins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : true;

app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/admin', adminRoutes);

app.use((error, _req, res, _next) => {
  if (error instanceof HttpError || error.status) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'La foto no puede superar 5 MB' });
  }
  if (error.code === '23505') {
    return res.status(409).json({ error: 'El correo ya está registrado' });
  }
  if (['ECONNREFUSED', 'ENOTFOUND', '57P01', '3D000', '28P01'].includes(error.code)) {
    return res.status(503).json({
      error: 'No se pudo conectar a PostgreSQL. Revisa que el servicio esté activo y DATABASE_URL en .env.',
    });
  }
  console.error(error);
  return res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});
