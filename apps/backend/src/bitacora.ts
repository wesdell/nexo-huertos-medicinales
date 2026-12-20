import {
  BadRequestException,
  CallHandler,
  Controller,
  ExecutionContext,
  Get,
  Injectable,
  Logger,
  NestInterceptor,
  Query,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiTags } from '@nestjs/swagger';
import { ACCIONES_BITACORA, type AccionBitacora } from '@nexo/shared';
import type { Prisma } from '@prisma/client';
import { mergeMap } from 'rxjs';
import { Auth, type UsuarioJwt } from './auth';
import { leerPagina, paginado } from './paginacion';
import { PrismaService } from './prisma.service';

/** Registro afectado por la decisión; define cómo se encuentra su huerto para poder filtrar. */
type Entidad = 'solicitud' | 'actividad' | 'planta' | 'nivel' | 'huerto' | 'usuario' | 'aporte' | 'sistema';

interface Peticion {
  usuario?: UsuarioJwt;
  params: Record<string, string | undefined>;
  body?: Record<string, unknown>;
}

interface MetaBitacora {
  accion: AccionBitacora;
  entidad: Entidad;
  /** Datos extra que ayudan a entender la decisión (nunca contraseñas ni datos personales). */
  detalle?: (req: Peticion, respuesta: unknown) => Prisma.InputJsonValue | undefined;
}

const BITACORA = 'bitacora';

/**
 * Marca una ruta como decisión del MSP o del administrador (RNF-010). Cuando la ruta termina bien,
 * el interceptor guarda quién la tomó, cuándo, sobre qué registro y con qué motivo.
 */
export const Bitacora = (accion: AccionBitacora, entidad: Entidad, detalle?: MetaBitacora['detalle']) =>
  SetMetadata(BITACORA, { accion, entidad, detalle } satisfies MetaBitacora);

/** Nombres de los campos que se cambiaron, sin sus valores. */
export const camposCambiados = (req: Peticion) => ({ campos: Object.keys(req.body ?? {}).sort() });

const campo = (v: unknown, k: string) => (v && typeof v === 'object' && k in v ? (v as Record<string, unknown>)[k] : undefined);
const texto = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);

@Injectable()
export class BitacoraInterceptor implements NestInterceptor {
  private readonly log = new Logger('Bitacora');

  constructor(
    private readonly reflector: Reflector,
    private readonly db: PrismaService,
  ) {}

  intercept(ctx: ExecutionContext, next: CallHandler) {
    const meta = this.reflector.get<MetaBitacora | undefined>(BITACORA, ctx.getHandler());
    if (!meta) return next.handle();
    const req = ctx.switchToHttp().getRequest<Peticion>();
    return next.handle().pipe(
      mergeMap(async (respuesta: unknown) => {
        // La decisión ya quedó guardada: si la bitácora falla se deja constancia en el log, sin deshacerla.
        await this.registrar(meta, req, respuesta).catch((e: unknown) =>
          this.log.error(`No se pudo registrar ${meta.accion}: ${String(e)}`),
        );
        return respuesta;
      }),
    );
  }

  private async registrar(meta: MetaBitacora, req: Peticion, respuesta: unknown) {
    const u = req.usuario;
    if (!u) return;
    const entidadId = req.params.id ?? texto(campo(respuesta, 'id'));
    await this.db.registroBitacora.create({
      data: {
        usuarioId: u.sub,
        rol: u.rol,
        accion: meta.accion,
        entidad: meta.entidad,
        entidadId,
        huertoId: await this.huertoDe(meta.entidad, entidadId, respuesta),
        motivo: texto(req.body?.motivo),
        detalle: meta.detalle?.(req, respuesta),
      },
    });
  }

