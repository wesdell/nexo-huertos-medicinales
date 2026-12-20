import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  Injectable,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CategoriaAporte, MENSAJES_ACEPTACION, REGLAS_FORO, type CategoriaAporte as TCategoria } from '@nexo/shared';
import { Bitacora } from './bitacora';
import { Auth, Usuario, UsuarioJwt } from './auth';
import { AporteDto, EditarAporteDto, RetiroAporteDto } from './dto';
import { PrismaService } from './prisma.service';
import { leerPagina, paginado, type Pagina } from './paginacion';

const AUTOR = { select: { nombre: true, rol: true, huertos: { where: { activo: true }, select: { nombre: true }, take: 1 } } } as const;

/** Foro de prácticas, saberes y sentires. Lectura pública; publican las personas con cuenta; modera el técnico del MSP. */
@Injectable()
export class ForoService {
  constructor(private readonly db: PrismaService) {}

  private publico<T extends { retirado: boolean; contenido: string; titulo: string | null }>(a: T) {
    return a.retirado ? { ...a, titulo: null, contenido: '' } : a;
  }

  async lista(categoria?: TCategoria, pagina: Pagina | null = null) {
    const where = { padreId: null, ...(categoria ? { categoria } : {}) };
    const [as, total] = await Promise.all([
      this.db.aporte.findMany({
        where,
        orderBy: { creadoEn: 'desc' },
        skip: pagina?.skip,
        take: pagina?.take ?? 50,
        include: { autor: AUTOR, _count: { select: { respuestas: { where: { retirado: false } } } } },
      }),
      pagina ? this.db.aporte.count({ where }) : Promise.resolve(0),
    ]);
    const items = as.map((a) => this.publico(a));
    return pagina ? paginado(items, total, pagina) : items;
  }

  async hilo(id: string) {
    const a = await this.db.aporte.findUnique({
      where: { id },
      include: { autor: AUTOR, respuestas: { orderBy: { creadoEn: 'asc' }, include: { autor: AUTOR } } },
    });
    if (!a || a.padreId) throw new NotFoundException('Aporte no encontrado.');
    return { ...this.publico(a), respuestas: a.respuestas.map((r) => this.publico(r)) };
  }

  /**
   * Las reglas del foro se aceptan una vez, al registrarse (HU-058). Una cuenta anterior que aún no las
   * aceptó puede hacerlo al publicar su primer aporte (`aceptaReglas`); sin eso recibe 403.
   */
  private async exigirReglas(autorId: string, aceptaAhora?: boolean) {
    const u = await this.db.usuario.findUniqueOrThrow({ where: { id: autorId }, select: { reglasForoAceptadasEn: true } });
    if (u.reglasForoAceptadasEn) return;
    if (!aceptaAhora) throw new ForbiddenException(MENSAJES_ACEPTACION.reglasParaPublicar);
    await this.db.usuario.update({ where: { id: autorId }, data: { reglasForoAceptadasEn: new Date() } });
  }

  async publicar(autorId: string, d: AporteDto) {
    await this.exigirReglas(autorId, d.aceptaReglas);
    if (d.padreId) {
      const padre = await this.db.aporte.findUnique({ where: { id: d.padreId } });
      if (!padre || padre.padreId || padre.retirado) throw new BadRequestException('No se puede responder a ese aporte.');
    } else if (!d.titulo?.trim()) {
      throw new BadRequestException({ errores: [{ campo: 'titulo', mensaje: 'El título es obligatorio.' }] });
    }
    return this.db.aporte.create({
      data: {
        autorId,
        categoria: d.categoria as never,
        titulo: d.padreId ? null : d.titulo!.trim(),
        contenido: d.contenido.trim(),
        padreId: d.padreId || null,
      },
      select: { id: true },
    });
  }

  private async delAutor(autorId: string, id: string) {
    const a = await this.db.aporte.findUnique({ where: { id }, include: { _count: { select: { respuestas: true } } } });
    if (!a) throw new NotFoundException('Aporte no encontrado.');
    if (a.autorId !== autorId) throw new ForbiddenException('Solo quien escribió el aporte puede cambiarlo.');
    if (a.retirado) throw new ConflictException('El MSP retiró este aporte.');
    return a;
  }

