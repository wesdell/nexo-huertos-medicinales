import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Injectable,
  Logger,
  NotFoundException,
  Param,
  Patch,
  Post,
  Res,
  ServiceUnavailableException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { spawn } from 'node:child_process';
import { createReadStream, readdirSync, statSync, unlink } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Prisma } from '@prisma/client';
import { diskStorage } from 'multer';
import { DIR_ARCHIVOS } from './archivos';
import { Bitacora, camposCambiados } from './bitacora';
import { Auth, claveTemporal, hashClave, Usuario, UsuarioJwt } from './auth';
import { CorreoService } from './correo';
import { CorreoPruebaDto, EditarCuentaDto, PersonaCuentaDto } from './dto';
import { PrismaService } from './prisma.service';

/** Administrador técnico: respaldos, base de datos, cuentas del MSP y soporte. Distinto del técnico del MSP. */
@Injectable()
export class AdminService {
  private readonly log = new Logger('Respaldo');

  constructor(
    private readonly db: PrismaService,
    private readonly correo: CorreoService,
  ) {}

  usuarios() {
    return this.db.usuario.findMany({
      orderBy: [{ rol: 'asc' }, { nombre: 'asc' }],
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        activo: true,
        debeCambiarClave: true,
        creadoEn: true,
        _count: { select: { huertos: true } },
      },
    });
  }

  async crearTecnico(d: PersonaCuentaDto) {
    const email = d.email.trim().toLowerCase();
    if (await this.db.usuario.findUnique({ where: { email } }))
      throw new ConflictException({ errores: [{ campo: 'email', mensaje: 'Ese correo ya tiene una cuenta.' }] });
    const clave = claveTemporal();
    return this.db.$transaction(
      async (tx) => {
        const u = await tx.usuario.create({
          data: { nombre: d.nombre.trim(), email, rol: 'TECNICO_MSP', passwordHash: await hashClave(clave), debeCambiarClave: true },
          select: { id: true },
        });
        await this.correo.credenciales(
          email,
          d.nombre.trim(),
          clave,
          'Se creó tu cuenta de técnico del MSP en Hampi Yura.',
          'Hampi Yura: tu cuenta de técnico del MSP',
        );
        return u;
      },
      { timeout: 20_000 },
    );
  }

  async editar(id: string, d: EditarCuentaDto) {
    const r = await this.db.usuario.updateMany({ where: { id }, data: { nombre: d.nombre.trim() } });
    if (!r.count) throw new NotFoundException('Usuario no encontrado.');
    return { id };
  }

  async activo(adminId: string, id: string, activo: boolean) {
    if (id === adminId && !activo) throw new ConflictException('No puedes desactivar tu propia cuenta.');
    const r = await this.db.usuario.updateMany({ where: { id }, data: { activo } });
    if (!r.count) throw new NotFoundException('Usuario no encontrado.');
    return { activo };
  }

  async estado() {
    const t0 = Date.now();
    await this.db.$queryRaw`SELECT 1`;
    const latencia = Date.now() - t0;
    const [tamano] = await this.db.$queryRaw<{ bytes: bigint }[]>`SELECT pg_database_size(current_database()) AS bytes`;
    // Conteo exacto de cada tabla (las estadísticas de PostgreSQL pueden marcar 0 hasta el próximo ANALYZE).
    const nombres = await this.db.$queryRaw<{ tabla: string }[]>`
      SELECT tablename AS tabla FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations' ORDER BY tablename`;
    const tablas = await Promise.all(
      nombres
        .filter((t) => /^[a-z_]+$/.test(t.tabla))
        .map(async ({ tabla }) => {
          const [{ filas }] = await this.db.$queryRaw<
            { filas: bigint }[]
          >`SELECT count(*) AS filas FROM ${Prisma.raw(`public."${tabla}"`)}`;
          return { tabla, filas };
        }),
    );
    let archivos = 0;
    let bytesArchivos = 0;
    for (const f of readdirSync(DIR_ARCHIVOS)) {
      archivos++;
      bytesArchivos += statSync(join(DIR_ARCHIVOS, f)).size;
    }
    return {
      baseDatos: {
        latenciaMs: latencia,
        bytes: Number(tamano.bytes),
        tablas: tablas.map((t) => ({ tabla: t.tabla, filas: Number(t.filas) })),
      },
      archivos: { cantidad: archivos, bytes: bytesArchivos },
      memoriaMb: Math.round(process.memoryUsage().rss / 1048576),
    };
  }

  /** Respaldo completo de la base con pg_dump (formato SQL plano), descargado al navegador. */
  respaldo(res: Response) {
    const url = new URL(process.env.DATABASE_URL!);
    const p = spawn(
      'pg_dump',
      [
        '--no-owner',
        '--no-privileges',
        '-h',
        url.hostname,
        '-p',
        url.port || '5432',
        '-U',
        decodeURIComponent(url.username),
        url.pathname.slice(1),
      ],
      {
        env: { ...process.env, PGPASSWORD: decodeURIComponent(url.password) },
      },
    );
    let iniciado = false;
    p.on('error', () => {
      if (!iniciado) res.status(503).json({ message: 'pg_dump no está disponible en el servidor.' });
    });
    p.stdout.once('data', () => {
      iniciado = true;
      const fecha = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
      res.setHeader('Content-Type', 'application/sql; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="respaldo-nexo-${fecha}.sql"`);
    });
    p.stdout.pipe(res);
  }

  /**
   * Restaura un respaldo descargado con «Descargar respaldo». Revisa que sea un volcado de pg_dump de
   * Hampi Yura y que no traiga órdenes peligrosas, y lo aplica con psql en una sola transacción:
   * borra el esquema actual y crea el del respaldo; si algo falla, la base queda como estaba.
   */
  async restaurar(ruta: string) {
    try {
      await revisarRespaldo(ruta);
      const url = new URL(process.env.DATABASE_URL!);
      await new Promise<void>((listo, fallo) => {
        const p = spawn(
          'psql',
          [
            '-X',
            '-q',
            '-v',
            'ON_ERROR_STOP=1',
            '--single-transaction',
            '-h',
            url.hostname,
            '-p',
            url.port || '5432',
            '-U',
            decodeURIComponent(url.username),
            '-d',
            url.pathname.slice(1),
            '-f',
            '-',
          ],
          { env: { ...process.env, PGPASSWORD: decodeURIComponent(url.password) } },
        );
        let errores = '';
        p.stderr.on('data', (d: Buffer) => (errores += d.toString()));
        p.on('error', () => fallo(new ServicioNoDisponible('psql no está disponible en el servidor.')));
        p.on('close', (codigo) =>
          codigo === 0 ? listo() : fallo(new Error(errores.trim().split('\n').at(-1) ?? `psql terminó con ${codigo}`)),
        );
        p.stdin.write('DROP SCHEMA IF EXISTS public CASCADE;\nCREATE SCHEMA public;\n');
        createReadStream(ruta).pipe(p.stdin);
      });
    } catch (e) {
      if (e instanceof BadRequestException || e instanceof ServicioNoDisponible) throw e;
      this.log.error(`No se pudo restaurar el respaldo: ${(e as Error).message}`);
      throw new BadRequestException({
        errores: [
          {
            campo: 'respaldo',
            mensaje: 'No se pudo restaurar el respaldo y la base quedó como estaba. Revisa que el archivo esté completo.',
          },
        ],
      });
    } finally {
      unlink(ruta, () => undefined);
    }
    // Las consultas preparadas de Prisma apuntan al esquema anterior: se abre una conexión nueva.
    await this.db.$disconnect();
    await this.db.$connect();
    // Un respaldo anterior a la última migración se pone al día (prisma migrate deploy no toca lo ya aplicado).
    const migrado = await migrarBase();
    return { restaurado: true, migrado };
  }
}