  private async huertoDe(entidad: Entidad, id: string | null, respuesta: unknown): Promise<string | null> {
    if (!id) return null;
    switch (entidad) {
      case 'huerto':
        return id;
      case 'solicitud':
        return (
          texto(campo(respuesta, 'huertoId')) ??
          (await this.db.solicitudHuerto.findUnique({ where: { id }, select: { huertoId: true } }))?.huertoId ??
          null
        );
      case 'actividad':
        return (await this.db.actividad.findUnique({ where: { id }, select: { huertoId: true } }))?.huertoId ?? null;
      case 'nivel':
        return (await this.db.solicitudNivel.findUnique({ where: { id }, select: { huertoId: true } }))?.huertoId ?? null;
      default:
        return null;
    }
  }
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
/** Inicio del día en hora de Ecuador (UTC−5), como el resto de fechas del sistema. */
const inicioDia = (f: string) => new Date(`${f}T00:00:00-05:00`);

/**
 * Consulta de la bitácora para el técnico del MSP y el administrador (RNF-010).
 * Solo lectura: no existe ruta para editar ni borrar, y la base de datos lo impide.
 */
@ApiTags('msp')
@Auth('TECNICO_MSP', 'ADMIN')
@Controller('msp/auditoria')
export class BitacoraController {
  constructor(private readonly db: PrismaService) {}

  @Get()
  async lista(
    @Query('huertoId') huertoId?: string,
    @Query('usuarioId') usuarioId?: string,
    @Query('accion') accion?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('pagina') pagina?: string,
    @Query('porPagina') porPagina?: string,
  ) {
    const errores = [
      desde && !FECHA.test(desde) && { campo: 'desde', mensaje: 'Escribe la fecha inicial como AAAA-MM-DD, por ejemplo 2026-12-01.' },
      hasta && !FECHA.test(hasta) && { campo: 'hasta', mensaje: 'Escribe la fecha final como AAAA-MM-DD, por ejemplo 2026-12-31.' },
      accion && !Object.hasOwn(ACCIONES_BITACORA, accion) && { campo: 'accion', mensaje: 'Elige una acción de la lista.' },
    ].filter(Boolean);
    if (errores.length) throw new BadRequestException({ errores });
    const fin = hasta ? inicioDia(hasta) : undefined;
    fin?.setUTCDate(fin.getUTCDate() + 1);
    const where: Prisma.RegistroBitacoraWhereInput = {
      huertoId: huertoId || undefined,
      usuarioId: usuarioId || undefined,
      accion: accion || undefined,
      creadoEn: desde || fin ? { gte: desde ? inicioDia(desde) : undefined, lt: fin } : undefined,
    };
    const p = leerPagina(pagina ?? '1', porPagina)!;
    const [filas, total] = await Promise.all([
      this.db.registroBitacora.findMany({
        where,
        orderBy: { creadoEn: 'desc' },
        skip: p.skip,
        take: p.take,
        include: { usuario: { select: { nombre: true } } },
      }),
      this.db.registroBitacora.count({ where }),
    ]);
    const ids = [...new Set(filas.map((f) => f.huertoId).filter((h): h is string => !!h))];
    const huertos = new Map(
      (await this.db.huerto.findMany({ where: { id: { in: ids } }, select: { id: true, nombre: true } })).map((h) => [h.id, h.nombre]),
    );
    const items = filas.map((f) => ({
      ...f,
      accionTexto: ACCIONES_BITACORA[f.accion as AccionBitacora] ?? f.accion,
      huerto: f.huertoId ? (huertos.get(f.huertoId) ?? null) : null,
    }));
    return paginado(items, total, p);
  }

  /** Opciones de los filtros: quién aparece en la bitácora y en qué huertos. */
  @Get('filtros')
  async filtros() {
    const [usuarios, huertos] = await Promise.all([
      this.db.usuario.findMany({
        where: { bitacora: { some: {} } },
        select: { id: true, nombre: true, rol: true },
        orderBy: { nombre: 'asc' },
      }),
      this.db.huerto.findMany({ select: { id: true, nombre: true }, orderBy: { nombre: 'asc' } }),
    ]);
    return { usuarios, huertos, acciones: Object.entries(ACCIONES_BITACORA).map(([valor, texto]) => ({ valor, texto })) };
  }
}
