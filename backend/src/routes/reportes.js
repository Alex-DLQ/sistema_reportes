import path from 'path';
import { Router } from 'express';
import { pool } from '../db.js';
import { HttpError, asyncHandler } from '../http.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { removeLocalFile, storePhoto, upload, uploadsDir } from '../middleware/upload.js';
import { mapReporte } from '../reportes-map.js';

const router = Router();

function parseCoord(value, min, max, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    throw new HttpError(400, `${label} no es válida`);
  }
  return number;
}

router.post(
  '/',
  requireAuth,
  requireRole('USUARIO'),
  (req, res, next) => {
    upload.single('foto')(req, res, (error) => {
      if (!error) return next();
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(new HttpError(400, 'La foto no puede superar 5 MB'));
      }
      return next(error);
    });
  },
  asyncHandler(async (req, res) => {
    let fotoUrl;
    try {
      if (!req.file) {
        throw new HttpError(400, 'La foto es obligatoria');
      }

      const titulo = String(req.body.titulo || '').trim();
      const descripcion = String(req.body.descripcion || '').trim();
      const direccionRef = String(req.body.direccion_ref || '').trim();
      const latitud = parseCoord(req.body.latitud, -90, 90, 'La latitud');
      const longitud = parseCoord(req.body.longitud, -180, 180, 'La longitud');

      if (!titulo || titulo.length > 120) {
        throw new HttpError(400, 'El título es obligatorio y admite hasta 120 caracteres');
      }
      if (!descripcion || descripcion.length > 500) {
        throw new HttpError(400, 'La descripción es obligatoria y admite hasta 500 caracteres');
      }
      if (direccionRef.length > 200) {
        throw new HttpError(400, 'La referencia admite hasta 200 caracteres');
      }

      fotoUrl = await storePhoto(req.file);
      const { rows } = await pool.query(
        `INSERT INTO reportes (
           id_usuario, titulo, foto_url, latitud, longitud, direccion_ref, descripcion, estado
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'NO_RESUELTO')
         RETURNING *`,
        [req.user.id, titulo, fotoUrl, latitud, longitud, direccionRef || null, descripcion]
      );
      res.status(201).json({ reporte: mapReporte(rows[0]) });
    } catch (error) {
      if (fotoUrl?.startsWith('/uploads/')) {
        await removeLocalFile(path.join(uploadsDir, path.basename(fotoUrl)));
      } else if (req.file?.path) {
        await removeLocalFile(req.file.path);
      }
      throw error;
    }
  })
);

router.get(
  '/mios',
  requireAuth,
  requireRole('USUARIO'),
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      `SELECT *
       FROM reportes
       WHERE id_usuario = $1
       ORDER BY fecha_creacion DESC`,
      [req.user.id]
    );
    res.json({ reportes: rows.map((row) => mapReporte(row)) });
  })
);

export default router;
