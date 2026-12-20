import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  Equals,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  Validate,
  ValidatorConstraint,
  type ValidationArguments,
  type ValidatorConstraintInterface,
} from 'class-validator';
import {
  CategoriaAporte,
  CausaFracaso,
  CicloPlanta,
  CONTRASENA_MIN,
  CualidadPlanta,
  EspacioBodega,
  Genero,
  MAX_SUBTIPOS,
  MENSAJES_ACEPTACION,
  MENSAJES_SOLICITUD,
  REGLAS_FORO,
  TipoAbono,
  TipoAgua,
  TipoCerca,
  TipoDiseno,
  TipoSuelo,
  VarianteDiseno,
  cedulaValida,
  errorCedula,
  errorCelular,
  normalizarCelular,
} from '@nexo/shared';

const requerido = (campo: string, predicado = 'es obligatorio') => ({ message: `${campo} ${predicado}.` });

@ValidatorConstraint({ name: 'cedula' })
class CedulaEcuador implements ValidatorConstraintInterface {
  validate = (v: unknown) => typeof v === 'string' && cedulaValida(v);
  /** Dice qué regla falla (longitud, provincia, tercer dígito o verificador), igual que la interfaz. */
  defaultMessage = (a?: ValidationArguments) => errorCedula(String(a?.value ?? '')) ?? MENSAJES_SOLICITUD.cedula;
}
@ValidatorConstraint({ name: 'celular' })
class CelularEcuador implements ValidatorConstraintInterface {
  validate = (v: unknown) => typeof v === 'string' && /^09\d{8}$/.test(v);
  defaultMessage = (a?: ValidationArguments) => errorCelular(String(a?.value ?? '')) ?? MENSAJES_SOLICITUD.celular;
}
/** Acepta «+593 99 123 4567» y lo guarda como «0991234567». */
const NormalizarCelular = () => Transform(({ value }) => (typeof value === 'string' ? normalizarCelular(value) : value));

// ─────────── Cuentas ───────────
export class LoginDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('El correo')) email: string;
  @ApiProperty() @IsString() @IsNotEmpty(requerido('La contraseña', 'es obligatoria')) password: string;
}

export class CambioClaveDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('La contraseña actual', 'es obligatoria')) actual: string;
  @ApiProperty({ minLength: CONTRASENA_MIN })
  @IsString()
  @MinLength(CONTRASENA_MIN, { message: `La nueva contraseña debe tener al menos ${CONTRASENA_MIN} caracteres.` })
  nueva: string;
  /** HU-057 y HU-058: en el primer ingreso se aceptan junto con el cambio de la clave temporal. */
  @ApiPropertyOptional() @IsOptional() @IsBoolean() aceptaTerminos?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() aceptaReglasForo?: boolean;
}

/**
 * Aceptación de una versión nueva de los términos (HU-057). Las reglas del foro son opcionales aquí:
 * una cuenta anterior que no las marque las acepta al publicar su primer aporte (HU-058).
 */
export class AceptacionesDto {
  @ApiProperty() @Equals(true, { message: MENSAJES_ACEPTACION.terminos }) aceptaTerminos: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() aceptaReglasForo?: boolean;
}

export class PersonaCuentaDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('El nombre')) @MaxLength(120) nombre: string;
  @ApiProperty() @IsEmail({}, { message: MENSAJES_SOLICITUD.email }) email: string;
}

/** Correo de prueba del administrador (Estado del sistema). */
export class CorreoPruebaDto {
  @ApiProperty() @IsEmail({}, { message: MENSAJES_SOLICITUD.email }) email: string;
}

export class ResponsableDto extends PersonaCuentaDto {
  @ApiProperty() @Validate(CedulaEcuador) cedula: string;
  @ApiProperty({ example: '0991234567' }) @NormalizarCelular() @Validate(CelularEcuador) celular: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(300) motivo?: string;
}

// ─────────── Solicitud pública de huerto ───────────
const M = MENSAJES_SOLICITUD;
export class SolicitudHuertoDto {
  @ApiProperty() @IsString() @IsNotEmpty({ message: M.nombreHuerto }) @MaxLength(120) nombreHuerto: string;
  @ApiProperty({ enum: Object.values(TipoDiseno) }) @IsIn(Object.values(TipoDiseno), { message: M.tipo }) tipo: string;
  @ApiProperty({ enum: Object.values(VarianteDiseno), isArray: true })
  @IsArray({ message: M.subtiposMin })
  @ArrayMinSize(1, { message: M.subtiposMin })
  @ArrayMaxSize(MAX_SUBTIPOS, { message: M.subtiposMax })
  @IsIn(Object.values(VarianteDiseno), { each: true, message: M.subtipoInvalido })
  subtipos: string[];
  @ApiProperty() @Type(() => Number) @IsInt({ message: M.provincia }) provinciaId: number;
  @ApiProperty() @Type(() => Number) @IsInt({ message: M.parroquia }) parroquiaId: number;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(200) direccion?: string;
  @ApiProperty() @Type(() => Number) @IsLatitude({ message: M.ubicacion }) latitud: number;
  @ApiProperty() @Type(() => Number) @IsLongitude({ message: M.ubicacion }) longitud: number;
  @ApiProperty({ description: 'msnm' })
  @Type(() => Number)
  @IsInt({ message: M.altitud })
  @Min(0, { message: M.altitudNegativa })
  @Max(6300, { message: M.altitudMaxima })
  altitud: number;
  @ApiProperty() @IsString() @IsNotEmpty({ message: M.nombreResponsable }) @MaxLength(120) nombreResponsable: string;
  @ApiProperty() @Validate(CedulaEcuador) cedula: string;
  @ApiProperty() @IsEmail({}, { message: M.email }) email: string;
  @ApiProperty({ example: '0991234567' }) @NormalizarCelular() @Validate(CelularEcuador) celular: string;
  @ApiProperty() @Equals(true, { message: M.privacidad }) aceptaPrivacidad: boolean;
  @ApiProperty() @Equals(true, { message: MENSAJES_ACEPTACION.terminos }) aceptaTerminos: boolean;
  @ApiProperty() @Equals(true, { message: MENSAJES_ACEPTACION.reglasForo }) aceptaReglasForo: boolean;
}

