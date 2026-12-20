/** Referencias bibliográficas del catálogo de plantas y de los saberes ancestrales. */
export interface Fuente {
  codigo: string;
  cita: string;
  url?: string;
}

export const FUENTES: Record<string, Fuente> = {
  MSP2017: {
    codigo: 'MSP2017',
    cita: 'Ministerio de Salud Pública del Ecuador (2017). Implementación de huertos medicinales en los establecimientos de salud del primer nivel de atención. Lineamientos. Quito: Dirección Nacional de Salud Intercultural.',
    url: 'https://www.salud.gob.ec/wp-content/uploads/2022/09/MSP-Lineamientos-implementaci%D0%B2n-huertos-medicinales-PNA-2017-2.pdf',
  },
  DELATORRE2008: {
    codigo: 'DELATORRE2008',
    cita: 'de la Torre, L., Navarrete, H., Muriel, P., Macía, M. J. y Balslev, H. (eds.) (2008). Enciclopedia de las Plantas Útiles del Ecuador. Quito y Aarhus: Herbario QCA de la PUCE y Herbario AAU. ISBN 978-9978-77-135-8.',
    url: 'https://scholarspace.manoa.hawaii.edu/items/92849644-9571-44df-9ac8-fa8f0856e4e6',
  },
  RIOS2017: {
    codigo: 'RIOS2017',
    cita: "Rios, M., Tinitana, F., Jarrín-V, P., Donoso, N. y Romero-Benavides, J. C. (2017). «Horchata» drink in Southern Ecuador: medicinal plants and people's wellbeing. Journal of Ethnobiology and Ethnomedicine, 13, 18.",
    url: 'https://doi.org/10.1186/s13002-017-0145-z',
  },
  TINITANA2016: {
    codigo: 'TINITANA2016',
    cita: 'Tinitana, F., Rios, M., Romero-Benavides, J. C., de la Cruz Rot, M. y Pardo-de-Santayana, M. (2016). Medicinal plants sold at traditional markets in southern Ecuador. Journal of Ethnobiology and Ethnomedicine, 12, 29.',
    url: 'https://doi.org/10.1186/s13002-016-0100-4',
  },
  EMA: {
    codigo: 'EMA',
    cita: 'European Medicines Agency, Committee on Herbal Medicinal Products (HMPC). Monografías de la Unión Europea sobre plantas medicinales (uso tradicional y bien establecido).',
    url: 'https://www.ema.europa.eu/en/human-regulatory-overview/herbal-medicinal-products',
  },
  OMS1999: {
    codigo: 'OMS1999',
    cita: 'Organización Mundial de la Salud (1999). WHO monographs on selected medicinal plants, volumen 1. Ginebra: OMS.',
    url: 'https://www.who.int/publications/i/item/9241545178',
  },
  RAYMIKUNA: {
    codigo: 'RAYMIKUNA',
    cita: 'El Telégrafo (2013). El Raymikuna revitaliza rituales de integración de los pueblos andinos. Guayaquil.',
    url: 'https://www.eltelegrafo.com.ec/noticias/sociedad/1/raymikuna-rituales-pueblos-andinos-killa-raymi-fiesta',
  },
};

export const citaFuente = (codigo: string) => FUENTES[codigo]?.cita ?? codigo;

export interface Saber {
  id: string;
  titulo: string;
  texto: string[];
  fuentes: string[];
}

/** Saberes ancestrales del huerto, cada uno con las fuentes que lo respaldan. */
export const SABERES: Saber[] = [
  {
    id: 'raymikuna',
    titulo: 'El calendario agrícola andino (Raymikuna)',
    texto: [
      'Killa Raymi (21 de septiembre, equinoccio): fiesta de la luna y de la fertilidad; empieza la siembra.',
      'Kapak Raymi (21 de diciembre, solsticio): las semillas germinan en el vientre de la madre tierra; tiempo de deshierbe.',
      'Pawkar Raymi (21 de marzo, equinoccio): florecimiento y primeros frutos; coincide con el carnaval.',
      'Inti Raymi (21 de junio, solsticio): fiesta del sol, de la cosecha y de la gratitud.',
    ],
    fuentes: ['RAYMIKUNA'],
  },
  {
    id: 'cualidad',
    titulo: 'Plantas cálidas y plantas frescas',
    texto: [
      'En la medicina andina cada planta tiene una cualidad: caliente o fría (fresca). La salud es el equilibrio entre ambas.',
      'Por eso la señalética del huerto usa rojo para las plantas calientes y verde o blanco para las frescas, junto con el nombre en idioma local, el común, el científico, la familia y el uso.',
    ],
    fuentes: ['MSP2017'],
  },
  {
    id: 'rituales',
    titulo: 'Pago a la tierra y ritual de gratitud',
    texto: [
      'Antes de sembrar se hace el «pago a la tierra» para despertar, alimentar y fortalecer a la madre tierra, y se bendicen las semillas, estacas y plántulas.',
      'El día de la cosecha, al amanecer, se agradece a la tierra y a las plantas por su poder sanador. Guían los rituales los hombres y mujeres de sabiduría del lugar.',
    ],
    fuentes: ['MSP2017'],
  },
  {
    id: 'formas',
    titulo: 'Formas andinas de sembrar',
    texto: [
      'Surcos (wachu), andenes o terrazas (anti) y camellones (inka wachu) aprovechan el agua y protegen el suelo en las laderas.',
      'Los surcos se orientan de Este a Oeste para recibir el sol de la mañana.',
    ],
    fuentes: ['MSP2017'],
  },
  {
    id: 'plagas',
    titulo: 'Cuidar sin químicos',
    texto: [
      'En el huerto medicinal no se fumiga con ningún producto: los cultivos asociados protegen a las plantas.',
      'En la Sierra se pone ceniza de fogón alrededor de las plantas contra las plagas.',
      'El riego es suave, por surcos o con regadera, temprano o al atardecer; los chorros fuertes violentan a la planta.',
    ],
    fuentes: ['MSP2017'],
  },
  {
    id: 'luna',
    titulo: 'La luna en el huerto',
    texto: [
      'Luna nueva (oscura): tiempo de descomposición que fertiliza; se prepara la tierra.',
      'Luna creciente y llena: ritual, siembra y cosecha de hojas, flores y frutos.',
      'Cuarto menguante: cosecha de semillas y raíces.',
    ],
    fuentes: ['MSP2017'],
  },
  {
    id: 'postcosecha',
    titulo: 'Secar a la sombra, sin lavar',
    texto: [
      'Las plantas que se van a secar no se lavan después de cosecharlas: se pudren y, según el saber ancestral, pierden su espíritu sanador. Por eso se bañan dos días antes.',
      'Se secan de 10 a 15 días a la sombra, con aire, lejos de animales, y se guardan hasta 12 meses en fundas cerradas.',
    ],
    fuentes: ['MSP2017'],
  },
  {
    id: 'horchata',
    titulo: 'La horchata lojana: un saber vivo',
    texto: [
      'El agua de frescos de Loja reúne decenas de plantas medicinales: un estudio documentó 71 especies, entre ellas ataco, toronjil, cola de caballo, hinojo, llantén, manzanilla, malva olorosa y escancel.',
      'Es un patrimonio biocultural del sur del Ecuador que se transmite en las familias y en los mercados tradicionales.',
    ],
    fuentes: ['RIOS2017', 'TINITANA2016'],
  },
];
