-- HU-057 y HU-058: términos y condiciones de uso y reglas del foro aceptados al registrarse.
-- Las columnas admiten NULL: las cuentas anteriores deben aceptarlos en su próximo ingreso.

-- AlterTable
ALTER TABLE "usuarios" ADD COLUMN     "reglasForoAceptadasEn" TIMESTAMP(3),
ADD COLUMN     "terminosAceptadosEn" TIMESTAMP(3),
ADD COLUMN     "versionTerminos" TEXT;

-- AlterTable
ALTER TABLE "solicitudes_huerto" ADD COLUMN     "reglasForoAceptadasEn" TIMESTAMP(3),
ADD COLUMN     "terminosAceptadosEn" TIMESTAMP(3),
ADD COLUMN     "versionTerminos" TEXT;

-- AlterTable: regla del foro citada al retirar un aporte.
ALTER TABLE "aportes" ADD COLUMN     "reglaRetiro" INTEGER;
