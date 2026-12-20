/**
 * Bitácora de decisiones (RNF-010): cada acción del técnico del MSP o del administrador que cambia
 * un registro deja una fila con quién, cuándo, qué registro y el motivo. Estos son sus nombres legibles.
 */
export const ACCIONES_BITACORA = {
  SOLICITUD_APROBADA: 'Aprobó una solicitud de huerto',
  SOLICITUD_RECHAZADA: 'Rechazó una solicitud de huerto',
  EVIDENCIA_APROBADA: 'Aprobó una evidencia',
  EVIDENCIA_RECHAZADA: 'Rechazó una evidencia',
  PLANTA_CREADA: 'Agregó una planta al catálogo',
  PLANTA_EDITADA: 'Editó una planta del catálogo',
  PLANTA_BORRADA: 'Borró una planta del catálogo',
  PLANTA_FOTO: 'Cambió la foto de una planta',
  PLANTAS_IMPORTADAS: 'Importó plantas desde un CSV',
  PLANTA_APROBADA: 'Aprobó una planta propuesta',
  PLANTA_RECHAZADA: 'Rechazó una planta propuesta',
  NIVEL_APROBADO: 'Aprobó un nivel por experiencia',
  NIVEL_RECHAZADO: 'Rechazó un nivel por experiencia',
  RESPONSABLE_CAMBIADO: 'Cambió el responsable de un huerto',
  HUERTO_ACTIVADO: 'Activó un huerto',
  HUERTO_DESACTIVADO: 'Desactivó un huerto',
  CLAVE_RESTABLECIDA: 'Restableció la contraseña de un responsable',
  APORTE_RETIRADO: 'Retiró un aporte del foro',
  APORTE_RESTAURADO: 'Restauró un aporte del foro',
  TECNICO_CREADO: 'Creó una cuenta de técnico del MSP',
  CUENTA_EDITADA: 'Editó una cuenta',
  CUENTA_ACTIVADA: 'Activó una cuenta',
  CUENTA_DESACTIVADA: 'Desactivó una cuenta',
  RESPALDO_RESTAURADO: 'Restauró un respaldo de la base de datos',
} as const;

export type AccionBitacora = keyof typeof ACCIONES_BITACORA;
