import { MAX_SUBTIPOS } from './catalogos';
import { MENSAJES_CEDULA, MENSAJES_CELULAR } from './validaciones';

/**
 * Mensajes de la solicitud de huerto (HU-037), iguales en la interfaz y en la API.
 * Cada uno dice el problema, la regla y un ejemplo de un valor correcto (RNF-002).
 */
export const MENSAJES_SOLICITUD = {
  nombreHuerto: 'Escribe el nombre del huerto, por ejemplo «Huerto Sumak Kawsay».',
  tipo: 'Elige el tipo de huerto, por ejemplo «En tierra».',
  subtiposMin: 'Elige al menos un subtipo, por ejemplo «Surcos».',
  subtiposMax: `Elige como máximo ${MAX_SUBTIPOS} subtipos, por ejemplo «Surcos» y «Terrazas».`,
  subtipoInvalido: 'Ese subtipo no existe: elige uno de la lista, por ejemplo «Surcos».',
  provincia: 'Elige la provincia, por ejemplo «Pichincha».',
  parroquia: 'Elige la parroquia, por ejemplo «Conocoto».',
  ubicacion: 'Marca la ubicación del huerto en el mapa, por ejemplo tocando la entrada del huerto.',
  fueraDeEcuador: 'La ubicación debe estar dentro de Ecuador, por ejemplo cerca de tu parroquia.',
  altitud: 'Indica la altitud en metros con un número entero, por ejemplo 2550.',
  altitudNegativa: 'La altitud no puede ser negativa: escribe un valor entre 0 y 6300, por ejemplo 2550.',
  altitudMaxima: 'La altitud máxima en Ecuador es 6300 m: escribe un valor menor, por ejemplo 2550.',
  nombreResponsable: 'Escribe tu nombre completo, por ejemplo «Rosa Cachimuel».',
  cedula: MENSAJES_CEDULA.longitud,
  email: 'Escribe un correo válido, por ejemplo nombre@correo.com.',
  celular: MENSAJES_CELULAR.formato,
  privacidad: 'Marca la casilla para aceptar la política de privacidad: sin ella no se puede enviar la solicitud.',
} as const;