/** Aplica las migraciones pendientes con el CLI de Prisma. Devuelve false si no se pudo (queda en el log). */
function migrarBase() {
  return new Promise<boolean>((listo) => {
    const p = spawn(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy'], {
      cwd: join(__dirname, '..'),
      env: process.env,
      stdio: 'ignore',
    });
    p.on('error', () => listo(false));
    p.on('close', (codigo) => listo(codigo === 0));
  });
}

class ServicioNoDisponible extends ServiceUnavailableException {}

/** Marcas de un volcado de pg_dump de Hampi Yura y órdenes que un respaldo nunca trae. */
const ORDEN_PSQL_PERMITIDA = /^\\(restrict|unrestrict) \S+$/;
const PELIGROSAS = [
  /\bPROGRAM\b/i,
  /\bALTER\s+SYSTEM\b/i,
  /\blo_(import|export)\b/i,
  /\bpg_(read|write)_(binary_)?file\b/i,
  /\bLANGUAGE\s+(?!plpgsql\b|sql\b)\w+/i,
  /\bCREATE\s+(EXTENSION|ROLE|USER|DATABASE)\b/i,
];

async function revisarRespaldo(ruta: string) {
  const invalido = (mensaje: string) => new BadRequestException({ errores: [{ campo: 'respaldo', mensaje }] });
  let cabecera = false;
  let usuarios = false;
  let enCopy = false;
  let completo = false;
  let linea = 0;
  for await (const l of createInterface({ input: createReadStream(ruta, 'utf8'), crlfDelay: Infinity })) {
    linea++;
    if (linea <= 5 && l.includes('PostgreSQL database dump')) cabecera = true;
    // pg_dump cierra el archivo con esta marca. Sin ella el archivo está cortado: psql terminaría el COPY
    // en curso al llegar al final sin error y confirmaría una restauración a medias.
    if (!enCopy && l === '-- PostgreSQL database dump complete') completo = true;
    if (enCopy) {
      if (l === '\\.') enCopy = false;
      continue;
    }
    if (/^COPY public\.\S+ \(.*\) FROM stdin;$/.test(l)) {
      enCopy = true;
      continue;
    }
    if (l.startsWith('CREATE TABLE public.usuarios ')) usuarios = true;
    if (l.startsWith('\\') && !ORDEN_PSQL_PERMITIDA.test(l))
      throw invalido(`El respaldo trae una orden que no se permite en la línea ${linea}.`);
    if (!l.startsWith('--') && PELIGROSAS.some((r) => r.test(l)))
      throw invalido(`El respaldo trae una orden que no se permite en la línea ${linea}.`);
  }
  if (!cabecera || !usuarios)
    throw invalido('El archivo no es un respaldo de Hampi Yura. Usa un archivo descargado con «Descargar respaldo».');
  if (enCopy || !completo)
    throw invalido('El respaldo está incompleto (el archivo termina antes de tiempo). Descárgalo de nuevo y no se cambió nada.');
}

