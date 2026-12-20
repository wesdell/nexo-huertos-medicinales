import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { closeSync, mkdirSync, openSync, readSync, unlinkSync } from 'node:fs';
import { extname, join } from 'node:path';
import { diskStorage } from 'multer';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

export const DIR_ARCHIVOS = process.env.UPLOADS_DIR ?? join(process.cwd(), 'uploads');
mkdirSync(DIR_ARCHIVOS, { recursive: true });
/** Ruta pública con la que se sirven los archivos (ver main.ts). */
export const URL_ARCHIVOS = '/api/archivos/';

const MIME: Record<string, { tipo: 'FOTO' | 'VIDEO'; max: number }> = {
  'image/jpeg': { tipo: 'FOTO', max: 10 * 1024 * 1024 },
  'image/png': { tipo: 'FOTO', max: 10 * 1024 * 1024 },
  'image/webp': { tipo: 'FOTO', max: 10 * 1024 * 1024 },
  'video/mp4': { tipo: 'VIDEO', max: 50 * 1024 * 1024 },
  'video/webm': { tipo: 'VIDEO', max: 50 * 1024 * 1024 },
  'video/quicktime': { tipo: 'VIDEO', max: 50 * 1024 * 1024 },
};
export const MAX_EVIDENCIAS = 5;

/** Fotos (JPG, PNG, WebP hasta 10 MB) y videos (MP4, WebM, MOV hasta 50 MB) guardados con nombre aleatorio. */
export const opcionesArchivos: MulterOptions = {
  storage: diskStorage({
    destination: DIR_ARCHIVOS,
    filename: (_req, f, cb) => cb(null, `${randomUUID()}${extname(f.originalname).toLowerCase().slice(0, 6)}`),
  }),
  limits: { fileSize: 50 * 1024 * 1024, files: MAX_EVIDENCIAS },
  fileFilter: (_req, f, cb) =>
    MIME[f.mimetype]
      ? cb(null, true)
      : cb(
          new BadRequestException({
            errores: [{ campo: 'evidencias', mensaje: 'Solo se aceptan fotos (JPG, PNG, WebP) o videos (MP4, WebM, MOV).' }],
          }),
          false,
        ),
};

/**
 * Firma (primeros bytes) de cada tipo aceptado (RNF-008): el tipo que declara el navegador
 * no basta, porque se puede subir cualquier archivo con el nombre «foto.png».
 */
const FIRMAS: Record<string, (b: Buffer) => boolean> = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  'image/webp': (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP',
  'video/mp4': (b) => b.toString('latin1', 4, 8) === 'ftyp',
  'video/quicktime': (b) => ['ftyp', 'moov', 'mdat', 'wide', 'free'].includes(b.toString('latin1', 4, 8)),
  'video/webm': (b) => b.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])),
};

function firmaValida(f: Express.Multer.File) {
  const b = Buffer.alloc(16);
  const fd = openSync(f.path, 'r');
  try {
    readSync(fd, b, 0, 16, 0);
  } finally {
    closeSync(fd);
  }
  return FIRMAS[f.mimetype]?.(b) ?? false;
}

const borrar = (fs: Express.Multer.File[]) =>
  fs.forEach((f) => {
    try {
      unlinkSync(f.path);
    } catch {
      /* ya no existe */
    }
  });

/** Revisa tamaños por tipo y devuelve los datos para guardar; si algo falla, borra lo subido. */
export function aArchivos(fs: Express.Multer.File[] | undefined, { requerido = true } = {}) {
  const lista = fs ?? [];
  if (requerido && !lista.length) {
    throw new BadRequestException({
      errores: [{ campo: 'evidencias', mensaje: 'Adjunta al menos una foto o video real de la actividad.' }],
    });
  }
  const grande = lista.find((f) => f.size > MIME[f.mimetype].max);
  if (grande) {
    borrar(lista);
    throw new BadRequestException({
      errores: [{ campo: 'evidencias', mensaje: 'Cada foto puede pesar hasta 10 MB y cada video hasta 50 MB.' }],
    });
  }
  const falso = lista.find((f) => !firmaValida(f));
  if (falso) {
    borrar(lista);
    throw new BadRequestException({
      errores: [
        {
          campo: 'evidencias',
          mensaje: `«${falso.originalname.slice(0, 60)}» no es una foto (JPG, PNG, WebP) ni un video (MP4, WebM, MOV) válido. Elige el archivo original de la cámara.`,
        },
      ],
    });
  }
  return lista.map((f) => ({
    tipo: MIME[f.mimetype].tipo,
    url: URL_ARCHIVOS + f.filename,
    nombre: f.originalname.slice(0, 200),
    mime: f.mimetype,
    bytes: f.size,
  }));
}

export { borrar as borrarArchivos };
