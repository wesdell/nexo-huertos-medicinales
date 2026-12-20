import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { DIR_ARCHIVOS, URL_ARCHIVOS } from './archivos';
import { aErrores } from './errores';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Fotos y videos de evidencias y plantas (nombres aleatorios, sin listado de carpeta).
  app.useStaticAssets(DIR_ARCHIVOS, { prefix: URL_ARCHIVOS, index: false, maxAge: '7d' });
  app.setGlobalPrefix('api');
  // Cabeceras de seguridad (RNF-009). La API solo sirve JSON y archivos: sin CSP propia; la del frontend la pone su servidor.
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.disable('x-powered-by');
  // Detrás del proxy del frontend o de un balanceador: la IP del cliente viene en X-Forwarded-For.
  // TRUST_PROXY puede ser una lista de redes o un número de saltos (en Railway, 2: su borde y el frontend).
  const confianza = process.env.TRUST_PROXY?.trim() || 'loopback, linklocal, uniquelocal';
  app.set('trust proxy', /^\d+$/.test(confianza) ? Number(confianza) : confianza);
  // CORS solo para el frontend (RNF-009): CORS_ORIGIN, o APP_URL si no se define.
  app.enableCors({ origin: (process.env.CORS_ORIGIN ?? process.env.APP_URL ?? 'http://localhost:5173').split(',').map((o) => o.trim()) });
  // Sin stopAtFirstError: se evalúan todas las reglas de cada campo y `aErrores` elige el mensaje más útil.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, exceptionFactory: aErrores }));

  const doc = new DocumentBuilder().setTitle('Hampi Yura API').setVersion('2.0.0').addBearerAuth().build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, doc));

  // HOST=:: escucha también por IPv6 (redes privadas de Railway antiguas solo usan IPv6).
  await app.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '0.0.0.0');
}
void bootstrap();