@ApiTags('admin')
@Auth('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly svc: AdminService,
    private readonly correo: CorreoService,
  ) {}

  @Get('usuarios')
  usuarios() {
    return this.svc.usuarios();
  }

  @Post('tecnicos')
  @Bitacora('TECNICO_CREADO', 'usuario')
  crearTecnico(@Body() d: PersonaCuentaDto) {
    return this.svc.crearTecnico(d);
  }

  @Patch('usuarios/:id')
  @Bitacora('CUENTA_EDITADA', 'usuario', camposCambiados)
  editar(@Param('id') id: string, @Body() d: EditarCuentaDto) {
    return this.svc.editar(id, d);
  }

  @Post('usuarios/:id/activar')
  @HttpCode(200)
  @Bitacora('CUENTA_ACTIVADA', 'usuario')
  activar(@Usuario() u: UsuarioJwt, @Param('id') id: string) {
    return this.svc.activo(u.sub, id, true);
  }

  @Post('usuarios/:id/desactivar')
  @HttpCode(200)
  @Bitacora('CUENTA_DESACTIVADA', 'usuario')
  desactivar(@Usuario() u: UsuarioJwt, @Param('id') id: string) {
    return this.svc.activo(u.sub, id, false);
  }

  @Get('estado')
  estado() {
    return this.svc.estado();
  }

  /** Envía un correo de prueba para revisar la configuración SMTP sin aprobar ninguna solicitud. */
  @Post('correo-prueba')
  @HttpCode(200)
  correoPrueba(@Body() d: CorreoPruebaDto) {
    return this.correo.prueba(d.email);
  }

  @Get('respaldo')
  respaldo(@Res() res: Response) {
    this.svc.respaldo(res);
  }

  /** Reemplaza todos los datos por los del respaldo subido (.sql de «Descargar respaldo»). */
  @Post('restaurar')
  @HttpCode(200)
  @UseInterceptors(
    FileInterceptor('respaldo', {
      storage: diskStorage({ destination: tmpdir() }),
      limits: { fileSize: 500 * 1024 * 1024, files: 1 },
    }),
  )
  @Bitacora('RESPALDO_RESTAURADO', 'sistema')
  restaurar(@UploadedFile() archivo?: Express.Multer.File) {
    if (!archivo) throw new BadRequestException({ errores: [{ campo: 'respaldo', mensaje: 'Elige el archivo .sql del respaldo.' }] });
    return this.svc.restaurar(archivo.path);
  }
}
