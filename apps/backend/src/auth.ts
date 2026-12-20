import {
  applyDecorators,
  BadRequestException,
  Body,
  CanActivate,
  Controller,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Injectable,
  Ip,
  Post,
  SetMetadata,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { debeAceptarTerminos, MENSAJES_ACEPTACION, VERSION_TERMINOS, type Rol } from '@nexo/shared';
import { compare, hash } from 'bcryptjs';
import { randomInt } from 'node:crypto';
import { AceptacionesDto, CambioClaveDto, LoginDto } from './dto';
import { PrismaService } from './prisma.service';

export const VERSION_POLITICA = '2026-11-09';

export interface UsuarioJwt {
  sub: string;
  nombre: string;
  rol: Rol;
}

const ROLES = 'roles';

/**
 * Límite de intentos de ingreso (RNF-009): 5 fallos seguidos con el mismo correo, o 20 desde el mismo
 * origen, bloquean el ingreso 15 minutos. Vive en memoria: con varias instancias de la API, cada una
 * lleva su cuenta (suficiente para este alcance; con más instancias se movería a la base o a Redis).
 */
export const LIMITE_POR_CORREO = 5;
export const LIMITE_POR_ORIGEN = 20;
export const BLOQUEO_MS = 15 * 60 * 1000;

class LimiteIntentos {
  private readonly fallos = new Map<string, { n: number; hasta: number }>();

  /** Lanza 429 si la clave está bloqueada, con los minutos que faltan. */
  revisar(claves: string[]) {
    const ahora = Date.now();
    for (const c of claves) {
      const f = this.fallos.get(c);
      if (f && f.hasta > ahora) {
        const min = Math.ceil((f.hasta - ahora) / 60000);
        throw new HttpException(
          { message: `Demasiados intentos fallidos. Vuelve a intentarlo en ${min} ${min === 1 ? 'minuto' : 'minutos'}.` },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      if (f && f.hasta && f.hasta <= ahora) this.fallos.delete(c);
    }
  }

  fallo(clave: string, limite: number) {
    const f = this.fallos.get(clave) ?? { n: 0, hasta: 0 };
    f.n += 1;
    if (f.n >= limite) f.hasta = Date.now() + BLOQUEO_MS;
    this.fallos.set(clave, f);
  }

  exito(clave: string) {
    this.fallos.delete(clave);
  }
}
const PRIMER_INGRESO = 'primerIngreso';

/**
 * Verifica el token, que la cuenta siga activa y el rol. Mientras el primer ingreso no esté completo
 * solo se permiten las rutas marcadas con `@PermitirPrimerIngreso()`:
 * - con la clave temporal, cambiarla (reunión MSP: la clave inicial llega por correo y debe cambiarse);
 * - sin la versión vigente de los términos, aceptarlos (HU-057).
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly db: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const [tipo, token] = String(req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new UnauthorizedException('Inicia sesión para continuar.');
    let datos: UsuarioJwt;
    try {
      datos = this.jwt.verify<UsuarioJwt>(token);
    } catch {
      throw new UnauthorizedException('Tu sesión expiró. Inicia sesión de nuevo.');
    }
    const u = await this.db.usuario.findUnique({
      where: { id: datos.sub },
      select: { rol: true, activo: true, debeCambiarClave: true, versionTerminos: true },
    });
    if (!u?.activo) throw new UnauthorizedException('Tu cuenta no está activa. Comunícate con el MSP.');
    const primerIngreso = this.reflector.getAllAndOverride<boolean>(PRIMER_INGRESO, [ctx.getHandler(), ctx.getClass()]);
    if (!primerIngreso) {
      if (u.debeCambiarClave) throw new ForbiddenException('Primero cambia tu contraseña temporal.');
      if (debeAceptarTerminos(u.versionTerminos)) throw new ForbiddenException(MENSAJES_ACEPTACION.terminosPendientes);
    }
    const roles = this.reflector.getAllAndOverride<Rol[]>(ROLES, [ctx.getHandler(), ctx.getClass()]) ?? [];
    if (roles.length && !roles.includes(u.rol)) throw new ForbiddenException('No tienes permiso para esta acción.');
    req.usuario = { ...datos, rol: u.rol };
    return true;
  }
}

/** Ruta protegida; sin roles, basta con iniciar sesión. */
export const Auth = (...roles: Rol[]) => applyDecorators(SetMetadata(ROLES, roles), UseGuards(AuthGuard), ApiBearerAuth());
/** Ruta que se puede usar antes de cambiar la clave temporal y de aceptar los términos. */
const PermitirPrimerIngreso = () => SetMetadata(PRIMER_INGRESO, true);

export const Usuario = createParamDecorator((_: unknown, ctx: ExecutionContext): UsuarioJwt => ctx.switchToHttp().getRequest().usuario);

/** Clave temporal legible: 3 bloques sin caracteres ambiguos (0/O, 1/l). */
export function claveTemporal() {
  const letras = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bloque = () => Array.from({ length: 4 }, () => letras[randomInt(letras.length)]).join('');
  return `${bloque()}-${bloque()}-${bloque()}`;
}
export const hashClave = (clave: string) => hash(clave, 10);

@Injectable()
export class AuthService {
  constructor(
    private readonly db: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private token(u: { id: string; nombre: string; rol: Rol }) {
    return this.jwt.sign({ sub: u.id, nombre: u.nombre, rol: u.rol } satisfies UsuarioJwt);
  }

  private readonly intentos = new LimiteIntentos();

  async login(d: LoginDto, origen = 'desconocido') {
    const email = d.email.trim().toLowerCase();
    const claves = [`correo:${email}`, `origen:${origen}`];
    this.intentos.revisar(claves);
    const u = await this.db.usuario.findUnique({ where: { email } });
    // Mensaje genérico: no revela cuál dato falló.
    if (!u || !(await compare(d.password, u.passwordHash))) {
      this.intentos.fallo(claves[0]!, LIMITE_POR_CORREO);
      this.intentos.fallo(claves[1]!, LIMITE_POR_ORIGEN);
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }
    this.intentos.exito(claves[0]!);
    this.intentos.exito(claves[1]!);
    if (!u.activo) throw new UnauthorizedException('Tu cuenta no está activa. Comunícate con el MSP.');
    return { token: this.token(u), debeCambiarClave: u.debeCambiarClave };
  }

  /**
   * Cambio de contraseña. En el primer ingreso de una cuenta creada por el MSP o el administrador
   * también se aceptan aquí los términos y las reglas del foro que falten (HU-057 y HU-058).
   */
  async cambiarClave(id: string, d: CambioClaveDto) {
    const u = await this.db.usuario.findUniqueOrThrow({ where: { id } });
    const errores: { campo: string; mensaje: string }[] = [];
    if (!(await compare(d.actual, u.passwordHash))) errores.push({ campo: 'actual', mensaje: 'La contraseña actual no es correcta.' });
    else if (d.actual === d.nueva) errores.push({ campo: 'nueva', mensaje: 'La nueva contraseña debe ser distinta de la temporal.' });
    const faltanTerminos = debeAceptarTerminos(u.versionTerminos);
    const faltanReglas = !u.reglasForoAceptadasEn;
    if (faltanTerminos && d.aceptaTerminos !== true) errores.push({ campo: 'aceptaTerminos', mensaje: MENSAJES_ACEPTACION.terminos });
    if (faltanReglas && d.aceptaReglasForo !== true) errores.push({ campo: 'aceptaReglasForo', mensaje: MENSAJES_ACEPTACION.reglasForo });
    if (errores.length) throw new BadRequestException({ errores });
    const ahora = new Date();
    await this.db.usuario.update({
      where: { id },
      data: {
        passwordHash: await hashClave(d.nueva),
        debeCambiarClave: false,
        ...(faltanTerminos ? { terminosAceptadosEn: ahora, versionTerminos: VERSION_TERMINOS } : {}),
        ...(faltanReglas ? { reglasForoAceptadasEn: ahora } : {}),
      },
    });
    return { mensaje: 'Contraseña actualizada.' };
  }

  /** Acepta la versión vigente de los términos y, si la persona las marcó, las reglas del foro (HU-057 y HU-058). */
  async aceptar(id: string, d: AceptacionesDto) {
    const u = await this.db.usuario.findUniqueOrThrow({ where: { id }, select: { reglasForoAceptadasEn: true } });
    const ahora = new Date();
    await this.db.usuario.update({
      where: { id },
      data: {
        terminosAceptadosEn: ahora,
        versionTerminos: VERSION_TERMINOS,
        ...(d.aceptaReglasForo && !u.reglasForoAceptadasEn ? { reglasForoAceptadasEn: ahora } : {}),
      },
    });
    return { versionTerminos: VERSION_TERMINOS };
  }

  async yo(id: string) {
    const u = await this.db.usuario.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        debeCambiarClave: true,
        versionTerminos: true,
        reglasForoAceptadasEn: true,
        huertos: {
          where: { activo: true },
          select: { id: true, nombre: true, tipo: true, puntosTotales: true },
          orderBy: { creadoEn: 'asc' },
        },
      },
    });
    const { versionTerminos, reglasForoAceptadasEn, ...resto } = u;
    return { ...resto, debeAceptarTerminos: debeAceptarTerminos(versionTerminos), reglasForoAceptadas: !!reglasForoAceptadasEn };
  }
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  login(@Body() d: LoginDto, @Ip() ip: string) {
    return this.auth.login(d, ip);
  }

  @Get('yo')
  @Auth()
  @PermitirPrimerIngreso()
  yo(@Usuario() u: UsuarioJwt) {
    return this.auth.yo(u.sub);
  }

  @Post('clave')
  @HttpCode(200)
  @Auth()
  @PermitirPrimerIngreso()
  clave(@Usuario() u: UsuarioJwt, @Body() d: CambioClaveDto) {
    return this.auth.cambiarClave(u.sub, d);
  }

  @Post('aceptaciones')
  @HttpCode(200)
  @Auth()
  @PermitirPrimerIngreso()
  aceptar(@Usuario() u: UsuarioJwt, @Body() d: AceptacionesDto) {
    return this.auth.aceptar(u.sub, d);
  }
}
