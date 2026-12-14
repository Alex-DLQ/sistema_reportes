import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { HttpError, asyncHandler } from '../http.js';
import { publicUser, requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
    throw new HttpError(400, 'La contraseña debe tener entre 6 y 100 caracteres');
  }
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const nombres = String(req.body.nombres || '').trim();
    const correo = normalizeEmail(req.body.correo);
    const password = req.body.password;

    if (!nombres || nombres.length > 100) {
      throw new HttpError(400, 'Los nombres son obligatorios y admiten hasta 100 caracteres');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 120) {
      throw new HttpError(400, 'Ingresa un correo válido de hasta 120 caracteres');
    }
    validatePassword(password);

    const passwordHash = await bcrypt.hash(password, 10);
    try {
      const { rows } = await pool.query(
        `INSERT INTO usuarios (nombres, correo, password_hash, rol)
         VALUES ($1, $2, $3, 'USUARIO')
         RETURNING id_usuario, nombres, rol`,
        [nombres, correo, passwordHash]
      );
      const usuario = publicUser(rows[0]);
      res.status(201).json({ token: signToken(usuario), usuario });
    } catch (error) {
      if (error.code === '23505') {
        throw new HttpError(409, 'Ese correo ya está registrado');
      }
      throw error;
    }
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const correo = normalizeEmail(req.body.correo);
    const password = req.body.password;
    if (!correo || typeof password !== 'string' || !password) {
      throw new HttpError(400, 'Correo y contraseña son obligatorios');
    }

    const { rows } = await pool.query(
      `SELECT id_usuario, nombres, rol, activo, password_hash
       FROM usuarios
       WHERE correo = $1`,
      [correo]
    );
    const row = rows[0];
    const valid = row ? await bcrypt.compare(password, row.password_hash) : false;
    if (!row || !valid) {
      throw new HttpError(401, 'Correo o contraseña incorrectos');
    }
    if (!row.activo) {
      throw new HttpError(403, 'La cuenta está desactivada');
    }

    const usuario = publicUser(row);
    res.json({ token: signToken(usuario), usuario });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ usuario: req.user });
  })
);

export default router;