export class MotivoDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('El motivo')) @MaxLength(500) motivo: string;
}

// ─────────── Huerto (información operativa) ───────────
export class HuertoOperativoDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(200) direccion?: string;
  @ApiPropertyOptional({ enum: Object.values(VarianteDiseno), isArray: true })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1, { message: 'Elige al menos un subtipo.' })
  @ArrayMaxSize(MAX_SUBTIPOS, { message: `Elige como máximo ${MAX_SUBTIPOS} subtipos.` })
  @IsIn(Object.values(VarianteDiseno), { each: true, message: 'Subtipo no válido.' })
  subtipos?: string[];
  @ApiPropertyOptional() @IsOptional() @IsIn(Object.values(TipoCerca), { message: 'Elige el tipo de cerca.' }) tipoCerca?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) materialCerca?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El área debe ser un número.' })
  @Min(0.1, { message: 'El área debe ser mayor que 0.' })
  @Max(1_000_000, { message: 'El área es demasiado grande.' })
  areaM2?: number;
  @ApiPropertyOptional() @IsOptional() @IsIn(Object.values(TipoSuelo), { message: 'Elige el tipo de suelo.' }) tipoSuelo?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(Object.values(TipoAgua), { message: 'Elige el tipo de agua.' }) tipoAgua?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) detalleAgua?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(Object.values(TipoAbono), { message: 'Elige el tipo de abono.' }) tipoAbono?: string;
}

// ─────────── Voluntarios ───────────
export class VoluntarioDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('El nombre')) @MaxLength(120) nombre: string;
  @ApiPropertyOptional({ description: 'Si ya está en otro huerto, se reutiliza su registro.' })
  @IsOptional()
  @Validate(CedulaEcuador)
  cedula?: string;
  @ApiProperty({ example: '1990-05-20' })
  @IsDateString({ strict: true }, { message: 'Indica la fecha de nacimiento.' })
  fechaNacimiento: string;
  @ApiProperty({ enum: Object.values(Genero) }) @IsIn(Object.values(Genero), { message: 'Elige una opción de género.' }) genero: string;
  @ApiPropertyOptional({ enum: ['OFICIAL', 'MAESTRO'] })
  @IsOptional()
  @IsIn(['OFICIAL', 'MAESTRO'], { message: 'El nivel con experiencia puede ser Oficial o Maestro.' })
  nivelSolicitado?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) justificacion?: string;
}

/** Editar un voluntario: datos personales y/o estado en el huerto. Todos los campos son opcionales. */
export class EditarVoluntarioDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() activo?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() @IsNotEmpty(requerido('El nombre')) @MaxLength(120) nombre?: string;
  @ApiPropertyOptional({ example: '1990-05-20' })
  @IsOptional()
  @IsDateString({ strict: true }, { message: 'Indica la fecha de nacimiento.' })
  fechaNacimiento?: string;
  @ApiPropertyOptional({ enum: Object.values(Genero) })
  @IsOptional()
  @IsIn(Object.values(Genero), { message: 'Elige una opción de género.' })
  genero?: string;
}

export class SolicitudNivelDto {
  @ApiProperty({ enum: ['OFICIAL', 'MAESTRO'] }) @IsIn(['OFICIAL', 'MAESTRO'], { message: 'Elige Oficial o Maestro.' }) nivel: string;
  @ApiProperty()
  @IsString()
  @MinLength(20, { message: 'Explica la experiencia del voluntario (al menos 20 caracteres).' })
  @MaxLength(500)
  justificacion: string;
}

// ─────────── Plantas ───────────
export class ElegirPlantaDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('La planta', 'es obligatoria')) plantaId: string;
  @ApiPropertyOptional({ description: 'Confirma una planta fuera del rango de altitud del huerto.' })
  @IsOptional()
  @IsBoolean()
  confirmarAltitud?: boolean;
}

