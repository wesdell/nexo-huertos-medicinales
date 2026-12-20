-- AlterTable
ALTER TABLE "huertos" ADD COLUMN     "insigniasVistas" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "novedadesVistasEn" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "bitacora" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "rol" "Rol" NOT NULL,
    "accion" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidadId" TEXT,
    "huertoId" TEXT,
    "motivo" TEXT,
    "detalle" JSONB,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bitacora_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "bitacora_creadoEn_idx" ON "bitacora"("creadoEn" DESC);

-- CreateIndex
CREATE INDEX "bitacora_huertoId_creadoEn_idx" ON "bitacora"("huertoId", "creadoEn");

-- CreateIndex
CREATE INDEX "bitacora_usuarioId_creadoEn_idx" ON "bitacora"("usuarioId", "creadoEn");

-- AddForeignKey
ALTER TABLE "bitacora" ADD CONSTRAINT "bitacora_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- RNF-010: la bitácora no se puede alterar. Ningún rol (ni la API) puede editar, borrar ni vaciar sus filas.
CREATE FUNCTION "bitacora_inmutable"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'La bitácora no se puede modificar ni borrar.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "bitacora_sin_cambios"
  BEFORE UPDATE OR DELETE ON "bitacora"
  FOR EACH ROW EXECUTE FUNCTION "bitacora_inmutable"();

CREATE TRIGGER "bitacora_sin_vaciar"
  BEFORE TRUNCATE ON "bitacora"
  FOR EACH STATEMENT EXECUTE FUNCTION "bitacora_inmutable"();
