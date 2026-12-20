import { Controller, Get, Module, ServiceUnavailableException } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AdminController, AdminService } from './admin';
import { BitacoraController, BitacoraInterceptor } from './bitacora';
import { AuthController, AuthGuard, AuthService } from './auth';
import { CorreoService } from './correo';
import { ForoController, ForoService } from './foro';
import { GamificacionService } from './gamificacion';
import { GeografiaController } from './geografia';
import { HuertosController, HuertosService } from './huertos';
import { MspController, MspService } from './msp';
import { PrismaService } from './prisma.service';
import { PublicoController, PublicoService } from './publico';

/** Estado del sistema para Docker y el monitoreo (RNF-006): responde 503 si la base no contesta. */
@Controller('salud')
class SaludController {
  constructor(private readonly db: PrismaService) {}

  @Get()
  async salud() {
    const inicio = Date.now();
    try {
      await this.db.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({ estado: 'error', baseDeDatos: 'sin conexión' });
    }
    return { estado: 'ok', baseDeDatos: 'ok', ms: Date.now() - inicio };
  }
}

if (!process.env.JWT_SECRET) throw new Error('Falta la variable de entorno JWT_SECRET.');

// La sesión dura 8 horas (RNF-009); al vencer, la interfaz vuelve al ingreso con un aviso.
// Un solo módulo: cada archivo es un dominio (público, responsable, MSP, administración y foro).
@Module({
  imports: [JwtModule.register({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '8h' } })],
  controllers: [
    SaludController,
    AuthController,
    GeografiaController,
    PublicoController,
    HuertosController,
    MspController,
    BitacoraController,
    AdminController,
    ForoController,
  ],
  providers: [
    PrismaService,
    AuthService,
    AuthGuard,
    CorreoService,
    GamificacionService,
    PublicoService,
    HuertosService,
    MspService,
    AdminService,
    ForoService,
    { provide: APP_INTERCEPTOR, useClass: BitacoraInterceptor },
  ],
})
export class AppModule {}