  async editar(autorId: string, id: string, d: EditarAporteDto) {
    const a = await this.delAutor(autorId, id);
    if (!a.padreId && !d.titulo?.trim())
      throw new BadRequestException({ errores: [{ campo: 'titulo', mensaje: 'El título es obligatorio.' }] });
    await this.db.aporte.update({
      where: { id },
      data: { contenido: d.contenido.trim(), ...(a.padreId ? {} : { titulo: d.titulo!.trim() }) },
    });
    return { id };
  }

  /** Un tema con respuestas no se borra para no dejar sin contexto a quienes respondieron. */
  async borrar(autorId: string, id: string) {
    const a = await this.delAutor(autorId, id);
    if (a._count.respuestas) throw new ConflictException('El tema ya tiene respuestas: puedes editarlo, pero no borrarlo.');
    await this.db.aporte.delete({ where: { id } });
  }

  async reportar(id: string) {
    const r = await this.db.aporte.updateMany({ where: { id, retirado: false }, data: { reportes: { increment: 1 } } });
    if (!r.count) throw new NotFoundException('Aporte no encontrado.');
    return { mensaje: 'Gracias. El técnico del MSP revisará el aporte.' };
  }

  reportados() {
    return this.db.aporte.findMany({
      where: { reportes: { gt: 0 }, retirado: false },
      orderBy: { reportes: 'desc' },
      include: { autor: AUTOR },
    });
  }

  /** Retira o restaura un aporte. Al retirar, el aviso al autor cita la regla incumplida (HU-058). */
  async moderar(id: string, moderadorId: string, retirar: boolean, motivo?: string, regla?: number) {
    const r = await this.db.aporte.updateMany({
      where: { id },
      data: retirar
        ? { retirado: true, motivoRetiro: motivo, reglaRetiro: regla ?? null, retiradoPorId: moderadorId, retiradoEn: new Date() }
        : { retirado: false, motivoRetiro: null, reglaRetiro: null, retiradoPorId: null, retiradoEn: null, reportes: 0 },
    });
    if (!r.count) throw new NotFoundException('Aporte no encontrado.');
    return { retirado: retirar };
  }
}

@ApiTags('foro')
@Controller('foro')
export class ForoController {
  constructor(private readonly svc: ForoService) {}

  @Get('reglas')
  reglas() {
    return REGLAS_FORO;
  }

  @Get()
  lista(@Query('categoria') categoria?: string, @Query('pagina') pagina?: string, @Query('porPagina') porPagina?: string) {
    return this.svc.lista(
      categoria && Object.hasOwn(CategoriaAporte, categoria) ? (categoria as TCategoria) : undefined,
      leerPagina(pagina, porPagina),
    );
  }

  @Get('moderacion')
  @Auth('TECNICO_MSP')
  reportados() {
    return this.svc.reportados();
  }

  @Get(':id')
  hilo(@Param('id') id: string) {
    return this.svc.hilo(id);
  }

  @Post()
  @Auth()
  publicar(@Usuario() u: UsuarioJwt, @Body() d: AporteDto) {
    return this.svc.publicar(u.sub, d);
  }

  @Patch(':id')
  @Auth()
  editar(@Usuario() u: UsuarioJwt, @Param('id') id: string, @Body() d: EditarAporteDto) {
    return this.svc.editar(u.sub, id, d);
  }

  @Delete(':id')
  @HttpCode(204)
  @Auth()
  borrar(@Usuario() u: UsuarioJwt, @Param('id') id: string) {
    return this.svc.borrar(u.sub, id);
  }

  @Post(':id/reportar')
  @HttpCode(200)
  @Auth()
  reportar(@Param('id') id: string) {
    return this.svc.reportar(id);
  }

  @Post(':id/retirar')
  @HttpCode(200)
  @Auth('TECNICO_MSP')
  @Bitacora('APORTE_RETIRADO', 'aporte')
  retirar(@Usuario() u: UsuarioJwt, @Param('id') id: string, @Body() d: RetiroAporteDto) {
    return this.svc.moderar(id, u.sub, true, d.motivo.trim(), d.regla);
  }

  @Post(':id/restaurar')
  @HttpCode(200)
  @Auth('TECNICO_MSP')
  @Bitacora('APORTE_RESTAURADO', 'aporte')
  restaurar(@Usuario() u: UsuarioJwt, @Param('id') id: string) {
    return this.svc.moderar(id, u.sub, false);
  }
}
