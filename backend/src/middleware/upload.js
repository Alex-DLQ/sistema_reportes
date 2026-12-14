import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { HttpError } from '../http.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const uploadsDir = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = MIME_EXT[file.mimetype] || '.img';
    const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, name);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!MIME_EXT[file.mimetype]) {
      cb(new HttpError(400, 'Solo se permiten imágenes JPG, PNG o WebP'));
      return;
    }
    cb(null, true);
  },
});

export function detectImage(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(png)) {
    return 'png';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

export async function removeLocalFile(filePath) {
  if (!filePath) return;
  await fs.promises.unlink(filePath).catch(() => {});
}

function cloudinaryEnabled() {
  return ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].every(
    (key) => Boolean(process.env[key] && process.env[key].trim())
  );
}

export async function storePhoto(file) {
  const buffer = await fs.promises.readFile(file.path);
  if (!detectImage(buffer)) {
    await removeLocalFile(file.path);
    throw new HttpError(400, 'El archivo no es una imagen JPG, PNG o WebP válida');
  }

  if (!cloudinaryEnabled()) {
    return `/uploads/${file.filename}`;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'sistema-reportes',
      resource_type: 'image',
    });
    await removeLocalFile(file.path);
    if (!result.secure_url || result.secure_url.length > 255) {
      throw new HttpError(400, 'La URL de Cloudinary supera los 255 caracteres permitidos en foto_url');
    }
    return result.secure_url;
  } catch (error) {
    await removeLocalFile(file.path);
    if (error instanceof HttpError) throw error;
    throw new HttpError(502, 'No se pudo subir la foto a Cloudinary');
  }
}