export class PlantaDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('El nombre común')) @MaxLength(120) nombreComun: string;
  @ApiProperty() @IsString() @IsNotEmpty(requerido('El nombre científico')) @MaxLength(120) nombreCientifico: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) otrosNombres?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) familiaBotanica?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La altitud mínima debe ser un número entero.' })
  @Min(0)
  @Max(6300)
  altitudMin?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La altitud máxima debe ser un número entero.' })
  @Min(0)
  @Max(6300)
  altitudMax?: number;
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) provincias?: string[];
  @ApiProperty({ enum: Object.values(CicloPlanta) }) @IsIn(Object.values(CicloPlanta), { message: 'Elige el ciclo.' }) ciclo: string;
  @ApiProperty({ enum: Object.values(CualidadPlanta) })
  @IsIn(Object.values(CualidadPlanta), { message: 'Elige si es caliente o fría.' })
  cualidad: string;
  @ApiProperty() @IsString() @IsNotEmpty(requerido('Los usos medicinales', 'son obligatorios')) @MaxLength(800) usosMedicinales: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(200) parteUsada?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) dosificacion?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) contraindicaciones?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) fuentes?: string[];
  @ApiProperty({ description: 'Solo se admiten plantas medicinales.' })
  @Equals(true, { message: 'Confirma que es una planta medicinal: el catálogo no admite otras plantas.' })
  esMedicinal: boolean;
}

export class ImportarPlantasDto {
  @ApiProperty({
    description:
      'CSV con encabezado: nombreComun;nombreCientifico;familiaBotanica;altitudMin;altitudMax;ciclo;cualidad;usosMedicinales;provincias(separadas por |)',
  })
  @IsString()
  @IsNotEmpty(requerido('El archivo CSV'))
  @MaxLength(500_000)
  csv: string;
}

// ─────────── Ciclos y actividades ───────────
export class CicloDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('La planta', 'es obligatoria')) plantaId: string;
}

export class FracasoDto {
  @ApiProperty({ enum: Object.values(CausaFracaso) }) @IsIn(Object.values(CausaFracaso), { message: 'Elige la causa.' }) causa: string;
  @ApiProperty() @IsString() @IsNotEmpty(requerido('La justificación', 'es obligatoria')) @MaxLength(500) justificacion: string;
}

/** Va como texto JSON en el campo `datos` del formulario multipart, junto con los archivos `evidencias`. */
export interface ActividadEntrada {
  tipo: string;
  fecha?: string;
  hora?: string;
  participantes?: { voluntarioId: string; horas: number }[];
  detalle?: Record<string, unknown>;
  confirmarAdvertencias?: boolean;
}

export class OmitirPasoDto {
  @ApiProperty() @IsString() @IsNotEmpty() tipo: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(300) nota?: string;
}

// ─────────── Bodega ───────────
export class BodegaItemDto {
  @ApiProperty({ enum: Object.values(EspacioBodega) })
  @IsIn(Object.values(EspacioBodega), { message: 'Elige el espacio.' })
  espacio: string;
  @ApiProperty() @IsString() @IsNotEmpty(requerido('El nombre')) @MaxLength(120) nombre: string;
  @ApiProperty()
  @Type(() => Number)
  @IsNumber({}, { message: 'La cantidad debe ser un número.' })
  @Min(0, { message: 'La cantidad no puede ser negativa.' })
  cantidad: number;
  @ApiProperty() @IsString() @IsNotEmpty(requerido('La unidad', 'es obligatoria')) @MaxLength(30) unidad: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(200) nota?: string;
}

// ─────────── Foro ───────────
export class EditarAporteDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(140) titulo?: string;
  @ApiProperty() @IsString() @MinLength(10, { message: 'Escribe al menos 10 caracteres.' }) @MaxLength(4000) contenido: string;
}

export class EditarCuentaDto {
  @ApiProperty() @IsString() @IsNotEmpty(requerido('El nombre')) @MaxLength(120) nombre: string;
}

export class AporteDto {
  @ApiProperty({ enum: Object.values(CategoriaAporte) })
  @IsIn(Object.values(CategoriaAporte), { message: 'Elige la categoría.' })
  categoria: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(140) titulo?: string;
  @ApiProperty() @IsString() @MinLength(10, { message: 'Escribe al menos 10 caracteres.' }) @MaxLength(4000) contenido: string;
  @ApiPropertyOptional() @IsOptional() @IsString() padreId?: string;
  /** Solo para cuentas que aún no aceptaron las reglas (HU-058): se aceptan una vez y quedan guardadas. */
  @ApiPropertyOptional() @IsOptional() @IsBoolean() aceptaReglas?: boolean;
}

/** Retiro de un aporte: el motivo y, si aplica, la regla del foro que incumplió (HU-058). */
export class RetiroAporteDto extends MotivoDto {
  @ApiPropertyOptional({ minimum: 1, maximum: REGLAS_FORO.length })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Elige la regla que incumple el aporte.' })
  @Min(1, { message: 'Elige la regla que incumple el aporte.' })
  @Max(REGLAS_FORO.length, { message: 'Elige la regla que incumple el aporte.' })
  regla?: number;
}
