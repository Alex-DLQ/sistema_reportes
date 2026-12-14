import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { HttpError } from '../http.js';

export function signToken(usuario) {
  return jwt.sign(
    { id: usuario.id, rol: usuario.rol, nombres: usuario.nombres },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '8h' }
  );
}

export function publicUser(row) {
  return {
    id: row.id_usuario,
    nombres: row.nombres,
    rol: row.rol,
  };
}

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Token requerido' });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'JWT_SECRET no está configurado' });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Token inválido o expirado' });
    }

    const { rows } = await pool.query(
      'SELECT id_usuario, nombres, rol, activo FROM usuarios WHERE id_usuario = $1',
      [payload.id]
    );
    const usuario = rows[0];
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: 'Sesión no válida' });
    }

    req.user = publicUser(usuario);
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.rol)) {
      return next(new HttpError(403, 'No tienes permiso para esta acción'));
    }
    next();
  };
}
