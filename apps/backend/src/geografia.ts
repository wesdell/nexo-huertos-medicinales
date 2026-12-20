import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from './prisma.service';

/** Provincias y parroquias del Ecuador (catálogo fijo cargado por la migración inicial) para los selectores de ubicación. */
@ApiTags('geografia')
@Controller('provincias')
export class GeografiaController {
  constructor(private readonly db: PrismaService) {}

  @Get()
  provincias() {
    return this.db.provincia.findMany({
      orderBy: { nombre: 'asc' },
      select: { id: true, nombre: true, region: true, parroquias: { select: { id: true, nombre: true }, orderBy: { nombre: 'asc' } } },
    });
  }
}
