import { Router } from 'express';
import { pool } from '../db.js';
import { HttpError, asyncHandler } from '../http.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { REPORTE_SELECT, mapReporte } from '../reportes-map.js';

const router = Router();
const ESTADOS = new Set(['RESUELTO', 'NO_RESUELTO']);

router.use(requireAuth, requireRole('ADMIN'));

router.get(
  '/reportes',
  asyncHandler(async (req, res) => {
    const estado = req.query.estado ? String(req.query.estado).trim() : '';
    if (estado && !ESTADOS.has(estado)) {
      throw new HttpError(400, 'El filtro de estado debe ser RESUELTO o NO_RESUELTO');
    }

    const [listado, resumen] = await Promise.all([
      pool.query(
        `${REPORTE_SELECT}
         WHERE ($1::varchar IS NULL OR r.estado = $1)
         ORDER BY r.fecha_creacion DESC`,
        [estado || null]
      ),
      pool.query(
        `SELECT
           COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE estado = 'RESUELTO')::int AS resueltos,
           COUNT(*) FILTER (WHERE estado = 'NO_RESUELTO')::int AS no_resueltos
         FROM reportes`
      ),
    ]);

    const contadores = resumen.rows[0];
    res.json({
      contadores: {
        total: contadores.total,
        resueltos: contadores.resueltos,
        no_resueltos: contadores.no_resueltos,
      },
      reportes: listado.rows.map((row) => mapReporte(row, { withAuthor: true })),
    });
  })
);

router.patch(
  '/reportes/:id/estado',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const estado = String(req.body.estado || '').trim();
    if (!Number.isInteger(id) || id <= 0) {
      throw new HttpError(400, 'Identificador de reporte inválido');
    }
    if (!ESTADOS.has(estado)) {
      throw new HttpError(400, 'El estado debe ser RESUELTO o NO_RESUELTO');
    }

    const updated = await pool.query(
      `UPDATE reportes
       SET estado = $1,
           id_admin_gestor = $2,
           fecha_actualizacion = NOW()
       WHERE id_reporte = $3`,
      [estado, req.user.id, id]
    );
    if (updated.rowCount === 0) {
      throw new HttpError(404, 'Reporte no encontrado');
    }

    const { rows } = await pool.query(`${REPORTE_SELECT} WHERE r.id_reporte = $1`, [id]);
    res.json({ reporte: mapReporte(rows[0], { withAuthor: true }) });
  })
);

export default router;
